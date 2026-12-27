import console from "node:console";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import ts from "typescript";
import { backendServices, repositoryRoot } from "./backend.mjs";

// Keep semantic checks separate from ts-jest's per-file transformation.
// No emit/startup: shared test fixtures may live outside an owner's root.
const projects = [
  ...backendServices,
  ...readdirSync(path.join(repositoryRoot, "packages"))
    .filter((name) =>
      existsSync(
        path.join(repositoryRoot, "packages", name, "tsconfig.spec.json"),
      ),
    )
    .map((name) => ({ name, directory: `packages/${name}` })),
];
let failed = false;
for (const service of projects) {
  const directory = path.join(repositoryRoot, service.directory);
  const manifest = JSON.parse(
    readFileSync(path.join(directory, "package.json"), "utf8"),
  );
  if (!manifest.scripts?.test && !manifest.scripts?.["test:e2e"]) continue;
  const configPath = [
    "tsconfig.spec.json",
    "tsconfig.test.json",
    "tsconfig.json",
  ]
    .map((name) => path.join(directory, name))
    .find((file) => existsSync(file));
  if (!configPath)
    throw new Error(`backend_test_config_missing_${service.name}`);
  const input = ts.readConfigFile(configPath, ts.sys.readFile);
  if (input.error)
    throw new Error(
      ts.flattenDiagnosticMessageText(input.error.messageText, "\n"),
    );
  const config = ts.parseJsonConfigFileContent(
    {
      ...input.config,
      compilerOptions: {
        ...input.config.compilerOptions,
        rootDir: repositoryRoot,
        noEmit: true,
        types: ["node", "jest"],
        incremental: false,
      },
      include: ["test/**/*.ts"],
      exclude: ["node_modules", "dist"],
    },
    ts.sys,
    directory,
    {},
    configPath,
  );
  if (config.fileNames.length === 0)
    throw new Error(`backend_test_types_missing_${service.name}`);
  const program = ts.createProgram(config.fileNames, config.options);
  const diagnostics = [...config.errors, ...ts.getPreEmitDiagnostics(program)];
  if (diagnostics.length) {
    failed = true;
    console.error(
      ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCanonicalFileName: (file) => file,
        getCurrentDirectory: () => repositoryRoot,
        getNewLine: () => "\n",
      }),
    );
  }
  console.log(
    `[backend-test-types] ${service.name}: files=${config.fileNames.length} errors=${diagnostics.length}`,
  );
}
if (failed) process.exitCode = 1;
