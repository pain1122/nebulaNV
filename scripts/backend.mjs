import {
  copyFileSync,
  cpSync,
  createReadStream,
  createWriteStream,
  existsSync,
  lstatSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import console from "node:console";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import path from "node:path";
import process from "node:process";
import { tmpdir } from "node:os";
import { performance } from "node:perf_hooks";
import { setTimeout } from "node:timers";
import { pipeline } from "node:stream/promises";
import { fileURLToPath, URL } from "node:url";

const scriptPath = fileURLToPath(import.meta.url);
export const repositoryRoot = path.resolve(path.dirname(scriptPath), "..");

const REQUIRED_STRING_FIELDS = [
  "name",
  "packageName",
  "directory",
  "dockerService",
  "defaultImage",
  "moduleFile",
  "transport",
];

const BACKEND_TRANSPORTS = new Set(["http", "http-grpc"]);

export const PRISMA_OPERATIONS = Object.freeze({
  generate: [
    "exec",
    "prisma",
    "generate",
    "--schema",
    "./prisma/schema.prisma",
  ],
  "migrate-dev": [
    "exec",
    "prisma",
    "migrate",
    "dev",
    "--schema",
    "./prisma/schema.prisma",
  ],
  "migrate-deploy": [
    "exec",
    "prisma",
    "migrate",
    "deploy",
    "--schema",
    "./prisma/schema.prisma",
  ],
  "migrate-status": [
    "exec",
    "prisma",
    "migrate",
    "status",
    "--schema",
    "./prisma/schema.prisma",
  ],
  push: ["exec", "prisma", "db", "push", "--schema", "./prisma/schema.prisma"],
  seed: ["run", "db:seed"],
});

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function loadBackendServices(root = repositoryRoot) {
  const manifestPath = path.join(root, "package.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const configured = manifest?.nebula?.backendServices;

  if (!Array.isArray(configured) || configured.length === 0) {
    throw new Error("backend_inventory_missing");
  }

  const names = new Set();
  const packages = new Set();
  const ports = new Set();

  return Object.freeze(
    configured.map((service, index) => {
      if (!isRecord(service)) {
        throw new Error(`backend_inventory_entry_${index}_invalid`);
      }

      for (const field of REQUIRED_STRING_FIELDS) {
        if (typeof service[field] !== "string" || !service[field].trim()) {
          throw new Error(`backend_inventory_${index}_${field}_invalid`);
        }
      }

      if (service.database !== null && typeof service.database !== "string") {
        throw new Error(`backend_inventory_${index}_database_invalid`);
      }
      if (!BACKEND_TRANSPORTS.has(service.transport)) {
        throw new Error(`backend_inventory_${index}_transport_invalid`);
      }
      if (typeof service.compose !== "boolean") {
        throw new Error(`backend_inventory_${index}_compose_invalid`);
      }
      if (!Number.isInteger(service.httpPort)) {
        throw new Error(`backend_inventory_${index}_http_port_invalid`);
      }
      if (
        service.transport === "http-grpc" &&
        !Number.isInteger(service.grpcPort)
      ) {
        throw new Error(`backend_inventory_${index}_grpc_port_invalid`);
      }
      if (service.transport === "http" && service.grpcPort !== undefined) {
        throw new Error(`backend_inventory_${index}_grpc_port_forbidden`);
      }
      if (names.has(service.name) || packages.has(service.packageName)) {
        throw new Error(`backend_inventory_${index}_identity_duplicate`);
      }
      if (
        ports.has(service.httpPort) ||
        (service.grpcPort !== undefined && ports.has(service.grpcPort))
      ) {
        throw new Error(`backend_inventory_${index}_port_duplicate`);
      }

      names.add(service.name);
      packages.add(service.packageName);
      ports.add(service.httpPort);
      if (service.grpcPort !== undefined) ports.add(service.grpcPort);

      return Object.freeze({ ...service });
    }),
  );
}

export const backendServices = loadBackendServices();
export const hybridServices = Object.freeze(
  backendServices.filter((service) => service.transport === "http-grpc"),
);
export const prismaServices = Object.freeze(
  backendServices.filter((service) => service.database !== null),
);
export const composeServices = Object.freeze(
  backendServices.filter((service) => service.compose),
);

const operatorRealmAuthDatabase = Object.freeze({
  name: "operator-realm-auth-service",
  database: "nebula_realm_auth_operator",
  dockerService: "operator-realm-auth-service",
});

// The operator Realm Auth deployment shares the package and image used by the
// default deployment, so it is not a second build/migration inventory entry.
// It is, however, a distinct durable database and runtime for maintenance.
export const maintenanceDatabaseServices = Object.freeze([
  ...prismaServices,
  operatorRealmAuthDatabase,
]);

const maintenanceDockerServices = Object.freeze([
  ...composeServices.map((service) => service.dockerService),
  operatorRealmAuthDatabase.dockerService,
]);

export const SECURITY_REPORT_DIRECTORY = path.join(
  repositoryRoot,
  ".security-reports",
);

export const CI_EVIDENCE_DIRECTORY = path.join(repositoryRoot, ".ci-evidence");

export const TRIVY_DB_REPOSITORIES = Object.freeze([
  "aquasec/trivy-db:2",
  "ghcr.io/aquasecurity/trivy-db:2",
]);

export const TRIVY_SOURCE_SKIP_DIRECTORIES = Object.freeze([
  ".git",
  "**/.git",
  ".next",
  "**/.next",
  ".nebula-backups",
  ".nebula-storage",
  ".ci-evidence",
  ".security-reports",
  "apps/web",
  "build",
  "**/build",
  "coverage",
  "**/coverage",
  "dist",
  "**/dist",
  "generated",
  "**/generated",
  "node_modules",
  "**/node_modules",
  "vendor",
  "**/vendor",
]);

export const TRIVY_SOURCE_SKIP_FILES = Object.freeze([
  ".env",
  "**/.env",
  ".env.local",
  "**/.env.local",
  "deploy/.env.production",
]);

export const DEMO_BLOG_POST = Object.freeze({
  slug: "welcome-to-nebulanv",
  title: "Welcome to NebulaNV",
});

function pnpmInvocation(env = process.env) {
  const pnpmCli = env.npm_execpath;
  if (!pnpmCli) {
    throw new Error("pnpm_cli_unavailable_run_through_pnpm");
  }
  return { command: process.execPath, prefixArgs: [pnpmCli] };
}

const SENSITIVE_ENV_NAME_PATTERN =
  /(?:PASS(?:WORD)?|SECRET|TOKEN|DATABASE_URL|SHADOW_DATABASE_URL)$/i;

export function sanitizeOutput(value, env = process.env) {
  let output = String(value ?? "");
  output = output.replace(
    /postgres(?:ql)?:\/\/[^\s:@/]+:[^\s@/]+@/gi,
    "postgresql://[REDACTED]@",
  );

  for (const [name, secret] of Object.entries(env)) {
    if (
      !SENSITIVE_ENV_NAME_PATTERN.test(name) ||
      typeof secret !== "string" ||
      secret.length < 4
    ) {
      continue;
    }
    output = output.split(secret).join("[REDACTED]");
  }

  return output;
}

function evidenceRedactionEnvironment(env = process.env) {
  const redactionEnv = { ...env };
  const files = [
    ".env",
    "deploy/.env.production",
    ...backendServices.map((service) => `${service.directory}/.env`),
  ];
  let index = 0;

  for (const file of files) {
    const filePath = path.join(repositoryRoot, file);
    if (!existsSync(filePath)) continue;
    for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
      const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
      if (!match || !SENSITIVE_ENV_NAME_PATTERN.test(match[1])) continue;
      let secret = match[2].trim();
      if (
        secret.length >= 2 &&
        ((secret.startsWith('"') && secret.endsWith('"')) ||
          (secret.startsWith("'") && secret.endsWith("'")))
      ) {
        secret = secret.slice(1, -1);
      }
      if (secret.length < 4 || secret.startsWith("${")) continue;
      redactionEnv[`EVIDENCE_${index}_SECRET`] = secret;
      index += 1;
    }
  }

  return redactionEnv;
}

function demoServiceUrl(serviceName, variableName, env) {
  const service = backendServices.find((entry) => entry.name === serviceName);
  if (!service) throw new Error(`demo_seed_${serviceName}_inventory_missing`);

  const configured = env[variableName];
  const value =
    typeof configured === "string" && configured.trim()
      ? configured.trim()
      : `http://127.0.0.1:${service.httpPort}`;

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`demo_seed_${serviceName}_url_invalid`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`demo_seed_${serviceName}_url_invalid`);
  }

  return value.replace(/\/+$/, "");
}

async function requestDemoJson(
  label,
  url,
  { method = "GET", body, accessToken, acceptedStatuses, fetchImpl },
) {
  let response;
  try {
    response = await fetchImpl(url, {
      method,
      headers: {
        accept: "application/json",
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error(`demo_seed_${label}_request_failed`);
  }

  const allowed = acceptedStatuses ?? [200, 201];
  if (!allowed.includes(response.status)) {
    throw new Error(`demo_seed_${label}_http_${response.status}`);
  }
  if (response.status === 404 || response.status === 204) {
    return { status: response.status, data: null };
  }

  try {
    return { status: response.status, data: await response.json() };
  } catch {
    throw new Error(`demo_seed_${label}_invalid_json`);
  }
}

export async function seedBackendDemo({
  env = process.env,
  fetchImpl = globalThis.fetch,
  logger = console,
  executePnpm = runPnpm,
} = {}) {
  if (
    String(env.NODE_ENV ?? "development")
      .trim()
      .toLowerCase() === "production"
  ) {
    throw new Error("development_demo_seed_refused_in_production");
  }
  if (typeof fetchImpl !== "function") {
    throw new Error("demo_seed_fetch_unavailable");
  }

  const authUrl = demoServiceUrl("auth-service", "AUTH_HTTP_URL", env);
  const blogUrl = demoServiceUrl("blog-service", "BLOG_HTTP_URL", env);
  const identifier = env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const password = env.SEED_ADMIN_PASS ?? "Admin123!";

  const showcase = executePnpm(["run", "demo:d1:seed"], { env });
  if (showcase.status !== 0) {
    throw new Error(`d1_demo_seed_failed_exit_${showcase.status ?? "unknown"}`);
  }
  logger.log("[backend] demo seed: product=d1-showcase");

  const login = await requestDemoJson("auth_login", `${authUrl}/auth/login`, {
    method: "POST",
    body: { identifier, password },
    acceptedStatuses: [200],
    fetchImpl,
  });
  const accessToken = isRecord(login.data) ? login.data.accessToken : undefined;
  if (typeof accessToken !== "string" || !accessToken) {
    throw new Error("demo_seed_auth_login_invalid_response");
  }

  const blogLookup = await requestDemoJson(
    "blog_lookup",
    `${blogUrl}/blog/posts/${encodeURIComponent(DEMO_BLOG_POST.slug)}`,
    { acceptedStatuses: [200, 404], fetchImpl },
  );
  const existingBlogPost = blogLookup.status === 200;

  if (!existingBlogPost) {
    await requestDemoJson("blog_create", `${blogUrl}/blog/posts`, {
      method: "POST",
      accessToken,
      body: {
        data: {
          slug: DEMO_BLOG_POST.slug,
          title: DEMO_BLOG_POST.title,
          body: "NebulaNV local development content created through blog-service.",
          excerpt: "Stable local development blog post.",
          status: "PUBLISHED",
          tags: ["demo"],
          categories: ["general"],
        },
      },
      acceptedStatuses: [201],
      fetchImpl,
    });
  }
  logger.log(
    `[backend] demo seed: blog=${existingBlogPost ? "existing" : "created"}`,
  );

  return {
    product: "d1-showcase",
    blog: existingBlogPost ? "existing" : "created",
  };
}

function writeCaptured(stream, value, env) {
  const sanitized = sanitizeOutput(value, env);
  if (sanitized) stream.write(sanitized);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? repositoryRoot,
    env: options.env ?? process.env,
    input: options.input,
    encoding: options.capture ? "utf8" : undefined,
    maxBuffer: options.capture ? 64 * 1024 * 1024 : undefined,
    stdio: options.capture ? "pipe" : "inherit",
  });

  if (options.capture && options.emitCaptured !== false) {
    writeCaptured(process.stdout, result.stdout, options.env ?? process.env);
    writeCaptured(process.stderr, result.stderr, options.env ?? process.env);
  }
  if (result.error) throw result.error;
  return result;
}

function runPnpm(args, options = {}) {
  const invocation = pnpmInvocation(options.env);
  return run(invocation.command, [...invocation.prefixArgs, ...args], options);
}

async function runBinary(command, args, options = {}) {
  const child = spawn(command, args, {
    cwd: options.cwd ?? repositoryRoot,
    env: options.env ?? process.env,
    stdio: ["pipe", "pipe", "pipe"],
  });
  let stderr = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => {
    if (stderr.length < 16_384) stderr += chunk;
  });

  const close = new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("close", (status, signal) => resolve({ status, signal }));
  });
  const streams = [];

  if (options.inputPath) {
    streams.push(pipeline(createReadStream(options.inputPath), child.stdin));
  } else {
    child.stdin.end();
  }
  if (options.outputPath) {
    streams.push(
      pipeline(
        child.stdout,
        createWriteStream(options.outputPath, { flags: "wx" }),
      ),
    );
  } else {
    child.stdout.resume();
  }

  let result;
  try {
    [result] = await Promise.all([close, ...streams]);
  } catch (error) {
    child.kill();
    throw error;
  }

  return { ...result, stderr: sanitizeOutput(stderr, options.env) };
}

export function buildPrismaArgs(operation, service) {
  const operationArgs = PRISMA_OPERATIONS[operation];
  if (!operationArgs) throw new Error(`unknown_prisma_operation_${operation}`);
  if (!service?.packageName || service.database === null) {
    throw new Error("prisma_service_invalid");
  }
  return ["--filter", service.packageName, ...operationArgs];
}

export function runPrismaOperation(
  operation,
  {
    services = prismaServices,
    env = process.env,
    environmentFor = () => env,
    execute = runPnpm,
    logger = console,
  } = {},
) {
  if (!PRISMA_OPERATIONS[operation]) {
    throw new Error(`unknown_prisma_operation_${operation}`);
  }

  for (const service of services) {
    const serviceEnv = environmentFor(service);
    logger.log(
      `[backend] prisma ${operation}: ${service.name} (${service.database})`,
    );
    let result;
    try {
      result = execute(buildPrismaArgs(operation, service), {
        env: serviceEnv,
        capture: operation !== "migrate-dev",
      });
    } catch {
      throw new Error(
        `prisma_${operation}_${service.name}_${service.database}_failed_to_start`,
      );
    }

    if (result.status !== 0) {
      throw new Error(
        `prisma_${operation}_${service.name}_${service.database}_failed_exit_${result.status ?? "unknown"}`,
      );
    }
  }
}

function ensureExample(target, example) {
  const targetPath = path.resolve(repositoryRoot, target);
  const examplePath = path.resolve(repositoryRoot, example);
  if (existsSync(targetPath)) return;
  if (!existsSync(examplePath)) {
    throw new Error(`missing_environment_example_${example}`);
  }
  copyFileSync(examplePath, targetPath);
}

function databaseEnv(database, env = process.env) {
  return {
    ...env,
    DATABASE_URL: `postgresql://postgres:postgres@127.0.0.1:15432/${database}?schema=public`,
    SHADOW_DATABASE_URL: `postgresql://postgres:postgres@127.0.0.1:15432/postgres?schema=${database}_shadow`,
  };
}

export function prepareLocalDatabases({
  env = process.env,
  executePnpm = runPnpm,
  executeDocker = run,
  logger = console,
  platform = process.platform,
} = {}) {
  if (env.NODE_ENV === "production") {
    throw new Error("local_database_preparation_refused_in_production");
  }
  // Fail clearly before any work if invoked outside a pnpm lifecycle.
  if (executePnpm === runPnpm) pnpmInvocation(env);
  for (const operation of ["migrate-deploy", "migrate-status", "seed"]) {
    runPrismaOperation(operation, {
      env,
      environmentFor: (service) => databaseEnv(service.database, env),
      execute: executePnpm,
      logger,
    });
  }
  // Fresh tables inherit default grants. Reapply the existing table-specific
  // restrictions now that Prisma's migration-history table exists.
  for (const service of ["tenant-authority-db-init", "realm-auth-db-init"]) {
    runCompose(["run", "-T", "--rm", "--no-deps", "--pull", "never", service], {
      label: `post-migration-${service}`,
      env,
      execute: executeDocker,
      platform,
    });
  }
}

const DATABASE_NAME_PATTERN = /^[a-z][a-z0-9_]{0,62}$/;

function assertDatabaseName(database) {
  if (!DATABASE_NAME_PATTERN.test(database)) {
    throw new Error("local_database_name_invalid");
  }
  return database;
}

function dockerExecutable(platform = process.platform) {
  return platform === "win32" ? "docker.exe" : "docker";
}

function runCompose(
  args,
  {
    label,
    env = process.env,
    execute = run,
    platform = process.platform,
    ...options
  } = {},
) {
  const result = execute(dockerExecutable(platform), ["compose", ...args], {
    env,
    ...options,
  });
  if (result.status !== 0) {
    throw new Error(
      `docker_compose_${label ?? "command"}_failed_exit_${result.status ?? "unknown"}`,
    );
  }
  return result;
}

function runPostgresTool(
  args,
  {
    label,
    env = process.env,
    execute = run,
    emitCaptured = true,
    input,
    platform = process.platform,
  } = {},
) {
  const result = execute(
    dockerExecutable(platform),
    ["compose", "exec", "-T", "postgres", ...args],
    { env, capture: true, emitCaptured, input },
  );
  if (result.status !== 0) {
    // Preserve a closed SQL reason code without echoing SQL, rows, or credentials.
    const reason = String(result.stderr ?? "").match(
      /ERROR:\s+([a-z][a-z0-9_]*)(?=[:\s]|$)/,
    )?.[1];
    throw new Error(
      `local_postgres_${label ?? "command"}_failed_exit_${result.status ?? "unknown"}${reason ? `_${reason}` : ""}`,
    );
  }
  return result;
}

function disposableDatabaseName(database, runId) {
  const safeId = String(runId)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 12);
  if (!safeId) throw new Error("migration_verification_run_id_invalid");
  return assertDatabaseName(`${database}_verify_${safeId}`);
}

export function dropDisposableDatabase(database, options) {
  assertDatabaseName(database);
  if (!database.includes("_verify_")) {
    throw new Error("refused_to_drop_non_disposable_database");
  }
  runPostgresTool(
    ["dropdb", "--username", "postgres", "--if-exists", "--force", database],
    { ...options, label: `drop_${database}` },
  );
}

export function disposableMigrationServices(
  services = prismaServices,
  runId = randomUUID(),
) {
  return services.map((service) =>
    Object.freeze({
      ...service,
      database: disposableDatabaseName(service.database, runId),
    }),
  );
}

export function migrationVerificationServices(scope) {
  if (scope === undefined) return prismaServices;
  const scopedPackages = {
    "tenant-authority": "@nebula/tenant-authority-service",
    product: "@nebula/product-service",
    order: "@nebula/order-service",
    media: "@nebula/media-service",
    taxonomy: "@nebula/taxonomy-service",
    settings: "@nebula/settings-service",
    blog: "@nebula/blog-service",
    user: "@nebula/user-service",
    "realm-auth": "@nebula/realm-auth-service",
  };
  const packageName = scopedPackages[scope];
  if (packageName) {
    return prismaServices.filter(
      (service) => service.packageName === packageName,
    );
  }
  throw new Error(`migration_verification_scope_invalid_${scope}`);
}

export function runLocalDatabaseMigration(
  operation,
  scope,
  { env = process.env, execute = runPnpm, logger = console } = {},
) {
  if (!["migrate-deploy", "migrate-status"].includes(operation)) {
    throw new Error(`local_database_migration_operation_invalid_${operation}`);
  }
  if (!scope) throw new Error("local_database_migration_scope_required");
  if (
    String(env.NODE_ENV ?? "")
      .trim()
      .toLowerCase() === "production"
  ) {
    throw new Error("local_database_migration_requires_nonproduction");
  }
  const services = migrationVerificationServices(scope);
  if (services.length !== 1)
    throw new Error("local_database_migration_service_missing");
  // Package .env and inherited host URLs must not redirect Docker deployment.
  runPrismaOperation(operation, {
    services,
    env,
    execute,
    logger,
    environmentFor: (service) => databaseEnv(service.database, env),
  });
}

export function verifyTenantAuthorityRegistrationRecords(
  database,
  { env = process.env, executeDocker = run, platform = process.platform } = {},
) {
  const evidenceSql = readFileSync(
    path.join(
      repositoryRoot,
      "scripts",
      "db",
      "verify-tenant-authority-records.sql",
    ),
    "utf8",
  );
  runPostgresTool(
    [
      "psql",
      "--username",
      "postgres",
      "--dbname",
      assertDatabaseName(database),
      "--set=ON_ERROR_STOP=1",
      "--command",
      evidenceSql,
    ],
    {
      label: `authority_registration_records_${database}`,
      env,
      execute: executeDocker,
      platform,
    },
  );
}

export function verifyTenantAuthorityDefaultSeed(
  database,
  { env = process.env, executeDocker = run, platform = process.platform } = {},
) {
  const evidenceSql = readFileSync(
    path.join(
      repositoryRoot,
      "scripts",
      "db",
      "verify-tenant-authority-seed.sql",
    ),
    "utf8",
  );
  runPostgresTool(
    [
      "psql",
      "--username",
      "postgres",
      "--dbname",
      assertDatabaseName(database),
      "--set=ON_ERROR_STOP=1",
      "--command",
      evidenceSql,
    ],
    {
      label: `authority_default_seed_${database}`,
      env,
      execute: executeDocker,
      platform,
    },
  );
}

export function verifyProductInventoryContract(
  database,
  { env = process.env, executeDocker = run, platform = process.platform } = {},
) {
  const inventorySql = readFileSync(
    path.join(
      repositoryRoot,
      "scripts",
      "db",
      "verify-d1-product-inventory.sql",
    ),
    "utf8",
  );
  const variantsSql = readFileSync(
    path.join(
      repositoryRoot,
      "scripts",
      "db",
      "verify-d1-product-variants.sql",
    ),
    "utf8",
  );
  const referencesSql = readFileSync(
    path.join(
      repositoryRoot,
      "scripts",
      "db",
      "verify-d1-product-references.sql",
    ),
    "utf8",
  );
  runPostgresTool(
    [
      "psql",
      "--username",
      "postgres",
      "--dbname",
      assertDatabaseName(database),
      "--set=ON_ERROR_STOP=1",
      "--file=-",
    ],
    {
      label: `product_inventory_${database}`,
      env,
      execute: executeDocker,
      input: `${inventorySql}\n${variantsSql}\n${referencesSql}`,
      platform,
    },
  );
}

export function auditD1ProductReferences({
  database = "nebula_products",
  env = process.env,
  executeDocker = run,
  logger = console,
  platform = process.platform,
} = {}) {
  const sql = readFileSync(
    path.join(
      repositoryRoot,
      "scripts",
      "db",
      "audit-d1-product-references.sql",
    ),
    "utf8",
  );
  runPostgresTool(
    [
      "psql",
      "--username",
      "postgres",
      "--dbname",
      assertDatabaseName(database),
      "--set=ON_ERROR_STOP=1",
      "--file=-",
    ],
    {
      label: `d1_reference_audit_${database}`,
      env,
      execute: executeDocker,
      input: sql,
      platform,
    },
  );
  logger.log("[backend] D1 legacy reference audit complete; sample limit=100");
}

