import {
  CLAMAV_DAY_MS,
  evaluateClamavFreshness,
  parseClamavVersionUtc,
  resolveClamavUpdateMode,
} from "../src/clamav-maintenance";

describe("ClamAV maintenance policy", () => {
  const built = "2026-10-06T06:26:12.000Z";
  const epoch = Date.parse(built);

  it("uses explicit production mode and has no implicit offline fallback", () => {
    expect(resolveClamavUpdateMode(undefined)).toBe("automatic");
    expect(resolveClamavUpdateMode(undefined, "test")).toBe("automatic");
    expect(() => resolveClamavUpdateMode(undefined, "production")).toThrow(
      "required_in_production",
    );
    expect(resolveClamavUpdateMode("offline", "production")).toBe("offline");
    expect(resolveClamavUpdateMode("automatic", "production")).toBe(
      "automatic",
    );
  });

  it.each([null, "", "OFFLINE", " automatic ", "vpn", 0, false])(
    "rejects invalid mode %p",
    (mode) => {
      expect(() => resolveClamavUpdateMode(mode)).toThrow("mode_invalid");
    },
  );

  it("rejects unknown deployment environments", () => {
    expect(() => resolveClamavUpdateMode(undefined, "prod")).toThrow(
      "environment_invalid",
    );
  });

  it("parses the observed daemon ctime as UTC independently of host timezone", () => {
    expect(
      parseClamavVersionUtc("ClamAV 1.4.6/28145/Tue Oct  6 06:26:12 2026"),
    ).toEqual({ engine: "1.4.6", dailyVersion: 28145, dailyBuiltAt: built });
  });

  it.each([
    "ClamAV test/123",
    "ClamAV 1.4.6/28145/Mon Oct  6 06:26:12 2026",
    "ClamAV 1.4.6/28145/Tue Oct  6 26:26:12 2026",
    "ClamAV 1.4.6/28145/Tue Feb 30 06:26:12 2026",
    "ClamAV 1.4.6/9007199254740992/Tue Oct  6 06:26:12 2026",
    "ClamAV 1.4.6/0/Tue Oct  6 06:26:12 2026",
  ])("does not invent a timestamp for malformed VERSION %s", (version) => {
    expect(parseClamavVersionUtc(version)).toBeNull();
  });

  it.each(["automatic", "offline"] as const)(
    "warns at the exact seven-day boundary in %s",
    (updateMode) => {
      const before = evaluateClamavFreshness({
        updateMode,
        now: epoch + 7 * CLAMAV_DAY_MS - 1,
        dailyBuiltAt: built,
      });
      const at = evaluateClamavFreshness({
        updateMode,
        now: epoch + 7 * CLAMAV_DAY_MS,
        dailyBuiltAt: built,
      });
      expect(before.status).toBe("current");
      expect(at).toMatchObject({
        status: "stale",
        degraded: true,
        signatureAgeSeconds: 604800,
      });
    },
  );

  it("never emits a weekly manual obligation for automatic mode", () => {
    expect(
      evaluateClamavFreshness({
        updateMode: "automatic",
        now: epoch + 30 * CLAMAV_DAY_MS,
        dailyBuiltAt: built,
      }).offlineMaintenance,
    ).toBeNull();
  });

  it("targets day six without resetting age when maintenance is repeated", () => {
    const report = evaluateClamavFreshness({
      updateMode: "offline",
      now: epoch + 6 * CLAMAV_DAY_MS,
      dailyBuiltAt: built,
      lastMaintenanceCompletedAt: "2026-10-11T06:26:12.000Z",
    });
    expect(report).toMatchObject({
      status: "current",
      signatureAgeSeconds: 518400,
      offlineMaintenance: {
        targetAt: "2026-10-12T06:26:12.000Z",
        due: true,
        history: "valid",
      },
    });
  });

  it("respects an earlier completion target", () => {
    const report = evaluateClamavFreshness({
      updateMode: "offline",
      now: epoch + CLAMAV_DAY_MS,
      dailyBuiltAt: built,
      lastMaintenanceCompletedAt: "2026-10-05T06:26:12.000Z",
    });
    expect(report.offlineMaintenance?.targetAt).toBe(
      "2026-10-11T06:26:12.000Z",
    );
  });

  it.each([
    undefined,
    null,
    "bad",
    "2026-02-30T00:00:00Z",
    "2026-10-06T06:26:12+03:30",
    "2026-10-06T06:26:13.000Z",
  ])(
    "reports unknown/degraded for invalid or future time %p",
    (dailyBuiltAt) => {
      expect(
        evaluateClamavFreshness({
          updateMode: "offline",
          now: epoch,
          dailyBuiltAt,
        }),
      ).toMatchObject({
        status: "unknown",
        degraded: true,
        signatureAgeSeconds: null,
        offlineMaintenance: { targetAt: null, due: true },
      });
    },
  );

  it("never treats an invalid maintenance timestamp as successful renewal", () => {
    const report = evaluateClamavFreshness({
      updateMode: "offline",
      now: epoch,
      dailyBuiltAt: built,
      lastMaintenanceCompletedAt: "tomorrow",
    });
    expect(report.degraded).toBe(true);
    expect(report.offlineMaintenance).toEqual({
      targetAt: null,
      due: true,
      history: "invalid",
    });
  });

  it("rejects invalid clocks rather than reporting freshness", () => {
    expect(() =>
      evaluateClamavFreshness({
        updateMode: "automatic",
        now: NaN,
        dailyBuiltAt: built,
      }),
    ).toThrow("clock_invalid");
  });
});
