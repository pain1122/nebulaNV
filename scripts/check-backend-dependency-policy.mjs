import console from "node:console";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { loadBackendServices, repositoryRoot } from "./backend.mjs";

// Reviewed cohorts, not a request to upgrade every package to the same number.
// Change these with the dependency/consumer review, including installed peers.
const cohort = Object.freeze({
  "@nestjs/common": "11.2.12",
  "@nestjs/core": "11.2.12",
  "@nestjs/microservices": "11.2.12",
  "@nestjs/platform-express": "11.2.12",
  "@nestjs/testing": "11.2.12",
  "@nestjs/cli": "12.0.15",
  "@nestjs/schematics": "12.0.13",
  "@grpc/grpc-js": "^1.14.6",
  "@grpc/proto-loader": "^0.8.1",
  rxjs: "^7.8.2",
  "reflect-metadata": "^0.2.2",
  "class-transformer": "^0.5.1",
  "class-validator": "^0.14.4",
  ioredis: "^5.9.2",
  typescript: "6.0.3",
  jest: "30.5.2",
  "ts-jest": "29.4.15",
  eslint: "10.15.0",
  "typescript-eslint": "8.73.0",
  prettier: "3.10.1",
  concurrently: "10.0.7",
});
const frameworkPeers = [
  "@nestjs/common",
  "@nestjs/core",
  "@nestjs/microservices",
  "@nestjs/platform-express",
  "@grpc/grpc-js",
  "rxjs",
];
const sections = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
];
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

function expectedResolution(name) {
  // Keep gRPC's declared range while requiring the reviewed transport patch.
  if (name === "@grpc/grpc-js") return "1.14.7";
  return cohort[name].replace(/^\^/, "");
}

function installedPackage(require, name) {
  const entry = fs.realpathSync(require.resolve(name));
  for (
    let directory = path.dirname(entry);
    ;
    directory = path.dirname(directory)
  ) {
    const file = path.join(directory, "package.json");
    if (fs.existsSync(file)) {
      const manifest = readJson(file);
      if (manifest.name === name) return { entry, manifest };
    }
    if (path.dirname(directory) === directory)
      throw new Error(`installed_package_metadata_missing:${name}`);
  }
}

function collectManifests(root) {
  const services = loadBackendServices(root);
  const manifests = [
    { directory: ".", manifest: readJson(path.join(root, "package.json")) },
  ];
  const issues = [];
  const add = (code, owner, dependency, expected, actual) =>
    issues.push({ code, owner, dependency, expected, actual });

  // Application discovery belongs to the existing backend inventory exclusively.
  // Validate the path before any filesystem access, even if the inventory drifts.
  if (fs.lstatSync(path.join(root, "apps")).isSymbolicLink())
    throw new Error("backend_policy_apps_symlink");
  for (const service of services) {
    const directory = service.directory.replaceAll("\\", "/");
    if (!/^apps\/[a-z0-9-]+$/.test(directory) || directory === "apps/web")
      throw new Error(`backend_policy_directory_forbidden:${directory}`);
    if (fs.lstatSync(path.join(root, directory)).isSymbolicLink())
      throw new Error(`backend_policy_directory_symlink:${directory}`);
    const manifest = readJson(path.join(root, directory, "package.json"));
    if (manifest.name !== service.packageName)
      add(
        "inventory_package",
        directory,
        "name",
        service.packageName,
        manifest.name,
      );
    manifests.push({ directory, manifest });
  }
  for (const entry of fs.readdirSync(path.join(root, "packages"), {
    withFileTypes: true,
  })) {
    if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
    const directory = `packages/${entry.name}`;
    const file = path.join(root, directory, "package.json");
    if (fs.existsSync(file))
      manifests.push({ directory, manifest: readJson(file) });
  }

  return { manifests, issues };
}

export function readPnpmLock(root) {
  // Use the parser already available in the backend development toolchain.
  const require = createRequire(import.meta.url);
  const yaml = createRequire(require.resolve("eslint/package.json"))("js-yaml");
  return yaml.load(fs.readFileSync(path.join(root, "pnpm-lock.yaml"), "utf8"));
}

