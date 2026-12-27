import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const repository = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const preload = path.join(repository, "scripts/register-tsconfig-paths.cjs");
const tsNodeRegister = require.resolve("ts-node/register");
const tsNodeCli = require.resolve("ts-node/dist/bin.js");

function fixture(t, { legacy = false, nested = false } = {}) {
  const temporaryRoot = path.resolve(tmpdir());
  const root = mkdtempSync(path.join(temporaryRoot, "nebula-alias-preload-"));
  t.after(() => {
    assert.equal(path.dirname(root), temporaryRoot);
    assert(path.basename(root).startsWith("nebula-alias-preload-"));
    rmSync(root, { recursive: true, force: true });
  });
  const write = (file, value) => {
    const absolute = path.join(root, file);
    mkdirSync(path.dirname(absolute), { recursive: true });
    writeFileSync(
      absolute,
      typeof value === "string" ? value : JSON.stringify(value),
    );
    return absolute;
  };
  const base = {
    compilerOptions: {
      module: "NodeNext",
      moduleResolution: "NodeNext",
      rootDir: ".",
      target: "ES2021",
      allowJs: true,
      ...(legacy ? { baseUrl: "." } : {}),
      paths: {
        "@fixture/shared": ["./packages/shared/index"],
        "@fixture/*": ["./packages/*/index"],
      },
    },
  };
  write("tsconfig.base.json", base);
  if (nested)
    write("configs/intermediate.json", { extends: "../tsconfig.base.json" });
  const appConfig = {
    extends: nested
      ? "../../configs/intermediate.json"
      : "../../tsconfig.base.json",
  };
  write("apps/gateway/tsconfig.json", appConfig);
  write("packages/shared/index.js", "module.exports = 'declaring-root';");
  write("packages/other/index.js", "module.exports = 'wildcard-root';");
  write(
    "apps/gateway/packages/shared/index.js",
    "module.exports = 'wrong-app-origin';",
  );
  write("apps/gateway/local/index.js", "module.exports = 'local-override';");
  write("packages/source/index.ts", "export const answer: number = 42;");
  const cwd = path.join(root, "apps/gateway");
  function run(code, { env = {}, args = [], preloads = [preload] } = {}) {
    const entry = write("apps/gateway/entry.cjs", code);
    const environment = { ...process.env };
    for (const key of Object.keys(environment))
      if (key.startsWith("TS_NODE_")) delete environment[key];
    delete environment.NODE_OPTIONS;
    return spawnSync(
      process.execPath,
      [...preloads.flatMap((item) => ["--require", item]), entry, ...args],
      {
        cwd,
        env: { ...environment, ...env },
        encoding: "utf8",
        timeout: 15000,
        maxBuffer: 1024 * 1024,
        shell: false,
      },
    );
  }
  return { root, cwd, base, appConfig, write, run };
}
function success(result) {
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
}

for (const legacy of [true, false])
  for (const nested of [true, false]) {
    test(`preload resolves actual inherited exact/wildcard requires (baseUrl=${legacy}, nested=${nested})`, (t) => {
      const f = fixture(t, { legacy, nested });
      assert.deepEqual(
        JSON.parse(
          success(
            f.run(
              "console.log(JSON.stringify([require('@fixture/shared'), require('@fixture/other')]))",
            ),
          ),
        ),
        ["declaring-root", "wildcard-root"],
      );
    });
  }
test("preload honors child-declared paths instead of inherited root origin", (t) => {
  const f = fixture(t);
  f.write("apps/gateway/tsconfig.json", {
    ...f.appConfig,
    compilerOptions: { paths: { "@fixture/shared": ["./local/index"] } },
  });
  assert.equal(
    success(f.run("console.log(require('@fixture/shared'))")),
    "local-override",
  );
});
test("preload preserves an explicit child baseUrl override", (t) => {
  const f = fixture(t);
  f.write("apps/gateway/tsconfig.json", {
    ...f.appConfig,
    compilerOptions: { baseUrl: "./local" },
  });
  f.write(
    "apps/gateway/local/packages/shared/index.js",
    "module.exports = 'child-base';",
  );
  assert.equal(
    success(f.run("console.log(require('@fixture/shared'))")),
    "child-base",
  );
});
test("preload handles JSONC and multiple extends with compiler-selected path origin", (t) => {
  const f = fixture(t);
  f.write("other/options.json", { compilerOptions: { strict: true } });
  f.write(
    "apps/gateway/tsconfig.json",
    '{\n// compiler owns JSONC inheritance\n"extends":["../../tsconfig.base.json","../../other/options.json"],\n}',
  );
  assert.equal(
    success(f.run("console.log(require('@fixture/shared'))")),
    "declaring-root",
  );
});

