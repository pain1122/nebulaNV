import { Injectable, Logger } from "@nestjs/common";
import { createConnection } from "node:net";
import {
  evaluateClamavFreshness,
  parseClamavVersionUtc,
  resolveClamavUpdateMode,
} from "@packages/config";
import { ProcessingError, processingPolicy } from "./processing-policy";

@Injectable()
export class ClamavScanner {
  private readonly log = new Logger(ClamavScanner.name);
  private observedVersion: string | null = null;
  private observedAt: number | null = null;
  private availability: "unknown" | "available" | "unavailable" = "unknown";
  private lastLogKey = "";
  private nextLogAt = 0;

  /** Passive observation; never probes, changes readiness, or certifies integrity. */
  getMaintenanceStatus(now = Date.now()) {
    const parsed = this.observedVersion
      ? parseClamavVersionUtc(this.observedVersion)
      : null;
    const freshness = evaluateClamavFreshness({
      updateMode: resolveClamavUpdateMode(
        process.env.CLAMAV_UPDATE_MODE,
        process.env.NODE_ENV ?? "development",
      ),
      now,
      dailyBuiltAt: parsed?.dailyBuiltAt,
    });
    const observationAgeSeconds =
      this.observedAt === null
        ? null
        : Math.max(0, Math.floor((now - this.observedAt) / 1000));
    return {
      availability:
        observationAgeSeconds !== null && observationAgeSeconds <= 60
          ? this.availability
          : ("unknown" as const),
      observedAt:
        this.observedAt === null
          ? null
          : new Date(this.observedAt).toISOString(),
      observationAgeSeconds,
      reportedVersion: this.observedVersion,
      dailyVersion: parsed?.dailyVersion ?? null,
      timestampBasis: "daemon_ctime_UTC_pinned_image" as const,
      freshness,
      // These require independent archive/ownership/loaded-disk evidence.
      integrity: "not_verified" as const,
      diskLoadedAgreement: "not_verified" as const,
      updateOwnership: "not_verified" as const,
      maintenanceAccepted: false,
    };
  }

  private observe(version: string | null) {
    this.observedAt = Date.now();
    this.availability = version === null ? "unavailable" : "available";
    if (version !== null) this.observedVersion = version;
    const report = this.getMaintenanceStatus(this.observedAt);
    const key = JSON.stringify({
      availability: report.availability,
      version,
      mode: report.freshness.updateMode,
      status: report.freshness.status,
      due: report.freshness.offlineMaintenance?.due,
    });
    if (key === this.lastLogKey && this.observedAt < this.nextLogAt) return;
    this.lastLogKey = key;
    this.nextLogAt = this.observedAt + 60 * 60 * 1000;
    const message = JSON.stringify({
      event: "media_scanner_maintenance_observation",
      ...report,
    });
    if (
      report.availability !== "available" ||
      report.freshness.degraded ||
      report.freshness.offlineMaintenance?.due
    )
      this.log.warn(message);
    else this.log.log(message);
  }

  private exchange(
    command: string,
    bytes?: Buffer,
    timeoutMs?: number,
  ): Promise<string> {
    const policy = processingPolicy();
    return new Promise((resolve, reject) => {
      const socket = createConnection({
        host: policy.scannerHost,
        port: policy.scannerPort,
      });
      let response = Buffer.alloc(0);
      let settled = false;
      const finish = (error?: ProcessingError, result?: string) => {
        if (settled) return;
        settled = true;
        clearTimeout(deadline);
        socket.destroy();
        if (error) reject(error);
        else resolve(result!);
      };
      const deadline = setTimeout(
        () => finish(new ProcessingError("scanner_timeout", true)),
        timeoutMs ?? policy.scanTimeoutMs,
      );
      socket.on("error", () =>
        finish(new ProcessingError("scanner_unavailable", true)),
      );
      socket.on("end", () =>
        finish(new ProcessingError("scanner_response_incomplete", true)),
      );
      socket.on("data", (chunk: Buffer) => {
        if (response.length + chunk.length > 4096) {
          finish(new ProcessingError("scanner_response_invalid", true));
          return;
        }
        response = Buffer.concat([response, chunk]);
        const end = response.indexOf(0);
        if (end >= 0)
          finish(undefined, response.subarray(0, end).toString("utf8").trim());
      });
      socket.on("connect", () => {
        socket.write(`z${command}\0`);
        if (!bytes) return;
        // One bounded image per connection. Chunk lengths use network order.
        for (let offset = 0; offset < bytes.length; offset += 65536) {
          const chunk = bytes.subarray(offset, offset + 65536);
          const header = Buffer.alloc(4);
          header.writeUInt32BE(chunk.length);
          socket.write(header);
          socket.write(chunk);
        }
        socket.write(Buffer.alloc(4));
      });
    });
  }

  async scan(bytes: Buffer): Promise<string> {
    if (bytes.length > processingPolicy().maxBytes)
      throw new ProcessingError("upload_too_large");
    const version = await this.exchange("VERSION");
    if (!version.startsWith("ClamAV "))
      throw new ProcessingError("scanner_version_invalid", true);
    this.observe(version);
    const result = await this.exchange("INSTREAM", bytes);
    if (result === "stream: OK") return version;
    if (/^stream: Heuristics\.Limits\.Exceeded.* FOUND$/.test(result)) {
      throw new ProcessingError("scanner_limit_exceeded");
    }
    if (/^stream: .+ FOUND$/.test(result))
      throw new ProcessingError("scanner_infected", false, true);
    // Includes scan-limit and parser errors. Never interpret an unknown result
    // or daemon failure as a CLEAN verdict.
    throw new ProcessingError("scanner_scan_failed", true);
  }

  async checkAvailability(): Promise<void> {
    try {
      const version = await this.exchange(
        "VERSION",
        undefined,
        Math.min(processingPolicy().scanTimeoutMs, 2000),
      );
      if (!version.startsWith("ClamAV "))
        throw new ProcessingError("scanner_version_invalid", true);
      this.observe(version);
    } catch (error) {
      this.observe(null);
      throw error;
    }
  }
}