function checkLock(manifests, lock, issues) {
  const add = (code, owner, dependency, expected, actual) =>
    issues.push({ code, owner, dependency, expected, actual });
  if (
    String(lock.lockfileVersion) !== "9.0" ||
    lock.settings?.injectWorkspacePackages !== true
  )
    add(
      "lock_settings",
      ".",
      "pnpm-lock.yaml",
      "v9 with injected workspaces",
      lock.settings,
    );

  for (const { directory, manifest } of manifests) {
    const importer = lock.importers?.[directory];
    if (!importer)
      add("lock_importer_missing", directory, manifest.name, "present", null);
    for (const section of sections) {
      for (const [name, specifier] of Object.entries(manifest[section] ?? {})) {
        if (!Object.hasOwn(cohort, name)) continue;
        if (specifier !== cohort[name])
          add("declaration", directory, name, cohort[name], specifier);
        const lockSection =
          section === "peerDependencies"
            ? manifest.devDependencies?.[name] !== undefined
              ? "devDependencies"
              : "dependencies"
            : section;
        const locked = importer?.[lockSection]?.[name];
        if (locked?.specifier !== specifier)
          add(
            "lock_specifier",
            directory,
            name,
            specifier,
            locked?.specifier ?? null,
          );
        // Realm is an independent Redis owner, not a grpc-auth class boundary.
        // Its existing resolution is an explicit exception pending Redis review.
        const expectedVersion =
          name === "ioredis"
            ? directory === "apps/realm-auth-service"
              ? "5.9.2"
              : "5.11.1"
            : expectedResolution(name);
        const actualVersion = locked?.version?.split("(")[0];
        if (actualVersion !== expectedVersion)
          add(
            "lock_version",
            directory,
            name,
            expectedVersion,
            actualVersion ?? null,
          );
        if (
          name === "@nestjs/microservices" &&
          !locked?.version?.includes("(ioredis@5.11.1)")
        )
          add(
            "microservices_redis_peer",
            directory,
            name,
            "ioredis@5.11.1",
            locked?.version ?? null,
          );
      }
    }
    if (["@nebula/grpc-auth", "@nebula/clients"].includes(manifest.name)) {
      for (const name of frameworkPeers) {
        if (
          manifest.peerDependencies?.[name] !== cohort[name] ||
          manifest.dependencies?.[name] ||
          manifest.optionalDependencies?.[name]
        )
          add(
            "framework_peer_ownership",
            directory,
            name,
            `peer ${cohort[name]}`,
            manifest.peerDependencies?.[name] ?? null,
          );
      }
    }
  }
}

// Candidate metadata can be checked before installation. The full CLI below
// always also verifies installed runtime/constructor identity.
export function inspectBackendLockPolicy(
  root = repositoryRoot,
  lock = readPnpmLock(root),
) {
  const { manifests, issues } = collectManifests(root);
  checkLock(manifests, lock, issues);
  return { ok: issues.length === 0, projects: manifests.length, issues };
}

export function inspectBackendDependencyPolicy(root = repositoryRoot) {
  const { manifests, issues } = collectManifests(root);
  const runtime = [];
  const redis = [];
  const add = (code, owner, dependency, expected, actual) =>
    issues.push({ code, owner, dependency, expected, actual });
  checkLock(manifests, readPnpmLock(root), issues);
  for (const { directory, manifest } of manifests) {
    if (manifest.dependencies?.ioredis) {
      const expected =
        directory === "apps/realm-auth-service" ? "5.9.2" : "5.11.1";
      try {
        const installed = installedPackage(
          createRequire(path.join(root, directory, "package.json")),
          "ioredis",
        );
        redis.push({
          owner: directory,
          expected,
          version: installed.manifest.version,
          path: installed.entry,
        });
        if (installed.manifest.version !== expected)
          add(
            "installed_redis_version",
            directory,
            "ioredis",
            expected,
            installed.manifest.version,
          );
      } catch (error) {
        add(
          "runtime_resolution",
          directory,
          "ioredis",
          "installed dependency available",
          error.message,
        );
      }
    }
  }

  const consumers = manifests.filter(
    ({ directory, manifest }) =>
      directory.startsWith("apps/") &&
      manifest.dependencies?.["@nebula/grpc-auth"],
  );
  for (const { directory, manifest } of consumers) {
    const appRequire = createRequire(
      path.join(root, directory, "package.json"),
    );
    try {
      // Resolve the injected package's metadata, not its unbuilt dist entry.
      const libraryFile = appRequire.resolve("@nebula/grpc-auth/package.json");
      const libraryRequire = createRequire(libraryFile);
      const library = readJson(libraryFile);
      for (const name of frameworkPeers) {
        if (
          manifest.dependencies?.[name] !== cohort[name] ||
          library.peerDependencies?.[name] !== cohort[name]
        )
          add(
            "consumer_peer_declaration",
            directory,
            name,
            cohort[name],
            manifest.dependencies?.[name] ?? null,
          );
        const app = installedPackage(appRequire, name);
        const shared = installedPackage(libraryRequire, name);
        const row = {
          owner: directory,
          dependency: name,
          appVersion: app.manifest.version,
          sharedVersion: shared.manifest.version,
          appPath: app.entry,
          sharedPath: shared.entry,
          sameModule: app.entry === shared.entry,
        };
        runtime.push(row);
        if (!row.sameModule)
          add(
            "runtime_module_identity",
            directory,
            name,
            app.entry,
            shared.entry,
          );
        const expectedVersion = expectedResolution(name);
        if (
          app.manifest.version !== expectedVersion ||
          shared.manifest.version !== expectedVersion
        )
          add(
            "runtime_version",
            directory,
            name,
            expectedVersion,
            `${app.manifest.version}/${shared.manifest.version}`,
          );
        if (name === "@nestjs/microservices") {
          const local = appRequire(name).RpcException;
          const producer = libraryRequire(name).RpcException;
          row.sameRpcException =
            typeof local === "function" && local === producer;
          if (!row.sameRpcException)
            add(
              "rpc_exception_identity",
              directory,
              name,
              "same constructor",
              "different or missing constructor",
            );
        }
      }
    } catch (error) {
      add(
        "runtime_resolution",
        directory,
        "@nebula/grpc-auth",
        "installed peers available",
        error.message,
      );
    }
  }
  return {
    ok: issues.length === 0,
    projects: manifests.length,
    consumers: consumers.map(({ directory }) => directory),
    runtime,
    redis,
    issues,
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const result = inspectBackendDependencyPolicy();
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exitCode = 1;
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