function runPackageScript(
  packageName,
  script,
  { args = [], env = process.env, execute = runPnpm, input } = {},
) {
  const result = execute(
    [
      "--silent",
      "--filter",
      packageName,
      "run",
      script,
      ...(args.length === 0 ? [] : ["--", ...args]),
    ],
    { env, capture: true, emitCaptured: false, input },
  );
  if (result.status !== 0) {
    writeCaptured(process.stdout, result.stdout, env);
    writeCaptured(process.stderr, result.stderr, env);
    throw new Error(
      `package_script_${packageName}_${script}_failed_exit_${result.status ?? "unknown"}`,
    );
  }
  return String(result.stdout ?? "").trim();
}

function capturedJson(value, label) {
  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`${label}_output_invalid_json`);
  }
}

function verifySqlFile(
  database,
  relativePath,
  { env = process.env, execute = run, platform = process.platform } = {},
) {
  const sql = readFileSync(path.join(repositoryRoot, relativePath), "utf8");
  runPostgresTool(
    [
      "psql",
      "--username",
      "postgres",
      "--dbname",
      assertDatabaseName(database),
      "--set=ON_ERROR_STOP=1",
      "--command",
      sql,
    ],
    {
      label: `evidence_${database}`,
      env,
      execute,
      platform,
    },
  );
}

const F4_R2_MIGRATION = "20260905000100_default_actor_backfill";
const F4_R2_DEFAULT_ACTOR_SERVICES = Object.freeze([
  Object.freeze({
    packageName: "@nebula/tenant-authority-service",
    fixture: "scripts/db/f4-r2-tenant-authority-fixture.sql",
    verification: "scripts/db/verify-f4-r2-tenant-authority.sql",
    before: [
      "20260824000100_authority_foundation",
      "20260825000100_authority_registration_records",
      "20260825000200_entitlement_scope_reference",
      "20260826000100_authority_registration_audit",
      "20260826000200_membership_authority_foundation",
      "20260901000100_identity_control_plane_unused",
    ],
  }),
  Object.freeze({
    packageName: "@nebula/media-service",
    fixture: "scripts/db/f4-r2-media-fixture.sql",
    verification: "scripts/db/verify-f4-r2-media.sql",
    before: [
      "20251220074224_init_media",
      "20260225135328_add_access_class",
      "20260610000100_add_public_library_metadata",
      "20260629000100_add_media_context_metadata",
    ],
  }),
  Object.freeze({
    packageName: "@nebula/order-service",
    fixture: "scripts/db/f4-r2-order-fixture.sql",
    verification: "scripts/db/verify-f4-r2-order.sql",
    before: ["20251119063447_init_order"],
  }),
  Object.freeze({
    packageName: "@nebula/product-service",
    fixture: "scripts/db/f4-r2-product-fixture.sql",
    verification: "scripts/db/verify-f4-r2-product.sql",
    before: [
      "20251002054925_e_tr",
      "20260720131500_drop_stale_product_category_fk",
    ],
  }),
]);

