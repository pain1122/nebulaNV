import { Controller, Get } from "@nestjs/common";
import { type HealthProbe, StandardHealthController } from "@packages/config";
import { OperationalHealth, S2SReplayStore } from "@nebula/grpc-auth";
import { PrismaService } from "./prisma.service";
import { MediaService } from "./media.service";
import { ClamavScanner } from "./processing/clamav-scanner";

@OperationalHealth()
@Controller("health")
export class HealthController extends StandardHealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaService: MediaService,
    private readonly replayStore: S2SReplayStore,
    private readonly scanner: ClamavScanner,
  ) {
    super("media-service");
  }

  @Get()
  override async readiness() {
    return {
      ...(await super.readiness()),
      scannerMaintenance: this.scanner.getMaintenanceStatus(),
    };
  }

  @Get("ready")
  override async readinessExplicit() {
    return {
      ...(await super.readinessExplicit()),
      scannerMaintenance: this.scanner.getMaintenanceStatus(),
    };
  }

  protected readinessProbes(): readonly HealthProbe[] {
    return [
      {
        name: "database",
        check: async () => {
          await this.prisma.$queryRaw`SELECT 1`;
        },
      },
      {
        name: "storage",
        check: async () =>
          (await this.mediaService.checkStorageHealth()).status,
      },
      {
        name: "processingSchema",
        check: async () => {
          // Scanner availability gates new approval, not already-approved
          // delivery. Its container health is checked independently.
          await this.prisma.$queryRaw`SELECT 1 FROM "MediaProcessingJob"
            LEFT JOIN "MediaVerifiedSource" ON FALSE
            LEFT JOIN "MediaObjectCleanup" ON FALSE
            LEFT JOIN "MediaDerivativeGeneration" ON FALSE
            LEFT JOIN "MediaDerivativeState" ON FALSE
            LEFT JOIN "MediaDerivative" ON FALSE LIMIT 0`;
        },
      },
      {
        name: "metadataSchema",
        check: async () => {
          await this.prisma
            .$queryRaw`SELECT "title", "defaultAlt", "metadataVersion" FROM "Media" LIMIT 0`;
        },
      },
      {
        name: "s2sReplay",
        check: () => this.replayStore.checkReadiness(),
      },
    ];
  }
}