test("local jsconfig discovery wins over an ancestor tsconfig", (t) => {
  const f = fixture(t);
  rmSync(path.join(f.cwd, "tsconfig.json"));
  f.write("tsconfig.json", f.base);
  f.write("apps/gateway/jsconfig.json", {
    compilerOptions: { paths: { "@fixture/shared": ["./local/index"] } },
  });
  assert.equal(
    success(f.run("console.log(require('@fixture/shared'))")),
    "local-override",
  );
});
for (const mode of [
  "environment-file",
  "environment-directory",
  "-P",
  "--project=",
  "-Pjoined",
]) {
  test(`preload selects explicit project via ${mode}`, (t) => {
    const f = fixture(t);
    const selected = f.write("apps/gateway/alternate/tsconfig.json", {
      compilerOptions: { paths: { "@fixture/shared": ["../local/index"] } },
    });
    const env =
      mode === "environment-file"
        ? { TS_NODE_PROJECT: selected }
        : mode === "environment-directory"
          ? { TS_NODE_PROJECT: path.dirname(selected) }
          : {};
    const args =
      mode === "-P"
        ? ["-P", selected]
        : mode === "--project="
          ? [`--project=${selected}`]
          : mode === "-Pjoined"
            ? [`-P${selected}`]
            : [];
    assert.equal(
      success(f.run("console.log(require('@fixture/shared'))", { env, args })),
      "local-override",
    );
  });
}
test("explicit CLI project selection overrides TS_NODE_PROJECT without modifying environment", (t) => {
  const f = fixture(t);
  const selected = f.write("apps/gateway/alternate.json", {
    compilerOptions: { paths: { "@fixture/shared": ["./local/index"] } },
  });
  const original = path.join(f.cwd, "tsconfig.json");
  assert.deepEqual(
    JSON.parse(
      success(
        f.run(
          "console.log(JSON.stringify([require('@fixture/shared'),process.env.TS_NODE_PROJECT]))",
          { env: { TS_NODE_PROJECT: original }, args: ["--project", selected] },
        ),
      ),
    ),
    ["local-override", original],
  );
});
for (const absolute of [true, false])
  test(`TS_NODE_BASEURL remains an explicit override (absolute=${absolute})`, (t) => {
    const f = fixture(t);
    f.write(
      "alternate/packages/shared/index.js",
      "module.exports = 'environment-base';",
    );
    const value = absolute ? path.join(f.root, "alternate") : "../../alternate";
    assert.equal(
      success(
        f.run("console.log(require('@fixture/shared'))", {
          env: { TS_NODE_BASEURL: value },
        }),
      ),
      "environment-base",
    );
  });
for (const legacy of [true, false])
  test(`implicit bare-import priority remains mode-correct (baseUrl=${legacy})`, (t) => {
    const f = fixture(t, { legacy });
    f.write("implicit.js", "module.exports = 'legacy-local';");
    f.write(
      "node_modules/implicit/index.js",
      "module.exports = 'installed-package';",
    );
    assert.equal(
      success(f.run("console.log(require('implicit'))")),
      legacy ? "legacy-local" : "installed-package",
    );
  });
test("preload preserves Node builtins, package fallback and library cleanup", (t) => {
  const f = fixture(t);
  f.write(
    "node_modules/ordinary/index.js",
    "module.exports = 'ordinary-package';",
  );
  f.base.compilerOptions.paths.fs = ["./packages/shared/index"];
  f.write("tsconfig.base.json", f.base);
  const code = `const assert=require('node:assert/strict');assert.equal(require('fs'),require('node:fs'));assert.equal(require('ordinary'),'ordinary-package');assert.equal(require('@fixture/shared'),'declaring-root');require(${JSON.stringify(preload)})();assert.throws(()=>require.resolve('@fixture/shared'),{code:'MODULE_NOT_FOUND'});console.log('preserved');`;
  assert.equal(success(f.run(code)), "preserved");
});
for (const loaderFirst of [true, false])
  test(`real ts-node register works with preload order loaderFirst=${loaderFirst}`, (t) => {
    const f = fixture(t);
    const preloads = loaderFirst
      ? [preload, tsNodeRegister]
      : [tsNodeRegister, preload];
    assert.equal(
      success(
        f.run("console.log(require('@fixture/source').answer)", { preloads }),
      ),
      "42",
    );
  });
test("actual ts-node CLI honors its project and preload without starting a service", (t) => {
  const f = fixture(t);
  const selected = f.write("apps/gateway/alternate.json", {
    extends: "./tsconfig.json",
    compilerOptions: {
      paths: { "@fixture/source": ["../../packages/source/index"] },
    },
  });
  const entry = f.write(
    "apps/gateway/cli-entry.ts",
    "import {answer} from '@fixture/source'; console.log(answer);",
  );
  const env = { ...process.env };
  for (const key of Object.keys(env))
    if (key.startsWith("TS_NODE_")) delete env[key];
  delete env.NODE_OPTIONS;
  const result = spawnSync(
    process.execPath,
    [tsNodeCli, "--project", selected, "--require", preload, entry],
    {
      cwd: f.cwd,
      env,
      encoding: "utf8",
      timeout: 15000,
      maxBuffer: 1024 * 1024,
      shell: false,
    },
  );
  assert.equal(success(result), "42");
});