function f4R2MigrationPaths(service) {
  const migrationsRoot = path.join(
    repositoryRoot,
    service.directory,
    "prisma",
    "migrations",
  );
  const names = readdirSync(migrationsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const r2Index = names.indexOf(F4_R2_MIGRATION);
  if (r2Index < 0) {
    throw new Error(`f4_r2_migration_missing_${service.name}`);
  }
  const expected = F4_R2_DEFAULT_ACTOR_SERVICES.find(
    (entry) => entry.packageName === service.packageName,
  ).before;
  if (JSON.stringify(names.slice(0, r2Index)) !== JSON.stringify(expected)) {
    throw new Error(`f4_r2_pre_migration_set_changed_${service.name}`);
  }
  const migrationPath = (name) =>
    path.join(migrationsRoot, name, "migration.sql");
  return Object.freeze({
    before: Object.freeze(names.slice(0, r2Index).map(migrationPath)),
    r2: migrationPath(F4_R2_MIGRATION),
  });
}

function executeSqlText(
  database,
  sql,
  { env = process.env, execute = run, platform = process.platform, label } = {},
) {
  runPostgresTool(
    [
      "psql",
      "--username",
      "postgres",
      "--dbname",
      assertDatabaseName(database),
      "--set=ON_ERROR_STOP=1",
      "--file=-",
    ],
    {
      label: label ?? `sql_${database}`,
      env,
      execute,
      emitCaptured: false,
      input: sql,
      platform,
    },
  );
}

function executeSqlFile(database, relativePath, options) {
  executeSqlText(
    database,
    readFileSync(path.join(repositoryRoot, relativePath), "utf8"),
    options,
  );
}

function expectSqlTextFailure(
  database,
  sql,
  expectedMessage,
  {
    env = process.env,
    execute = run,
    failureLabel = "f4_r2",
    platform = process.platform,
  } = {},
) {
  const result = execute(
    dockerExecutable(platform),
    [
      "compose",
      "exec",
      "-T",
      "postgres",
      "psql",
      "--username",
      "postgres",
      "--dbname",
      assertDatabaseName(database),
      "--set=ON_ERROR_STOP=1",
      "--file=-",
    ],
    { env, capture: true, emitCaptured: false, input: sql },
  );
  const reportedError = String(result.stderr ?? "")
    .match(/\bERROR:\s+([^\r\n]+)/)?.[1]
    ?.trim();
  if (
    !Number.isInteger(result.status) ||
    result.status === 0 ||
    reportedError !== expectedMessage
  ) {
    throw new Error(
      `${failureLabel}_expected_failure_missing_${expectedMessage}`,
    );
  }
}

function applySqlMigrations(database, paths, options) {
  for (const migrationPath of paths) {
    executeSqlText(database, readFileSync(migrationPath, "utf8"), {
      ...options,
      label: `migration_${path.basename(path.dirname(migrationPath))}_${database}`,
    });
  }
}

export function verifyF4R2DefaultActors({
  env = process.env,
  executeDocker = run,
  executePnpm = runPnpm,
  logger = console,
  platform = process.platform,
  runId = randomUUID(),
} = {}) {
  const selected = F4_R2_DEFAULT_ACTOR_SERVICES.map((entry) => {
    const service = prismaServices.find(
      (candidate) => candidate.packageName === entry.packageName,
    );
    if (!service) throw new Error(`f4_r2_service_missing_${entry.packageName}`);
    return Object.freeze({ ...entry, service });
  });
  const successServices = disposableMigrationServices(
    selected.map((entry) => entry.service),
    runId,
  );
  const failureServices = selected
    .filter(({ service }) =>
      ["tenant-authority-service", "product-service"].includes(service.name),
    )
    .map(({ service }) =>
      Object.freeze({
        ...service,
        database: disposableDatabaseName(`${service.database}_rollback`, runId),
      }),
    );
  const created = [];
  let failure;

  const authorityEnv = (database) => ({
    ...databaseEnv(database, env),
    NODE_ENV: "development",
    AUTHORITY_AUDIT_HMAC_KEY_ID: "f4-r2-disposable-audit-v2",
    AUTHORITY_AUDIT_HMAC_KEY: "f4-r2-disposable-audit-integrity-key-only",
    AUTHORITY_MEMBERSHIP_EPOCH_HMAC_KEY_ID: "f4-r2-membership-v1",
    AUTHORITY_MEMBERSHIP_EPOCH_HMAC_KEY:
      "f4-r2-membership-integrity-key-only-0001",
  });

  try {
    runPostgresTool(
      ["pg_isready", "--username", "postgres", "--dbname", "postgres"],
      { label: "readiness", env, execute: executeDocker, platform },
    );

    for (const [index, disposable] of successServices.entries()) {
      const entry = selected[index];
      const paths = f4R2MigrationPaths(entry.service);
      createLocalDatabase(disposable.database, {
        env,
        execute: executeDocker,
        platform,
      });
      created.push(disposable.database);
      applySqlMigrations(disposable.database, paths.before, {
        env,
        execute: executeDocker,
        platform,
      });
      const serviceEnv =
        entry.service.name === "tenant-authority-service"
          ? authorityEnv(disposable.database)
          : databaseEnv(disposable.database, env);
      if (entry.service.name === "tenant-authority-service") {
        runPrismaOperation("seed", {
          services: [disposable],
          env: serviceEnv,
          execute: executePnpm,
          logger,
        });
      }
      executeSqlFile(disposable.database, entry.fixture, {
        env,
        execute: executeDocker,
        platform,
      });
      applySqlMigrations(disposable.database, [paths.r2], {
        env,
        execute: executeDocker,
        platform,
      });
      if (entry.service.name === "tenant-authority-service") {
        for (let runIndex = 0; runIndex < 2; runIndex += 1) {
          runPackageScript(
            entry.service.packageName,
            "backfill:f4-default-actors",
            {
              env: serviceEnv,
              execute: executePnpm,
            },
          );
        }
        runPrismaOperation("seed", {
          services: [disposable],
          env: serviceEnv,
          execute: executePnpm,
          logger,
        });
        runPackageScript(
          entry.service.packageName,
          "backfill:f4-default-actors",
          {
            env: serviceEnv,
            execute: executePnpm,
          },
        );
      }
      executeSqlFile(disposable.database, entry.verification, {
        env,
        execute: executeDocker,
        platform,
      });
      logger.log(`[backend] F4 R2 upgrade/rerun verified: ${disposable.name}`);
    }

    for (const disposable of failureServices) {
      const entry = selected.find(
        ({ service }) => service.name === disposable.name,
      );
      const paths = f4R2MigrationPaths(entry.service);
      createLocalDatabase(disposable.database, {
        env,
        execute: executeDocker,
        platform,
      });
      created.push(disposable.database);
      applySqlMigrations(disposable.database, paths.before, {
        env,
        execute: executeDocker,
        platform,
      });
      const kind =
        disposable.name === "tenant-authority-service"
          ? "authority"
          : "product";
      executeSqlFile(
        disposable.database,
        `scripts/db/f4-r2-${kind}-rollback-fixture.sql`,
        { env, execute: executeDocker, platform },
      );
      expectSqlTextFailure(
        disposable.database,
        readFileSync(paths.r2, "utf8"),
        kind === "authority"
          ? "authority_default_actor_realm_missing"
          : "product_comment_legacy_user_id_invalid",
        { env, execute: executeDocker, platform },
      );
      executeSqlFile(
        disposable.database,
        `scripts/db/verify-f4-r2-${kind}-rollback.sql`,
        { env, execute: executeDocker, platform },
      );
      logger.log(
        `[backend] F4 R2 atomic rollback verified: ${disposable.name}`,
      );
    }
  } catch (error) {
    failure = error;
  }

  let cleanupFailure;
  for (const database of created.reverse()) {
    try {
      dropDisposableDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
    } catch (error) {
      cleanupFailure ??= error;
    }
  }

  if (failure && cleanupFailure) {
    throw new Error(`${failure.message}; cleanup: ${cleanupFailure.message}`);
  }
  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  return [...successServices, ...failureServices].map(
    (service) => service.database,
  );
}

const F4_R3_REALM_AUTH_DEPLOYMENTS = Object.freeze([
  Object.freeze({
    name: "default",
    database: "nebula_realm_auth_default",
    realmId: "b1000000-0000-4000-8000-000000000001",
    routeRef: "b1100000-0000-4000-8000-000000000001",
    kind: "LICENSED_ROOT_CONSUMER",
    principalClass: "CONSUMER",
    issuer: "urn:nebula:realm-auth:b1000000-0000-4000-8000-000000000001",
    seedScript: "db:seed",
    sessionReferenceKeyId: "b5000000-0000-4000-8000-000000000002",
    legacyBridgeKeyId: "b5000000-0000-4000-8000-000000000003",
    auditKeyId: "b5000000-0000-4000-8000-000000000006",
    artifactKeyId: "b5000000-0000-4000-8000-000000000004",
  }),
  Object.freeze({
    name: "operator",
    database: "nebula_realm_auth_operator",
    realmId: "b1000000-0000-4000-8000-000000000002",
    routeRef: "b1100000-0000-4000-8000-000000000002",
    kind: "PLATFORM_OPERATOR",
    principalClass: "PLATFORM_OPERATOR",
    issuer: "urn:nebula:realm-auth:b1000000-0000-4000-8000-000000000002",
    seedScript: "seed:shadow-boundary:operator",
    sessionReferenceKeyId: "b5100000-0000-4000-8000-000000000002",
    legacyBridgeKeyId: "b5100000-0000-4000-8000-000000000003",
    auditKeyId: "b5100000-0000-4000-8000-000000000006",
    artifactKeyId: "b5100000-0000-4000-8000-000000000004",
  }),
]);

function f4R3FoundationVerificationSql(deployment) {
  return `
DO $verify$
DECLARE
  boundary_count integer;
  key_count integer;
  shadow_record_count integer;
BEGIN
  SELECT count(*) INTO boundary_count FROM "RealmBoundary"
    WHERE singleton
      AND "identityRealmId" = '${deployment.realmId}'::uuid
      AND "authRouteRef" = '${deployment.routeRef}'::uuid
      AND kind = '${deployment.kind}'
      AND "principalClass" = '${deployment.principalClass}'
      AND issuer = '${deployment.issuer}'
      AND lifecycle = 'PROVISIONING'
      AND "admissionMode" = 'SHADOW';
  IF boundary_count <> 1 OR (SELECT count(*) FROM "RealmBoundary") <> 1 THEN
    RAISE EXCEPTION 'realm_auth_boundary_evidence_mismatch';
  END IF;

  SELECT count(*) INTO key_count FROM "RealmKeyRegistration"
    WHERE "identityRealmId" = '${deployment.realmId}'::uuid
      AND "retiredAt" IS NULL;
  IF key_count <> 6 OR (SELECT count(DISTINCT purpose) FROM "RealmKeyRegistration") <> 6 THEN
    RAISE EXCEPTION 'realm_auth_key_evidence_mismatch';
  END IF;

  SELECT
    (SELECT count(*) FROM "RealmSubject") +
    (SELECT count(*) FROM "LoginIdentifier") +
    (SELECT count(*) FROM "LocalCredential") +
    (SELECT count(*) FROM "ExternalIdentityLink") +
    (SELECT count(*) FROM "AuthSession") +
    (SELECT count(*) FROM "LegacySessionBridge") +
    (SELECT count(*) FROM "RootSsoExchangeGrant") +
    (SELECT count(*) FROM "AuthAuditEvent") +
    (SELECT count(*) FROM "AuthOutboxEvent") +
    (SELECT count(*) FROM "MigrationManifest") +
    (SELECT count(*) FROM "MigrationRecordReceipt")
  INTO shadow_record_count;
  IF shadow_record_count <> 0 THEN
    RAISE EXCEPTION 'realm_auth_seed_wrote_security_records';
  END IF;
END
$verify$;
`;
}

function f4R3SubjectInsert(deployment, subjectId) {
  return `INSERT INTO "RealmSubject" (
    id, "identityRealmId", "principalClass", lifecycle,
    "credentialGeneration", "sessionGeneration", "createdAt", "updatedAt"
  ) VALUES (
    '${subjectId}'::uuid, '${deployment.realmId}'::uuid,
    '${deployment.principalClass}', 'PROVISIONING', 1, 1, now(), now()
  );`;
}

function f4R3ExpectedFailureCases(deployment) {
  const subjectId =
    deployment.name === "default"
      ? "c1000000-0000-4000-8000-000000000001"
      : "c1000000-0000-4000-8000-000000000002";
  const wrongRealm =
    deployment.name === "default"
      ? F4_R3_REALM_AUTH_DEPLOYMENTS[1].realmId
      : F4_R3_REALM_AUTH_DEPLOYMENTS[0].realmId;
  const wrongPrincipal =
    deployment.principalClass === "CONSUMER" ? "PLATFORM_OPERATOR" : "CONSUMER";
  return [
    {
      reason: "realm_auth_wrong_realm",
      sql: f4R3SubjectInsert({ ...deployment, realmId: wrongRealm }, subjectId),
    },
    {
      reason: "realm_auth_principal_class_mismatch",
      sql: f4R3SubjectInsert(
        { ...deployment, principalClass: wrongPrincipal },
        subjectId,
      ),
    },
    {
      reason: "realm_auth_shadow_generation_change_forbidden",
      sql: `BEGIN;
${f4R3SubjectInsert(deployment, subjectId)}
UPDATE "RealmSubject" SET "sessionGeneration" = 2 WHERE id = '${subjectId}'::uuid;
COMMIT;`,
    },
    {
      reason: "realm_auth_shadow_session_forbidden",
      sql: `BEGIN;
${f4R3SubjectInsert(deployment, subjectId)}
INSERT INTO "AuthSession" (
  id, "identityRealmId", "subjectId", "sessionRef", "sessionRefKeyId",
  "observedCredentialGeneration", "observedSessionGeneration",
  "providerRegistrationId", "providerKind", "applicationId", audience,
  "familyId", "rotationSequence", "refreshTokenHash", "refreshTokenId",
  lifecycle, "createdAt", "lastSeenAt", "expiresAt"
) VALUES (
  'c2000000-0000-4000-8000-000000000001'::uuid,
  '${deployment.realmId}'::uuid, '${subjectId}'::uuid,
  'sr2_' || repeat('A', 43), '${deployment.sessionReferenceKeyId}'::uuid,
  1, 1, 'b2000000-0000-4000-8000-000000000001'::uuid,
  'NEBULA_LOCAL', 'a4000000-0000-4000-8000-000000000001'::uuid,
  'urn:nebula:test', 'c3000000-0000-4000-8000-000000000001'::uuid,
  0, repeat('a', 64), 'c4000000-0000-4000-8000-000000000001'::uuid,
  'ACTIVE', now(), now(), now() + interval '1 hour'
);
COMMIT;`,
    },
    {
      reason: "realm_auth_legacy_bridge_key_invalid",
      sql: `BEGIN;
${f4R3SubjectInsert(deployment, subjectId)}
INSERT INTO "LegacySessionBridge" (
  id, "identityRealmId", "subjectId", "legacySessionFingerprint",
  "legacySessionFingerprintKeyId", "observedCredentialGeneration",
  "observedSessionGeneration", "expiresAt", state, "createdAt", "updatedAt"
) VALUES (
  'c5000000-0000-4000-8000-000000000001'::uuid,
  '${deployment.realmId}'::uuid, '${subjectId}'::uuid,
  'lsb1_' || repeat('A', 43), '${deployment.sessionReferenceKeyId}'::uuid,
  1, 1, now() + interval '1 hour', 'PENDING', now(), now()
);
COMMIT;`,
    },
    {
      reason: "realm_auth_terminal_record_immutable",
      sql: `BEGIN;
${f4R3SubjectInsert(deployment, subjectId)}
INSERT INTO "LegacySessionBridge" (
  id, "identityRealmId", "subjectId", "legacySessionFingerprint",
  "legacySessionFingerprintKeyId", "observedCredentialGeneration",
  "observedSessionGeneration", "expiresAt", state, "createdAt", "updatedAt"
) VALUES (
  'c5000000-0000-4000-8000-000000000002'::uuid,
  '${deployment.realmId}'::uuid, '${subjectId}'::uuid,
  'lsb1_' || repeat('B', 43), '${deployment.legacyBridgeKeyId}'::uuid,
  1, 1, now() + interval '1 hour', 'PENDING', now(), now()
);
UPDATE "LegacySessionBridge" SET state = 'REVOKED', "revokedAt" = now()
  WHERE id = 'c5000000-0000-4000-8000-000000000002'::uuid;
UPDATE "LegacySessionBridge" SET state = 'PENDING', "revokedAt" = NULL
  WHERE id = 'c5000000-0000-4000-8000-000000000002'::uuid;
COMMIT;`,
    },
    {
      reason: "realm_auth_audit_key_invalid",
      sql: `INSERT INTO "AuthAuditEvent" (
  id, "identityRealmId", purpose, "eventVersion", result, reason,
  "occurredAt", "eventHash", "keyId", "createdAt"
) VALUES (
  'c6000000-0000-4000-8000-000000000001'::uuid,
  '${deployment.realmId}'::uuid, 'R3_PROBE', 1, 'DENIED', 'wrong_key', now(),
  repeat('a', 64), '${deployment.sessionReferenceKeyId}'::uuid, now()
);`,
    },
    {
      reason: "realm_auth_destination_key_invalid",
      sql: `INSERT INTO "MigrationManifest" (
  id, "identityRealmId", "sourceOwner", "migrationId", "manifestVersion",
  "manifestDigest", "manifestHmacKeyId", "destinationKeyId",
  "sourceCreatedAt", "expiresAt", "sourceRecordCount", state, "createdAt"
) VALUES (
  'c7000000-0000-4000-8000-000000000001'::uuid,
  '${deployment.realmId}'::uuid, 'USER_SERVICE',
  'c8000000-0000-4000-8000-000000000001'::uuid, 1, repeat('a', 64),
  'c9000000-0000-4000-8000-000000000001'::uuid,
  '${deployment.auditKeyId}'::uuid, now(), now() + interval '1 hour', 0,
  'IMPORTING', now()
);`,
    },
  ];
}

function f4R3ValidAggregateRollbackSql(deployment) {
  const subjectId =
    deployment.name === "default"
      ? "ca000000-0000-4000-8000-000000000001"
      : "ca000000-0000-4000-8000-000000000002";
  return `BEGIN;
${f4R3SubjectInsert(deployment, subjectId)}
INSERT INTO "LoginIdentifier" (
  id, "identityRealmId", "subjectId", kind, "normalizationVersion",
  "normalizedValue", state, revision, "createdAt", "updatedAt"
) VALUES (
  'cb000000-0000-4000-8000-000000000001'::uuid,
  '${deployment.realmId}'::uuid, '${subjectId}'::uuid,
  'EMAIL', 'EMAIL_LOWER_TRIM_V1', 'shadow@example.test', 'ACTIVE', 1, now(), now()
);
INSERT INTO "LocalCredential" (
  "identityRealmId", "subjectId", "passwordHash", algorithm, parameters,
  revision, "changedAt", "createdAt", "updatedAt"
) VALUES (
  '${deployment.realmId}'::uuid, '${subjectId}'::uuid,
  '$2b$10$' || repeat('a', 53), 'BCRYPT', '{"cost":10}'::jsonb,
  1, now(), now(), now()
);
INSERT INTO "LegacySessionBridge" (
  id, "identityRealmId", "subjectId", "legacySessionFingerprint",
  "legacySessionFingerprintKeyId", "observedCredentialGeneration",
  "observedSessionGeneration", "expiresAt", state, "createdAt", "updatedAt"
) VALUES (
  'cc000000-0000-4000-8000-000000000001'::uuid,
  '${deployment.realmId}'::uuid, '${subjectId}'::uuid,
  'lsb1_' || repeat('C', 43), '${deployment.legacyBridgeKeyId}'::uuid,
  1, 1, now() + interval '1 hour', 'PENDING', now(), now()
);
UPDATE "LegacySessionBridge" SET state = 'REVOKED', "revokedAt" = now()
  WHERE id = 'cc000000-0000-4000-8000-000000000001'::uuid;
DO $verify$
BEGIN
  IF (SELECT state FROM "LegacySessionBridge"
      WHERE id = 'cc000000-0000-4000-8000-000000000001'::uuid) <> 'REVOKED' THEN
    RAISE EXCEPTION 'realm_auth_valid_transition_missing';
  END IF;
END
$verify$;
ROLLBACK;`;
}

export function verifyF4R3RealmAuthFoundation({
  env = process.env,
  executeDocker = run,
  executePnpm = runPnpm,
  logger = console,
  platform = process.platform,
  runId = randomUUID(),
} = {}) {
  const service = prismaServices.find(
    (candidate) => candidate.packageName === "@nebula/realm-auth-service",
  );
  if (!service) throw new Error("f4_r3_realm_auth_service_missing");
  const deployments = F4_R3_REALM_AUTH_DEPLOYMENTS.map((deployment) => ({
    ...deployment,
    database: disposableDatabaseName(deployment.database, runId),
  }));
  const created = [];
  let failure;

  try {
    runPostgresTool(
      ["pg_isready", "--username", "postgres", "--dbname", "postgres"],
      { label: "readiness", env, execute: executeDocker, platform },
    );
    for (const deployment of deployments) {
      createLocalDatabase(deployment.database, {
        env,
        execute: executeDocker,
        platform,
      });
      created.push(deployment.database);
      const serviceEnv = databaseEnv(deployment.database, env);
      const disposableService = {
        ...service,
        name: `${deployment.name}-realm-auth-service`,
        database: deployment.database,
      };
      runPrismaOperation("migrate-deploy", {
        services: [disposableService],
        env: serviceEnv,
        execute: executePnpm,
        logger,
      });
      runPrismaOperation("migrate-status", {
        services: [disposableService],
        env: serviceEnv,
        execute: executePnpm,
        logger,
      });
      const first = runPackageScript(
        service.packageName,
        deployment.seedScript,
        {
          env: serviceEnv,
          execute: executePnpm,
        },
      );
      const second = runPackageScript(
        service.packageName,
        deployment.seedScript,
        {
          env: serviceEnv,
          execute: executePnpm,
        },
      );
      if (first !== "CREATED" || second !== "ALREADY_CURRENT") {
        throw new Error(`f4_r3_${deployment.name}_seed_rerun_invalid`);
      }
      executeSqlText(
        deployment.database,
        f4R3FoundationVerificationSql(deployment),
        { env, execute: executeDocker, platform },
      );
      executeSqlText(
        deployment.database,
        f4R3ValidAggregateRollbackSql(deployment),
        { env, execute: executeDocker, platform },
      );
      for (const testCase of f4R3ExpectedFailureCases(deployment)) {
        expectSqlTextFailure(
          deployment.database,
          testCase.sql,
          testCase.reason,
          {
            env,
            execute: executeDocker,
            failureLabel: "f4_r3",
            platform,
          },
        );
      }
      executeSqlText(
        deployment.database,
        f4R3FoundationVerificationSql(deployment),
        { env, execute: executeDocker, platform },
      );
      logger.log(
        `[backend] F4 R3 shadow foundation verified: ${deployment.name}`,
      );
    }
  } catch (error) {
    failure = error;
  }

  let cleanupFailure;
  for (const database of created.reverse()) {
    try {
      dropDisposableDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
    } catch (error) {
      cleanupFailure ??= error;
    }
  }
  if (failure && cleanupFailure) {
    throw new Error(`${failure.message}; cleanup: ${cleanupFailure.message}`);
  }
  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  return deployments.map((deployment) => deployment.database);
}

export function verifyF4R3ShadowImport({
  env = process.env,
  executeDocker = run,
  executePnpm = runPnpm,
  logger = console,
  platform = process.platform,
  runId = randomUUID(),
} = {}) {
  const userService = prismaServices.find(
    (candidate) => candidate.packageName === "@nebula/user-service",
  );
  const realmService = prismaServices.find(
    (candidate) => candidate.packageName === "@nebula/realm-auth-service",
  );
  if (!userService || !realmService) {
    throw new Error("f4_r3_shadow_import_service_missing");
  }
  const userDatabase = disposableDatabaseName(userService.database, runId);
  const realmDatabase = disposableDatabaseName(realmService.database, runId);
  const safeRunId = userDatabase.slice(
    userDatabase.lastIndexOf("_verify_") + 8,
  );
  const redisContainer = `nebula-f4-r3-redis-${safeRunId}`;
  const artifactDirectory = mkdtempSync(
    path.join(tmpdir(), "nebula-f4-r3-shadow-"),
  );
  const userArtifact = path.join(artifactDirectory, "user.artifact.json");
  const subjectSelection = path.join(artifactDirectory, "subjects.json");
  const authArtifact = path.join(artifactDirectory, "auth.artifact.json");
  const orphanSelection = path.join(artifactDirectory, "orphan-subjects.json");
  const orphanAuthArtifact = path.join(
    artifactDirectory,
    "orphan-auth.artifact.json",
  );
  const missingVersionSelection = path.join(
    artifactDirectory,
    "missing-version-subjects.json",
  );
  const missingVersionArtifact = path.join(
    artifactDirectory,
    "missing-version-auth.artifact.json",
  );
  const migrationId = randomUUID();
  const destinationRealmId = "b1000000-0000-4000-8000-000000000001";
  const destinationKeyId = "b5000000-0000-4000-8000-000000000004";
  const bridgeKeyId = "b5000000-0000-4000-8000-000000000003";
  const userHmacKeyId = "d1000000-0000-4000-8000-000000000001";
  const authHmacKeyId = "d1000000-0000-4000-8000-000000000002";
  const secret = () => randomBytes(32).toString("base64url");
  const keyEnv = {
    F4_R3_DESTINATION_REALM_ID: destinationRealmId,
    F4_R3_DESTINATION_KEY_ID: destinationKeyId,
    F4_R3_DESTINATION_KEY: secret(),
    F4_R3_USER_HMAC_KEY_ID: userHmacKeyId,
    F4_R3_USER_HMAC_KEY: secret(),
    F4_R3_AUTH_HMAC_KEY_ID: authHmacKeyId,
    F4_R3_AUTH_HMAC_KEY: secret(),
    F4_R3_LEGACY_BRIDGE_KEY_ID: bridgeKeyId,
    F4_R3_LEGACY_BRIDGE_KEY: secret(),
  };
  const subjectId = "e1000000-0000-4000-8000-000000000001";
  const sessionId = "e4000000-0000-4000-8000-000000000001";
  const tokenId = "e5000000-0000-4000-8000-000000000001";
  const orphanSubjectId = "e1000000-0000-4000-8000-000000000002";
  const missingVersionSubjectId = "e1000000-0000-4000-8000-000000000003";
  const missingVersionSessionId = "e4000000-0000-4000-8000-000000000003";
  const created = [];
  let redisStarted = false;
  let failure;

  const docker = (args, label, { capture = false } = {}) => {
    const result = executeDocker(dockerExecutable(platform), args, {
      env,
      capture,
      emitCaptured: false,
    });
    if (result.status !== 0) {
      throw new Error(
        `f4_r3_shadow_import_${label}_failed_exit_${result.status ?? "unknown"}`,
      );
    }
    return result;
  };

  const expectPackageScriptFailure = (
    packageName,
    script,
    { args = [], commandEnv, reason },
  ) => {
    const result = executePnpm(
      [
        "--silent",
        "--filter",
        packageName,
        "run",
        script,
        ...(args.length === 0 ? [] : ["--", ...args]),
      ],
      { env: commandEnv, capture: true, emitCaptured: false },
    );
    if (result.status === 0) {
      throw new Error(`f4_r3_shadow_import_expected_${reason}_failure_missing`);
    }
    const output = `${String(result.stdout ?? "")}\n${String(result.stderr ?? "")}`;
    if (!output.includes(reason)) {
      throw new Error(`f4_r3_shadow_import_expected_${reason}_failure_invalid`);
    }
  };

  const verifyNoImportedRows = () =>
    executeSqlText(
      realmDatabase,
      `DO $verify$
BEGIN
  IF (SELECT count(*) FROM "RealmSubject") +
     (SELECT count(*) FROM "LoginIdentifier") +
     (SELECT count(*) FROM "LocalCredential") +
     (SELECT count(*) FROM "LegacySessionBridge") +
     (SELECT count(*) FROM "AuthSession") +
     (SELECT count(*) FROM "MigrationManifest") +
     (SELECT count(*) FROM "MigrationRecordReceipt") <> 0 THEN
    RAISE EXCEPTION 'f4_r3_shadow_import_failure_not_atomic';
  END IF;
END
$verify$;`,
      { env, execute: executeDocker, platform },
    );

  try {
    runPostgresTool(
      ["pg_isready", "--username", "postgres", "--dbname", "postgres"],
      { label: "readiness", env, execute: executeDocker, platform },
    );
    for (const database of [userDatabase, realmDatabase]) {
      createLocalDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
      created.push(database);
    }
    const disposableUser = {
      ...userService,
      name: "f4-r3-source-user-service",
      database: userDatabase,
    };
    const disposableRealm = {
      ...realmService,
      name: "f4-r3-destination-realm-auth-service",
      database: realmDatabase,
    };
    runPrismaOperation("migrate-deploy", {
      services: [disposableUser],
      env: databaseEnv(userDatabase, env),
      execute: executePnpm,
      logger,
    });
    runPrismaOperation("migrate-deploy", {
      services: [disposableRealm],
      env: databaseEnv(realmDatabase, env),
      execute: executePnpm,
      logger,
    });
    const realmEnv = {
      ...databaseEnv(realmDatabase, env),
      ...keyEnv,
      REALM_AUTH_DEPLOYMENT: "DEFAULT",
    };
    if (
      runPackageScript(realmService.packageName, "db:seed", {
        env: realmEnv,
        execute: executePnpm,
      }) !== "CREATED"
    ) {
      throw new Error("f4_r3_shadow_import_boundary_seed_invalid");
    }
    executeSqlText(
      userDatabase,
      `INSERT INTO "User" (id, email, phone, password, role, "createdAt", "updatedAt")
VALUES (
  '${subjectId}'::uuid, 'shadow@example.test', '+989123456789',
  '$2b$04$wnet8UUDlx4Cp5BRwYUKA.UvMq6Ru0EV.xYixczWAx5BPFSqtHDJK',
  'user', now() - interval '1 day', now()
);`,
      { env, execute: executeDocker, platform },
    );

    docker(
      [
        "run",
        "--detach",
        "--rm",
        "--name",
        redisContainer,
        "--publish",
        "127.0.0.1::6379",
        "redis:7.4.12-bookworm@sha256:b6b6e3dc0c0952737748e55d5d885272840c7e42ba41ab1d5489f693419882f5",
      ],
      "redis_start",
      { capture: true },
    );
    redisStarted = true;
    let ready = false;
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const result = executeDocker(
        dockerExecutable(platform),
        ["exec", redisContainer, "redis-cli", "PING"],
        { env, capture: true, emitCaptured: false },
      );
      if (result.status === 0 && String(result.stdout).trim() === "PONG") {
        ready = true;
        break;
      }
    }
    if (!ready) throw new Error("f4_r3_shadow_import_redis_not_ready");
    const portResult = docker(
      ["port", redisContainer, "6379/tcp"],
      "redis_port",
      { capture: true },
    );
    const portMatch = /:(\d+)\s*$/.exec(String(portResult.stdout));
    if (!portMatch) throw new Error("f4_r3_shadow_import_redis_port_invalid");
    const redisPort = portMatch[1];
    const redis = (...args) =>
      docker(["exec", redisContainer, "redis-cli", ...args], "redis_fixture", {
        capture: true,
      });
    redis("SET", `auth:user:tokenVersion:${subjectId}`, "7");
    redis(
      "HSET",
      `auth:user:${subjectId}:refreshSession:${sessionId}`,
      "issuedTokenVersion",
      "7",
      "tokenHash",
      "a".repeat(64),
      "tokenId",
      tokenId,
    );
    redis(
      "PEXPIRE",
      `auth:user:${subjectId}:refreshSession:${sessionId}`,
      "240000",
    );
    redis("SADD", `auth:user:${subjectId}:refreshSessions`, sessionId);
    redis("PEXPIRE", `auth:user:${subjectId}:refreshSessions`, "240000");

    const userExport = capturedJson(
      runPackageScript(userService.packageName, "export:f4-r3-credentials", {
        args: [
          `--artifact=${userArtifact}`,
          `--subjects=${subjectSelection}`,
          `--migration-id=${migrationId}`,
        ],
        env: { ...databaseEnv(userDatabase, env), ...keyEnv },
        execute: executePnpm,
      }),
      "f4_r3_user_export",
    );
    const authExport = capturedJson(
      runPackageScript("@nebula/auth-service", "export:f4-r3-families", {
        args: [`--artifact=${authArtifact}`, `--subjects=${subjectSelection}`],
        env: {
          ...env,
          ...keyEnv,
          REDIS_HOST: "127.0.0.1",
          REDIS_PORT: redisPort,
          REDIS_PASSWORD: "",
        },
        execute: executePnpm,
      }),
      "f4_r3_auth_export",
    );
    if (
      userExport.recordCount !== 1 ||
      userExport.quarantinedIdentifierCount !== 0 ||
      authExport.recordCount !== 1 ||
      authExport.quarantinedFamilyCount !== 0 ||
      typeof userExport.manifestDigest !== "string" ||
      typeof authExport.manifestDigest !== "string"
    ) {
      throw new Error("f4_r3_shadow_import_export_evidence_invalid");
    }
    const importArgs = [
      `--user-artifact=${userArtifact}`,
      `--auth-artifact=${authArtifact}`,
    ];
    const serializedUserArtifact = readFileSync(userArtifact, "utf8");
    const tamperedUserArtifact = JSON.parse(serializedUserArtifact);
    tamperedUserArtifact.ciphertext = `${tamperedUserArtifact.ciphertext.slice(0, -1)}${tamperedUserArtifact.ciphertext.endsWith("A") ? "B" : "A"}`;
    writeFileSync(userArtifact, JSON.stringify(tamperedUserArtifact), "utf8");
    expectPackageScriptFailure(
      realmService.packageName,
      "import:f4-r3-shadow",
      {
        args: importArgs,
        commandEnv: realmEnv,
        reason: "migration_artifact_authentication_failed",
      },
    );
    writeFileSync(userArtifact, serializedUserArtifact, "utf8");
    verifyNoImportedRows();
    expectPackageScriptFailure(
      realmService.packageName,
      "import:f4-r3-shadow",
      {
        args: importArgs,
        commandEnv: { ...realmEnv, F4_R3_USER_HMAC_KEY: secret() },
        reason: "migration_artifact_manifest_hmac_invalid",
      },
    );
    verifyNoImportedRows();
    writeFileSync(
      orphanSelection,
      `${JSON.stringify({
        destinationRealmId,
        migrationId,
        subjectIds: [subjectId, orphanSubjectId],
        version: 1,
      })}\n`,
      "utf8",
    );
    runPackageScript("@nebula/auth-service", "export:f4-r3-families", {
      args: [
        `--artifact=${orphanAuthArtifact}`,
        `--subjects=${orphanSelection}`,
      ],
      env: {
        ...env,
        ...keyEnv,
        REDIS_HOST: "127.0.0.1",
        REDIS_PORT: redisPort,
        REDIS_PASSWORD: "",
      },
      execute: executePnpm,
    });
    expectPackageScriptFailure(
      realmService.packageName,
      "import:f4-r3-shadow",
      {
        args: [
          `--user-artifact=${userArtifact}`,
          `--auth-artifact=${orphanAuthArtifact}`,
        ],
        commandEnv: realmEnv,
        reason: "f4_r3_shadow_import_subject_set_mismatch",
      },
    );
    verifyNoImportedRows();
    redis(
      "HSET",
      `auth:user:${missingVersionSubjectId}:refreshSession:${missingVersionSessionId}`,
      "issuedTokenVersion",
      "1",
      "tokenHash",
      "b".repeat(64),
      "tokenId",
      randomUUID(),
    );
    redis(
      "PEXPIRE",
      `auth:user:${missingVersionSubjectId}:refreshSession:${missingVersionSessionId}`,
      "240000",
    );
    redis(
      "SADD",
      `auth:user:${missingVersionSubjectId}:refreshSessions`,
      missingVersionSessionId,
    );
    redis(
      "PEXPIRE",
      `auth:user:${missingVersionSubjectId}:refreshSessions`,
      "240000",
    );
    writeFileSync(
      missingVersionSelection,
      `${JSON.stringify({
        destinationRealmId,
        migrationId,
        subjectIds: [missingVersionSubjectId],
        version: 1,
      })}\n`,
      "utf8",
    );
    expectPackageScriptFailure(
      "@nebula/auth-service",
      "export:f4-r3-families",
      {
        args: [
          `--artifact=${missingVersionArtifact}`,
          `--subjects=${missingVersionSelection}`,
        ],
        commandEnv: {
          ...env,
          ...keyEnv,
          REDIS_HOST: "127.0.0.1",
          REDIS_PORT: redisPort,
          REDIS_PASSWORD: "",
        },
        reason: "current_version_missing_with_families",
      },
    );
    const concurrentImport = capturedJson(
      runPackageScript(realmService.packageName, "import:f4-r3-shadow", {
        args: [...importArgs, "--verify-concurrent-idempotency"],
        env: realmEnv,
        execute: executePnpm,
      }),
      "f4_r3_shadow_import_concurrent",
    );
    const secondImport = capturedJson(
      runPackageScript(realmService.packageName, "import:f4-r3-shadow", {
        args: importArgs,
        env: realmEnv,
        execute: executePnpm,
      }),
      "f4_r3_shadow_import_second",
    );
    if (
      concurrentImport.status !== "CONCURRENTLY_IMPORTED" ||
      JSON.stringify(concurrentImport.importStatuses) !==
        JSON.stringify(["ALREADY_CURRENT", "IMPORTED"]) ||
      secondImport.status !== "ALREADY_CURRENT" ||
      secondImport.subjectCount !== 1
    ) {
      throw new Error("f4_r3_shadow_import_rerun_invalid");
    }
    executeSqlText(
      realmDatabase,
      `DO $verify$
BEGIN
  IF (SELECT count(*) FROM "RealmSubject") <> 1 OR
     (SELECT count(*) FROM "LoginIdentifier") <> 2 OR
     (SELECT count(*) FROM "LocalCredential") <> 1 OR
     (SELECT count(*) FROM "LegacySessionBridge") <> 1 OR
     (SELECT count(*) FROM "AuthSession") <> 0 OR
     (SELECT count(*) FROM "MigrationManifest" WHERE state = 'COMPLETE') <> 2 OR
     (SELECT count(*) FROM "MigrationRecordReceipt") <> 2 THEN
    RAISE EXCEPTION 'f4_r3_shadow_import_count_mismatch';
  END IF;
  IF EXISTS (
    SELECT 1 FROM "MigrationManifest"
    WHERE ("sourceOwner" = 'USER_SERVICE' AND "manifestDigest" <> '${userExport.manifestDigest}')
       OR ("sourceOwner" = 'AUTH_SERVICE' AND "manifestDigest" <> '${authExport.manifestDigest}')
  ) THEN
    RAISE EXCEPTION 'f4_r3_shadow_import_digest_mismatch';
  END IF;
  IF EXISTS (
    SELECT 1 FROM "LegacySessionBridge"
    WHERE "legacySessionFingerprint" !~ '^lsb1_[A-Za-z0-9_-]{43}$'
       OR state <> 'PENDING'
  ) THEN
    RAISE EXCEPTION 'f4_r3_shadow_import_bridge_mismatch';
  END IF;
END
$verify$;`,
      { env, execute: executeDocker, platform },
    );
    for (const [password, legacyAccepted] of [
      ["ShadowPass123!", "true"],
      ["WrongPassword123!", "false"],
    ]) {
      const comparison = capturedJson(
        runPackageScript(
          realmService.packageName,
          "compare:f4-r3-shadow-login",
          {
            args: ["--kind=EMAIL", "--identifier=shadow@example.test"],
            env: {
              ...realmEnv,
              F4_R3_SHADOW_LOGIN_PASSWORD: password,
              F4_R3_LEGACY_ACCEPTED: legacyAccepted,
            },
            execute: executePnpm,
          },
        ),
        "f4_r3_shadow_login",
      );
      if (comparison.comparison !== "MATCH") {
        throw new Error("f4_r3_shadow_login_comparison_mismatch");
      }
    }
    const rotatedBridgeKeyId = randomUUID();
    executeSqlText(
      realmDatabase,
      `INSERT INTO "RealmKeyRegistration" (
  id, "identityRealmId", purpose, "keyReference"
) VALUES (
  '${rotatedBridgeKeyId}'::uuid,
  '${destinationRealmId}'::uuid,
  'LEGACY_SESSION_BRIDGE',
  'secret://realm-auth/default/legacy-session-bridge-rotated'
);
DO $verify$
BEGIN
  BEGIN
    UPDATE "LegacySessionBridge"
      SET "legacySessionFingerprintKeyId" = '${rotatedBridgeKeyId}'::uuid;
    RAISE EXCEPTION 'f4_r3_bridge_identity_mutation_accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'realm_auth_legacy_bridge_identity_immutable' THEN
      RAISE;
    END IF;
  END;
END
$verify$;`,
      { env, execute: executeDocker, platform },
    );
    executeSqlText(
      realmDatabase,
      `DO $verify$
BEGIN
  BEGIN
    UPDATE "LocalCredential" SET revision = revision + 1;
    RAISE EXCEPTION 'f4_r3_shadow_credential_mutation_accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'realm_auth_shadow_credential_mutation_forbidden' THEN
      RAISE;
    END IF;
  END;
  BEGIN
    UPDATE "LoginIdentifier" SET revision = revision + 1;
    RAISE EXCEPTION 'f4_r3_shadow_identifier_mutation_accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'realm_auth_shadow_credential_mutation_forbidden' THEN
      RAISE;
    END IF;
  END;
END
$verify$;
DELETE FROM "LoginIdentifier" WHERE kind = 'PHONE';`,
      { env, execute: executeDocker, platform },
    );
    expectPackageScriptFailure(
      realmService.packageName,
      "import:f4-r3-shadow",
      {
        args: importArgs,
        commandEnv: realmEnv,
        reason: "f4_r3_shadow_import_existing_manifest_conflict",
      },
    );
    const rollbackArgs = [`--migration-id=${migrationId}`];
    const firstRollback = capturedJson(
      runPackageScript(realmService.packageName, "rollback:f4-r3-shadow", {
        args: rollbackArgs,
        env: realmEnv,
        execute: executePnpm,
      }),
      "f4_r3_shadow_rollback_first",
    );
    const secondRollback = capturedJson(
      runPackageScript(realmService.packageName, "rollback:f4-r3-shadow", {
        args: rollbackArgs,
        env: realmEnv,
        execute: executePnpm,
      }),
      "f4_r3_shadow_rollback_second",
    );
    if (
      firstRollback.status !== "ROLLED_BACK" ||
      firstRollback.subjectCount !== 1 ||
      firstRollback.retainedReceiptCount !== 2 ||
      secondRollback.status !== "ALREADY_ROLLED_BACK" ||
      secondRollback.subjectCount !== 1
    ) {
      throw new Error("f4_r3_shadow_rollback_result_invalid");
    }
    executeSqlText(
      realmDatabase,
      `DO $verify$
BEGIN
  IF (SELECT count(*) FROM "RealmSubject") +
     (SELECT count(*) FROM "LoginIdentifier") +
     (SELECT count(*) FROM "LocalCredential") +
     (SELECT count(*) FROM "LegacySessionBridge") +
     (SELECT count(*) FROM "AuthSession") <> 0 OR
     (SELECT count(*) FROM "MigrationManifest" WHERE state = 'ROLLED_BACK' AND "rolledBackAt" IS NOT NULL) <> 2 OR
     (SELECT count(*) FROM "MigrationRecordReceipt") <> 2 THEN
    RAISE EXCEPTION 'f4_r3_shadow_rollback_state_invalid';
  END IF;
END
$verify$;`,
      { env, execute: executeDocker, platform },
    );
    logger.log(
      "[backend] F4 R3 encrypted shadow import verified: adversarial=4 concurrentImports=2 subjects=1 bridges=1 loginComparisons=2 rollback=2",
    );
  } catch (error) {
    failure = error;
  }

  let cleanupFailure;
  if (redisStarted) {
    try {
      docker(["rm", "--force", redisContainer], "redis_cleanup", {
        capture: true,
      });
    } catch (error) {
      cleanupFailure ??= error;
    }
  }
  for (const database of created.reverse()) {
    try {
      dropDisposableDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
    } catch (error) {
      cleanupFailure ??= error;
    }
  }
  try {
    rmSync(artifactDirectory, { recursive: true, force: true });
  } catch (error) {
    cleanupFailure ??= error;
  }
  if (failure && cleanupFailure) {
    throw new Error(`${failure.message}; cleanup: ${cleanupFailure.message}`);
  }
  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  return [userDatabase, realmDatabase];
}

