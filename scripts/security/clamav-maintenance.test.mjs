import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { generateKeyPairSync } from "node:crypto";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  canonical,
  createManifest,
  inspectDatabase,
  inspectSet,
  keyFingerprint,
  readJson,
  sha256,
  signManifest,
  snapshotSet,
  transitionRequest,
  validateNativeSet,
  verifyManifest,
} from "./clamav-maintenance.mjs";
import { executeRequest, main } from "./clamav-maintenance-cli.mjs";
import { downloadReleaseAsset } from "./download-release-asset.mjs";

const releasePayload = Buffer.from("synthetic release data");
for (const { name, replies, offsets, passes } of [
  {
    name: "resumes one interrupted Release transfer from the saved bytes",
    replies: [
      [18, 200, releasePayload.subarray(0, 9)],
      [0, 206, releasePayload.subarray(9)],
    ],
    offsets: [0, 9],
    passes: true,
  },
  {
    name: "preserves the partial Release asset after the second interruption",
    replies: [
      [18, 200, releasePayload.subarray(0, 9)],
      [56, 206, releasePayload.subarray(9, 12)],
    ],
    offsets: [0, 9],
    passes: false,
  },
  {
    name: "stops on an HTTP denial without retrying the Release transfer",
    replies: [[22, 403, Buffer.alloc(0)]],
    offsets: [0],
    passes: false,
  },
  {
    name: "stops on a Release asset digest mismatch without a retry",
    replies: [[0, 200, Buffer.alloc(releasePayload.length)]],
    offsets: [0],
    passes: false,
  },
]) {
  test(name, async (t) => {
    const { root } = fixture(t);
    let attempts = 0;
    const receipt = await downloadReleaseAsset(
      {
        assetUrl:
          "https://api.github.com/repos/example/nebula/releases/assets/123",
        bytes: releasePayload.length,
        sha256: sha256(releasePayload),
        evidenceRoot: root,
      },
      (_executable, args, options) => {
        if (args[0] === "auth") return { status: 0, stdout: "test_token\n" };
        const partial = args[args.indexOf("--output") + 1];
        assert.equal(readFileSync(partial).length, offsets[attempts]);
        assert.equal(args[args.indexOf("--continue-at") + 1], "-");
        assert.equal(args[args.indexOf("--retry") + 1], "0");
        assert(
          !args.includes("--max-time") && !Object.hasOwn(options, "timeout"),
        );
        assert(!args.includes("test_token"));
        const [status, http, chunk] = replies[attempts++];
        appendFileSync(partial, chunk);
        return { status, stdout: String(http) };
      },
    );
    assert.equal(attempts, offsets.length);
    assert.deepEqual(
      receipt.attempts.map(({ offset }) => offset),
      offsets,
    );
    assert.equal(receipt.exit, passes ? 0 : 1);
    assert.deepEqual(
      readFileSync(receipt.file),
      Buffer.concat(replies.map((reply) => reply[2])),
    );
    const log = readFileSync(
      path.join(receipt.evidence, "receipt.json"),
      "utf8",
    );
    assert(!log.includes("test_token"));
    assert.equal(existsSync(path.join(receipt.evidence, "asset.bin")), passes);
  });
}