test("Gateway-style relative preload works from the owner cwd with a nested OpenAPI entry", (t) => {
  const f = fixture(t);
  f.write(
    "scripts/register-tsconfig-paths.cjs",
    `module.exports = require(${JSON.stringify(preload)});`,
  );
  f.write(
    "apps/gateway/src/openapi/entry.ts",
    "import {answer} from '@fixture/source'; console.log(answer);",
  );
  const env = { ...process.env };
  for (const key of Object.keys(env))
    if (key.startsWith("TS_NODE_")) delete env[key];
  delete env.NODE_OPTIONS;
  const result = spawnSync(
    process.execPath,
    [
      tsNodeCli,
      "--require",
      "../../scripts/register-tsconfig-paths.cjs",
      "src/openapi/entry.ts",
    ],
    {
      cwd: f.cwd,
      env,
      encoding: "utf8",
      timeout: 15000,
      maxBuffer: 1024 * 1024,
      shell: false,
    },
  );
  assert.equal(success(result), "42");
});
for (const [label, setup, options, pattern] of [
  [
    "missing project",
    () => {},
    { env: { TS_NODE_PROJECT: "absent.json" } },
    /ENOENT/,
  ],
  [
    "malformed JSON",
    (f) => f.write("apps/gateway/tsconfig.json", '{"compilerOptions": '),
    {},
    /config_invalid/,
  ],
  [
    "missing extends",
    (f) => f.write("apps/gateway/tsconfig.json", { extends: "./absent.json" }),
    {},
    /config_invalid/,
  ],
  [
    "invalid paths",
    (f) =>
      f.write("apps/gateway/tsconfig.json", {
        compilerOptions: { paths: true },
      }),
    {},
    /config_invalid/,
  ],
  [
    "missing project argument",
    () => {},
    { args: ["--project"] },
    /project_argument_missing/,
  ],
])
  test(`preload stops on ${label} instead of silently falling back`, (t) => {
    const f = fixture(t);
    setup(f);
    const result = f.run("throw new Error('entry_must_not_run')", options);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, pattern);
    assert.doesNotMatch(result.stderr, /entry_must_not_run/);
  });
test("all actual manifest consumers use the corrected preload and preserve original tool order", () => {
  const gateway = JSON.parse(
    readFileSync(path.join(repository, "apps/gateway/package.json"), "utf8"),
  );
  assert.equal(
    gateway.scripts["openapi:generate"],
    "ts-node -r ../../scripts/register-tsconfig-paths.cjs src/openapi/openapi-file.ts",
  );
  assert.equal(
    gateway.scripts["openapi:check"],
    "ts-node -r ../../scripts/register-tsconfig-paths.cjs src/openapi/openapi-file.ts --check",
  );
  for (const owner of [
    "auth-service",
    "user-service",
    "settings-service",
    "media-service",
    "taxonomy-service",
    "product-service",
    "blog-service",
    "order-service",
  ]) {
    const manifest = JSON.parse(
      readFileSync(
        path.join(repository, "apps", owner, "package.json"),
        "utf8",
      ),
    );
    assert.equal(
      manifest.scripts["test:debug"],
      "node --inspect-brk -r ../../scripts/register-tsconfig-paths.cjs -r ts-node/register node_modules/.bin/jest --runInBand --config ./jest.config.ts",
    );
  }
});

test("all nine real owner configs retain legacy Node alias destinations without needing prebuilt workspace artifacts", (t) => {
  const f = fixture(t);
  f.write(
    "tsconfig.base.json",
    readFileSync(path.join(repository, "tsconfig.base.json"), "utf8"),
  );
  f.write(
    "packages/protos/dist/index.js",
    "module.exports = 'protos-fixture';",
  );
  f.write(
    "packages/config/dist/index.js",
    "module.exports = 'config-fixture';",
  );
  const oldPreload = require.resolve("tsconfig-paths/register");
  for (const owner of [
    "gateway",
    "auth-service",
    "user-service",
    "settings-service",
    "media-service",
    "taxonomy-service",
    "product-service",
    "blog-service",
    "order-service",
  ]) {
    f.write(
      `apps/${owner}/tsconfig.json`,
      readFileSync(
        path.join(repository, "apps", owner, "tsconfig.json"),
        "utf8",
      ),
    );
    const code =
      "console.log(JSON.stringify(['@nebula/protos','@packages/config'].map(x=>require.resolve(x))))";
    const environment = {
      TS_NODE_PROJECT: path.join(f.root, "apps", owner, "tsconfig.json"),
    };
    // Keep a separate legacy reference so this regression still works after
    // the real baseUrl removal. Do not make future config migration reinstate it.
    const reference = f.write("legacy-reference.json", {
      extends: `./apps/${owner}/tsconfig.json`,
      compilerOptions: { baseUrl: "." },
    });
    const before = success(
      f.run(code, {
        env: { TS_NODE_PROJECT: reference },
        preloads: [oldPreload],
      }),
    );
    const after = success(f.run(code, { env: environment }));
    assert.equal(after, before, owner);
    assert.deepEqual(
      JSON.parse(after),
      [
        path.join(f.root, "packages/protos/dist/index.js"),
        path.join(f.root, "packages/config/dist/index.js"),
      ],
      "must resolve declared producer, not node_modules fallback",
    );
  }
});