export function verifyF4R4AdminSplitStaged({
  env = process.env,
  executeDocker = run,
  executePnpm = runPnpm,
  logger = console,
  platform = process.platform,
  runId = randomUUID(),
} = {}) {
  const authorityService = prismaServices.find(
    (candidate) => candidate.packageName === "@nebula/tenant-authority-service",
  );
  const realmService = prismaServices.find(
    (candidate) => candidate.packageName === "@nebula/realm-auth-service",
  );
  if (!authorityService || !realmService) {
    throw new Error("f4_r4_admin_split_service_missing");
  }
  const authorityDatabase = disposableDatabaseName(
    authorityService.database,
    runId,
  );
  const operatorDatabase = disposableDatabaseName(
    "nebula_realm_auth_operator",
    runId,
  );
  const operator = F4_R3_REALM_AUTH_DEPLOYMENTS[1];
  const operatorSubjectId = "b6000000-0000-4000-8000-000000000001";
  const recoveryPassword = "R4-Disposable-Recovery-Password!";
  const created = [];
  let failure;

  const packageFailure = (packageName, script, input, reason, commandEnv) => {
    const result = executePnpm(
      ["--silent", "--filter", packageName, "run", script],
      {
        env: commandEnv,
        capture: true,
        emitCaptured: false,
        input,
      },
    );
    const output = `${String(result.stdout ?? "")}\n${String(
      result.stderr ?? "",
    )}`;
    if (result.status === 0 || !output.includes(reason)) {
      throw new Error(`f4_r4_expected_${reason}_failure_invalid`);
    }
  };

  try {
    runPostgresTool(
      ["pg_isready", "--username", "postgres", "--dbname", "postgres"],
      { label: "readiness", env, execute: executeDocker, platform },
    );
    for (const database of [authorityDatabase, operatorDatabase]) {
      createLocalDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
      created.push(database);
    }
    const disposableAuthority = {
      ...authorityService,
      database: authorityDatabase,
    };
    const disposableOperator = {
      ...realmService,
      name: "operator-realm-auth-service",
      database: operatorDatabase,
    };
    runPrismaOperation("migrate-deploy", {
      services: [disposableAuthority],
      env: databaseEnv(authorityDatabase, env),
      execute: executePnpm,
      logger,
    });
    runPrismaOperation("migrate-deploy", {
      services: [disposableOperator],
      env: databaseEnv(operatorDatabase, env),
      execute: executePnpm,
      logger,
    });
    const authorityEnv = {
      ...databaseEnv(authorityDatabase, env),
      NODE_ENV: "development",
      AUTHORITY_AUDIT_HMAC_KEY_ID: "f4-r4-disposable-audit-v1",
      AUTHORITY_AUDIT_HMAC_KEY: "f4-r4-disposable-audit-integrity-key",
      AUTHORITY_MEMBERSHIP_EPOCH_HMAC_KEY_ID: "f4-r4-disposable-membership-v1",
      AUTHORITY_MEMBERSHIP_EPOCH_HMAC_KEY:
        "f4-r4-disposable-membership-integrity-key",
    };
    const operatorEnv = {
      ...databaseEnv(operatorDatabase, env),
      REALM_AUTH_DEPLOYMENT: "OPERATOR",
      BCRYPT_ROUNDS: "8",
    };
    runPackageScript(authorityService.packageName, "db:seed", {
      env: authorityEnv,
      execute: executePnpm,
    });
    if (
      runPackageScript(realmService.packageName, operator.seedScript, {
        env: operatorEnv,
        execute: executePnpm,
      }) !== "CREATED"
    ) {
      throw new Error("f4_r4_operator_boundary_seed_invalid");
    }
    executeSqlText(
      authorityDatabase,
      `BEGIN;
SET CONSTRAINTS ALL DEFERRED;
INSERT INTO "Membership" (
  id, "tenantId", "userId", state, "currentEpochId", revision, "updatedAt"
) VALUES (
  'c1000000-0000-4000-8000-000000000001'::uuid,
  'a1000000-0000-4000-8000-000000000001'::uuid,
  'd1000000-0000-4000-8000-000000000001'::uuid,
  'ACTIVE',
  'c2000000-0000-4000-8000-000000000001'::uuid,
  7,
  '2026-09-12T00:00:00Z'
);
INSERT INTO "MembershipEpoch" (
  id, "membershipId", generation, "membershipEpochRef", "integrityKeyId"
) VALUES (
  'c2000000-0000-4000-8000-000000000001'::uuid,
  'c1000000-0000-4000-8000-000000000001'::uuid,
  1,
  'meg1_ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopq',
  'f4-r4-disposable-v1'
);
INSERT INTO "TenantRoleGrant" (
  id, "membershipEpochId", role, state
) VALUES (
  'c3000000-0000-4000-8000-000000000001'::uuid,
  'c2000000-0000-4000-8000-000000000001'::uuid,
  'TENANT_ADMIN',
  'ACTIVE'
);
INSERT INTO "PlatformGrant" (
  id, "userId", role, state, revision, "updatedAt"
) VALUES (
  'c5000000-0000-4000-8000-000000000001'::uuid,
  'd1000000-0000-4000-8000-000000000001'::uuid,
  'PLATFORM_ADMIN',
  'ACTIVE',
  5,
  '2026-09-12T00:00:00Z'
);
COMMIT;
BEGIN;
INSERT INTO "TenantRoleGrant" (
  id, "membershipEpochId", role, state
) VALUES (
  'c3000000-0000-4000-8000-000000000002'::uuid,
  'c2000000-0000-4000-8000-000000000001'::uuid,
  'PARENT_MANAGER',
  'ACTIVE'
);
DO $verify$
BEGIN
  IF (SELECT count(*) FROM "TenantRoleGrant"
      WHERE "membershipEpochId" = 'c2000000-0000-4000-8000-000000000001'::uuid
        AND state = 'ACTIVE') <> 2 THEN
    RAISE EXCEPTION 'f4_r4_per_role_coexistence_missing';
  END IF;
END
$verify$;
ROLLBACK;`,
      { env, execute: executeDocker, platform },
    );
    expectSqlTextFailure(
      authorityDatabase,
      `DO $verify$
BEGIN
  BEGIN
    INSERT INTO "TenantRoleGrant" (
      id, "membershipEpochId", role, state
    ) VALUES (
      'c3000000-0000-4000-8000-000000000003'::uuid,
      'c2000000-0000-4000-8000-000000000001'::uuid,
      'TENANT_ADMIN',
      'ACTIVE'
    );
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'authority_tenant_role_duplicate_same_role';
  END;
END
$verify$;`,
      "authority_tenant_role_duplicate_same_role",
      {
        env,
        execute: executeDocker,
        failureLabel: "f4_r4",
        platform,
      },
    );
    const passwordInput = `${recoveryPassword}\n`;
    const concurrentStage = capturedJson(
      runPackageScript(
        realmService.packageName,
        "verify:r4-operator-concurrent-stage",
        {
          env: operatorEnv,
          execute: executePnpm,
          input: passwordInput,
        },
      ),
      "f4_r4_operator_stage_concurrent",
    );
    const secondStage = capturedJson(
      runPackageScript(realmService.packageName, "stage:r4-operator", {
        env: operatorEnv,
        execute: executePnpm,
        input: passwordInput,
      }),
      "f4_r4_operator_stage_second",
    );
    const recovery = capturedJson(
      runPackageScript(
        realmService.packageName,
        "verify:r4-operator-recovery",
        {
          env: operatorEnv,
          execute: executePnpm,
          input: passwordInput,
        },
      ),
      "f4_r4_operator_recovery",
    );
    if (
      concurrentStage.status !== "CONCURRENTLY_STAGED" ||
      JSON.stringify(concurrentStage.stageStatuses) !==
        JSON.stringify(["ALREADY_CURRENT", "CREATED"]) ||
      secondStage.status !== "ALREADY_CURRENT" ||
      recovery.status !== "RECOVERY_READY"
    ) {
      throw new Error("f4_r4_operator_stage_result_invalid");
    }
    packageFailure(
      realmService.packageName,
      "verify:r4-operator-recovery",
      "Wrong-Disposable-Recovery-Password!\n",
      "r4_operator_staging_credential_mismatch",
      operatorEnv,
    );
    executeSqlText(
      operatorDatabase,
      `DO $verify$
BEGIN
  IF (SELECT count(*) FROM "RealmSubject"
      WHERE id = '${operatorSubjectId}'::uuid
        AND "identityRealmId" = '${operator.realmId}'::uuid
        AND "principalClass" = 'PLATFORM_OPERATOR'
        AND lifecycle = 'PROVISIONING'
        AND "credentialGeneration" = 1
        AND "sessionGeneration" = 1) <> 1 OR
     (SELECT count(*) FROM "LocalCredential"
      WHERE "identityRealmId" = '${operator.realmId}'::uuid
        AND "subjectId" = '${operatorSubjectId}'::uuid
        AND algorithm = 'BCRYPT'
        AND revision = 1
        AND parameters = '{"cost":8}'::jsonb) <> 1 OR
     (SELECT count(*) FROM "LoginIdentifier") +
     (SELECT count(*) FROM "ExternalIdentityLink") +
     (SELECT count(*) FROM "AuthSession") +
     (SELECT count(*) FROM "LegacySessionBridge") +
     (SELECT count(*) FROM "RootSsoExchangeGrant") +
     (SELECT count(*) FROM "AuthAuditEvent") +
     (SELECT count(*) FROM "AuthOutboxEvent") <> 0 THEN
    RAISE EXCEPTION 'f4_r4_operator_stage_state_invalid';
  END IF;
END
$verify$;`,
      { env, execute: executeDocker, platform },
    );
    const firstRollback = capturedJson(
      runPackageScript(realmService.packageName, "rollback:r4-operator", {
        env: operatorEnv,
        execute: executePnpm,
      }),
      "f4_r4_operator_rollback_first",
    );
    const secondRollback = capturedJson(
      runPackageScript(realmService.packageName, "rollback:r4-operator", {
        env: operatorEnv,
        execute: executePnpm,
      }),
      "f4_r4_operator_rollback_second",
    );
    const recoveredStage = capturedJson(
      runPackageScript(realmService.packageName, "stage:r4-operator", {
        env: operatorEnv,
        execute: executePnpm,
        input: passwordInput,
      }),
      "f4_r4_operator_recovered_stage",
    );
    if (
      firstRollback.status !== "ROLLED_BACK" ||
      secondRollback.status !== "ALREADY_ABSENT" ||
      recoveredStage.status !== "CREATED"
    ) {
      throw new Error("f4_r4_operator_recovery_procedure_invalid");
    }
    executeSqlText(
      authorityDatabase,
      `DO $verify$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public'
      AND indexname = 'TenantRoleGrant_one_active_epoch_key'
  ) OR NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public'
      AND indexname = 'TenantRoleGrant_one_active_epoch_role_key'
      AND indexdef LIKE '%("membershipEpochId", role)%'
  ) OR
     (SELECT count(*) FROM "Membership"
      WHERE id = 'c1000000-0000-4000-8000-000000000001'::uuid
        AND "identityRealmId" = 'b1000000-0000-4000-8000-000000000001'::uuid
        AND "subjectId" = 'd1000000-0000-4000-8000-000000000001'::uuid
        AND state = 'ACTIVE' AND revision = 7) <> 1 OR
     (SELECT count(*) FROM "MembershipEpoch"
      WHERE id = 'c2000000-0000-4000-8000-000000000001'::uuid
        AND generation = 1 AND "closedAt" IS NULL) <> 1 OR
     (SELECT count(*) FROM "TenantRoleGrant"
      WHERE "membershipEpochId" = 'c2000000-0000-4000-8000-000000000001'::uuid
        AND role = 'TENANT_ADMIN' AND state = 'ACTIVE') <> 1 OR
     (SELECT count(*) FROM "TenantRoleGrant") <> 1 OR
     (SELECT count(*) FROM "PlatformGrant"
      WHERE id = 'c5000000-0000-4000-8000-000000000001'::uuid
        AND "identityRealmId" = 'b1000000-0000-4000-8000-000000000001'::uuid
        AND "subjectId" = 'd1000000-0000-4000-8000-000000000001'::uuid
        AND role = 'PLATFORM_ADMIN' AND state = 'ACTIVE' AND revision = 5) <> 1 OR
     EXISTS (
       SELECT 1 FROM "PlatformGrant"
       WHERE "identityRealmId" = '${operator.realmId}'::uuid
          OR "subjectId" = '${operatorSubjectId}'::uuid
     ) THEN
    RAISE EXCEPTION 'f4_r4_customer_authority_changed';
  END IF;
END
$verify$;`,
      { env, execute: executeDocker, platform },
    );
    logger.log(
      "[backend] F4 R4 staged admin split verified: tenantRoles=2 concurrentStages=2 recoveryChecks=2 rollback=2 sessions=0 operatorGrants=0",
    );
  } catch (error) {
    failure = error;
  }

  let cleanupFailure;
  for (const database of created.reverse()) {
    try {
      dropDisposableDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
    } catch (error) {
      cleanupFailure ??= error;
    }
  }
  if (failure && cleanupFailure) {
    throw new Error(`${failure.message}; cleanup: ${cleanupFailure.message}`);
  }
  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  return [authorityDatabase, operatorDatabase];
}

