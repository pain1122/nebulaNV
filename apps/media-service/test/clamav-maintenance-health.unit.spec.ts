import "reflect-metadata";
import { ServiceUnavailableException } from "@nestjs/common";
import { PATH_METADATA } from "@nestjs/common/constants";
import { S2SReplayStore } from "@nebula/grpc-auth";
import { HealthController } from "../src/health.controller";
import { MediaService } from "../src/media.service";
import { PrismaService } from "../src/prisma.service";
import { ClamavScanner } from "../src/processing/clamav-scanner";

describe("Media maintenance observations preserve delivery readiness", () => {
  let previousMode: string | undefined;
  beforeEach(() => {
    previousMode = process.env.CLAMAV_UPDATE_MODE;
    process.env.CLAMAV_UPDATE_MODE = "automatic";
  });
  afterEach(() => {
    if (previousMode === undefined) delete process.env.CLAMAV_UPDATE_MODE;
    else process.env.CLAMAV_UPDATE_MODE = previousMode;
  });

  function fixture() {
    const database = { $queryRaw: jest.fn().mockResolvedValue([]) };
    const media = {
      checkStorageHealth: jest.fn().mockResolvedValue({ status: "ok" }),
    };
    const replay = { checkReadiness: jest.fn().mockResolvedValue(undefined) };
    const scanner = new ClamavScanner();
    const controller = new HealthController(
      database as unknown as PrismaService,
      media as unknown as MediaService,
      replay as unknown as S2SReplayStore,
      scanner,
    );
    return { database, media, scanner, controller };
  }

  it("keeps both existing ready routes available when scanner state is unknown", async () => {
    const { controller } = fixture();
    for (const [name, route] of [
      ["readiness", "/"],
      ["readinessExplicit", "ready"],
    ]) {
      const method: unknown = Object.getOwnPropertyDescriptor(
        HealthController.prototype,
        name,
      )?.value;
      if (typeof method !== "function")
        throw new Error("health_route_method_missing");
      expect(Reflect.getMetadata(PATH_METADATA, method)).toBe(route);
    }
    for (const result of [
      await controller.readiness(),
      await controller.readinessExplicit(),
    ]) {
      expect(result.status).toBe("ok");
      expect(result.scannerMaintenance).toMatchObject({
        availability: "unknown",
        integrity: "not_verified",
        maintenanceAccepted: false,
        freshness: { status: "unknown", degraded: true },
      });
      expect(result.scannerMaintenance.freshness.offlineMaintenance).toBeNull();
    }
  });

  it("adds stale/degraded observations without making approved-delivery readiness fail", async () => {
    const { controller, scanner } = fixture();
    jest.spyOn(scanner, "getMaintenanceStatus").mockReturnValue({
      ...scanner.getMaintenanceStatus(),
      freshness: {
        ...scanner.getMaintenanceStatus().freshness,
        status: "stale",
        degraded: true,
      },
    });
    expect(await controller.readinessExplicit()).toMatchObject({
      status: "ok",
      scannerMaintenance: { freshness: { status: "stale", degraded: true } },
    });
  });

  it("still fails readiness when an actual database dependency fails", async () => {
    const { controller, database } = fixture();
    database.$queryRaw.mockRejectedValue(new Error("database_unavailable"));
    await expect(controller.readinessExplicit()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
