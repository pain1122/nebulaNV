import { ConfigService } from "@nestjs/config";
import { Test, type TestingModule } from "@nestjs/testing";
import {
  ApplicationRegistryConfigurationError,
  applicationRegistryProvider,
} from "../src/application/application-registry";
import { GatewayReadinessService } from "../src/gateway-readiness.service";
import { GatewayAuthController } from "../src/auth/gateway-auth.controller";
import { GatewayUserController } from "../src/user/gateway-user.controller";
import { GatewaySettingsController } from "../src/settings/gateway-settings.controller";
import { GatewayProductController } from "../src/product/gateway-product.controller";
import { GatewayBlogController } from "../src/blog/gateway-blog.controller";
import { GatewayProductTaxonomyController } from "../src/taxonomy/gateway-product-taxonomy.controller";
import { GatewayBlogTaxonomyController } from "../src/taxonomy/gateway-blog-taxonomy.controller";
import { GatewayOrderController } from "../src/order/gateway-order.controller";
import { GatewayMediaPublicController } from "../src/media/gateway-media-public.controller";
import { GatewayMediaProtectedController } from "../src/media/gateway-media-protected.controller";
import { GatewayMediaStrictController } from "../src/media/gateway-media-strict.controller";
import { GatewayMediaOwnedController } from "../src/media/gateway-media-owned.controller";
import { GatewayMediaRenderController } from "../src/media/gateway-media-render.controller";
import { GatewayMediaAdminController } from "../src/media/gateway-media-admin.controller";
import {
  TEST_APPLICATION_REGISTRY_JSON,
  TEST_GATEWAY_GRPC_TARGETS,
  TEST_GATEWAY_OUTBOUND_KEYS,
  TEST_MEDIA_RENDER_HTTP_URL,
} from "./application-fixture";

describe("gateway application module", () => {
  let moduleRef: TestingModule;
  let AppModule: typeof import("../src/app.module").AppModule;
  let GATEWAY_HTTP_CONTROLLERS: typeof import("../src/app.module").GATEWAY_HTTP_CONTROLLERS;
  let bootstrap: typeof import("../src/main").bootstrap;
  let assertGatewayStartupConfiguration: typeof import("../src/main").assertGatewayStartupConfiguration;
  const originalRegistry = process.env.GATEWAY_APPLICATION_REGISTRY_JSON;
  const originalGatewayKeys = process.env.GATEWAY_OUTBOUND_KEYS;
  const originalGatewayRedisUrl = process.env.GATEWAY_REDIS_URL;
  const originalMediaRenderUrl = process.env.MEDIA_RENDER_HTTP_URL;
  const originalGrpcTargets = Object.fromEntries(
    Object.keys(TEST_GATEWAY_GRPC_TARGETS).map((name) => [
      name,
      process.env[name],
    ]),
  );

  beforeAll(async () => {
    process.env.GATEWAY_APPLICATION_REGISTRY_JSON =
      TEST_APPLICATION_REGISTRY_JSON;
    process.env.GATEWAY_OUTBOUND_KEYS = TEST_GATEWAY_OUTBOUND_KEYS;
    process.env.GATEWAY_REDIS_URL = "redis://127.0.0.1:6379/0";
    process.env.MEDIA_RENDER_HTTP_URL = TEST_MEDIA_RENDER_HTTP_URL;
    Object.assign(process.env, TEST_GATEWAY_GRPC_TARGETS);
    ({ AppModule, GATEWAY_HTTP_CONTROLLERS } =
      jest.requireActual<typeof import("../src/app.module")>(
        "../src/app.module",
      ));
    ({ bootstrap, assertGatewayStartupConfiguration } =
      jest.requireActual<typeof import("../src/main")>("../src/main"));
  });

  afterEach(async () => {
    await moduleRef?.close();
  });

  afterAll(() => {
    if (originalRegistry === undefined) {
      delete process.env.GATEWAY_APPLICATION_REGISTRY_JSON;
    } else {
      process.env.GATEWAY_APPLICATION_REGISTRY_JSON = originalRegistry;
    }
    if (originalGatewayKeys === undefined) {
      delete process.env.GATEWAY_OUTBOUND_KEYS;
    } else {
      process.env.GATEWAY_OUTBOUND_KEYS = originalGatewayKeys;
    }
    if (originalGatewayRedisUrl === undefined) {
      delete process.env.GATEWAY_REDIS_URL;
    } else {
      process.env.GATEWAY_REDIS_URL = originalGatewayRedisUrl;
    }
    for (const [name, value] of Object.entries(originalGrpcTargets)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    if (originalMediaRenderUrl === undefined) {
      delete process.env.MEDIA_RENDER_HTTP_URL;
    } else {
      process.env.MEDIA_RENDER_HTTP_URL = originalMediaRenderUrl;
    }
  });

  it("boots its dependency-free foundation with validated defaults", async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    expect(moduleRef.get(ConfigService).get("GATEWAY_JSON_LIMIT_BYTES")).toBe(
      262_144,
    );
    expect(moduleRef.get(GatewayReadinessService).probes()).toHaveLength(4);
    expect(GATEWAY_HTTP_CONTROLLERS).toEqual([
      GatewayAuthController,
      GatewayUserController,
      GatewaySettingsController,
      GatewayProductController,
      GatewayBlogController,
      GatewayProductTaxonomyController,
      GatewayBlogTaxonomyController,
      GatewayOrderController,
      GatewayMediaPublicController,
      GatewayMediaProtectedController,
      GatewayMediaStrictController,
      GatewayMediaOwnedController,
      GatewayMediaRenderController,
      GatewayMediaAdminController,
    ]);
    const { GATEWAY_GRPC_CLIENT_TARGETS } = jest.requireActual<
      typeof import("../src/downstream/gateway-grpc-clients.module")
    >("../src/downstream/gateway-grpc-clients.module");
    expect(GATEWAY_GRPC_CLIENT_TARGETS).toHaveLength(8);
    expect(GATEWAY_GRPC_CLIENT_TARGETS.map((target) => target.envName)).toEqual(
      Object.keys(TEST_GATEWAY_GRPC_TARGETS),
    );
  });

  it("exports the real bootstrap without starting a listener when imported", () => {
    expect(bootstrap).toEqual(expect.any(Function));
  });

  it("repeats outbound trust validation before opening the listener", () => {
    expect(() => assertGatewayStartupConfiguration()).not.toThrow();

    delete process.env.GATEWAY_OUTBOUND_KEYS;
    expect(() => assertGatewayStartupConfiguration()).toThrow(
      "GATEWAY_OUTBOUND_KEYS_missing_targets",
    );
    process.env.GATEWAY_OUTBOUND_KEYS = TEST_GATEWAY_OUTBOUND_KEYS;
  });

  it("fails startup when the required registry cannot be parsed", async () => {
    await expect(
      Test.createTestingModule({
        providers: [
          {
            provide: ConfigService,
            useValue: {
              getOrThrow: (name: string): string =>
                name === "NODE_ENV" ? "test" : "not-json",
            },
          },
          applicationRegistryProvider,
        ],
      }).compile(),
    ).rejects.toThrow(ApplicationRegistryConfigurationError);
  });
});