export function verifyMediaProcessingUpgrade({
  env = process.env,
  executeDocker = run,
  executePrisma = runPnpm,
  logger = globalThis.console,
  platform = process.platform,
  runId = randomUUID(),
} = {}) {
  if (env.NODE_ENV === "production")
    throw new Error("media_upgrade_proof_requires_nonproduction");
  const original = prismaServices.find(
    (service) => service.name === "media-service",
  );
  const service = disposableMigrationServices([original], runId)[0];
  const migrationRoot = path.join(
    repositoryRoot,
    original.directory,
    "prisma",
    "migrations",
  );
  const names = readdirSync(migrationRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const foundation = "20261005000100_media_processing_foundation";
  const before = [
    "20251220074224_init_media",
    "20260225135328_add_access_class",
    "20260610000100_add_public_library_metadata",
    "20260629000100_add_media_context_metadata",
    "20260905000100_default_actor_backfill",
  ];
  const derivatives = "20261007000100_saved_image_derivatives";
  const metadata = "20261010000100_descriptive_metadata";
  if (
    JSON.stringify(names) !==
    JSON.stringify([...before, foundation, derivatives, metadata])
  )
    throw new Error("media_upgrade_migration_set_changed");
  const options = { env, execute: executeDocker, platform };
  const serviceEnv = databaseEnv(service.database, env);
  let created = false;
  let failure;
  try {
    createLocalDatabase(service.database, options);
    created = true;
    applySqlMigrations(
      service.database,
      before.map((name) => path.join(migrationRoot, name, "migration.sql")),
      options,
    );
    executeSqlFile(
      service.database,
      "scripts/db/media-processing-upgrade-fixture.sql",
      options,
    );
    const migration = readFileSync(
      path.join(migrationRoot, foundation, "migration.sql"),
      "utf8",
    );
    if (!/COMMIT;\s*$/.test(migration))
      throw new Error("media_upgrade_transaction_boundary_changed");
    expectSqlTextFailure(
      service.database,
      migration.replace(
        /COMMIT;\s*$/,
        () =>
          "DO $$ BEGIN RAISE EXCEPTION 'media_upgrade_rollback_fixture'; END $$;\nCOMMIT;",
      ),
      "media_upgrade_rollback_fixture",
      { ...options, failureLabel: "media_upgrade" },
    );
    executeSqlText(
      service.database,
      `DO $$ BEGIN
      IF to_regclass('public."MediaProcessingJob"') IS NOT NULL OR
         to_regclass('public."MediaVerifiedSource"') IS NOT NULL OR
         to_regclass('public."MediaObjectCleanup"') IS NOT NULL OR
         to_regtype('public."MediaJobStatus"') IS NOT NULL THEN
        RAISE EXCEPTION 'media_failed_upgrade_retained_schema'; END IF;
      IF (SELECT count(*) FROM "Media") <> 8 OR EXISTS (
        SELECT 1 FROM "_media_processing_upgrade_snapshot" s
        FULL JOIN "Media" m ON m."id"=s."id"
        WHERE s."id" IS NULL OR m."id" IS NULL OR to_jsonb(m) IS DISTINCT FROM s.facts
      ) THEN RAISE EXCEPTION 'media_failed_upgrade_changed_facts'; END IF;
    END $$;`,
      options,
    );
    // Establish the exact applied SQL baseline in Prisma's migration history.
    applySqlMigrations(
      service.database,
      [path.join(migrationRoot, foundation, "migration.sql")],
      options,
    );
    executeSqlFile(
      service.database,
      "scripts/db/verify-media-processing-upgrade.sql",
      options,
    );
    executeSqlFile(
      service.database,
      "scripts/db/media-derivatives-upgrade-fixture.sql",
      options,
    );
    const savedMigration = readFileSync(
      path.join(migrationRoot, derivatives, "migration.sql"),
      "utf8",
    );
    if (!/COMMIT;\s*$/.test(savedMigration))
      throw new Error("media_derivative_upgrade_transaction_boundary_changed");
    expectSqlTextFailure(
      service.database,
      savedMigration.replace(
        /COMMIT;\s*$/,
        () =>
          "DO $$ BEGIN RAISE EXCEPTION 'media_derivative_upgrade_rollback_fixture'; END $$;\nCOMMIT;",
      ),
      "media_derivative_upgrade_rollback_fixture",
      { ...options, failureLabel: "media_derivative_upgrade" },
    );
    executeSqlText(
      service.database,
      `DO $$ BEGIN
      IF to_regclass('public."MediaDerivativeGeneration"') IS NOT NULL OR
         to_regclass('public."MediaDerivativeState"') IS NOT NULL OR
         to_regclass('public."MediaDerivative"') IS NOT NULL THEN
        RAISE EXCEPTION 'media_derivative_failed_upgrade_retained_schema'; END IF;
    END $$;`,
      options,
    );
    executeSqlFile(
      service.database,
      "scripts/db/verify-media-derivatives-upgrade.sql",
      options,
    );
    const metadataMigration = readFileSync(
      path.join(migrationRoot, metadata, "migration.sql"),
      "utf8",
    );
    if (!/COMMIT;\s*$/.test(metadataMigration))
      throw new Error("media_metadata_transaction_boundary_changed");
    expectSqlTextFailure(
      service.database,
      metadataMigration.replace(
        /COMMIT;\s*$/,
        () =>
          "DO $$ BEGIN RAISE EXCEPTION 'media_metadata_upgrade_rollback_fixture'; END $$;\nCOMMIT;",
      ),
      "media_metadata_upgrade_rollback_fixture",
      { ...options, failureLabel: "media_metadata_upgrade" },
    );
    executeSqlText(
      service.database,
      `DO $$ BEGIN
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='Media' AND column_name IN ('title','defaultAlt','metadataVersion')) THEN
        RAISE EXCEPTION 'media_metadata_failed_upgrade_retained_columns'; END IF;
    END $$;`,
      options,
    );
    for (const name of [...before, foundation]) {
      const result = executePrisma(
        [
          "--filter",
          service.packageName,
          "exec",
          "prisma",
          "migrate",
          "resolve",
          "--applied",
          name,
          "--schema",
          "./prisma/schema.prisma",
        ],
        { env: serviceEnv, capture: true },
      );
      if (result.status !== 0)
        throw new Error(`media_upgrade_baseline_resolve_failed_${name}`);
    }
    for (let rerun = 0; rerun < 2; rerun++) {
      runPrismaOperation("migrate-deploy", {
        services: [service],
        env: serviceEnv,
        execute: executePrisma,
        logger,
      });
      executeSqlFile(
        service.database,
        "scripts/db/verify-media-derivatives-upgrade.sql",
        options,
      );
      executeSqlText(
        service.database,
        `DO $$ BEGIN
        IF EXISTS (SELECT 1 FROM "Media" WHERE "title" IS NOT NULL OR "defaultAlt" IS NOT NULL OR "metadataVersion" <> 1) THEN
          RAISE EXCEPTION 'media_metadata_upgrade_changed_defaults'; END IF;
        IF (SELECT count(*) FROM "MediaDerivativeGeneration") <> 0 OR
           (SELECT count(*) FROM "MediaDerivativeState") <> 0 OR
           (SELECT count(*) FROM "MediaDerivative") <> 0 THEN
          RAISE EXCEPTION 'media_derivative_upgrade_fabricated_outputs'; END IF;
      END $$;`,
        options,
      );
    }
    runPrismaOperation("migrate-status", {
      services: [service],
      env: serviceEnv,
      execute: executePrisma,
      logger,
    });
  } catch (error) {
    failure = error;
  }
  let cleanupFailure;
  if (created) {
    try {
      dropDisposableDatabase(service.database, options);
    } catch (error) {
      cleanupFailure = error;
    }
  }
  if (failure && cleanupFailure)
    throw new AggregateError(
      [failure, cleanupFailure],
      "media_upgrade_and_cleanup_failed",
    );
  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  logger.log(
    "[backend] Media populated upgrade verified: preserved=8 backfilled=3 verified-source=1 orphan-cleanup=1 processing-rollback=ok derivatives-rollback=ok metadata-rollback=ok no-fabricated-sizes=ok deploy-rerun=ok; cleaned 1 disposable database",
  );
  return service.database;
}

export function verifyProductMetadataUpgrade({
  env = process.env,
  executeDocker = run,
  executePrisma = runPnpm,
  logger = globalThis.console,
  runId = randomUUID(),
  platform = process.platform,
} = {}) {
  if (env.NODE_ENV === "production")
    throw new Error("product_metadata_upgrade_proof_requires_nonproduction");
  const original = prismaServices.find(
    (service) => service.packageName === "@nebula/product-service",
  );
  if (!original) throw new Error("product_metadata_service_missing");
  const service = disposableMigrationServices([original], runId)[0];
  const migrationRoot = path.join(
    repositoryRoot,
    original.directory,
    "prisma",
    "migrations",
  );
  const names = readdirSync(migrationRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const metadata = "20261010000100_descriptive_metadata";
  const metadataIndex = names.indexOf(metadata);
  if (metadataIndex === -1)
    throw new Error("product_metadata_upgrade_migration_set_changed");
  // This is a historical populated upgrade, not an assertion that development
  // stopped at metadata. Later migrations must deploy after its fixture/rollback.
  const before = names.slice(0, metadataIndex);
  const options = { env, execute: executeDocker, platform };
  const serviceEnv = databaseEnv(service.database, env);
  let created = false;
  let failure;
  try {
    createLocalDatabase(service.database, options);
    created = true;
    applySqlMigrations(
      service.database,
      before.map((name) => path.join(migrationRoot, name, "migration.sql")),
      options,
    );
    executeSqlFile(
      service.database,
      "scripts/db/product-metadata-upgrade-fixture.sql",
      options,
    );
    const migration = readFileSync(
      path.join(migrationRoot, metadata, "migration.sql"),
      "utf8",
    );
    if (!/COMMIT;\s*$/.test(migration))
      throw new Error("product_metadata_transaction_boundary_changed");
    expectSqlTextFailure(
      service.database,
      migration.replace(
        /COMMIT;\s*$/,
        () =>
          "DO $$ BEGIN RAISE EXCEPTION 'product_metadata_rollback_fixture'; END $$;\nCOMMIT;",
      ),
      "product_metadata_rollback_fixture",
      { ...options, failureLabel: "product_metadata_upgrade" },
    );
    executeSqlText(
      service.database,
      `DO $$ BEGIN
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND ((table_name='Product' AND column_name IN ('thumbnailTitle','thumbnailAlt')) OR (table_name='ProductGalleryImage' AND column_name IN ('title','metadataVersion')))) THEN RAISE EXCEPTION 'product_metadata_rollback_retained_columns'; END IF;
    END $$;`,
      options,
    );
    executeSqlFile(
      service.database,
      "scripts/db/verify-product-metadata-upgrade.sql",
      options,
    );
    for (const name of before) {
      const result = executePrisma(
        [
          "--filter",
          service.packageName,
          "exec",
          "prisma",
          "migrate",
          "resolve",
          "--applied",
          name,
          "--schema",
          "./prisma/schema.prisma",
        ],
        { env: serviceEnv, capture: true },
      );
      if (result.status !== 0)
        throw new Error(`product_metadata_baseline_resolve_failed_${name}`);
    }
    for (let rerun = 0; rerun < 2; rerun++) {
      runPrismaOperation("migrate-deploy", {
        services: [service],
        env: serviceEnv,
        execute: executePrisma,
        logger,
      });
      executeSqlFile(
        service.database,
        "scripts/db/verify-product-metadata-upgrade.sql",
        options,
      );
      executeSqlText(
        service.database,
        `DO $$ BEGIN
        IF EXISTS (SELECT 1 FROM "Product" WHERE "thumbnailTitle" IS NOT NULL OR "thumbnailAlt" IS NOT NULL) OR EXISTS (SELECT 1 FROM "ProductGalleryImage" WHERE "title" IS NOT NULL OR "metadataVersion"<>1) THEN RAISE EXCEPTION 'product_metadata_upgrade_changed_defaults'; END IF;
      END $$;`,
        options,
      );
    }
    runPrismaOperation("migrate-status", {
      services: [service],
      env: serviceEnv,
      execute: executePrisma,
      logger,
    });
  } catch (error) {
    failure = error;
  }
  let cleanupFailure;
  if (created) {
    try {
      dropDisposableDatabase(service.database, options);
    } catch (error) {
      cleanupFailure = error;
    }
  }
  if (failure && cleanupFailure)
    throw new AggregateError(
      [failure, cleanupFailure],
      "product_metadata_upgrade_and_cleanup_failed",
    );
  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  logger.log(
    "[backend] Product metadata populated upgrade verified: product=1 gallery=3 null-empty-Unicode-preserved=ok failed-upgrade-rollback=ok deploy-rerun=ok; cleaned 1 disposable database",
  );
  return service.database;
}

const D1_UPGRADE_TARGETS = Object.freeze({
  product: [
    "20260919000100_shop_currency_authority",
    "20260922000100_product_inventory_concurrency",
    "20260926000100_product_variants",
    "20260928000100_product_thumbnail_media_reference",
    "20260928000200_product_gallery_media_reference",
    "20260928000300_product_taxonomy_references",
    "20261010000100_descriptive_metadata",
  ],
  order: ["20260930000100_shop_currency_authority"],
});

export function assertD1UpgradeMigrationWindow(names, targets, kind) {
  // D1 proves its exact historical interval. Later D2 work has its own proofs.
  if (
    JSON.stringify(
      names.filter((name) => name >= targets[0] && name <= targets.at(-1)),
    ) !== JSON.stringify(targets)
  ) {
    throw new Error(`d1_upgrade_migration_set_changed_${kind}`);
  }
}

export function verifyD1CommerceUpgrade({
  env = process.env,
  executeDocker = run,
  executePrisma = runPnpm,
  logger = globalThis.console,
  runId = randomUUID(),
  platform = process.platform,
} = {}) {
  if (
    String(env.NODE_ENV ?? "")
      .trim()
      .toLowerCase() === "production"
  )
    throw new Error("d1_upgrade_requires_nonproduction");
  const prefix = "nebula-d1-commerce-upgrade-";
  const temporary = mkdtempSync(path.join(tmpdir(), prefix));
  const created = [];
  const proofDocker = (command, args, options) => {
    const result = executeDocker(command, args, options);
    if (result.status !== 0)
      throw new Error(
        `d1_upgrade_postgres_tool_failed_${sanitizeOutput(`${result.stdout ?? ""}\n${result.stderr ?? ""}`, env)}`,
      );
    return result;
  };
  const options = { env, execute: proofDocker, platform };
  let rollbackCases = 0;
  let failure;
  try {
    for (const [kind, targets] of Object.entries(D1_UPGRADE_TARGETS)) {
      const original = prismaServices.find(
        (s) => s.packageName === `@nebula/${kind}-service`,
      );
      if (!original) throw new Error(`d1_upgrade_service_missing_${kind}`);
      const service = disposableMigrationServices([original], runId)[0];
      const source = path.join(repositoryRoot, original.directory, "prisma");
      const migrationRoot = path.join(source, "migrations");
      const names = readdirSync(migrationRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();
      assertD1UpgradeMigrationWindow(names, targets, kind);
      const staged = path.join(temporary, kind);
      mkdirSync(path.join(staged, "migrations"), { recursive: true });
      const schema = path.join(staged, "schema.prisma");
      copyFileSync(path.join(source, "schema.prisma"), schema);
      copyFileSync(
        path.join(migrationRoot, "migration_lock.toml"),
        path.join(staged, "migrations", "migration_lock.toml"),
      );
      const copyMigration = (name, sql) => {
        const directory = path.join(staged, "migrations", name);
        mkdirSync(directory, { recursive: true });
        writeFileSync(
          path.join(directory, "migration.sql"),
          sql ??
            readFileSync(
              path.join(migrationRoot, name, "migration.sql"),
              "utf8",
            ),
        );
      };
      const serviceEnv = databaseEnv(service.database, env);
      const prisma = (operation, extra = [], expectedFailure) => {
        const result = executePrisma(
          [
            "--filter",
            service.packageName,
            "exec",
            "prisma",
            "migrate",
            operation,
            ...extra,
            "--schema",
            schema,
          ],
          { env: serviceEnv, capture: true, emitCaptured: false },
        );
        if (expectedFailure) {
          if (
            result.status === 0 ||
            !`${result.stdout ?? ""}\n${result.stderr ?? ""}`.includes(
              expectedFailure,
            )
          )
            throw new Error(
              `d1_upgrade_expected_failure_missing_${expectedFailure}_${sanitizeOutput(`${result.stdout ?? ""}\n${result.stderr ?? ""}`, serviceEnv)}`,
            );
        } else if (result.status !== 0) {
          throw new Error(
            `d1_upgrade_prisma_${kind}_${operation}_failed_${sanitizeOutput(`${result.stdout ?? ""}\n${result.stderr ?? ""}`, serviceEnv)}`,
          );
        }
      };
      for (const name of names.filter((name) => name < targets[0]))
        copyMigration(name);
      createLocalDatabase(service.database, options);
      created.push(service.database);
      prisma("deploy");
      executeSqlFile(
        service.database,
        `scripts/db/d1-${kind}-upgrade-fixture.sql`,
        options,
      );
      executeSqlFile(
        service.database,
        "scripts/db/d1-upgrade-snapshots.sql",
        options,
      );
      for (const name of targets) {
        executeSqlText(
          service.database,
          'TRUNCATE "_d1_upgrade_schema"; INSERT INTO "_d1_upgrade_schema" SELECT "_d1_upgrade_schema_facts"();',
          options,
        );
        const originalSql = readFileSync(
          path.join(migrationRoot, name, "migration.sql"),
          "utf8",
        );
        const marker = `d1_upgrade_rollback_${name}`;
        const fault = `DO $$ BEGIN RAISE EXCEPTION '${marker}'; END $$;`;
        const explicitTransaction =
          /^\s*BEGIN;/u.test(originalSql) && /COMMIT;\s*$/u.test(originalSql);
        const faulty = /COMMIT;\s*$/u.test(originalSql)
          ? originalSql.replace(/COMMIT;\s*$/u, () => `${fault}\nCOMMIT;\n`)
          : `${originalSql}\n${fault}\n`;
        if (explicitTransaction) {
          // Prisma can replace the first SQL error inside BEGIN/COMMIT with
          // an aborted-transaction error. Require the original marker via psql.
          expectSqlTextFailure(service.database, faulty, marker, {
            env,
            execute: executeDocker,
            platform,
            failureLabel: "d1_upgrade",
          });
        } else {
          copyMigration(name, faulty);
          prisma("deploy", [], marker);
        }
        executeSqlText(
          service.database,
          `SELECT "_d1_upgrade_check_legacy"();
DO $$ BEGIN IF "_d1_upgrade_schema_facts"() IS DISTINCT FROM (SELECT "facts" FROM "_d1_upgrade_schema") THEN RAISE EXCEPTION 'd1_upgrade_failed_migration_changed_schema'; END IF; END $$;`,
          options,
        );
        rollbackCases += 1;
        if (!explicitTransaction) prisma("resolve", ["--rolled-back", name]);
        copyMigration(name, originalSql);
        prisma("deploy");
        executeSqlText(
          service.database,
          'SELECT "_d1_upgrade_check_legacy"();',
          options,
        );
        logger.log(`[backend] D1 upgrade/rollback: ${kind} ${name}=ok`);
      }
      executeSqlFile(
        service.database,
        `scripts/db/verify-d1-${kind}-upgrade.sql`,
        options,
      );
      if (kind === "product")
        verifyProductInventoryContract(service.database, {
          env,
          executeDocker: proofDocker,
          platform,
        });
      executeSqlText(
        service.database,
        'TRUNCATE "_d1_upgrade_schema"; INSERT INTO "_d1_upgrade_schema" SELECT "_d1_upgrade_schema_facts"();',
        options,
      );
      for (let rerun = 0; rerun < 2; rerun++) {
        prisma("deploy");
        prisma("status");
        executeSqlFile(
          service.database,
          `scripts/db/verify-d1-${kind}-upgrade.sql`,
          options,
        );
        executeSqlText(
          service.database,
          `DO $$ BEGIN IF "_d1_upgrade_schema_facts"() IS DISTINCT FROM (SELECT "facts" FROM "_d1_upgrade_schema") THEN RAISE EXCEPTION 'd1_upgrade_rerun_changed_schema'; END IF; END $$;`,
          options,
        );
      }
    }
  } catch (error) {
    failure = error;
  }
  const cleanup = [];
  for (const database of created.reverse()) {
    try {
      dropDisposableDatabase(database, options);
    } catch (error) {
      cleanup.push(error);
    }
  }
  try {
    const resolved = path.resolve(temporary);
    if (
      path.dirname(resolved) !== path.resolve(tmpdir()) ||
      !path.basename(resolved).startsWith(prefix)
    )
      throw new Error("d1_upgrade_temporary_cleanup_path_invalid");
    rmSync(resolved, { recursive: true, force: true });
  } catch (error) {
    cleanup.push(error);
  }
  if (cleanup.length)
    throw new AggregateError(
      [...(failure ? [failure] : []), ...cleanup],
      "d1_upgrade_and_cleanup_failed",
    );
  if (failure) throw failure;
  logger.log(
    `[backend] D1 populated upgrade verified: services=2 migrations=8 rollback=${rollbackCases} legacy-preserved=ok deploy-rerun=ok; cleaned ${created.length} disposable databases`,
  );
  return { databases: created, rollbackCases };
}

export function verifyCleanMigrations({
  services = prismaServices,
  env = process.env,
  executeDocker = run,
  executePrisma = runPnpm,
  logger = console,
  runId = randomUUID(),
} = {}) {
  const disposable = disposableMigrationServices(services, runId);
  const created = [];
  let failure;

  try {
    runPostgresTool(
      ["pg_isready", "--username", "postgres", "--dbname", "postgres"],
      {
        label: "readiness",
        env,
        execute: executeDocker,
      },
    );

    for (const service of disposable) {
      runPostgresTool(
        [
          "createdb",
          "--username",
          "postgres",
          "--template",
          "template0",
          service.database,
        ],
        {
          label: `create_${service.database}`,
          env,
          execute: executeDocker,
        },
      );
      created.push(service.database);

      const serviceEnv = databaseEnv(service.database, env);
      runPrismaOperation("migrate-deploy", {
        services: [service],
        env: serviceEnv,
        execute: executePrisma,
        logger,
      });
      runPrismaOperation("migrate-status", {
        services: [service],
        env: serviceEnv,
        execute: executePrisma,
        logger,
      });
      if (service.packageName === "@nebula/product-service") {
        executeSqlFile(
          service.database,
          "scripts/db/verify-product-metadata.sql",
          { env, execute: executeDocker },
        );
        verifyProductInventoryContract(service.database, {
          env,
          executeDocker,
        });
        logger.log(
          `[backend] Product inventory and variant database contracts verified: ${service.name}`,
        );
      }
      if (service.packageName === "@nebula/media-service") {
        const sql = readFileSync(
          path.join(
            repositoryRoot,
            "scripts",
            "db",
            "verify-media-processing.sql",
          ),
          "utf8",
        );
        runPostgresTool(
          [
            "psql",
            "--username",
            "postgres",
            "--dbname",
            service.database,
            "--set=ON_ERROR_STOP=1",
            "--file=-",
          ],
          {
            label: `media_processing_${service.database}`,
            env,
            execute: executeDocker,
            input: sql,
          },
        );
        logger.log(
          `[backend] Media processing database contracts verified: ${service.name}`,
        );
        executeSqlFile(
          service.database,
          "scripts/db/verify-media-derivatives.sql",
          { env, execute: executeDocker },
        );
        logger.log(
          `[backend] Saved derivative database constraints verified: ${service.name}`,
        );
        executeSqlFile(
          service.database,
          "scripts/db/verify-media-metadata.sql",
          { env, execute: executeDocker },
        );
        runPackageScript(service.packageName, "test:processing:db", {
          env: serviceEnv,
          execute: executePrisma,
        });
        logger.log(
          `[backend] Media processing and saved derivative claim, lease, atomic replacement, retry, deletion and watermark proofs passed: ${service.name}`,
        );
      }
      if (service.packageName === "@nebula/tenant-authority-service") {
        verifyTenantAuthorityRegistrationRecords(service.database, {
          env,
          executeDocker,
        });
        const seedEnv = {
          ...serviceEnv,
          NODE_ENV: "development",
          AUTHORITY_AUDIT_HMAC_KEY_ID: "disposable-verifier-v1",
          AUTHORITY_AUDIT_HMAC_KEY:
            "disposable-tenant-authority-verifier-key-only",
        };
        runPrismaOperation("seed", {
          services: [service],
          env: seedEnv,
          execute: executePrisma,
          logger,
        });
        runPrismaOperation("seed", {
          services: [service],
          env: seedEnv,
          execute: executePrisma,
          logger,
        });
        verifyTenantAuthorityDefaultSeed(service.database, {
          env,
          executeDocker,
        });
      }
    }
  } catch (error) {
    failure = error;
  }

  let cleanupFailure;
  for (const database of created.reverse()) {
    try {
      dropDisposableDatabase(database, {
        env,
        execute: executeDocker,
      });
    } catch (error) {
      cleanupFailure ??= error;
    }
  }

  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  return disposable.map((service) => service.database);
}

export function verifyF4Batch3RoleSeeds({
  env = process.env,
  executeDocker = run,
  executePnpm = runPnpm,
  logger = console,
  platform = process.platform,
  runId = randomUUID(),
} = {}) {
  const selected = [
    "@nebula/user-service",
    "@nebula/tenant-authority-service",
  ].map((packageName) => {
    const service = prismaServices.find(
      (candidate) => candidate.packageName === packageName,
    );
    if (!service) throw new Error(`f4_batch3_service_missing_${packageName}`);
    return service;
  });
  const [userService, authorityService] = disposableMigrationServices(
    selected,
    runId,
  );
  const created = [];
  let failure;

  const userEnv = databaseEnv(userService.database, env);
  const authorityEnv = {
    ...databaseEnv(authorityService.database, env),
    NODE_ENV: "development",
    AUTHORITY_AUDIT_HMAC_KEY_ID: "f4-batch3-disposable-audit-v1",
    AUTHORITY_AUDIT_HMAC_KEY: "f4-batch3-disposable-audit-integrity-key",
    AUTHORITY_MEMBERSHIP_EPOCH_HMAC_KEY_ID:
      "f4-batch3-disposable-membership-v1",
    AUTHORITY_MEMBERSHIP_EPOCH_HMAC_KEY:
      "f4-batch3-disposable-membership-integrity-key",
  };

  try {
    runPostgresTool(
      ["pg_isready", "--username", "postgres", "--dbname", "postgres"],
      { label: "readiness", env, execute: executeDocker, platform },
    );

    for (const service of [userService, authorityService]) {
      createLocalDatabase(service.database, {
        env,
        execute: executeDocker,
        platform,
      });
      created.push(service.database);
      const serviceEnv =
        service.packageName === userService.packageName
          ? userEnv
          : authorityEnv;
      runPrismaOperation("migrate-deploy", {
        services: [service],
        env: serviceEnv,
        execute: executePnpm,
        logger,
      });
      runPrismaOperation("migrate-status", {
        services: [service],
        env: serviceEnv,
        execute: executePnpm,
        logger,
      });
    }

    for (let runIndex = 0; runIndex < 2; runIndex += 1) {
      runPrismaOperation("seed", {
        services: [authorityService],
        env: authorityEnv,
        execute: executePnpm,
        logger,
      });
      runPrismaOperation("seed", {
        services: [userService],
        env: userEnv,
        execute: executePnpm,
        logger,
      });
    }
    verifyTenantAuthorityDefaultSeed(authorityService.database, {
      env,
      executeDocker,
      platform,
    });

    const legacyAudit = capturedJson(
      runPackageScript(userService.packageName, "audit:f4-legacy-roles", {
        args: ["--json"],
        env: userEnv,
        execute: executePnpm,
      }),
      "f4_batch3_legacy_audit",
    );
    const legacySnapshot = JSON.stringify(legacyAudit);
    for (let runIndex = 0; runIndex < 2; runIndex += 1) {
      runPackageScript(
        authorityService.packageName,
        "backfill:f4-legacy-roles",
        {
          env: authorityEnv,
          execute: executePnpm,
          input: legacySnapshot,
        },
      );
    }

    for (let runIndex = 0; runIndex < 2; runIndex += 1) {
      runPackageScript(userService.packageName, "seed:f4-editor-user", {
        env: userEnv,
        execute: executePnpm,
      });
    }
    const fixture = capturedJson(
      runPackageScript(
        userService.packageName,
        "export:f4-default-role-fixtures",
        { env: userEnv, execute: executePnpm },
      ),
      "f4_batch3_role_fixture",
    );
    const fixtureSnapshot = JSON.stringify(fixture);
    for (let runIndex = 0; runIndex < 2; runIndex += 1) {
      runPackageScript(
        authorityService.packageName,
        "seed:f4-default-role-fixtures",
        {
          env: authorityEnv,
          execute: executePnpm,
          input: fixtureSnapshot,
        },
      );
    }

    // Adversarial second pass: rerun earlier stateful steps after item 3. The
    // importer intentionally receives its original bounded snapshot; a newly
    // created editor is not reclassified as pre-migration legacy data.
    runPrismaOperation("seed", {
      services: [userService],
      env: userEnv,
      execute: executePnpm,
      logger,
    });
    runPrismaOperation("seed", {
      services: [authorityService],
      env: authorityEnv,
      execute: executePnpm,
      logger,
    });
    runPackageScript(authorityService.packageName, "backfill:f4-legacy-roles", {
      env: authorityEnv,
      execute: executePnpm,
      input: legacySnapshot,
    });
    runPackageScript(userService.packageName, "seed:f4-editor-user", {
      env: userEnv,
      execute: executePnpm,
    });
    const rerunFixture = capturedJson(
      runPackageScript(
        userService.packageName,
        "export:f4-default-role-fixtures",
        { env: userEnv, execute: executePnpm },
      ),
      "f4_batch3_role_fixture_rerun",
    );
    if (JSON.stringify(rerunFixture) !== fixtureSnapshot) {
      throw new Error("f4_batch3_role_fixture_rerun_mismatch");
    }
    runPackageScript(
      authorityService.packageName,
      "seed:f4-default-role-fixtures",
      {
        env: authorityEnv,
        execute: executePnpm,
        input: fixtureSnapshot,
      },
    );

    // R2 must preserve the final role graph across evidence and earlier-seed reruns.
    executeSqlText(
      authorityService.database,
      `
-- Persist the complete old rows across separate psql/seed processes.
CREATE TABLE "_r2_snapshot" ("tableName" text PRIMARY KEY, "rows" jsonb NOT NULL);
DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['Membership', 'MembershipEpoch', 'TenantRoleGrant', 'SiteRoleGrant', 'PlatformGrant', 'AuthorityAuditEvent', 'AuthorityInvalidationOutbox'] LOOP
    EXECUTE format(
      'INSERT INTO "_r2_snapshot" SELECT %L, COALESCE(jsonb_agg(to_jsonb(t) ORDER BY t."id"), ''[]''::jsonb) FROM %I t',
      table_name, table_name
    );
  END LOOP;
END $$;
    `,
      { env, execute: executeDocker, platform },
    );
    for (let runIndex = 0; runIndex < 2; runIndex += 1) {
      runPackageScript(
        authorityService.packageName,
        "backfill:f4-default-actors",
        {
          env: authorityEnv,
          execute: executePnpm,
        },
      );
    }
    runPrismaOperation("seed", {
      services: [authorityService],
      env: authorityEnv,
      execute: executePnpm,
      logger,
    });
    runPackageScript(
      authorityService.packageName,
      "backfill:f4-default-actors",
      {
        env: authorityEnv,
        execute: executePnpm,
      },
    );

    const postFixtureAudit = capturedJson(
      runPackageScript(userService.packageName, "audit:f4-legacy-roles", {
        args: ["--json"],
        env: userEnv,
        execute: executePnpm,
      }),
      "f4_batch3_post_fixture_audit",
    );
    if (
      postFixtureAudit.backfillStatus !== "READY" ||
      postFixtureAudit.totalUsers !== legacyAudit.totalUsers + 1 ||
      postFixtureAudit.roleCounts?.user !== legacyAudit.roleCounts?.user + 1
    ) {
      throw new Error("f4_batch3_post_fixture_audit_mismatch");
    }

    for (const [service, serviceEnv] of [
      [userService, userEnv],
      [authorityService, authorityEnv],
    ]) {
      runPrismaOperation("migrate-status", {
        services: [service],
        env: serviceEnv,
        execute: executePnpm,
        logger,
      });
    }
    verifySqlFile(
      userService.database,
      "scripts/db/verify-f4-batch3-user-role-seeds.sql",
      { env, execute: executeDocker, platform },
    );
    verifySqlFile(
      authorityService.database,
      "scripts/db/verify-f4-batch3-authority-role-seeds.sql",
      { env, execute: executeDocker, platform },
    );
    runPackageScript(
      authorityService.packageName,
      "verify:batch3-actor-resolution",
      { env: authorityEnv, execute: executePnpm },
    );
  } catch (error) {
    failure = error;
  }

  let cleanupFailure;
  for (const database of created.reverse()) {
    try {
      dropDisposableDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
    } catch (error) {
      cleanupFailure ??= error;
    }
  }

  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
  return [userService.database, authorityService.database];
}

export const RESTORE_CONFIRMATION = "RESTORE_LOCAL_DATABASES";
export const BACKUP_MANIFEST = "manifest.json";

function resolveBackupDirectory(input, { mustExist = false } = {}) {
  if (typeof input !== "string" || !input.trim()) {
    throw new Error("backup_directory_required");
  }
  const resolved = path.resolve(repositoryRoot, input.trim());
  if (resolved === repositoryRoot || resolved === path.parse(resolved).root) {
    throw new Error("backup_directory_unsafe");
  }
  if (
    mustExist &&
    (!existsSync(resolved) || !statSync(resolved).isDirectory())
  ) {
    throw new Error("backup_directory_missing");
  }
  return resolved;
}

function backupManifest() {
  return {
    version: 1,
    format: "postgres-custom",
    createdAt: new Date().toISOString(),
    databases: maintenanceDatabaseServices.map((service) => ({
      service: service.name,
      database: service.database,
      file: `${service.database}.dump`,
    })),
  };
}

export function validateBackupManifest(value) {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    value.format !== "postgres-custom" ||
    !Array.isArray(value.databases)
  ) {
    throw new Error("backup_manifest_invalid");
  }

  const expected = backupManifest().databases;
  if (value.databases.length !== expected.length) {
    throw new Error("backup_manifest_database_inventory_mismatch");
  }

  for (let index = 0; index < expected.length; index += 1) {
    const actual = value.databases[index];
    const wanted = expected[index];
    if (
      !isRecord(actual) ||
      actual.service !== wanted.service ||
      actual.database !== wanted.database ||
      actual.file !== wanted.file
    ) {
      throw new Error("backup_manifest_database_inventory_mismatch");
    }
  }

  return value;
}

function runningBackendServices({
  env = process.env,
  execute = run,
  platform = process.platform,
} = {}) {
  const result = execute(
    dockerExecutable(platform),
    ["compose", "ps", "--services", "--status", "running"],
    { env, capture: true, emitCaptured: false },
  );
  if (result.status !== 0) {
    throw new Error(
      `docker_compose_running_services_failed_exit_${result.status ?? "unknown"}`,
    );
  }
  const running = new Set(
    String(result.stdout ?? "")
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean),
  );
  return maintenanceDockerServices.filter((service) => running.has(service));
}

function assertDatabaseMaintenance(options) {
  const running = runningBackendServices(options);
  if (running.length > 0) {
    throw new Error(`backend_services_must_be_stopped_${running.join("_")}`);
  }
  runPostgresTool(
    ["pg_isready", "--username", "postgres", "--dbname", "postgres"],
    {
      label: "readiness",
      env: options?.env,
      execute: options?.execute,
      platform: options?.platform,
    },
  );
}

function dockerPostgresBinaryArgs(tool, args) {
  return ["compose", "exec", "-T", "postgres", tool, ...args];
}

export async function backupLocalDatabases(
  directory,
  {
    env = process.env,
    execute = run,
    executeBinary = runBinary,
    logger = console,
    platform = process.platform,
  } = {},
) {
  const target = resolveBackupDirectory(directory);
  if (existsSync(target)) throw new Error("backup_directory_already_exists");

  assertDatabaseMaintenance({ env, execute, platform });
  mkdirSync(path.dirname(target), { recursive: true });
  mkdirSync(target);
  let completed = false;

  try {
    const manifest = backupManifest();
    for (const entry of manifest.databases) {
      const outputPath = path.join(target, entry.file);
      logger.log(`[backend] backup: ${entry.service} (${entry.database})`);
      let result;
      try {
        result = await executeBinary(
          dockerExecutable(platform),
          dockerPostgresBinaryArgs("pg_dump", [
            "--username",
            "postgres",
            "--format=custom",
            "--no-owner",
            "--no-privileges",
            "--dbname",
            entry.database,
          ]),
          { env, outputPath },
        );
      } catch {
        throw new Error(`backup_${entry.database}_failed_to_start`);
      }
      if (result.status !== 0) {
        throw new Error(
          `backup_${entry.database}_failed_exit_${result.status ?? "unknown"}`,
        );
      }
    }

    writeFileSync(
      path.join(target, BACKUP_MANIFEST),
      `${JSON.stringify(manifest, null, 2)}\n`,
      { encoding: "utf8", flag: "wx" },
    );
    completed = true;
    return target;
  } finally {
    if (!completed) rmSync(target, { recursive: true, force: true });
  }
}

export async function restoreLocalDatabases(
  directory,
  confirmation,
  {
    env = process.env,
    execute = run,
    executeBinary = runBinary,
    logger = console,
    platform = process.platform,
  } = {},
) {
  if (confirmation !== RESTORE_CONFIRMATION) {
    throw new Error("restore_confirmation_required");
  }

  const source = resolveBackupDirectory(directory, { mustExist: true });
  const manifestPath = path.join(source, BACKUP_MANIFEST);
  if (!existsSync(manifestPath)) throw new Error("backup_manifest_missing");

  let parsed;
  try {
    parsed = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    throw new Error("backup_manifest_invalid");
  }
  const manifest = validateBackupManifest(parsed);
  for (const entry of manifest.databases) {
    const dumpPath = path.join(source, entry.file);
    if (!existsSync(dumpPath) || !statSync(dumpPath).isFile()) {
      throw new Error(`backup_${entry.database}_dump_missing`);
    }
  }

  assertDatabaseMaintenance({ env, execute, platform });

  for (const entry of manifest.databases) {
    const database = assertDatabaseName(entry.database);
    logger.log(`[backend] restore: ${entry.service} (${database})`);
    runPostgresTool(
      ["dropdb", "--username", "postgres", "--if-exists", "--force", database],
      { label: `drop_${database}`, env, execute, platform },
    );
    runPostgresTool(
      [
        "createdb",
        "--username",
        "postgres",
        "--template",
        "template0",
        database,
      ],
      { label: `create_${database}`, env, execute, platform },
    );

    let result;
    try {
      result = await executeBinary(
        dockerExecutable(platform),
        dockerPostgresBinaryArgs("pg_restore", [
          "--username",
          "postgres",
          "--dbname",
          database,
          "--no-owner",
          "--no-privileges",
          "--exit-on-error",
        ]),
        { env, inputPath: path.join(source, entry.file) },
      );
    } catch {
      throw new Error(`restore_${database}_failed_to_start`);
    }
    if (result.status !== 0) {
      throw new Error(
        `restore_${database}_failed_exit_${result.status ?? "unknown"}`,
      );
    }
  }
}

const RECOVERY_PROBE_HEX = "0001027f80feff";

function createLocalDatabase(database, options) {
  runPostgresTool(
    [
      "createdb",
      "--username",
      "postgres",
      "--template",
      "template0",
      assertDatabaseName(database),
    ],
    { ...options, label: `create_${database}` },
  );
}

function queryLocalDatabase(database, sql, options) {
  return runPostgresTool(
    [
      "psql",
      "--username",
      "postgres",
      "--dbname",
      assertDatabaseName(database),
      "--set",
      "ON_ERROR_STOP=1",
      "--tuples-only",
      "--no-align",
      "--command",
      sql,
    ],
    { ...options, label: `query_${database}`, emitCaptured: false },
  );
}

async function verifyBinaryRecoveryRoundTrip({
  env,
  executeDocker,
  executeBinary,
  platform,
  temporary,
  runId,
}) {
  const safeRunId = String(runId)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 12);
  if (!safeRunId) throw new Error("recovery_verification_run_id_invalid");
  const database = assertDatabaseName(`nebula_recovery_verify_${safeRunId}`);
  const dumpPath = path.join(temporary, `${database}.dump`);
  let created = false;

  try {
    createLocalDatabase(database, {
      env,
      execute: executeDocker,
      platform,
    });
    created = true;
    queryLocalDatabase(
      database,
      `CREATE TABLE recovery_probe (id integer PRIMARY KEY, payload bytea NOT NULL); INSERT INTO recovery_probe (id, payload) VALUES (1, decode('${RECOVERY_PROBE_HEX}', 'hex'));`,
      { env, execute: executeDocker, platform },
    );

    const dump = await executeBinary(
      dockerExecutable(platform),
      dockerPostgresBinaryArgs("pg_dump", [
        "--username",
        "postgres",
        "--format=custom",
        "--no-owner",
        "--no-privileges",
        "--dbname",
        database,
      ]),
      { env, outputPath: dumpPath },
    );
    if (dump.status !== 0) {
      throw new Error(
        `recovery_probe_backup_failed_exit_${dump.status ?? "unknown"}`,
      );
    }

    dropDisposableDatabase(database, {
      env,
      execute: executeDocker,
      platform,
    });
    created = false;
    createLocalDatabase(database, {
      env,
      execute: executeDocker,
      platform,
    });
    created = true;

    const restore = await executeBinary(
      dockerExecutable(platform),
      dockerPostgresBinaryArgs("pg_restore", [
        "--username",
        "postgres",
        "--dbname",
        database,
        "--no-owner",
        "--no-privileges",
        "--exit-on-error",
      ]),
      { env, inputPath: dumpPath },
    );
    if (restore.status !== 0) {
      throw new Error(
        `recovery_probe_restore_failed_exit_${restore.status ?? "unknown"}`,
      );
    }

    const probe = queryLocalDatabase(
      database,
      "SELECT encode(payload, 'hex') FROM recovery_probe WHERE id = 1;",
      { env, execute: executeDocker, platform },
    );
    if (String(probe.stdout ?? "").trim() !== RECOVERY_PROBE_HEX) {
      throw new Error("recovery_probe_binary_mismatch");
    }
  } finally {
    if (created) {
      dropDisposableDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
    }
  }
}