const NOW = Date.parse("2026-11-10T12:00:00.000Z");
const BUILT = Date.parse("2026-11-09T12:00:00.000Z");
function fixture(t, extension = "cvd") {
  const root = mkdtempSync(path.join(tmpdir(), "nebula-clamav-unit-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const definitions = path.join(root, "definitions");
  mkdirSync(definitions);
  for (const [name, version] of [
    ["main", 100],
    ["daily", 28179],
    ["bytecode", 300],
  ]) {
    const header = `ClamAV-VDB:09 Nov 2026 12-00 +0000:${version}:10:90:${"a".repeat(32)}:synthetic-not-authentic:unit:${BUILT / 1000}`;
    writeFileSync(
      path.join(definitions, `${name}.${extension}`),
      Buffer.concat([
        Buffer.from(header.padEnd(512, " ")),
        Buffer.from("synthetic-test-content"),
      ]),
    );
  }
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const privatePem = privateKey.export({ type: "pkcs8", format: "pem" });
  const publicPem = publicKey.export({ type: "spki", format: "pem" });
  const manifest = createManifest({
    directory: definitions,
    exporterId: "connected-acquirer",
    sequence: 5,
    acquiredAt: "2026-11-10T11:00:00.000Z",
    acquisitionReceiptSha256: "a".repeat(64),
    now: NOW,
  });
  const baseline = {
    format: "nebula-clamav-baseline-v1",
    installationId: "customer-one",
    mode: "offline",
    revision: 3,
    exporterId: "connected-acquirer",
    exporterSequence: 4,
    lastExportedAt: "2026-11-09T12:00:00.000Z",
    versions: { main: 99, daily: 28178, bytecode: 299 },
    acceptedBundleIds: [],
  };
  const verifyInput = () => ({
    manifest,
    signature: signManifest(manifest, privatePem),
    publicKey: publicPem,
    pinnedKeySha256: keyFingerprint(publicPem),
    expectedExporterId: "connected-acquirer",
    installationId: "customer-one",
    updateMode: "offline",
    baseline,
    files: inspectSet(definitions),
    now: NOW,
  });
  return {
    root,
    definitions,
    privatePem,
    publicPem,
    manifest,
    baseline,
    verifyInput,
  };
}
for (const extension of ["cvd", "cld"])
  test(`signed ${extension} envelope authenticates exact hashes and metadata without advancing installed state`, (t) => {
    const f = fixture(t, extension);
    const before = canonical(f.baseline);
    const result = verifyManifest(f.verifyInput());
    assert.equal(result.replayCheckedAgainstBaseline, true);
    assert.equal(result.acceptedStateAdvanced, false);
    assert.equal(result.activated, false);
    assert.equal(canonical(f.baseline), before);
  });
for (const [label, mutate, message] of [
  [
    "downgrade",
    (f) => {
      f.baseline.versions.daily = 28180;
    },
    /downgrade/,
  ],
  [
    "sequence replay",
    (f) => {
      f.baseline.exporterSequence = 5;
    },
    /replay/,
  ],
  [
    "bundle replay",
    (f) => {
      f.baseline.acceptedBundleIds.push(f.manifest.bundleId);
    },
    /replay/,
  ],
  [
    "timestamp replay",
    (f) => {
      f.baseline.lastExportedAt = f.manifest.exportedAt;
    },
    /replay/,
  ],
  [
    "stale daily",
    (f) => {
      f.manifest.files.find((x) => x.name.startsWith("daily")).builtAt =
        "2026-11-03T12:00:00.000Z";
    },
    /stale/,
  ],
  [
    "future export",
    (f) => {
      f.manifest.exportedAt = "2026-11-10T12:00:01.000Z";
    },
    /future/,
  ],
  [
    "future database",
    (f) => {
      f.manifest.files[0].builtAt = "2026-11-11T12:00:00.000Z";
    },
    /newer_than_acquisition/,
  ],
  [
    "unsupported engine",
    (f) => {
      f.manifest.engine = "1.5.0";
    },
    /engine_mismatch/,
  ],
  [
    "wrong installation",
    (f) => {
      f.baseline.installationId = "different";
    },
    /installation_mismatch/,
  ],
  [
    "mode drift",
    (f) => {
      f.baseline.mode = "automatic";
    },
    /mode_transition_required/,
  ],
  [
    "path traversal",
    (f) => {
      f.manifest.files[0].name = "../main.cvd";
    },
    /name_invalid/,
  ],
  [
    "duplicate database",
    (f) => {
      f.manifest.files[1] = f.manifest.files[0];
    },
    /duplicate_or_missing/,
  ],
  [
    "unknown fields",
    (f) => {
      f.manifest.downloadUrl = "not-supported";
    },
    /manifest_fields/,
  ],
])
  test(`candidate rejects ${label}`, (t) => {
    const f = fixture(t);
    mutate(f);
    assert.throws(() => verifyManifest(f.verifyInput()), message);
  });

test("manifest rejects wrong trust pin, altered signature and database bytes", (t) => {
  const f = fixture(t);
  assert.throws(
    () =>
      verifyManifest({ ...f.verifyInput(), pinnedKeySha256: "b".repeat(64) }),
    /fingerprint/,
  );
  assert.throws(
    () => verifyManifest({ ...f.verifyInput(), signature: Buffer.alloc(64) }),
    /signature_invalid/,
  );
  writeFileSync(
    path.join(f.definitions, "daily.cvd"),
    Buffer.concat([
      readFileSync(path.join(f.definitions, "daily.cvd")),
      Buffer.from("tamper"),
    ]),
  );
  assert.throws(() => verifyManifest(f.verifyInput()), /bytes_or_metadata/);
});

test("automatic deployments can validate an offline candidate without switching mode or acquiring a manual schedule", (t) => {
  const f = fixture(t);
  f.baseline.mode = "automatic";
  const result = verifyManifest({
    ...f.verifyInput(),
    updateMode: "automatic",
  });
  assert.equal(result.configuredMode, "automatic");
  assert.equal(result.freshness.offlineMaintenance, null);
  assert.equal(result.activated, false);
  assert.equal(f.baseline.mode, "automatic");
});
test("incomplete, ambiguous, custom, malformed and symlink sets fail closed", (t) => {
  const f = fixture(t);
  writeFileSync(
    path.join(f.definitions, "freshclam.dat"),
    "do not export cooldown",
  );
  assert.throws(() => inspectSet(f.definitions), /complete_set/);
  rmSync(path.join(f.definitions, "freshclam.dat"));
  const daily = path.join(f.definitions, "daily.cvd");
  rmSync(daily);
  assert.throws(() => inspectSet(f.definitions), /complete_set/);
  writeFileSync(daily, "bad");
  assert.throws(() => inspectDatabase(daily), /file_invalid/);
  rmSync(daily);
  // Directory junctions work without symlink privilege on Windows.
  const linked = path.join(f.root, "linked");
  symlinkSync(f.definitions, linked, "junction");
  assert.throws(() => inspectSet(linked), /directory_invalid/);
});
test("owned snapshot preserves exact bytes and refuses existing destination", (t) => {
  const f = fixture(t);
  const copy = path.join(f.root, "copy");
  assert.deepEqual(snapshotSet(f.definitions, copy), inspectSet(copy));
  assert.throws(() => snapshotSet(f.definitions, copy), /EEXIST/);
});

test("canonical manifest check compares original UTF8 bytes instead of repaired decoded text", (t) => {
  const f = fixture(t);
  const file = path.join(f.root, "encoding.json");
  writeFileSync(
    file,
    Buffer.concat([
      Buffer.from('{"value":"'),
      Buffer.from([255]),
      Buffer.from('"}'),
    ]),
  );
  assert.throws(() => readJson(file, true), /noncanonical/);
});
function nativeRunner(files, overrides = {}) {
  const calls = [];
  return {
    calls,
    run(executable, args, options) {
      calls.push({ executable, args, options });
      if (overrides.run)
        return overrides.run(executable, args, options, calls.length);
      let stdout;
      let status = 0;
      if (args[0] === "--version") stdout = "ClamAV 1.4.6";
      else if (args[0].startsWith("--info=")) {
        const file = files.find((x) => args[0].endsWith(x.name));
        stdout = `Version: ${file.version}\nSignatures: ${file.signatures}\nFunctionality level: ${file.functionalityLevel}\nVerification OK.\n`;
      } else {
        status = options.input.length === 68 ? 1 : 0;
        stdout = status ? "stdin: Eicar-Signature FOUND\n" : "stdin: OK\n";
      }
      return { status, stdout, stderr: "", ...overrides.result };
    },
  };
}
for (const extension of ["cvd", "cld"])
  test(`native ${extension} adapter verifies each signed container and official-only complete-set controls`, (t) => {
    const f = fixture(t, extension);
    const runner = nativeRunner(inspectSet(f.definitions));
    const result = validateNativeSet({
      directory: f.definitions,
      sigtool: path.join(f.root, "sigtool"),
      clamscan: path.join(f.root, "clamscan"),
      run: runner.run,
    });
    assert.equal(result.perDatabaseVerified, true);
    assert.equal(result.daemonLoaded, false);
    assert.equal(runner.calls.length, 7);
    assert(runner.calls[5].args.includes("--official-db-only=yes"));
    assert.equal(
      runner.calls[6].options.input.toString(),
      "X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*",
    );
    assert(
      runner.calls.every(
        (call) =>
          call.options.shell === false &&
          !Object.hasOwn(call.options, "timeout"),
      ),
    );
  });
test("native adapter preserves an explicitly requested tool deadline", (t) => {
  const f = fixture(t);
  const runner = nativeRunner(inspectSet(f.definitions));
  validateNativeSet({
    directory: f.definitions,
    sigtool: path.join(f.root, "sigtool"),
    clamscan: path.join(f.root, "clamscan"),
    timeoutMs: 120000,
    run: runner.run,
  });
  assert(runner.calls.every((call) => call.options.timeout === 120000));
});
for (const [label, result] of [
  [
    "timeout",
    { status: null, error: new Error("ETIMEDOUT"), signal: "SIGKILL" },
  ],
  ["verification failure", { status: 1 }],
  [
    "unsupported functionality warning despite exit0",
    { stderr: "WARNING: unsupported functionality" },
  ],
  [
    "outdated engine warning despite exit0",
    { stderr: "WARNING: outdated engine" },
  ],
])
  test(`native adapter stops on ${label} and retains first command receipt`, (t) => {
    const f = fixture(t);
    const runner = nativeRunner(inspectSet(f.definitions), { result });
    assert.throws(
      () =>
        validateNativeSet({
          directory: f.definitions,
          sigtool: path.join(f.root, "sigtool"),
          clamscan: path.join(f.root, "clamscan"),
          run: runner.run,
        }),
      (error) =>
        error.message === "native_validation_failed" &&
        error.commands.length === 1,
    );
  });
test("native zero without Verification OK does not establish integrity", (t) => {
  const f = fixture(t);
  const run = (_exe, args) => ({
    status: 0,
    stdout: args[0] === "--version" ? "ClamAV 1.4.6" : "nothing verified",
    stderr: "",
  });
  assert.throws(
    () =>
      validateNativeSet({
        directory: f.definitions,
        sigtool: path.join(f.root, "sigtool"),
        clamscan: path.join(f.root, "clamscan"),
        run,
      }),
    /verification_marker/,
  );
});

test("native diagnostic parsing does not reject a valid path containing error or warning", (t) => {
  const f = fixture(t);
  const runner = nativeRunner(inspectSet(f.definitions));
  const run = (...args) => {
    const result = runner.run(...args);
    return args[1][0].startsWith("--info=")
      ? {
          ...result,
          stdout: `File: /tmp/error-warning-recovery/daily.cvd\n${result.stdout}`,
        }
      : result;
  };
  assert.equal(
    validateNativeSet({
      directory: f.definitions,
      sigtool: path.join(f.root, "sigtool"),
      clamscan: path.join(f.root, "clamscan"),
      run,
    }).benign,
    true,
  );
});
test("mode change is compare-and-set audited intent, never application", (t) => {
  const f = fixture(t);
  const input = {
    baseline: f.baseline,
    expectedRevision: 3,
    expectedMode: "offline",
    requestedMode: "automatic",
    actor: "Salar",
    reason: "Connected deployment approval",
    now: NOW,
  };
  const result = transitionRequest(input);
  assert.equal(result.applied, false);
  assert.equal(result.installationId, "customer-one");
  assert.equal(result.baselineSha256, sha256(canonical(f.baseline)));
  assert.throws(
    () => transitionRequest({ ...input, expectedRevision: 2 }),
    /revision_conflict/,
  );
  assert.throws(
    () => transitionRequest({ ...input, expectedMode: "automatic" }),
    /mode_conflict/,
  );
  assert.throws(
    () => transitionRequest({ ...input, reason: "" }),
    /reason_required/,
  );
});
test("CLI producer-transfer-consumer round trip preserves baseline and secrets; candidate receipt only", (t) => {
  const f = fixture(t);
  const put = (name, value) => {
    const file = path.join(f.root, name);
    writeFileSync(
      file,
      typeof value === "string" ? value : JSON.stringify(value),
    );
    return file;
  };
  const acquisitionReceipt = put("acquisition.json", {
    format: "nebula-freshclam-acquisition-v1",
    engine: "1.4.6",
    exporterId: "connected-acquirer",
    completedAt: "2026-11-10T11:00:00.000Z",
    exitCode: 0,
    officialFreshClam: true,
    cooldownSkipped: false,
    updaterStopped: true,
  });
  const privateKey = put("signing-key.pem", f.privatePem);
  const publicKey = put("public-key.pem", f.publicPem);
  const baseline = put("baseline.json", f.baseline);
  const trust = put("trust.json", {
    format: "nebula-clamav-trust-v1",
    installationId: "customer-one",
    publicKey,
    keySha256: keyFingerprint(f.publicPem),
    exporterId: "connected-acquirer",
  });
  const deps = {
    now: NOW,
    native: ({ directory }) => ({
      syntheticOrchestrationOnly: true,
      files: inspectSet(directory),
    }),
  };
  const request = put("export.json", {
    actor: "Salar",
    definitions: f.definitions,
    exporterId: "connected-acquirer",
    sequence: 5,
    acquisitionReceipt,
    privateKey,
  });
  const exported = main(["export", request, f.root], deps);
  assert.equal(exported.exitCode, 0);
  const bundle = path.join(exported.evidence, "bundle");
  assert.deepEqual(readdirSync(bundle).sort(), [
    "definitions",
    "manifest.json",
    "manifest.sig",
  ]);
  const importedRequest = put("verify.json", {
    actor: "Salar",
    installationId: "customer-one",
    updateMode: "offline",
    bundle,
    baseline,
    trust,
  });
  const accepted = main(["verify", importedRequest, f.root], deps);
  assert.equal(accepted.exitCode, 0);
  assert.equal(accepted.maintenanceAccepted, false);
  const receipt = readFileSync(path.join(accepted.evidence, "receipt.json"));
  assert.equal(
    sha256(receipt),
    readFileSync(path.join(accepted.evidence, "receipt.sha256"), "utf8").trim(),
  );
  assert(!receipt.includes(Buffer.from("PRIVATE KEY")));
  assert.equal(readFileSync(baseline, "utf8"), JSON.stringify(f.baseline));
  const bundledTrust = path.join(bundle, "trust.json");
  writeFileSync(bundledTrust, readFileSync(trust));
  const untrustedRequest = put("untrusted.json", {
    actor: "Salar",
    installationId: "customer-one",
    bundle,
    baseline,
    trust: bundledTrust,
  });
  const untrusted = main(["verify", untrustedRequest, f.root], deps);
  assert.equal(untrusted.exitCode, 1);
  assert.match(untrusted.error, /trust_material_inside_bundle/);
  rmSync(bundledTrust);
  // Harmless JSON re-encoding is rejected because this envelope signs exact canonical bytes.
  writeFileSync(
    path.join(bundle, "manifest.json"),
    JSON.stringify(
      JSON.parse(readFileSync(path.join(bundle, "manifest.json"))),
      null,
      2,
    ),
  );
  const failed = main(["verify", importedRequest, f.root], deps);
  assert.equal(failed.exitCode, 1);
  assert.match(failed.error, /noncanonical/);
  assert(existsSync(path.join(failed.evidence, "receipt.json")));
  const failureReceipt = JSON.parse(
    readFileSync(path.join(failed.evidence, "receipt.json")),
  );
  assert.equal(failureReceipt.actor, "Salar");
  assert.equal(
    failureReceipt.requestSha256,
    sha256(canonical(JSON.parse(readFileSync(importedRequest)))),
  );
  assert(!existsSync(path.join(failed.evidence, "candidate")));
});
test("CLI exporter refuses cooldown-skipped acquisition without invoking native validation", (t) => {
  const f = fixture(t);
  const receipt = path.join(f.root, "skipped.json");
  writeFileSync(
    receipt,
    JSON.stringify({
      format: "nebula-freshclam-acquisition-v1",
      engine: "1.4.6",
      exporterId: "acquirer",
      exitCode: 0,
      officialFreshClam: true,
      cooldownSkipped: true,
    }),
  );
  assert.throws(
    () =>
      executeRequest(
        "export",
        { actor: "Salar", exporterId: "acquirer", acquisitionReceipt: receipt },
        f.root,
        { native: () => assert.fail("must not run") },
      ),
    /acquisition_skipped/,
  );
});

for (const mode of ["automatic", "offline"])
  test(`CLI ${mode} status requires accepted mode and exposes age without acceptance`, (t) => {
    const f = fixture(t);
    f.baseline.mode = mode;
    const baseline = path.join(f.root, "baseline.json");
    writeFileSync(baseline, JSON.stringify(f.baseline));
    const request = {
      actor: "Salar",
      baseline,
      installationId: "customer-one",
      updateMode: mode,
      dailyBuiltAt: "2026-11-03T12:00:00.000Z",
    };
    const report = executeRequest("status", request, f.root, { now: NOW });
    assert.equal(report.status, "OBSERVATION_ONLY");
    assert.equal(report.freshness.status, "stale");
    assert.equal(report.integrity, "not_verified");
    assert.equal(
      report.freshness.offlineMaintenance === null,
      mode === "automatic",
    );
    assert.throws(
      () =>
        executeRequest(
          "status",
          {
            ...request,
            updateMode: mode === "automatic" ? "offline" : "automatic",
          },
          f.root,
          { now: NOW },
        ),
      /mode_transition_required/,
    );
  });

test("native zero with changed metadata retains commands and stops before engine load", (t) => {
  const f = fixture(t);
  const files = inspectSet(f.definitions);
  files[0].version += 1;
  const runner = nativeRunner(files);
  assert.throws(
    () =>
      validateNativeSet({
        directory: f.definitions,
        sigtool: path.join(f.root, "sigtool"),
        clamscan: path.join(f.root, "clamscan"),
        run: runner.run,
      }),
    (error) =>
      error.message === "native_header_metadata_mismatch" &&
      error.commands.length === 3,
  );
});

test("complete-set native controls reject a missed EICAR and candidate mutation", (t) => {
  const f = fixture(t);
  const runner = nativeRunner(inspectSet(f.definitions));
  const input = {
    directory: f.definitions,
    sigtool: path.join(f.root, "sigtool"),
    clamscan: path.join(f.root, "clamscan"),
  };
  const missed = (...args) => {
    const result = runner.run(...args);
    return args[1][0].startsWith("--database=")
      ? { ...result, status: 0, stdout: "stdin: OK\n" }
      : result;
  };
  assert.throws(
    () => validateNativeSet({ ...input, run: missed }),
    /native_validation_failed/,
  );
  const mutated = (...args) => {
    const result = runner.run(...args);
    if (result.status === 1) {
      const file = path.join(f.definitions, "daily.cvd");
      writeFileSync(
        file,
        Buffer.concat([readFileSync(file), Buffer.from("mutation")]),
      );
    }
    return result;
  };
  assert.throws(
    () => validateNativeSet({ ...input, run: mutated }),
    /candidate_changed/,
  );
});
