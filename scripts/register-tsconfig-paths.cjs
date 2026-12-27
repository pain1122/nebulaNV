/* eslint @typescript-eslint/no-require-imports: ["error", { "allow": ["^node:", "^typescript$", "^tsconfig-paths$"] }] */
/* global require, module */
"use strict";

// Host tooling preload only. Keep the library's matcher/hook/cleanup, but use
// the installed compiler's inherited config origin instead of the legacy loader.
const fs = require("node:fs");
const path = require("node:path");
const process = require("node:process");
const ts = require("typescript");
const { register } = require("tsconfig-paths");

function projectArgument(argv) {
  let project;
  for (let index = 0; index < argv.length && argv[index] !== "--"; index++) {
    const argument = argv[index];
    if (argument === "--project" || argument === "-P") {
      project = argv[++index];
      if (!project || project.startsWith("-")) {
        throw new Error("tsconfig_paths_project_argument_missing");
      }
    } else if (argument.startsWith("--project=")) {
      project = argument.slice("--project=".length);
      if (!project) throw new Error("tsconfig_paths_project_argument_missing");
    } else if (argument.startsWith("-P") && argument.length > 2) {
      project = argument.slice(2);
    }
  }
  return project;
}

function selectedConfig() {
  const project =
    projectArgument(process.argv.slice(2)) || process.env.TS_NODE_PROJECT;
  if (project) {
    const selected = path.resolve(project);
    return fs.statSync(selected).isDirectory()
      ? path.join(selected, "tsconfig.json")
      : selected;
  }
  // Match the old discovery order, including a local jsconfig before an
  // ancestor tsconfig. Selection is separate from compiler-owned inheritance.
  let directory = process.cwd();
  for (;;) {
    for (const name of ["tsconfig.json", "jsconfig.json"]) {
      const file = path.join(directory, name);
      if (ts.sys.fileExists(file)) return file;
    }
    const parent = path.dirname(directory);
    if (parent === directory)
      throw new Error("tsconfig_paths_config_not_found");
    directory = parent;
  }
}

function diagnostic(error) {
  return new Error(
    `tsconfig_paths_config_invalid: ${ts.flattenDiagnosticMessageText(error.messageText, "\n")}`,
  );
}

// TypeScript's diagnostic attachment expects normalized separators on Windows.
const configFile = selectedConfig().split(path.sep).join("/");
const parsed = ts.getParsedCommandLineOfConfigFile(
  configFile,
  {},
  {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic(error) {
      throw diagnostic(error);
    },
  },
);
if (!parsed) throw new Error("tsconfig_paths_config_unreadable");
// Registration can load JS aliases without any TypeScript input files. This
// is not a compilation/type gate; all other malformed-config diagnostics fail.
const invalid = parsed.errors.find((error) => error.code !== 18003);
if (invalid) throw diagnostic(invalid);

const options = parsed.options;
const mappings = options.paths || {};
const override = process.env.TS_NODE_BASEURL;
let baseUrl;
if (override) {
  baseUrl = path.resolve(path.dirname(configFile), override);
} else if (options.baseUrl) {
  baseUrl = options.baseUrl;
} else if (Object.keys(mappings).length) {
  // Compiler-produced metadata, guarded because it is not a public TS typing.
  // A compiler upgrade must pass this preload's real compatibility fixtures.
  if (
    typeof options.pathsBasePath !== "string" ||
    !path.isAbsolute(options.pathsBasePath)
  ) {
    throw new Error("tsconfig_paths_declaring_origin_unavailable");
  }
  baseUrl = options.pathsBasePath;
} else {
  baseUrl = path.dirname(configFile);
}

module.exports = register({
  baseUrl,
  paths: mappings,
  // Preserve legacy baseUrl behavior; paths alone must not invent a catch-all.
  addMatchAll: Boolean(override || options.baseUrl),
});