function copyPrismaWithIntentionalFailure(service, temporary) {
  const source = path.join(repositoryRoot, service.directory, "prisma");
  const target = path.join(temporary, `${service.name}-prisma`);
  cpSync(source, target, {
    recursive: true,
    filter: (entry) => !entry.includes(`${path.sep}generated`),
  });
  const migration = path.join(
    target,
    "migrations",
    "99999999999999_intentional_recovery_failure",
  );
  mkdirSync(migration, { recursive: true });
  writeFileSync(
    path.join(migration, "migration.sql"),
    "THIS IS INTENTIONALLY INVALID SQL;\n",
    { encoding: "utf8", flag: "wx" },
  );
  return path.join(target, "schema.prisma");
}

function replacePrismaSchemaArg(args, schemaPath) {
  const next = [...args];
  const schemaIndex = next.indexOf("./prisma/schema.prisma");
  if (schemaIndex === -1) throw new Error("prisma_schema_argument_missing");
  next[schemaIndex] = schemaPath;
  return next;
}

async function verifyMigrationFailureRecovery({
  env,
  executeDocker,
  executePrisma,
  logger,
  platform,
  temporary,
  runId,
}) {
  const services = disposableMigrationServices(
    prismaServices.slice(0, 3),
    `${runId}failure`,
  );
  const failingService = services[1];
  const laterService = services[2];
  const failingSchema = copyPrismaWithIntentionalFailure(
    failingService,
    temporary,
  );
  const created = [];
  let failure;

  try {
    for (const service of services) {
      createLocalDatabase(service.database, {
        env,
        execute: executeDocker,
        platform,
      });
      created.push(service.database);
    }

    const executeWithFailure = (args, options) => {
      const isFailingDeploy =
        args[1] === failingService.packageName && args.includes("deploy");
      return executePrisma(
        isFailingDeploy ? replacePrismaSchemaArg(args, failingSchema) : args,
        isFailingDeploy ? { ...options, emitCaptured: false } : options,
      );
    };

    try {
      runPrismaOperation("migrate-deploy", {
        services,
        env,
        environmentFor: (service) => databaseEnv(service.database, env),
        execute: executeWithFailure,
        logger,
      });
      throw new Error("intentional_migration_failure_did_not_fail");
    } catch (error) {
      if (
        !(error instanceof Error) ||
        !error.message.includes(failingService.name)
      ) {
        throw error;
      }
    }

    const laterState = queryLocalDatabase(
      laterService.database,
      "SELECT to_regclass('public._prisma_migrations') IS NULL;",
      { env, execute: executeDocker, platform },
    );
    if (String(laterState.stdout ?? "").trim() !== "t") {
      throw new Error("migration_failure_did_not_stop_later_service");
    }

    dropDisposableDatabase(failingService.database, {
      env,
      execute: executeDocker,
      platform,
    });
    const failedIndex = created.indexOf(failingService.database);
    if (failedIndex === -1)
      throw new Error("recovery_database_tracking_failed");
    created.splice(failedIndex, 1);
    createLocalDatabase(failingService.database, {
      env,
      execute: executeDocker,
      platform,
    });
    created.push(failingService.database);

    const recoveredEnv = databaseEnv(failingService.database, env);
    runPrismaOperation("migrate-deploy", {
      services: [failingService],
      env: recoveredEnv,
      execute: executePrisma,
      logger,
    });
    runPrismaOperation("migrate-status", {
      services: [failingService],
      env: recoveredEnv,
      execute: executePrisma,
      logger,
    });
  } catch (error) {
    failure = error;
  }

  let cleanupFailure;
  for (const database of created.reverse()) {
    try {
      dropDisposableDatabase(database, {
        env,
        execute: executeDocker,
        platform,
      });
    } catch (error) {
      cleanupFailure ??= error;
    }
  }
  if (failure) throw failure;
  if (cleanupFailure) throw cleanupFailure;
}

