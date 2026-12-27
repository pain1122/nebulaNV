import { createServer, type Server, type Socket } from "node:net";
import { Logger } from "@nestjs/common";
import { ClamavScanner } from "../src/processing/clamav-scanner";

describe("ClamAV INSTREAM adapter", () => {
  let server: Server;
  let sockets: Set<Socket>;
  let previousHost: string | undefined;
  let previousPort: string | undefined;
  let previousTimeout: string | undefined;
  let received: Buffer[];
  let scanReply: string;
  let versionReply: string;
  let interruptNextScan: boolean;
  let previousMode: string | undefined;
  let warningLog: jest.SpyInstance;

  beforeEach(async () => {
    previousHost = process.env.MEDIA_SCANNER_HOST;
    previousPort = process.env.MEDIA_SCANNER_PORT;
    previousTimeout = process.env.MEDIA_SCANNER_TIMEOUT_MS;
    sockets = new Set();
    received = [];
    scanReply = "stream: OK";
    versionReply = "ClamAV test/123";
    interruptNextScan = false;
    previousMode = process.env.CLAMAV_UPDATE_MODE;
    process.env.CLAMAV_UPDATE_MODE = "automatic";
    warningLog = jest
      .spyOn(Logger.prototype, "warn")
      .mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, "log").mockImplementation(() => undefined);
    server = createServer((socket) => {
      sockets.add(socket);
      socket.on("close", () => sockets.delete(socket));
      let input = Buffer.alloc(0);
      socket.on("data", (chunk: Buffer) => {
        input = Buffer.concat([input, chunk]);
        const end = input.indexOf(0);
        if (end < 0) return;
        const command = input.subarray(0, end).toString();
        if (command === "zVERSION") {
          if (versionReply !== "TIMEOUT") socket.end(versionReply + "\0");
          return;
        }
        if (command !== "zINSTREAM") return;
        let offset = end + 1;
        const chunks: Buffer[] = [];
        while (offset + 4 <= input.length) {
          const size = input.readUInt32BE(offset);
          offset += 4;
          if (size === 0) {
            received.push(Buffer.concat(chunks));
            if (scanReply === "TIMEOUT") return;
            // Deliberately fragment the daemon response across socket writes.
            socket.write(scanReply.slice(0, 4));
            socket.end(`${scanReply.slice(4)}\0`);
            return;
          }
          if (offset + size > input.length) return;
          chunks.push(input.subarray(offset, offset + size));
          if (interruptNextScan) {
            interruptNextScan = false;
            socket.removeAllListeners("data");
            socket.end();
            return;
          }
          offset += size;
        }
      });
    });
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("test_server_address");
    process.env.MEDIA_SCANNER_HOST = "127.0.0.1";
    process.env.MEDIA_SCANNER_PORT = String(address.port);
    process.env.MEDIA_SCANNER_TIMEOUT_MS = "1000";
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    if (previousMode === undefined) delete process.env.CLAMAV_UPDATE_MODE;
    else process.env.CLAMAV_UPDATE_MODE = previousMode;
    for (const socket of sockets) socket.destroy();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    for (const [key, value] of Object.entries({
      MEDIA_SCANNER_HOST: previousHost,
      MEDIA_SCANNER_PORT: previousPort,
      MEDIA_SCANNER_TIMEOUT_MS: previousTimeout,
    })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it("streams the complete bytes with network-order chunk framing and requires OK", async () => {
    const bytes = Buffer.alloc(150_000, 42);
    await expect(new ClamavScanner().scan(bytes)).resolves.toBe(
      "ClamAV test/123",
    );
    expect(received).toEqual([bytes]);
  });

  it("marks an interrupted stream retryable and sends the full file on the next scan", async () => {
    const bytes = Buffer.alloc(150_000, 42);
    const scanner = new ClamavScanner();
    interruptNextScan = true;

    await expect(scanner.scan(bytes)).rejects.toMatchObject({
      code: "scanner_response_incomplete",
      retryable: true,
    });
    expect(received).toEqual([]);

    await expect(scanner.scan(bytes)).resolves.toBe(versionReply);
    expect(received).toEqual([bytes]);
  });

  it.each([
    ["stream: Eicar-Test-Signature FOUND", "scanner_infected"],
    [
      "stream: Heuristics.Limits.Exceeded.MaxFileSize FOUND",
      "scanner_limit_exceeded",
    ],
    ["INSTREAM size limit exceeded. ERROR", "scanner_scan_failed"],
    ["UNKNOWN COMMAND", "scanner_scan_failed"],
  ])("denies infected/error/ambiguous responses: %s", async (reply, code) => {
    scanReply = reply;
    await expect(
      new ClamavScanner().scan(Buffer.from("payload")),
    ).rejects.toThrow(code);
  });

  it("times out instead of approving a silent scanner", async () => {
    scanReply = "TIMEOUT";
    process.env.MEDIA_SCANNER_TIMEOUT_MS = "100";
    await expect(
      new ClamavScanner().scan(Buffer.from("payload")),
    ).rejects.toThrow("scanner_timeout");
  });

  it("reports stale signatures but continues the existing validated scan path", async () => {
    versionReply = "ClamAV 1.4.6/28145/Tue Oct  6 06:26:12 2026";
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2026-10-13T06:26:12Z"));
    const scanner = new ClamavScanner();
    await expect(scanner.scan(Buffer.from("benign"))).resolves.toBe(
      versionReply,
    );
    expect(scanner.getMaintenanceStatus()).toMatchObject({
      availability: "available",
      dailyVersion: 28145,
      maintenanceAccepted: false,
      integrity: "not_verified",
      diskLoadedAgreement: "not_verified",
      freshness: {
        status: "stale",
        degraded: true,
        signatureAgeSeconds: 604800,
        offlineMaintenance: null,
      },
    });
  });

  it("emits an offline due reminder at day six without certifying updater ownership", async () => {
    process.env.CLAMAV_UPDATE_MODE = "offline";
    versionReply = "ClamAV 1.4.6/28145/Tue Oct  6 06:26:12 2026";
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2026-10-12T06:26:12Z"));
    const scanner = new ClamavScanner();
    await scanner.checkAvailability();
    expect(scanner.getMaintenanceStatus()).toMatchObject({
      updateOwnership: "not_verified",
      freshness: {
        status: "current",
        offlineMaintenance: { due: true, history: "missing" },
      },
    });
    expect(warningLog).toHaveBeenCalledTimes(1);
    await scanner.checkAvailability();
    expect(warningLog).toHaveBeenCalledTimes(1);
  });

  it("does not silently treat failed probes or old observations as availability", async () => {
    versionReply = "ClamAV 1.4.6/28145/Tue Oct  6 06:26:12 2026";
    const scanner = new ClamavScanner();
    await scanner.checkAvailability();
    expect(scanner.getMaintenanceStatus(Date.now() + 61000).availability).toBe(
      "unknown",
    );
    versionReply = "TIMEOUT";
    process.env.MEDIA_SCANNER_TIMEOUT_MS = "100";
    await expect(scanner.checkAvailability()).rejects.toThrow(
      "scanner_timeout",
    );
    expect(scanner.getMaintenanceStatus()).toMatchObject({
      availability: "unavailable",
      maintenanceAccepted: false,
    });
  });
});