export async function verifyDatabaseRecovery({
  env = process.env,
  executeDocker = run,
  executeBinary = runBinary,
  executePrisma = runPnpm,
  logger = console,
  platform = process.platform,
  runId = randomUUID(),
} = {}) {
  const temporary = mkdtempSync(
    path.join(tmpdir(), "nebula-database-recovery-"),
  );
  try {
    runPostgresTool(
      ["pg_isready", "--username", "postgres", "--dbname", "postgres"],
      { label: "readiness", env, execute: executeDocker, platform },
    );
    await verifyBinaryRecoveryRoundTrip({
      env,
      executeDocker,
      executeBinary,
      platform,
      temporary,
      runId,
    });
    await verifyMigrationFailureRecovery({
      env,
      executeDocker,
      executePrisma,
      logger,
      platform,
      temporary,
      runId,
    });
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

function expectedDatabaseNames(services = prismaServices) {
  return services.map((service) => service.database);
}

export function missingExpectedDatabases(output, services = prismaServices) {
  const existing = new Set(
    String(output ?? "")
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean),
  );
  return expectedDatabaseNames(services).filter(
    (database) => !existing.has(database),
  );
}

export async function waitForExpectedDatabases({
  env = process.env,
  execute = run,
  logger = console,
  now = Date.now,
  platform = process.platform,
  sleep = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
  timeoutMs = 120_000,
} = {}) {
  const deadline = now() + timeoutMs;
  let missing = expectedDatabaseNames();

  while (now() < deadline) {
    const result = execute(
      dockerExecutable(platform),
      [
        "compose",
        "exec",
        "-T",
        "postgres",
        "psql",
        "--username",
        "postgres",
        "--dbname",
        "postgres",
        "--tuples-only",
        "--no-align",
        "--command",
        "SELECT datname FROM pg_database;",
      ],
      { env, capture: true, emitCaptured: false },
    );
    if (result.status === 0) {
      missing = missingExpectedDatabases(result.stdout);
      if (missing.length === 0) {
        logger.log("[backend] database inventory is ready");
        return;
      }
    }
    await sleep(2_000);
  }

  throw new Error(`expected_databases_wait_timed_out_${missing.join("_")}`);
}

async function requestBackendHealth(service, fetchImpl) {
  const url = `http://127.0.0.1:${service.httpPort}/health/ready`;
  // Boot runs synchronous CLI commands after readiness. Do not leave pooled
  // probe sockets that can expire while the event loop is blocked and then be
  // reused by a demo mutation before their close events have been processed.
  const response = await fetchImpl(url, {
    cache: "no-store",
    headers: { connection: "close" },
  });
  const body = await response.json();
  if (!response.ok || body?.status !== "ok" || body?.service !== service.name) {
    throw new Error(`backend_health_invalid_${service.name}`);
  }
  return { service: service.name, url, body };
}

async function waitForHealth(
  service,
  deadline,
  {
    fetchImpl = globalThis.fetch,
    now = Date.now,
    sleep = (milliseconds) =>
      new Promise((resolve) => setTimeout(resolve, milliseconds)),
  } = {},
) {
  while (now() < deadline) {
    try {
      return await requestBackendHealth(service, fetchImpl);
    } catch {
      // The service may still be starting. Retry until the shared deadline.
    }
    await sleep(2_000);
  }
  throw new Error(`health_wait_timed_out_${service.name}`);
}

export async function checkBackendHealth({
  fetchImpl = globalThis.fetch,
  logger = console,
  services = backendServices,
} = {}) {
  const results = [];
  for (const service of services) {
    let result;
    try {
      result = await requestBackendHealth(service, fetchImpl);
    } catch {
      throw new Error(`backend_health_failed_${service.name}`);
    }
    logger.log(`[backend] health: ${service.name}=ok`);
    results.push(result);
  }
  return results;
}

export function downBackend({
  env = process.env,
  execute = run,
  logger = console,
  platform = process.platform,
} = {}) {
  runCompose(["down"], {
    label: "down",
    env,
    execute,
    platform,
  });
  logger.log("[backend] stack stopped; named volumes were preserved");
}

export function ensureBackendEnvironment() {
  ensureExample(".env", ".env.example");
  for (const service of backendServices) {
    ensureExample(
      `${service.directory}/.env`,
      `${service.directory}/.env.example`,
    );
  }
}

export async function provisionBackend({
  ensureEnvironment = ensureBackendEnvironment,
  env = process.env,
  executeDocker = run,
  executePnpm = runPnpm,
  fetchImpl = globalThis.fetch,
  logger = console,
  now = Date.now,
  platform = process.platform,
  seedDemo = seedBackendDemo,
  sleep = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
} = {}) {
  ensureEnvironment();

  const storage = configuredMediaStorage(
    runCompose(["config", "--format", "json"], {
      label: "storage-configuration",
      env,
      execute: executeDocker,
      platform,
      capture: true,
      emitCaptured: false,
    }).stdout,
  );

  runCompose(
    [
      "up",
      "-d",
      "--wait",
      "--wait-timeout",
      "120",
      "postgres",
      "redis",
      "realm-auth-default-redis",
      storage.service,
    ],
    {
      label: "infrastructure",
      env,
      execute: executeDocker,
      platform,
    },
  );

  runCompose(["run", "-T", "--rm", "--no-deps", "tenant-authority-db-init"], {
    label: "tenant-authority-database",
    env,
    execute: executeDocker,
    platform,
  });

  runCompose(["run", "-T", "--rm", "--no-deps", "realm-auth-db-init"], {
    label: "realm-auth-databases",
    env,
    execute: executeDocker,
    platform,
  });

  await waitForExpectedDatabases({
    env,
    execute: executeDocker,
    logger,
    now,
    platform,
    sleep,
  });

  prepareLocalDatabases({ env, executePnpm, executeDocker, logger, platform });

  const build = executePnpm(["run", "docker:build:backend"], { env });
  if (build.status !== 0) {
    throw new Error(
      `backend_image_build_failed_exit_${build.status ?? "unknown"}`,
    );
  }

  runCompose(["up", "-d", "--no-build"], {
    label: "services",
    env,
    execute: executeDocker,
    platform,
  });

  const deadline = now() + 240_000;
  await Promise.all(
    composeServices.map((service) =>
      waitForHealth(service, deadline, { fetchImpl, now, sleep }),
    ),
  );
  await seedDemo({ env, executePnpm, fetchImpl, logger });
  logger.log("[backend] boot complete; all backend services are ready");
}

export function buildDevCommands(services = backendServices) {
  return services.map(
    (service) => `pnpm run dev:${service.name.replace(/-service$/, "")}`,
  );
}

const BACKEND_QUALITY_TASKS = new Set(["lint", "check-types", "build"]);

export function buildBackendQualityArgs(task, services = backendServices) {
  if (!BACKEND_QUALITY_TASKS.has(task)) {
    throw new Error(`unknown_backend_quality_task_${task}`);
  }

  return [
    "exec",
    "turbo",
    "run",
    task,
    ...services.map((service) => `--filter=${service.packageName}...`),
  ];
}

export function runBackendQualityTask(
  task,
  {
    env = process.env,
    execute = runPnpm,
    logger = console,
    services = backendServices,
  } = {},
) {
  const result = execute(buildBackendQualityArgs(task, services), { env });
  if (result.status !== 0) {
    throw new Error(
      `backend_${task}_failed_exit_${result.status ?? "unknown"}`,
    );
  }
  logger.log(`[backend] ${task} complete for ${services.length} services`);
}

export function runBackendInstall({
  env = process.env,
  execute = runPnpm,
  services = backendServices,
} = {}) {
  const result = execute(
    [
      "--filter=./",
      ...services.map((service) => `--filter=${service.packageName}`),
      "--filter=./packages/*",
      "--fail-if-no-match",
      "install",
      "--frozen-lockfile",
    ],
    { env },
  );
  if (result.status !== 0) {
    throw new Error(
      `backend_install_failed_exit_${result.status ?? "unknown"}`,
    );
  }
}

export function runBackendE2e({
  env = process.env,
  execute = runPnpm,
  services = backendServices,
  testArgs = [],
} = {}) {
  const result = execute(
    [
      "-r",
      "--workspace-concurrency=1",
      ...services.map((service) => `--filter=${service.packageName}`),
      "--fail-if-no-match",
      "--if-present",
      "run",
      "test:e2e",
      ...testArgs,
    ],
    { env },
  );
  if (result.status !== 0) {
    throw new Error(`backend_e2e_failed_exit_${result.status ?? "unknown"}`);
  }
}

function ensureCiEvidenceDirectory(directory = CI_EVIDENCE_DIRECTORY) {
  mkdirSync(directory, { recursive: true });
  return directory;
}

function writeSanitizedEvidence(outputPath, value, env) {
  writeFileSync(
    outputPath,
    sanitizeOutput(value, evidenceRedactionEnvironment(env)),
    "utf8",
  );
}

function renderedComposeDocument(value, label) {
  let document = value;
  if (typeof value === "string") {
    try {
      document = JSON.parse(value);
    } catch {
      throw new Error(`compose_boundary_${label}_invalid_json`);
    }
  }
  if (!isRecord(document) || !isRecord(document.services)) {
    throw new Error(`compose_boundary_${label}_services_missing`);
  }
  return document;
}

function renderedService(document, label, name) {
  const service = document.services[name];
  if (!isRecord(service)) {
    throw new Error(`compose_boundary_${label}_${name}_missing`);
  }
  return service;
}

function renderedPortTargets(service) {
  if (!Array.isArray(service.ports)) return [];
  return service.ports
    .map((port) => (isRecord(port) ? Number(port.target) : Number.NaN))
    .filter(Number.isInteger)
    .toSorted((left, right) => left - right);
}

function requireExactValues(actual, expected, error) {
  if (
    actual.length !== expected.length ||
    actual.some((value, index) => value !== expected[index])
  ) {
    throw new Error(error);
  }
}

export function configuredMediaStorage(value) {
  const document = renderedComposeDocument(value, "storage");
  const media = renderedService(document, "storage", "media-service");
  const environment = isRecord(media.environment) ? media.environment : {};
  if (environment.MEDIA_STORAGE_DRIVER !== "s3") {
    throw new Error("compose_storage_driver_unsupported");
  }
  let endpoint;
  try {
    endpoint = new URL(
      environment.MEDIA_S3_INTERNAL_ENDPOINT ?? environment.MEDIA_S3_ENDPOINT,
    );
  } catch {
    throw new Error("compose_storage_internal_endpoint_invalid");
  }
  const service = endpoint.hostname;
  const port = { minio: 9000, seaweed: 8333 }[service];
  if (
    !port ||
    endpoint.protocol !== "http:" ||
    Number(endpoint.port) !== port ||
    endpoint.username ||
    endpoint.password ||
    endpoint.search ||
    endpoint.hash ||
    endpoint.pathname !== "/"
  ) {
    throw new Error("compose_storage_internal_endpoint_unsupported");
  }
  renderedService(document, "storage", service);
  if (media.depends_on?.[service]?.condition !== "service_healthy") {
    throw new Error("compose_storage_dependency_health_required");
  }
  const other = service === "minio" ? "seaweed" : "minio";
  if (
    media.depends_on?.[other] !== undefined ||
    media.depends_on?.[`${other}-init`] !== undefined
  ) {
    throw new Error("compose_storage_mixed_dependencies_forbidden");
  }
  if (service === "seaweed" && environment.MEDIA_STORAGE_PROVIDER !== "s3") {
    throw new Error("compose_storage_seaweed_requires_s3_provider");
  }
  return { service, port };
}

function requireGatewayRuntimeContract(document, label) {
  const gateway = renderedService(document, label, "gateway");
  const environment = isRecord(gateway.environment) ? gateway.environment : {};
  const expectedTargets = Object.fromEntries(
    hybridServices.map((service) => [
      `${service.name
        .replace(/-service$/, "")
        .replaceAll("-", "_")
        .toUpperCase()}_GRPC_URL`,
      `${service.dockerService}:${service.grpcPort}`,
    ]),
  );
  for (const [name, expected] of Object.entries(expectedTargets)) {
    if (String(environment[name] ?? "") !== expected) {
      throw new Error(`compose_boundary_${label}_gateway_${name}_invalid`);
    }
  }
  if (
    String(environment.GATEWAY_HTTP_PORT ?? "") !== "3002" ||
    String(environment.GATEWAY_REDIS_URL ?? "").includes("redis:6379") ===
      false ||
    String(environment.MEDIA_RENDER_HTTP_URL ?? "") !==
      "http://media-service:3007" ||
    !String(environment.GATEWAY_OUTBOUND_KEYS ?? "") ||
    !String(environment.GATEWAY_APPLICATION_REGISTRY_JSON ?? "")
  ) {
    throw new Error(`compose_boundary_${label}_gateway_environment_invalid`);
  }
  for (const forbidden of [
    "S2S_INBOUND_KEYS",
    "GATEWAY_INBOUND_KEYS",
    "S2S_REPLAY_STORE",
    "REDIS_HOST",
    "PUBLIC_MODE",
  ]) {
    if (environment[forbidden] !== undefined) {
      throw new Error(
        `compose_boundary_${label}_gateway_${forbidden}_forbidden`,
      );
    }
  }
  const dependencies = isRecord(gateway.depends_on) ? gateway.depends_on : {};
  requireExactValues(
    Object.keys(dependencies).toSorted(),
    ["auth-service", "redis"],
    `compose_boundary_${label}_gateway_dependencies_invalid`,
  );
  for (const dependency of Object.values(dependencies)) {
    if (!isRecord(dependency) || dependency.condition !== "service_healthy") {
      throw new Error(
        `compose_boundary_${label}_gateway_dependency_health_invalid`,
      );
    }
  }
  const healthTest = isRecord(gateway.healthcheck)
    ? gateway.healthcheck.test
    : undefined;
  if (
    !Array.isArray(healthTest) ||
    !healthTest.some((value) =>
      String(value).includes("http://localhost:3002/health/ready"),
    )
  ) {
    throw new Error(`compose_boundary_${label}_gateway_healthcheck_invalid`);
  }
}

export function validateRenderedComposeBoundary(label, value) {
  if (label !== "local" && label !== "release") {
    throw new Error("compose_boundary_label_invalid");
  }
  const document = renderedComposeDocument(value, label);
  requireGatewayRuntimeContract(document, label);

  for (const service of backendServices) {
    const rendered = renderedService(document, label, service.dockerService);
    const actualPorts = renderedPortTargets(rendered);
    if (label === "local") {
      const expectedPorts = [service.httpPort, service.grpcPort]
        .filter(Number.isInteger)
        .toSorted((left, right) => left - right);
      requireExactValues(
        actualPorts,
        expectedPorts,
        `compose_boundary_local_${service.name}_ports_invalid`,
      );
    } else if (service.name === "gateway") {
      requireExactValues(
        actualPorts,
        [3002],
        "compose_boundary_release_gateway_ports_invalid",
      );
      if (rendered.build !== undefined) {
        throw new Error("compose_boundary_release_gateway_build_forbidden");
      }
    } else {
      requireExactValues(
        actualPorts,
        [],
        `compose_boundary_release_${service.name}_ports_forbidden`,
      );
    }
  }

  if (label === "local") {
    const gateway = renderedService(document, label, "gateway");
    if (
      !isRecord(gateway.build) ||
      gateway.build.target !== "gateway-runtime"
    ) {
      throw new Error("compose_boundary_local_gateway_build_invalid");
    }
  } else {
    for (const name of ["postgres", "redis"]) {
      requireExactValues(
        renderedPortTargets(renderedService(document, label, name)),
        [],
        `compose_boundary_release_${name}_ports_forbidden`,
      );
    }
    for (const service of hybridServices) {
      const rendered = renderedService(document, label, service.dockerService);
      const environment = isRecord(rendered.environment)
        ? rendered.environment
        : {};
      const expectedMode =
        service.name === "media-service" ? "OPEN" : "GATEWAY_ONLY";
      if (environment.PUBLIC_MODE !== expectedMode) {
        throw new Error(
          `compose_boundary_release_${service.name}_public_mode_invalid`,
        );
      }
    }
  }

  for (const [serviceName, service] of Object.entries(document.services)) {
    if (!isRecord(service) || !isRecord(service.depends_on)) continue;
    for (const [dependencyName, dependency] of Object.entries(
      service.depends_on,
    )) {
      const scannerStartup =
        serviceName === "media-service" && dependencyName === "media-scanner";
      if (
        isRecord(dependency) &&
        dependency.condition === "service_started" &&
        !scannerStartup
      ) {
        throw new Error(`compose_boundary_${label}_service_started_forbidden`);
      }
    }
  }
  const storage = configuredMediaStorage(document);
  if (label === "release") {
    for (const name of ["minio", "seaweed"]) {
      if (!document.services[name]) continue;
      requireExactValues(
        renderedPortTargets(document.services[name]),
        name === storage.service ? [storage.port] : [],
        `compose_boundary_release_${name}_ports_invalid`,
      );
    }
  }
  return document;
}

export function captureComposeConfigurations({
  env = process.env,
  execute = run,
  outputDirectory = CI_EVIDENCE_DIRECTORY,
  platform = process.platform,
  validateConfiguration = validateRenderedComposeBoundary,
} = {}) {
  const directory = ensureCiEvidenceDirectory(outputDirectory);
  const configurations = [
    {
      label: "local",
      args: ["compose", "config", "--no-interpolate"],
      validationArgs: ["compose", "config", "--format", "json"],
      output: "compose-local.yaml",
    },
    {
      label: "release",
      args: [
        "compose",
        "--env-file",
        "deploy/.env.production.example",
        "-f",
        "docker-compose.release.yml",
        "config",
        "--no-interpolate",
      ],
      validationArgs: [
        "compose",
        "--env-file",
        "deploy/.env.production.example",
        "-f",
        "docker-compose.release.yml",
        "config",
        "--format",
        "json",
      ],
      output: "compose-release.yaml",
    },
  ];

  for (const configuration of configurations) {
    const result = execute(dockerExecutable(platform), configuration.args, {
      capture: true,
      emitCaptured: false,
      env,
    });
    if (result.status !== 0) {
      throw new Error(
        `compose_evidence_${configuration.label}_failed_exit_${result.status ?? "unknown"}`,
      );
    }
    writeSanitizedEvidence(
      path.join(directory, configuration.output),
      result.stdout,
      env,
    );
    const rendered = execute(
      dockerExecutable(platform),
      configuration.validationArgs,
      {
        capture: true,
        emitCaptured: false,
        env,
      },
    );
    if (rendered.status !== 0) {
      throw new Error(
        `compose_boundary_${configuration.label}_render_failed_exit_${rendered.status ?? "unknown"}`,
      );
    }
    validateConfiguration(configuration.label, rendered.stdout);
  }

  return directory;
}

export function captureComposeFailureEvidence({
  env = process.env,
  execute = run,
  logger = console,
  outputDirectory = CI_EVIDENCE_DIRECTORY,
  platform = process.platform,
} = {}) {
  const directory = ensureCiEvidenceDirectory(outputDirectory);
  const captures = [
    {
      args: ["compose", "ps", "-a", "--format", "json"],
      output: "compose-state.jsonl",
    },
    {
      args: ["compose", "logs", "--no-color", "--timestamps", "--tail", "200"],
      output: "compose-logs.txt",
    },
  ];

  for (const capture of captures) {
    let value;
    try {
      const result = execute(dockerExecutable(platform), capture.args, {
        capture: true,
        emitCaptured: false,
        env,
      });
      value = `${result.stdout ?? ""}${result.stderr ?? ""}`;
      if (result.status !== 0) {
        value += `\ncapture_exit=${result.status ?? "unknown"}\n`;
      }
    } catch (error) {
      value = `capture_unavailable=${error instanceof Error ? error.name : "unknown"}\n`;
    }
    writeSanitizedEvidence(path.join(directory, capture.output), value, env);
  }

  logger.log("[backend] bounded Compose failure evidence captured");
  return directory;
}

function packageManifest(directory) {
  try {
    return JSON.parse(
      readFileSync(path.join(directory, "package.json"), "utf8"),
    );
  } catch {
    return {};
  }
}

function addDependencyVersion(versions, name, version) {
  if (
    typeof version !== "string" ||
    version.startsWith("file:") ||
    version.startsWith("link:")
  ) {
    return;
  }
  const values = versions.get(name) ?? new Set();
  values.add(version);
  versions.set(name, values);
}

function collectRuntimeDependencyInventory(
  workspaces,
  { readManifest = packageManifest } = {},
) {
  const versions = new Map();
  const paths = new Map();

  function visit(owner, dependencies, chain) {
    if (!isRecord(dependencies)) return;
    const manifest =
      typeof owner?.path === "string" ? readManifest(owner.path) : {};
    const optionalPeers = new Set(
      Object.entries(manifest.peerDependenciesMeta ?? {})
        .filter(([, metadata]) => metadata?.optional === true)
        .map(([name]) => name),
    );

    for (const [name, dependency] of Object.entries(dependencies)) {
      if (!isRecord(dependency) || optionalPeers.has(name)) continue;
      addDependencyVersion(versions, name, dependency.version);
      const nextChain = [...chain, `${name}@${dependency.version}`];
      const key = `${name}@${dependency.version}`;
      const dependencyPaths = paths.get(key) ?? new Set();
      dependencyPaths.add(nextChain.join(" > "));
      paths.set(key, dependencyPaths);
      visit(dependency, dependency.dependencies, nextChain);
      visit(dependency, dependency.optionalDependencies, nextChain);
    }
  }

  for (const workspace of Array.isArray(workspaces) ? workspaces : []) {
    const root = [workspace.name ?? workspace.path ?? "workspace"];
    visit(workspace, workspace.dependencies, root);
    visit(workspace, workspace.optionalDependencies, root);
  }
  return { paths, versions };
}

export function collectRuntimeDependencyVersions(workspaces, options = {}) {
  return collectRuntimeDependencyInventory(workspaces, options).versions;
}

function dependencyInventoryArgs(services = backendServices) {
  return [
    ...services.map((service) => `--filter=${service.packageName}...`),
    "list",
    "--prod",
    "--depth",
    "Infinity",
    "--json",
  ];
}

function parseCommandJson(result, label, acceptedStatuses = [0]) {
  if (!acceptedStatuses.includes(result.status)) {
    throw new Error(`${label}_failed_exit_${result.status ?? "unknown"}`);
  }
  try {
    return JSON.parse(result.stdout ?? "");
  } catch {
    throw new Error(`${label}_invalid_json`);
  }
}

function dependencyVersionMatches(inventory, name, version) {
  const versions = inventory.versions ?? inventory;
  return versions.get(name)?.has(version) === true;
}

function dependencyPaths(inventory, name, versions) {
  if (!(inventory.paths instanceof Map)) return [];
  return [
    ...new Set(
      versions.flatMap((version) => [
        ...(inventory.paths.get(`${name}@${version}`) ?? []),
      ]),
    ),
  ].sort();
}

export function classifyDependencyAdvisories(
  auditReport,
  backendInventory,
  webInventory,
) {
  const advisories = isRecord(auditReport?.advisories)
    ? Object.values(auditReport.advisories)
    : [];

  return advisories
    .filter((advisory) => ["high", "critical"].includes(advisory.severity))
    .map((advisory) => {
      const versions = [
        ...new Set(
          (Array.isArray(advisory.findings) ? advisory.findings : [])
            .map((finding) => finding?.version)
            .filter((version) => typeof version === "string"),
        ),
      ];
      const scopes = new Set();
      const findings = Array.isArray(advisory.findings)
        ? advisory.findings
        : [];
      if (findings.length === 0) scopes.add("unresolved");
      for (const finding of findings) {
        const backend = dependencyVersionMatches(
          backendInventory,
          advisory.module_name,
          finding?.version,
        );
        if (backend) scopes.add("backend-runtime");
        if (!webInventory) {
          if (!backend) scopes.add("unresolved");
          continue;
        }
        const web = dependencyVersionMatches(
          webInventory,
          advisory.module_name,
          finding?.version,
        );
        const paths = Array.isArray(finding?.paths) ? finding.paths : [];
        // pnpm 10's audit identifies apps/web as apps__web. An absent installed
        // match is not evidence that this lockfile dependency is backend tooling.
        const isWebPath = (value) =>
          typeof value === "string" && value.startsWith("apps__web>");
        if (web || paths.some(isWebPath)) scopes.add("deferred-web");
        if (
          !backend &&
          (paths.some((value) => !isWebPath(value)) ||
            (paths.length === 0 && !web))
        ) {
          scopes.add("unresolved");
        }
      }
      const classifications = [
        "backend-runtime",
        "deferred-web",
        "unresolved",
      ].filter((scope) => scopes.has(scope));

      return {
        id: advisory.id,
        package: advisory.module_name,
        severity: advisory.severity,
        title: advisory.title,
        versions,
        patchedVersions: advisory.patched_versions,
        classifications,
        auditPaths: [
          ...new Set(
            (Array.isArray(advisory.findings) ? advisory.findings : []).flatMap(
              (finding) => (Array.isArray(finding?.paths) ? finding.paths : []),
            ),
          ),
        ].sort(),
        backendPaths: dependencyPaths(
          backendInventory,
          advisory.module_name,
          versions,
        ),
        webPaths: webInventory
          ? dependencyPaths(webInventory, advisory.module_name, versions)
          : [],
      };
    })
    .sort((left, right) =>
      `${left.classifications[0]}:${left.package}:${left.id}`.localeCompare(
        `${right.classifications[0]}:${right.package}:${right.id}`,
      ),
    );
}

function ensureSecurityReportDirectory(directory = SECURITY_REPORT_DIRECTORY) {
  mkdirSync(directory, { recursive: true });
  return directory;
}

export function generateBackendDependencyReport({
  auditDirectory,
  env = process.env,
  execute = runPnpm,
  logger = console,
  outputDirectory = SECURITY_REPORT_DIRECTORY,
  services = backendServices,
} = {}) {
  if (!path.isAbsolute(auditDirectory ?? ""))
    throw new Error("backend_dependency_audit_scope_required");

  const commandOptions = {
    capture: true,
    emitCaptured: false,
    env,
  };
  const auditConfig = {
    npm_config_lockfile_dir: auditDirectory,
    npm_config_fetch_retries: "0",
  };
  const auditEnv = Object.fromEntries(
    Object.entries(env).filter(
      ([key]) => !Object.hasOwn(auditConfig, key.toLowerCase()),
    ),
  );
  const auditReport = parseCommandJson(
    execute(["audit", "--prod", "--json"], {
      ...commandOptions,
      cwd: auditDirectory,
      env: { ...auditEnv, ...auditConfig },
    }),
    "backend_dependency_audit",
    [0, 1],
  );
  if (
    !isRecord(auditReport) ||
    auditReport.error ||
    !isRecord(auditReport.advisories) ||
    !isRecord(auditReport.metadata?.vulnerabilities)
  ) {
    throw new Error("backend_dependency_audit_invalid_response");
  }
  const backendWorkspaces = services.flatMap((service) =>
    parseCommandJson(
      execute(dependencyInventoryArgs([service]), commandOptions),
      `backend_dependency_inventory_${service.name}`,
    ),
  );
  const findings = classifyDependencyAdvisories(
    auditReport,
    collectRuntimeDependencyInventory(backendWorkspaces),
  );
  const blockers = findings.filter(
    (finding) =>
      finding.classifications.includes("backend-runtime") ||
      finding.classifications.includes("unresolved"),
  );
  const report = {
    generatedAt: new Date().toISOString(),
    policy: {
      scope: "backend-runtime",
      severities: ["HIGH", "CRITICAL"],
      approvedAdvisories: [],
      blockUnresolved: true,
    },
    auditMetadata: auditReport.metadata ?? {},
    summary: {
      highCritical: findings.length,
      backendRuntime: findings.filter((finding) =>
        finding.classifications.includes("backend-runtime"),
      ).length,
      backendTooling: findings.filter((finding) =>
        finding.classifications.includes("backend-tooling"),
      ).length,
      deferredWeb: findings.filter((finding) =>
        finding.classifications.includes("deferred-web"),
      ).length,
      unresolved: findings.filter((finding) =>
        finding.classifications.includes("unresolved"),
      ).length,
    },
    findings,
  };
  const directory = ensureSecurityReportDirectory(outputDirectory);
  const outputPath = path.join(directory, "backend-dependencies.json");
  writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  logger.log(
    `[backend] dependency report: runtime=${report.summary.backendRuntime}, tooling=${report.summary.backendTooling}, deferred-web=${report.summary.deferredWeb}, unresolved=${report.summary.unresolved}`,
  );
  if (blockers.length > 0) {
    throw new Error(
      `backend_dependency_gate_failed_${blockers.length}_high_or_critical`,
    );
  }
  logger.log("[backend] dependency gate passed");
  return report;
}

export async function scanBackendDependencies({ outputDirectory } = {}) {
  const { prepareGraph, selectedGraph } =
    await import("./docker/backend-build-graph.mjs");
  const { readPnpmLock } =
    await import("./check-backend-dependency-policy.mjs");
  const temporary = mkdtempSync(
    path.join(realpathSync(tmpdir()), "nebula-backend-audit-"),
  );
  let failure;
  try {
    const graph = selectedGraph(repositoryRoot, "all");
    const input = path.join(temporary, "workspace");
    const metadata = [
      ".npmrc",
      "package.json",
      "pnpm-lock.yaml",
      "pnpm-workspace.yaml",
      "turbo.json",
      ...graph.workspaces.map(({ directory }) =>
        path.join(directory, "package.json"),
      ),
      ...graph.services
        .filter(({ database }) => database !== null)
        .map(({ directory }) =>
          path.join(directory, "prisma", "schema.prisma"),
        ),
    ];
    for (const file of metadata) {
      const target = path.join(input, file);
      mkdirSync(path.dirname(target), { recursive: true });
      copyFileSync(path.join(repositoryRoot, file), target);
    }
    const output = path.join(temporary, "pruned");
    prepareGraph(input, "all", output, (command, args, { cwd }) => {
      const result = runPnpm(["exec", command, `--cwd=${cwd}`, ...args]);
      if (result.status !== 0)
        throw new Error(
          `backend_dependency_prune_failed_exit_${result.status ?? "unknown"}`,
        );
    });

    const auditDirectory = path.join(output, "json");
    const lock = readPnpmLock(auditDirectory);
    const expectedOwners = new Set([
      ".",
      ...graph.workspaces.map(({ directory }) =>
        directory.split(path.sep).join("/"),
      ),
    ]);
    const owners = Object.keys(lock.importers ?? {});
    if (
      owners.length !== expectedOwners.size ||
      owners.some((owner) => !expectedOwners.has(owner))
    ) {
      throw new Error("backend_dependency_audit_importers_mismatch");
    }
    for (const { resolution } of Object.values(lock.packages ?? {})) {
      if (
        resolution?.type === "directory" &&
        !expectedOwners.has(resolution.directory)
      ) {
        throw new Error("backend_dependency_audit_local_resolution_mismatch");
      }
    }
    generateBackendDependencyReport({ auditDirectory, outputDirectory });
  } catch (error) {
    failure = error;
    throw error;
  } finally {
    try {
      if (realpathSync(temporary) !== temporary)
        throw new Error("backend_dependency_audit_cleanup_scope_mismatch");
      rmSync(temporary, { recursive: true, force: true });
    } catch (cleanupError) {
      if (!failure) throw cleanupError;
      console.error(
        `[backend] dependency audit cleanup: ${cleanupError.message}`,
      );
    }
  }
}

export function buildTrivySourceArgs(outputPath, findingsExitCode = 1) {
  return [
    "fs",
    "--scanners",
    "secret,misconfig",
    "--severity",
    "HIGH,CRITICAL",
    "--exit-code",
    String(findingsExitCode),
    "--format",
    "json",
    "--output",
    outputPath,
    ...TRIVY_SOURCE_SKIP_DIRECTORIES.flatMap((directory) => [
      "--skip-dirs",
      directory,
    ]),
    ...TRIVY_SOURCE_SKIP_FILES.flatMap((file) => ["--skip-files", file]),
    ".",
  ];
}

export function buildTrivyImageArgs(image, outputPath) {
  return [
    "image",
    ...TRIVY_DB_REPOSITORIES.flatMap((repository) => [
      "--db-repository",
      repository,
    ]),
    "--scanners",
    "vuln",
    "--severity",
    "HIGH,CRITICAL",
    "--exit-code",
    "0",
    "--format",
    "json",
    "--output",
    outputPath,
    image,
  ];
}

export function summarizeTrivyImageVulnerabilities(report) {
  const summary = {
    total: 0,
    blocking: 0,
    deferredUnfixedDebian: 0,
  };

  for (const result of report.results) {
    for (const finding of result.vulnerabilities ?? []) {
      summary.total += 1;
      const hasFix =
        typeof finding.FixedVersion === "string" &&
        finding.FixedVersion.trim().length > 0;
      const isUnfixedDebian =
        result.Class === "os-pkgs" && result.Type === "debian" && !hasFix;
      if (isUnfixedDebian) {
        summary.deferredUnfixedDebian += 1;
      } else {
        summary.blocking += 1;
      }
    }
  }

  return summary;
}

function selectedFields(value, fields) {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    fields
      .filter((field) => value[field] !== undefined)
      .map((field) => [field, value[field]]),
  );
}

export function createTrivyEvidenceReport(report) {
  const results = Array.isArray(report?.Results) ? report.Results : [];
  return {
    generatedAt: new Date().toISOString(),
    schemaVersion: report?.SchemaVersion,
    artifactName: report?.ArtifactName,
    artifactType: report?.ArtifactType,
    results: results.map((result) => ({
      ...selectedFields(result, ["Target", "Class", "Type"]),
      vulnerabilities: (Array.isArray(result?.Vulnerabilities)
        ? result.Vulnerabilities
        : []
      ).map((finding) =>
        selectedFields(finding, [
          "VulnerabilityID",
          "PkgName",
          "PkgPath",
          "InstalledVersion",
          "FixedVersion",
          "Status",
          "Severity",
          "Title",
          "PrimaryURL",
          "References",
        ]),
      ),
      misconfigurations: (Array.isArray(result?.Misconfigurations)
        ? result.Misconfigurations
        : []
      ).map((finding) =>
        selectedFields(finding, [
          "Type",
          "ID",
          "AVDID",
          "Title",
          "Resolution",
          "Severity",
          "Status",
          "PrimaryURL",
          "References",
        ]),
      ),
      secrets: (Array.isArray(result?.Secrets) ? result.Secrets : []).map(
        (finding) =>
          selectedFields(finding, [
            "RuleID",
            "Category",
            "Severity",
            "Title",
            "StartLine",
            "EndLine",
          ]),
      ),
    })),
  };
}

function writeTrivyEvidenceReport(rawPath, outputPath) {
  const report = JSON.parse(readFileSync(rawPath, "utf8"));
  const evidence = createTrivyEvidenceReport(report);
  writeFileSync(outputPath, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
  rmSync(rawPath, { force: true });
  return evidence;
}

function countTrivyFindings(report, field) {
  return report.results.reduce(
    (total, result) => total + (result[field]?.length ?? 0),
    0,
  );
}

const VENDOR_STARTUP_USERS = [
  {
    service: "postgres",
    recipe: "docker/postgres/security.Dockerfile",
    recipeSha256:
      "bd24d89fef6d68e493458039a67c6b1a3746973f79f06ba64fd6a28b926a74b2",
    image: "nebulanv-vendor-postgres:18.6-gosu1.20-go1.26.10",
    entrypoint: "/usr/local/bin/docker-entrypoint.sh",
    entrypointSha256:
      "9c440299ae04a0a79d55b8bf03307036d890a40979d2fb698073c9050d4b20a5",
    processName: "postgres",
    uid: 999,
    gid: 999,
  },
  {
    service: "seaweed",
    recipe: "docker/seaweedfs/security.Dockerfile",
    recipeSha256:
      "1acc056be1f1f01bfb6ab916b0ee16b6f9660f224bd3c849c9235f76b0e63690",
    image: "nebulanv-vendor-seaweedfs:4.51-gojose4.1.7",
    supplyManifest: "docker/seaweedfs/vendor-image.json",
    entrypoint: "/entrypoint.sh",
    entrypointSha256:
      "426b7be2ef4bbab486ee4964678f5d69cb0ffe92bbfce09af0935886254b9729",
    processName: "weed",
    uid: 1000,
    gid: 1000,
  },
];

function matchesVendorStartupFindings(report) {
  return (
    report.schemaVersion === 2 &&
    countTrivyFindings(report, "secrets") === 0 &&
    countTrivyFindings(report, "vulnerabilities") === 0 &&
    countTrivyFindings(report, "misconfigurations") ===
      VENDOR_STARTUP_USERS.length &&
    VENDOR_STARTUP_USERS.every(({ recipe, recipeSha256 }) => {
      const finding = report.results.find(
        ({ Target, Class, Type, misconfigurations }) =>
          typeof Target === "string" &&
          Target.replaceAll("\\", "/") === recipe &&
          Class === "config" &&
          Type === "dockerfile" &&
          misconfigurations.length === 1,
      )?.misconfigurations[0];
      return (
        finding?.ID === "DS-0002" &&
        finding.Severity === "HIGH" &&
        finding.Status === "FAIL" &&
        createHash("sha256")
          .update(readFileSync(path.join(repositoryRoot, recipe)))
          .digest("hex") === recipeSha256
      );
    })
  );
}

function verifiedVendorStoreId(vendor, evidenceDirectory) {
  const manifest = JSON.parse(
    readFileSync(path.join(repositoryRoot, vendor.supplyManifest), "utf8"),
  );
  const receipt = JSON.parse(
    readFileSync(path.join(evidenceDirectory, "seaweed-vendor.json"), "utf8"),
  );
  if (
    receipt.schemaVersion !== 1 ||
    receipt.imageTag !== vendor.image ||
    receipt.imageTag !== manifest.imageTag ||
    receipt.canonicalConfigId !== manifest.imageConfigId ||
    receipt.archiveSha256 !== manifest.archiveSha256 ||
    receipt.platform !== manifest.platform ||
    receipt.vendorRevision !== manifest.vendorRevision ||
    receipt.workflowCommit !== manifest.workflowCommit ||
    receipt.workflowRun !== manifest.workflowRun ||
    !Array.isArray(receipt.diffIds) ||
    receipt.diffIds.length !== manifest.diffIds.length ||
    receipt.diffIds.some((id, index) => id !== manifest.diffIds[index]) ||
    !/^sha256:[a-f0-9]{64}$/.test(receipt.loadedStoreId)
  ) {
    throw new Error(`vendor_${vendor.service}_supply_receipt_invalid`);
  }
  return receipt.loadedStoreId;
}

export function verifyVendorRuntimeUsers({
  env = process.env,
  execute = run,
  logger = console,
  outputDirectory = CI_EVIDENCE_DIRECTORY,
  platform = process.platform,
} = {}) {
  const options = { env, capture: true, emitCaptured: false };
  const docker = dockerExecutable(platform);
  const services = VENDOR_STARTUP_USERS.map((vendor) => {
    const read = (args, operation) => {
      const result = execute(docker, args, options);
      if (result.status !== 0) {
        throw new Error(`vendor_${vendor.service}_${operation}_failed`);
      }
      return String(result.stdout ?? "").trim();
    };
    const selected = read(["compose", "ps", "-q", vendor.service], "selection");
    if (!/^[a-f0-9]{12,64}$/.test(selected)) {
      throw new Error(`vendor_${vendor.service}_container_invalid`);
    }
    const imageId = read(
      ["image", "inspect", "--format", "{{.Id}}", vendor.image],
      "image",
    );
    if (
      !/^sha256:[a-f0-9]{64}$/.test(imageId) ||
      (vendor.supplyManifest &&
        imageId !== verifiedVendorStoreId(vendor, outputDirectory))
    ) {
      throw new Error(`vendor_${vendor.service}_image_invalid`);
    }

    const execArgs = [
      "exec",
      "--user",
      `${vendor.uid}:${vendor.gid}`,
      selected,
    ];
    const status = read([...execArgs, "cat", "/proc/1/status"], "process");
    const processName = status.match(/^Name:[ \t]+(\S+)\r?$/m)?.[1];
    const ids = (field) =>
      status
        .match(new RegExp(`^${field}:[ \\t]+([\\d \\t]+)\\r?$`, "m"))?.[1]
        .trim()
        .split(/[ \t]+/);
    const uids = ids("Uid");
    const gids = ids("Gid");
    if (
      processName !== vendor.processName ||
      uids?.length !== 4 ||
      gids?.length !== 4 ||
      !uids.every((id) => id === String(vendor.uid)) ||
      !gids.every((id) => id === String(vendor.gid))
    ) {
      throw new Error(`vendor_${vendor.service}_process_identity_invalid`);
    }
    const entrypoint = read(
      [...execArgs, "sha256sum", vendor.entrypoint],
      "entrypoint",
    );
    if (entrypoint.split(/\s+/)[0] !== vendor.entrypointSha256) {
      throw new Error(`vendor_${vendor.service}_entrypoint_changed`);
    }

    const container = read(
      [
        "inspect",
        "--type",
        "container",
        "--format",
        "{{.Id}}|{{.Image}}|{{.State.Running}}|{{.State.Health.Status}}",
        selected,
      ],
      "container",
    );
    const [containerId, activeImage, running, health, extra] =
      container.split("|");
    if (
      !/^[a-f0-9]{64}$/.test(containerId) ||
      !containerId.startsWith(selected) ||
      activeImage !== imageId ||
      running !== "true" ||
      health !== "healthy" ||
      extra !== undefined
    ) {
      throw new Error(`vendor_${vendor.service}_running_image_invalid`);
    }
    logger.log(
      `[backend] ${vendor.service} PID 1 verified ${vendor.uid}:${vendor.gid}`,
    );
    return {
      service: vendor.service,
      image: vendor.image,
      imageId,
      containerId,
      health,
      pid1: { name: processName, uid: vendor.uid, gid: vendor.gid },
      entrypointSha256: vendor.entrypointSha256,
    };
  });
  const evidence = { verifiedAt: new Date().toISOString(), services };
  const directory = ensureCiEvidenceDirectory(outputDirectory);
  writeFileSync(
    path.join(directory, "backend-vendor-users.json"),
    `${JSON.stringify(evidence, null, 2)}\n`,
    "utf8",
  );
  return evidence;
}

function printTrivyReport(outputPath, { env, execute }) {
  const result = execute(
    "trivy",
    ["convert", "--format", "table", "--severity", "HIGH,CRITICAL", outputPath],
    { env },
  );
  if (result.status !== 0) {
    throw new Error(`trivy_report_failed_exit_${result.status ?? "unknown"}`);
  }
}

export function runBackendSourceScan({
  env = process.env,
  execute = run,
  logger = console,
  outputDirectory = SECURITY_REPORT_DIRECTORY,
  verifyVendorUsersInLiveJob = false,
} = {}) {
  const directory = ensureSecurityReportDirectory(outputDirectory);
  const outputPath = path.join(directory, "backend-source.json");
  const rawPath = path.join(directory, "backend-source.trivy-raw");
  // Distinguish report findings from Trivy execution errors in hosted CI.
  const findingsExitCode = verifyVendorUsersInLiveJob ? 2 : 1;
  const result = execute(
    "trivy",
    buildTrivySourceArgs(rawPath, findingsExitCode),
    {
      env,
    },
  );
  const report = writeTrivyEvidenceReport(rawPath, outputPath);
  logger.log(
    `[backend] source report: secrets=${countTrivyFindings(report, "secrets")}, misconfigurations=${countTrivyFindings(report, "misconfigurations")}`,
  );
  if (
    verifyVendorUsersInLiveJob &&
    result.status === findingsExitCode &&
    matchesVendorStartupFindings(report)
  ) {
    report.pendingVendorRuntimeUsers = VENDOR_STARTUP_USERS.map(
      ({ recipe, service, uid, gid }) => ({ recipe, service, uid, gid }),
    );
    writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
    logger.log(
      "[backend] two vendor startup findings require live UID evidence",
    );
    return;
  }
  if (result.status !== 0) {
    throw new Error(
      `backend_source_scan_failed_exit_${result.status ?? "unknown"}`,
    );
  }
  logger.log("[backend] secret/config gate passed");
}

function safeReportName(image) {
  return image.replace(/[^A-Za-z0-9._-]+/g, "-");
}

export function runBackendImageScans({
  env = process.env,
  execute = run,
  logger = console,
  outputDirectory = SECURITY_REPORT_DIRECTORY,
  services = backendServices,
} = {}) {
  const directory = ensureSecurityReportDirectory(outputDirectory);
  const failed = [];
  let deferredUnfixedDebian = 0;
  for (const service of services) {
    const image = service.defaultImage;
    const outputPath = path.join(directory, `${safeReportName(image)}.json`);
    const rawPath = path.join(directory, `${safeReportName(image)}.trivy-raw`);
    logger.log(`[backend] image scan: ${image}`);
    const result = execute("trivy", buildTrivyImageArgs(image, rawPath), {
      env,
    });
    if (result.status !== 0 || !existsSync(rawPath)) {
      failed.push(service.dockerService);
      rmSync(rawPath, { force: true });
      continue;
    }
    printTrivyReport(rawPath, { env, execute });
    const report = writeTrivyEvidenceReport(rawPath, outputPath);
    const summary = summarizeTrivyImageVulnerabilities(report);
    deferredUnfixedDebian += summary.deferredUnfixedDebian;
    logger.log(
      `[backend] image report: findings=${summary.total}, blocking=${summary.blocking}, deferred-unfixed-debian=${summary.deferredUnfixedDebian}`,
    );
    if (summary.blocking > 0) failed.push(service.dockerService);
  }
  if (failed.length > 0) {
    throw new Error(`backend_image_gate_failed_${failed.join("_")}`);
  }
  if (deferredUnfixedDebian > 0) {
    logger.log(
      `[backend] image gate retained ${deferredUnfixedDebian} unfixed Debian finding(s) for production hardening`,
    );
  }
  logger.log(`[backend] image gate passed for ${services.length} images`);
}

function runBackendDev() {
  const result = runPnpm([
    "exec",
    "concurrently",
    "-k",
    "-s",
    "first",
    ...buildDevCommands(),
  ]);
  if (result.status !== 0) {
    throw new Error(`backend_dev_failed_exit_${result.status ?? "unknown"}`);
  }
}

export function releaseImages(prefix = "nebulanv-main", tag = "latest") {
  const safeImagePart = /^[A-Za-z0-9][A-Za-z0-9._/:=-]*$/;
  if (!safeImagePart.test(prefix) || !safeImagePart.test(tag)) {
    throw new Error("release_image_name_invalid");
  }
  return backendServices.map(
    (service) => `${prefix}-${service.dockerService}:${tag}`,
  );
}

export function parseBackendBuildOptions(args, inventory = backendServices) {
  const flags = new Set();
  const selected = [];
  const seen = new Set();
  for (const argument of args) {
    if (["--clean", "--pull", "--plan"].includes(argument)) {
      if (flags.has(argument)) {
        throw new Error(`backend_build_duplicate_flag_${argument}`);
      }
      flags.add(argument);
      continue;
    }
    const service = inventory.find((entry) => entry.dockerService === argument);
    if (!service)
      throw new Error(`backend_build_unknown_selection_${argument}`);
    if (seen.has(argument)) {
      throw new Error(`backend_build_duplicate_service_${argument}`);
    }
    seen.add(argument);
    selected.push(service);
  }
  return {
    clean: flags.has("--clean"),
    pull: flags.has("--clean") || flags.has("--pull"),
    plan: flags.has("--plan"),
    services: selected.length > 0 ? selected : inventory,
  };
}

export function buildBackendImages({
  clean = false,
  env = process.env,
  execute = run,
  logger = console,
  now = () => performance.now(),
  plan = false,
  platform = process.platform,
  pull = clean,
  services = backendServices,
} = {}) {
  // Every export in a batch uses identical producer inputs. Canonical inventory
  // order preserves cache keys even when callers request a different export order.
  const fullInventory =
    services.length === backendServices.length &&
    backendServices.every((entry) =>
      services.some((selected) => selected.name === entry.name),
    );
  const selection = fullInventory
    ? "all"
    : backendServices
        .filter((entry) =>
          services.some((selected) => selected.name === entry.name),
        )
        .map((entry) => entry.name)
        .join(",");
  for (const [index, service] of services.entries()) {
    logger.log(
      `[backend] image build ${index + 1}/${services.length}: ${service.dockerService}`,
    );
    const args = [
      "buildx",
      "bake",
      service.dockerService,
      "--load",
      "--progress=plain",
      `--set=${service.dockerService}.args.BACKEND_BUILD_SERVICE=${selection}`,
      `--set=${service.dockerService}.args.BACKEND_BUILD_PIPELINE=graph`,
    ];
    if (pull && index === 0) args.push("--pull");
    if (clean) {
      args.push(`--set=${service.dockerService}.args.TURBO_FORCE=1`);
      if (index === 0) args.push("--no-cache");
    }

    if (plan) {
      logger.log(`[backend] plan: docker ${args.join(" ")}`);
      continue;
    }
    const started = now();
    const result = execute(dockerExecutable(platform), args, { env });
    logger.log(
      `[backend] image ${service.dockerService}: elapsed=${((now() - started) / 1000).toFixed(1)}s exit=${result.status ?? "unknown"}`,
    );
    if (result.status !== 0) {
      throw new Error(
        `backend_image_${service.dockerService}_failed_exit_${result.status ?? "unknown"}`,
      );
    }
  }
  logger.log(
    plan
      ? "[backend] plan only; no build started. Selected images share one graph compilation scope and export sequentially."
      : "[backend] selected backend images built sequentially",
  );
}

const DIST_CLEAN_OWNERS = new Set([
  "apps/gateway",
  "packages/api-client",
  "packages/clients",
  "packages/config",
  "packages/grpc-auth",
  "packages/protos",
]);

export function cleanBackendDist({
  cwd = process.cwd(),
  root = repositoryRoot,
} = {}) {
  const requestedOwner = path.resolve(cwd);
  const relative = path.relative(root, requestedOwner);
  if (!DIST_CLEAN_OWNERS.has(relative.split(path.sep).join("/")))
    throw new Error("backend_clean_dist_owner_outside_scope");

  const owner = realpathSync(requestedOwner);
  const expectedOwner = path.join(realpathSync(root), relative);
  if (path.relative(expectedOwner, owner) !== "")
    throw new Error("backend_clean_dist_owner_outside_scope");

  const dist = path.join(owner, "dist");
  const entry = lstatSync(dist, { throwIfNoEntry: false });
  if (!entry) return;
  if (!entry.isDirectory() || path.relative(dist, realpathSync(dist)) !== "")
    throw new Error("backend_clean_dist_unsafe_output");

  rmSync(dist, { recursive: true, force: true });
}

function usage() {
  return [
    "Usage:",
    "  node scripts/backend.mjs boot",
    "  node scripts/backend.mjs environment",
    "  node scripts/backend.mjs provision  # compatibility alias",
    "  node scripts/backend.mjs health",
    "  node scripts/backend.mjs down",
    "  pnpm install:backend",
    "  pnpm test:e2e",
    "  node ../../scripts/backend.mjs clean-dist  # from a supported package directory",
    "  node scripts/backend.mjs quality <lint|check-types|build>",
    "  node scripts/backend.mjs security <dependencies|source|images|vendor-runtime-users>",
    "  node scripts/backend.mjs evidence <compose|failure>",
    "  node scripts/backend.mjs build-images [service ...] [--pull|--clean] [--plan]",
    "  node scripts/backend.mjs prisma <generate|migrate-dev|migrate-deploy|migrate-status|push|seed>",
    "  node scripts/backend.mjs seed",
    "  node scripts/backend.mjs database verify-migrations [tenant-authority|product|order|media|taxonomy|settings|blog|user|realm-auth]",
    "  node scripts/backend.mjs database migrate-deploy <tenant-authority|product|order|media>",
    "  node scripts/backend.mjs database migrate-status <tenant-authority|product|order|media>",
    "  pnpm db:prepare (local owner migrations, status and base seeds; no image build)",
    "  node scripts/backend.mjs database verify-media-processing-upgrade",
    "  node scripts/backend.mjs database verify-product-metadata-upgrade",
    "  node scripts/backend.mjs database verify-d1-commerce-upgrade",
    "  node scripts/backend.mjs database audit-d1-product-references",
    "  node scripts/backend.mjs database verify-f4-batch3-role-seeds",
    "  node scripts/backend.mjs database verify-f4-r2-default-actors",
    "  node scripts/backend.mjs database verify-f4-r3-realm-auth-foundation",
    "  node scripts/backend.mjs database verify-f4-r3-shadow-import",
    "  node scripts/backend.mjs database verify-f4-r4-admin-split-staged",
    "  node scripts/backend.mjs database backup <directory>",
    `  node scripts/backend.mjs database restore <directory> --confirm=${RESTORE_CONFIRMATION}`,
    "  node scripts/backend.mjs database test-recovery",
    "  node scripts/backend.mjs dev",
    "  node scripts/backend.mjs images [prefix] [tag]",
  ].join("\n");
}

export async function main(args = process.argv.slice(2)) {
  const [command, operation, extra, confirmationArg, unexpected] = args;

  if (command === "database" && operation === "prepare" && !extra) {
    prepareLocalDatabases();
    return;
  }

  if ((command === "boot" || command === "provision") && !operation) {
    await provisionBackend();
    return;
  }
  if (command === "environment" && !operation) {
    ensureBackendEnvironment();
    console.log("[backend] local environment files are ready");
    return;
  }
  if (command === "health" && !operation) {
    await checkBackendHealth({ services: composeServices });
    return;
  }
  if (command === "down" && !operation) {
    downBackend();
    return;
  }
  if (command === "install" && !operation) {
    runBackendInstall();
    return;
  }
  if (command === "e2e") {
    runBackendE2e({ testArgs: args.slice(1) });
    return;
  }
  if (command === "clean-dist") {
    if (args.length !== 1) throw new Error("backend_clean_dist_takes_no_path");
    cleanBackendDist();
    return;
  }
  if (command === "quality" && operation && !extra) {
    runBackendQualityTask(operation);
    return;
  }
  if (command === "security" && operation === "dependencies" && !extra) {
    await scanBackendDependencies();
    return;
  }
  if (
    command === "security" &&
    operation === "source" &&
    (args.length === 2 ||
      (args.length === 3 && extra === "--verify-vendor-runtime-users"))
  ) {
    runBackendSourceScan({ verifyVendorUsersInLiveJob: args.length === 3 });
    return;
  }
  if (
    command === "security" &&
    operation === "vendor-runtime-users" &&
    !extra
  ) {
    verifyVendorRuntimeUsers();
    return;
  }
  if (command === "security" && operation === "images" && !extra) {
    runBackendImageScans();
    return;
  }
  if (command === "evidence" && operation === "compose" && !extra) {
    captureComposeConfigurations();
    return;
  }
  if (command === "evidence" && operation === "failure" && !extra) {
    captureComposeFailureEvidence();
    return;
  }
  if (command === "build-images") {
    buildBackendImages(parseBackendBuildOptions(args.slice(1)));
    return;
  }
  if (command === "prisma" && operation && !extra) {
    runPrismaOperation(operation);
    return;
  }
  if (command === "seed" && !operation) {
    await seedBackendDemo();
    return;
  }
  if (
    command === "database" &&
    operation === "verify-migrations" &&
    !confirmationArg &&
    !unexpected
  ) {
    verifyCleanMigrations({ services: migrationVerificationServices(extra) });
    return;
  }
  if (
    command === "database" &&
    ["migrate-deploy", "migrate-status"].includes(operation) &&
    !confirmationArg &&
    !unexpected
  ) {
    runLocalDatabaseMigration(operation, extra);
    return;
  }
  if (
    command === "database" &&
    operation === "verify-media-processing-upgrade" &&
    !extra
  ) {
    verifyMediaProcessingUpgrade();
    return;
  }
  if (
    command === "database" &&
    operation === "verify-product-metadata-upgrade" &&
    !extra
  ) {
    verifyProductMetadataUpgrade();
    return;
  }
  if (
    command === "database" &&
    operation === "verify-d1-commerce-upgrade" &&
    !extra
  ) {
    verifyD1CommerceUpgrade();
    return;
  }
  if (
    command === "database" &&
    operation === "audit-d1-product-references" &&
    !extra
  ) {
    auditD1ProductReferences();
    return;
  }
  if (
    command === "database" &&
    operation === "verify-f4-r4-admin-split-staged" &&
    !extra
  ) {
    const databases = verifyF4R4AdminSplitStaged();
    console.log(
      `[backend] F4 R4 staged admin split proof passed; cleaned ${databases.length} disposable databases`,
    );
    return;
  }
  if (
    command === "database" &&
    operation === "verify-f4-r3-shadow-import" &&
    !extra
  ) {
    const databases = verifyF4R3ShadowImport();
    console.log(
      `[backend] F4 R3 shadow import proof passed; cleaned ${databases.length} disposable databases`,
    );
    return;
  }
  if (
    command === "database" &&
    operation === "verify-f4-r2-default-actors" &&
    !extra
  ) {
    const databases = verifyF4R2DefaultActors();
    console.log(
      `[backend] F4 R2 verified and removed ${databases.length} disposable databases`,
    );
    return;
  }
  if (
    command === "database" &&
    operation === "verify-f4-r3-realm-auth-foundation" &&
    !extra
  ) {
    const databases = verifyF4R3RealmAuthFoundation();
    console.log(
      `[backend] F4 R3 foundation verified and removed ${databases.length} disposable databases`,
    );
    return;
  }
  if (
    command === "database" &&
    operation === "verify-f4-batch3-role-seeds" &&
    !extra
  ) {
    verifyF4Batch3RoleSeeds();
    return;
  }
  if (
    command === "database" &&
    operation === "backup" &&
    extra &&
    !confirmationArg
  ) {
    const target = await backupLocalDatabases(extra);
    console.log(`[backend] backup complete: ${target}`);
    return;
  }
  if (
    command === "database" &&
    operation === "restore" &&
    extra &&
    confirmationArg?.startsWith("--confirm=") &&
    !unexpected
  ) {
    await restoreLocalDatabases(
      extra,
      confirmationArg.slice("--confirm=".length),
    );
    console.log("[backend] restore complete");
    return;
  }
  if (command === "database" && operation === "test-recovery" && !extra) {
    await verifyDatabaseRecovery();
    console.log("[backend] database recovery verification complete");
    return;
  }
  if (command === "dev" && !operation) {
    runBackendDev();
    return;
  }
  if (command === "images") {
    process.stdout.write(
      `${JSON.stringify(releaseImages(operation, extra))}\n`,
    );
    return;
  }

  throw new Error(usage());
}

if (path.resolve(process.argv[1] ?? "") === scriptPath) {
  main().catch((error) => {
    const message =
      error instanceof Error ? error.message : "backend_tool_failed";
    console.error(sanitizeOutput(message));
    process.exitCode = 1;
  });
}
