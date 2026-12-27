# Media Service

This owner's Prisma 7.10.1 host/native work is covered by
[D7 acceptance](../current-focus.md#maintenance-d7). D8 verified the local
image's packaged client and adapter. The preparation checkpoint below retains
the earlier owner evidence. [D8 closeout](../current-focus.md#maintenance-d8)

## Prisma 7 maintenance preparation (November 4)

Media source now selects matching CLI/client/adapter-pg7.10.1 and pg8.23.1.
CLI URL/shadow URL and the empty seed move into `prisma.config.ts`. Generated CJS
source lives in `src/generated/prisma` and compiles into dist. The service,
two guarded disposable-database suites and opt-in D1 reference fixture use
`src/prisma-options.ts`: explicit URL/schema, ten-connection/five-second defaults
and preserved connection_limit/connect_timeout parameters. Media still fails
initialization on a database connection error; shutdown and error logging stay.
Models, eight migrations, API contracts and processing/storage policy stay intact.

The candidate uses the identical audited installed Product dependency bytes.
Source/test/tool types, typed lint, 63 focused tests, all 11 native processing/
derivative database cases, and compiled owner/recovery/source-fixture loading
pass; all owned proof databases and pools close. Fourteen recovery helper tests
pass, including strict modern selection and compatibility with existing legacy
images. Root install/generation now succeeds; actual installed versions,
source/test/tool types, focused lint, 63 tests, lock review, dependency security
and the eight-service type gate (128 files) pass. November7: Salar reports both
complete native CLI clean/populated upgrade proofs pass on the installed7 cohort.
Image/storage/scanner acceptance for the new application dependency cohort stays
D8-owned; retain earlier accepted Media feature evidence for its tested images.

Last reviewed: 2026-11-02 (SeaweedFS active; native feature/recovery and Product/Gateway regressions accepted)

## ClamAV maintenance source checkpoint (November 10)

**Current disposition: DEFERRED.** User permits existing daily28145, built
October6, for demo purposes only. Stale definitions may miss threats discovered
since that build; a clean scan is not proof of current malware coverage. This is
not production approval, scanner freshness acceptance or acceptance of the offline
proposal. Preserve the implementation/receipts below; candidate/update commands
are reference material only and are not current execution instructions. Before
production use, resolve actual freshness, loaded/disk agreement and security
controls. No warning, deny rule or availability control is relaxed.

Implemented source components below are not deployed scanner acceptance. The
overall deployment-aware proposal remains unaccepted; D4 freshness stays open.
Engine1.4.6, existing signature volume, vendor startup and cooldown are unchanged.

`CLAMAV_UPDATE_MODE` accepts exactly `automatic` or `offline`. Development/test
default to automatic; production Media validation requires an explicit value.
Root/service/production examples select automatic. No geolocation, VPN inference
or fallback switching exists. This validates desired policy only: offline writer
exclusion and startup enforcement are blocked on exact-image/startup evidence.
Do not set offline in a running deployment and assume FreshClam was disabled.

Media `/health` and `/health/ready` preserve their existing readiness result and
add `scannerMaintenance`. The existing processing worker's availability probes
and scans populate an observed VERSION; health reads do not contact the scanner.
An observation older than60 seconds has unknown availability. Structured
`media_scanner_maintenance_observation` logs emit on state change or hourly while
probes run. With processing disabled, observations may remain unknown; deployment
monitoring must consume status/logs rather than infer availability from silence.

`freshness.status` is current/stale/unknown based on loaded daily's reported UTC
timestamp (the pinned image records Etc/UTC). At age>=7 days it is stale/degraded.
Offline `targetAt` is the earlier of daily timestamp+6 days and a supplied valid
last-maintenance timestamp+6 days; it never renews age on a copy/recheck. Automatic
has no offline/manual due field. A VERSION timestamp is an observation, not an
authenticated per-file scan timestamp. Integrity, disk/loaded agreement, updater
ownership and acceptance remain explicitly unverified in this Media response.
Actual native comparison/accepted-generation integration remains pending.

Stale valid scans continue. Scanner scan/limit/error denials still prevent new
approval. Approved delivery and its readiness stay available during staleness
or scanner outage; real database/storage/schema/replay failures still fail.

A dropped connection during a scan requeues the upload within its existing
retry budget. The next job claim reads the same bound upload and sends the
full file to ClamAV. Publication requires a clean verdict on that attempt.

### GitHub Release delivery for an offline candidate

`scripts/security/download-release-asset.mjs` accepts a GitHub Release asset
API URL, expected byte count, SHA-256 and an existing private evidence root.
It uses the authenticated GitHub CLI account to read the asset. Use the URL,
size and digest from the reviewed release records.

```powershell
fnm exec --using=24.22.2 node scripts/security/download-release-asset.mjs $assetApiUrl $assetBytes $assetSha256 $evidenceRoot
```

One retry after a network interruption resumes from the staged byte count.
The transfer has no command-wide deadline. HTTP denials, invalid range
responses and integrity failures stop with the partial file and receipt.
The complete `asset.bin` is available after the size and SHA-256 match. Its
signed definition bundle still goes through the candidate verification below.

### Candidate maintenance CLI (no activation)

Owners: `scripts/security/clamav-maintenance.mjs` (validation),
`clamav-maintenance-cli.mjs` (operator commands), `clamav-maintenance.test.mjs`
(focused regression entrypoint, also imported by `scripts/backend.test.mjs`).
Node24.22.2 is required. Tooling directly imports the pure policy TS file through
Node's type stripping so pre-build CI needs no generated config package. Its
typeless-module warning is informational (exit0); do not change the shared
package's CommonJS runtime identity just to hide it.

All CLI paths in request JSON should be absolute. Run from the repository root;
use an existing private evidence root outside the active signature directory.
Each call creates a unique subdirectory, preserves failure snapshots, and writes
`receipt.json` plus its SHA256. Receipts explicitly say maintenanceAccepted=false
and activated=false. Local receipt hashes detect corruption, not a malicious
operator; retain them in the installation's controlled audit store. Private keys
are neither bundled nor printed. Never transfer FreshClam state/cooldown files.

```powershell
# Substitute the reviewed action and absolute request/evidence paths.
fnm exec --using=24.22.2 node scripts/security/clamav-maintenance-cli.mjs verify $requestPath $evidenceRoot
$maintenanceExit = $LASTEXITCODE
"maintenance_exit_code=$maintenanceExit"
if ($maintenanceExit -ne 0) { throw 'STOP: preserve receipt and candidate; do not activate or retry blindly' }
```

This is a reference interface, not authorization to run native proofs now.
`export`/`verify` are operator-owned: they invoke native tools. `status` and
`transition-request` only inspect supplied local state. No command updates,
downloads, contacts a CDN, reloads a daemon, rewrites accepted state or applies
definitions. Command exit0 means the named candidate/observation action passed,
never overall scanner freshness or production acceptance.

| Action | Required request fields (besides `actor`) | Output / prerequisite |
| --- | --- | --- |
| `export` | `definitions`, `exporterId`, positive monotonic `sequence`, `acquisitionReceipt`, `privateKey`, `sigtool`, `clamscan` | Creates `bundle/{definitions,manifest.json,manifest.sig}` after snapshot, metadata checks and native controls. Connected workstation must already have completed official FreshClam with its own cooldown honored and updater stopped |
| `verify` | `bundle`, `trust`, `baseline`, `installationId`, `updateMode`, `sigtool`, `clamscan` | Separately authenticates key/exporter, verifies envelope and replay against accepted installation baseline, copies to owned candidate, then native-validates. Returns VERIFIED_CANDIDATE_ONLY; no baseline advancement |
| `status` | `baseline`, `installationId`, `updateMode`, `dailyBuiltAt`; optional `lastMaintenanceCompletedAt` | Age-only OBSERVATION_ONLY receipt; requires configured mode equal accepted baseline mode; no scanner/network probe |
| `transition-request` | `baseline`, `expectedRevision`, `expectedMode`, `requestedMode`, `reason` | Compare-and-set intent plus baseline hash/actor/reason. TRANSITION_REQUEST_ONLY, applied=false; no configuration switch |

Input contracts:

- Definitions directory contains exactly one `main`, `daily`, `bytecode`, each
  `.cvd` or `.cld`. Extra files, duplicate variants, symlink/junction directories,
  symlink files and malformed headers are rejected. No archive extraction. Each
  definition<=1GiB; total<=2GiB; headers inspected as metadata only.
- Acquisition receipt: `format="nebula-freshclam-acquisition-v1"`,
  `engine="1.4.6"`, matching `exporterId`, UTC ISO `completedAt`, `exitCode=0`,
  `officialFreshClam=true`, `cooldownSkipped=false`, `updaterStopped=true`.
  This is an authenticated exporter's operator attestation, not proof of CDN
  access. Inspect acquisition logs; FreshClam exit0 alone can mean cooldown skip.
- Bundle manifest is sorted-key canonical JSON (no trailing newline), signed
  over those exact bytes using Ed25519; detached `manifest.sig` is64 binary bytes.
  It binds bundle UUID, exporter/sequence, engine, acquisition receipt SHA256,
  UTC acquisition/export times and all filenames/versions/signature counts/
  functionality levels/header UTC epochs/sizes/SHA256. Copy exact bundle bytes;
  do not reformat the manifest or rename CLD as CVD.
- Separate trust JSON: `format="nebula-clamav-trust-v1"`, `installationId`,
  `exporterId`, absolute `publicKey` PEM path, `keySha256` (SHA256 of Ed25519 DER
  SPKI). Provision key+fingerprint independently through an approved channel.
  Never learn a trust root from the transferred bundle; trust, public key and
  baseline must reside outside it. Export receipt's fingerprint is a comparison
  aid, not an independent trust source. Key rotation requires review, not auto-pin.
- Protected accepted baseline: `format="nebula-clamav-baseline-v1"`,
  `installationId`, `mode`, positive `revision`, `exporterId`, `exporterSequence`,
  `lastExportedAt` (UTC ISO or null for a reviewed initial baseline),
  `versions={main,daily,bytecode}`, `acceptedBundleIds=[UUID,...]`.
  Populate from verified existing state; do not reset counters/versions to zero
  to admit an older bundle. Counter, UUID and time replay, version downgrade,
  future/unordered time, unknown metadata and daily age>=7 days reject a new
  candidate. Both producer and consumer check freshness; export time cannot
  reset header age. UTC timestamps use milliseconds and trailing Z; no clock
  skew allowance. Invalid clocks/times fail closed.

Candidate verification is allowed in either mode only when explicit `updateMode`
matches the protected accepted baseline. It does not change that mode or impose
manual scheduling on automatic deployments. This permits independent candidate
proofs before offline startup/application has been accepted.

`sigtool`/`clamscan` must be absolute paths to trusted installed1.4.6 tools.
The operator CLI runs each native check directly with a 1 MiB output cap
and no added deadline or automatic retry. A launcher error, signal,
warning, unsupported result or mismatch stops with command evidence.
For each CVD/CLD require native Verification OK and header metadata agreement;
then an official-only complete-set clamscan must return benign0/OK and
EICAR1/FOUND. The EICAR exit1 is expected inside the tool, not a failed CLI.
Actual native execution with official CVD/CLD and negative sets is pending;
synthetic header tests/injected native results prove orchestration only.
See [1.4.6 sigtool verification](https://raw.githubusercontent.com/Cisco-Talos/clamav/clamav-1.4.6/sigtool/sigtool.c)
and [format-specific CVD/CLD validation](https://raw.githubusercontent.com/Cisco-Talos/clamav/clamav-1.4.6/libclamav/cvd.c).

Audited transitions remain deliberately unapplied. A future applier must compare
the recorded baseline revision/hash again under an exclusive writer lock, drain
processing, preserve signature volume/cooldown and monotonic high-water marks,
prove complete-set crash recovery/rollback, then verify loaded daemon VERSION/
PING, disk agreement, health and benign/EICAR before updating accepted state.
Candidate verification or transition intent cannot count as maintenance completion.

## Purpose

Media-service owns media metadata, upload/finalize/read/delete flows, signed URL generation, access classes, and S3-compatible storage integration.

Media-service is the app privacy authority for media. Object storage holds bytes behind its S3-compatible boundary.

## Current Storage Model

| Provider             | Role                                                             |
| -------------------- | ---------------------------------------------------------------- |
| MinIO                | Stopped legacy rollback store; data retained                     |
| SeaweedFS            | Active community S3 storage; native feature/recovery proofs pass |
| Cloud object storage | Provider selection deferred to F9                                |

The service uses AWS S3 SDK commands against S3-compatible providers.

Important commands currently used:

- `PutObjectCommand` for presigned upload URLs.
- `HeadObjectCommand` during finalize to verify object metadata.
- `GetObjectCommand` for presigned read URLs.
- `DeleteObjectCommand` when deleting stored objects.

## Public Filemanager Lane

This is the current implemented lane.

Rules:

- Administrative HTTP and gRPC media actions are restricted to
  `admin/root-admin`; the explicit `my/protected-library` list/read paths allow
  authenticated users and derive ownership from verified actor context.
- The public filemanager lane uses `MEDIA_PUBLIC_FOLDER`, currently `uploads`.
- Admin-facing `folderPath` is relative to `MEDIA_PUBLIC_FOLDER`.
- Example: `folderPath = "/images/products"` and `displayName = "hero.webp"` becomes storage key `uploads/images/products/hero.webp`.
- Public lane is for public/renderable storefront/admin-managed assets.
- Human-readable physical paths are allowed here for SEO and admin organization.
- Storage path is organizational, not the final security boundary.

Metadata fields:

- `path`: physical storage key.
- `folderPath`: admin filemanager folder, for example `/images/products`.
- `displayName`: admin-facing filename inside that folder.
- `originalFilename`: original client filename when known.
- `filename`: service/client-provided filename metadata.

Current behavior:

- `finalizeUpload()` rejects public metadata when `path`, `folderPath`, and `displayName` describe different objects.
- `presignUpload()` auto-renames duplicate public file names with numeric suffixes, such as `hero-(1).webp`.
- `finalizeUpload()` rejects an exact already-taken public-library `(scope, folderPath, displayName)` so duplicate DB rows are not created for the same public object.

## Media Processing Foundation (2026-10-05)

Status: implemented, migrated and rebuilt. Salar reports the disposable
database proof, complete actual scanner/processing live proof, D1 ready-media
references and all six F3 regressions passed. Containers were healthy at the
last inspection. Populated upgrade passed on 2026-10-06, including unchanged
legacy facts, selective backfill, failure rollback and rerun. Live recovery now
passes scanner outage, controlled expired-lease recovery after worker restart,
missing-source denial and cleanup. The 2026-10-07 integration run passed gRPC
and 101 tests, but HTTP stopped at its first setup login on a closed socket.
After the documented test correction, the full rerun passed eleven suites and
124 tests. Six PostgreSQL job tests are intentionally isolated under
`pnpm db:verify:media`, not counted as passed in test:e2e. Batch A integration
sign-off is complete; saved image recipes remain next. See the
[processing checkpoint](../reports/2026-10-05-media-processing-foundation.md).

- Finalize verifies stored size/type declarations/ETag and atomically creates
  a PENDING/QUEUED Media row plus its durable Media-owned job. The worker checks
  actual bytes, matching MIME/extension, checksum, safe dimensions, and full
  pixel decoding. Maximum upload size is 20 MiB and decoded size is 16 million
  pixels. New checksums live in `MediaVerifiedSource`, not the legacy globally
  unique client-claimed `Media.sha256` column.
- Presign binds upload metadata to the verified actor, owner, lane, context,
  MIME and filename using the existing Media signing key. Finalize and the
  worker verify that binding. The opaque proof uses the signed upload query;
  clients need no extra header. Upload URLs issued before this deployment
  must be replaced. Old pending jobs without a binding become BLOCKED/FAILED
  (`upload_authorization_unverified`); old approved rows retain compatibility
  reads. Signing-key rotation invalidates outstanding authorizations.
- ClamAV scans before image decoding. Missing/unavailable/timed-out/error or
  limit-exceeded scans never become CLEAN. The worker pauses claiming while
  the scanner is unavailable, then resumes; failures after a claim have bounded
  retries, backoff, leases, and terminal BLOCKED/FAILED or BLOCKED/INFECTED state.
- New approvals read an isolated verified copy outside upload keys. Reusing an
  upload URL cannot replace that copy. Publication requires the current lease
  and a PENDING record; a deleted/blocked/reclaimed upload cannot be resurrected.
- PNG/JPEG/WebP and single-frame GIF validation is implemented. Animated
  images remain unapproved with `image_animation_not_supported`; animation,
  SVG, video, PDF, and 3D processing are outside this checkpoint.
- Legacy local metadata creation is PENDING/NONE with
  `local_media_not_verified`. It does not establish scan evidence. Existing
  pre-pipeline READY/CLEAN records retain their compatibility read behavior;
  migration does not relabel them as newly scanned. Existing unapproved S3
  NONE/QUEUED/SCANNING uploads receive jobs. New processed records must have a
  verified source to render or resolve a Product reference.
- Deletion revokes reads/completion before object cleanup, handles uploaded and
  verified objects, and retains DELETED records on cleanup failure. Copy cleanup
  intents survive a crash or Media deletion and are retried by the worker.
- Readiness checks processing tables separately from scanner availability, so
  an unavailable scanner does not itself disable approved-media delivery. The
  scanner has independent container health, no published host port, a persisted
  signature volume, and a 4 GiB memory limit. Media startup starts it; shutdown
  allows an in-flight bounded job to drain.
- The initial scan/promotion checkpoint predates the saved-size and metadata
  batches documented below. Current native image tools are accepted;
  `variant=web` remains the approved original render object.

## Saved Image Sizes (2026-10-07)

Implemented and natively accepted, including the Nov 2 SeaweedFS derivative proof. The [saved-size checkpoint](../reports/2026-10-07-media-image-recipes.md)
contains the operator commands and exact verification evidence.

Media owns generation recipes, immutable output facts and separate desired
and approved generation pointers. Jobs have bounded attempts, backoff and a
20-minute recovery lease covering the maximum four-output processing budget.
Only the current leased desired generation can publish. Every output is
written under a unique private key; cleanup is registered before PUT.
Publication changes the approved set in one transaction, retires its previous
generation and schedules old objects for deletion after 60 seconds.
Queued/failed replacements preserve previous approved outputs. Identical
requests deduplicate; retrying a terminal failure requires `retryFailed=true`.
Source/watermark eligibility and checksums are rechecked at publication and
on public origin requests. Existing cache policy remains unchanged.

Defaults are thumbnail 240x240 cover, card 640x480 cover, detail 1600x1600
inside and mobile 800x1000 inside. `MEDIA_IMAGE_PRESETS` configures one to four
distinct named recipes; `MEDIA_DERIVATIVES_ENABLED=false` pauses new jobs.
Cover crops to the frame, inside preserves the image aspect ratio, and neither
enlarges or stretches. Recipes support oriented rectangle/focal crops and
optional text or approved-Media-ID watermarks. PNG remains lossless; JPEG/WebP
quality is bounded. Recipes cannot contain remote URLs or font paths.
The Media image bundles checksum-pinned Vazirmatn with its SIL OFL license.

External administration uses:

- `GET /api/v1/admin/media/:id/derivatives`: desired job status and approved
  sizes, actual geometry/type/size, recipe/output checksums and Gateway paths.
- `POST /api/v1/admin/media/:id/derivatives`: admin Bearer and idempotency key;
  optional `recipes` and `retryFailed`, returning 202. An empty JSON object
  selects configured defaults. Invalid recipes are rejected by Media; execution
  failures are visible through job status without replacing the approved set.
- `GET /api/v1/media/render/:id?variant=thumbnail|card|detail|mobile`:
  saved approved PUBLIC/public/panel images only. Protected/strict images,
  revoked sources/watermarks, unavailable sizes and arbitrary transforms are
  denied. Private saved-size delivery remains a later consumer integration.

`web` retains the existing approved-source compatibility path. Legacy READY
records without a verified immutable source do not acquire fabricated sizes.
Deletion cancels pending generations and preserves durable cleanup intents
after Media/output records are removed. Product requires no contract change.
Title/default-alt metadata remains Batch C.

`pnpm db:verify:media` runs six upload-job and five derivative-generation tests
in its disposable PostgreSQL database, plus database constraint fixtures.
These eleven tests are intentionally skipped in ordinary `test:e2e`.

## Lane-Aware Admin Filemanager Vision

Target direction: use one reusable admin filemanager UI shell, but back it with separate backend route families per access lane.

The UI may look consistent across lanes, but each lane has different backend listing, upload, read, and delete rules.

For the future UI, design the media file manager around the approved admin
architecture and available components. Salar likes the built-in Velzon panel
file manager template for its clean, light, customizable layout. Its dashboard
shell, folder sidebar, main file area, details panel and file manager behavior
are visual and interaction references. Nebula's Media API remains the backend
contract.

| Lane        | Listing model                                           | Storage key model                            | Main use                                                   |
| ----------- | ------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------- |
| `PUBLIC`    | Folder-style browse with `folderPath` and `displayName` | Descriptive keys under `MEDIA_PUBLIC_FOLDER` | Product/blog/site/public assets                            |
| `PROTECTED` | Context-scoped list by owner/scope/entity metadata      | Opaque keys under `MEDIA_PRIVATE_FOLDER`     | Private business files tied to a product/order/course/etc. |
| `STRICT`    | Context-scoped list with stricter view/audit rules      | Opaque keys under `MEDIA_PRIVATE_FOLDER`     | Personal/sensitive documents and high-privacy material     |

Provider storage UIs may remain useful for trusted raw storage inspection, but the Nebula admin panel should use media-service route families, not raw storage APIs.

## Public Library Folders And Deletes

Decision: public library folders should be app-level DB records owned by media-service. S3-compatible storage remains object-only storage; do not create S3 placeholder objects just to represent empty folders.

Target behavior:

- Public browse should merge explicit folder records with folders implied by existing media `folderPath` values.
- Empty folders remain visible because they are DB records.
- Deleting an empty folder can be a direct folder delete action.
- Deleting a non-empty folder requires recursive delete.
- Recursive delete and bulk delete use a backend `preview -> confirm` flow, not only a frontend confirmation popup.
- Delete preview should return affected file count, folder count, total size, paths, warnings, and a short-lived confirmation token.
- Delete confirm should re-check the plan before deleting media rows, explicit folder rows, and storage objects.
- Current delete preview/confirm support covers selected public files and file-derived public folder paths. Explicit `MediaFolder` row deletion will be added when folder records are implemented.
- Delete confirmation tokens are signed with the media-only `MEDIA_DELETE_CONFIRM_SECRET`, expire through `MEDIA_DELETE_CONFIRM_TTL_SECONDS`, and are bound to the same actor user/role that requested the preview.
- Sync delete execution is capped by `MEDIA_SYNC_DELETE_MAX_FILES`; larger plans return a worker/queue warning and are not deleted inline.
- Worker/queue-based retries, oversized delete execution, and stale/orphan reconciliation remain a later lifecycle phase.

Future filemanager actions checklist:

- Create explicit public folder.
- Rename public folder.
- Add a narrow public-file rename endpoint. It changes the admin-facing
  `displayName` and descriptive storage key while preserving the Media ID,
  original bytes, checksum, and content references. It must use verified site
  scope, reject destination collisions, and make the metadata/object move
  recoverable and auditable.
- Move/copy public file.
- Move/copy public folder.
- Add a separate bounded metadata-update contract when its editable fields and
  authorization are frozen.
- Bulk delete selected files/folders.
- Recursive delete non-empty folders through preview/confirm.
- Decide soft-delete retention versus immediate hard-delete per lane.

Rename is not an image-editing endpoint. F5 will separately select the bounded
processor and model immutable derived variants; a transform creates a derived
asset with provenance rather than mutating the original.

## Protected And Strict Lane

Existing support:

- Prisma enum: `AccessClass = PUBLIC | PROTECTED | STRICT`.
- `createReadUrl()` denies non-public media unless actor is admin/root-admin or owner.
- `createReadUrl()` only issues storage URLs for rows that are `READY` and `CLEAN`.
- `STRICT` uses `MEDIA_STRICT_READ_TTL_SECONDS`.
- Protected/strict lane routes list by owner/scope/entity metadata, not S3 folders.
- Protected/strict presign creates opaque storage keys under `MEDIA_PRIVATE_FOLDER`.
- Strict presign/finalize stores generated safe filenames and does not store the sensitive original filename.

Current behavior:

- The reusable admin filemanager shell can be opened in public, protected, or strict mode.
- Protected/strict lanes must be initiated by specific admin pages/features with required owner/scope/entity context.
- Sensitive storage keys should be opaque, not human-organized public paths.
- Owner/scope/business entity context should live in DB metadata.
- Strict media avoids leaking sensitive original filenames in storage keys or casual metadata views.
- Strict read/delete wrappers currently add service log hooks. A durable audit table is still future work.
- Optional app-level encryption is not implemented yet; provider-side encryption or app-level envelope encryption can be added later without changing the route family shape.
- Client-side protected reads use dedicated `my/protected-library` routes that force owner to the authenticated user and require exact feature context.

## Access Class Read Policy

Frozen service contract:

- Missing `accessClass` maps from legacy `visibility`.
- `visibility=public` maps to `accessClass=PUBLIC` and stored `visibility=public`.
- `visibility=private` maps to `accessClass=PROTECTED` and stored `visibility=private`.
- Explicit `accessClass` wins over legacy `visibility` when both are supplied.
- `PUBLIC` stores as `visibility=public`; `PROTECTED` and `STRICT` store as `visibility=private`.
- Read URLs are only issued for rows with `status=READY` and `scanStatus=CLEAN`.
- `PUBLIC` media can be read through admin read-url flows when ready/clean.
- `PROTECTED` and `STRICT` media require admin/root-admin or owner context.
- `PUBLIC` and `PROTECTED` read URLs use `MEDIA_SIGNED_READ_TTL_SECONDS`.
- `STRICT` read URLs use `MEDIA_STRICT_READ_TTL_SECONDS`.

## Website Render Policy

Frozen launch contract:

- Public website code should store media IDs and render approved public media through `GET /media/render/:id?variant=web`.
- Public render only serves S3-backed `PUBLIC` media under the configured public library root.
- Public render requires `status=READY` and `scanStatus=CLEAN`.
- Public render returns inline response headers, conservative public cache headers, `X-Content-Type-Options: nosniff`, and never returns storage credentials.
- Public render accepts `web` plus the implemented saved thumbnail/card/detail/mobile presets after the Batch B deployment. `web` retains approved-source compatibility; `original`, `raw`, `download` and arbitrary transforms are rejected.
- Protected and strict media are not renderable through the public website endpoint.
- Public, protected, and strict signed read URLs use `inline` by default with `private, no-store`.
- Signed read URLs use `attachment` only when the caller explicitly requests a download.
- Protected previews use short-lived read URLs with owner/admin policy checks and `MEDIA_SIGNED_READ_TTL_SECONDS`.
- Strict previews use short-lived read URLs with owner/admin policy checks and `MEDIA_STRICT_READ_TTL_SECONDS`.
- Long immutable CDN caching is deferred until generated variant URLs are versioned, content-addressed, or otherwise safe to cache independently from approval/deletion/scan state changes.
- Actual generated derivatives are the next Media core batch. Until they exist, `variant=web` means the approved public render object. The processing foundation adds isolated verified source copies, not generated thumbnails or view sizes.

## CORS And Origin Policy

Status: frozen target policy. The shared exact-origin API CORS and security-header baseline is implemented for directly runnable services. Gateway, storage, and CDN ownership remains deferred to the later foundation phases.

CORS controls which browser origins may read cross-origin responses. It is not authentication, tenant authorization, or protection from mobile/server clients.

| Surface                         | Allowed browser origins                                                            | Credentials                       | Methods                 |
| ------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------- | ----------------------- |
| Public CDN/render media         | Any origin (`*`)                                                                   | No                                | `GET`, `HEAD`           |
| Public storefront API           | Verified active origins registered to the owning site                              | No for anonymous reads            | Required public methods |
| Authenticated storefront API    | Verified active origins registered to the owning site                              | Only when cookie auth is used     | Required API methods    |
| Admin API                       | Exact verified admin origins                                                       | Yes when cookie auth is used      | Required CRUD methods   |
| Direct presigned storage upload | Exact verified site/admin upload origins                                           | No browser cookies                | `PUT`, `HEAD`           |
| Protected signed preview        | Exact verified site/admin origins only when JavaScript-readable access is required | No browser cookies                | `GET`, `HEAD`           |
| Strict signed preview           | Exact verified admin origin only when required                                     | No browser cookies                | `GET`, `HEAD`           |
| React Native and server clients | CORS does not apply                                                                | Bearer/application authentication | API policy              |
| Internal HTTP/gRPC services     | No browser CORS                                                                    | Verified S2S                      | Internal contracts      |

Frozen rules:

- Public CDN/render media may return `Access-Control-Allow-Origin: *` only because the response is already approved `PUBLIC`, `READY`, `CLEAN` media. It must never enable credentials.
- Public JSON APIs use verified site origins rather than a global wildcard.
- Credentialed responses return the exact approved origin, include `Vary: Origin`, and never combine credentials with a wildcard origin.
- Cookie-authenticated state changes require CSRF protection in addition to CORS.
- Direct uploads use presigned authorization and `credentials: omit`. Storage CORS permits only required upload headers and exposes only required response metadata such as `ETag` and supported checksum headers.
- Protected media never uses wildcard CORS. Exact site/admin origins are added only when browser JavaScript must read the response.
- Strict media never uses wildcard CORS. Cross-origin browser-readable access is limited to the verified admin origin and remains subject to strict TTL, audit, and access policy.
- Ordinary cross-origin image display does not automatically grant JavaScript readable access; canvas/editor use requires an explicitly approved readable origin.
- React Native, native apps, server clients, and direct navigation are not secured by CORS. They require normal authentication, application registration, tenant/site resolution, rate limits, and resource authorization.
- Custom origins are stored as exact scheme/host/port values tied to a verified active site. Arbitrary wildcard subdomains are not accepted.
- Requests without an `Origin` header are not treated as trusted; they continue through normal authentication and authorization without browser CORS headers.
- Browser clients may use public headers such as `Authorization`, `Content-Type`, `Idempotency-Key`, `X-Request-ID`, and a non-authoritative app identifier where required.
- Browser clients must never receive or submit internal S2S envelope headers such as `x-s2s-signature`, `x-svc`, `x-user-id`, `x-user-role`, `x-tenant-id`, or `x-site-id`.
- Production origins come from verified site/admin configuration. Development origins use explicit environment allowlists; broad localhost-port regexes are not production policy.
- In the target architecture, the public gateway owns API CORS, storage owns presigned-upload CORS, CDN/render delivery owns public-media CORS, and internal services expose no public browser CORS.

Implementation is deliberately deferred:

- F1 removes browser exposure of internal signing/context headers.
- F2 standardizes temporary exact-origin API configuration while services remain directly runnable. Health and public render are excluded from API CORS. The public render route overrides Helmet's resource policy to `cross-origin` so the shared baseline does not block ordinary embedding.
- F3 implements dynamic verified-origin resolution at the gateway.
- F5 implements storage and CDN/render CORS plus the corresponding preflight and denial tests.

## Download Resistance Policy

Status: frozen product and documentation policy.

NebulaNV reduces casual media copying by hiding raw originals, serving approved derived variants through policy-aware render routes, using short-lived signed URLs for protected content, and optionally adding lower-resolution or watermarked previews in a later media-processing phase.

Anything delivered to a browser or native application can ultimately be captured. Screenshots, screen recording, browser developer tools, modified clients, and direct inspection of delivered bytes cannot be eliminated by ordinary UI controls.

Frozen rules:

- §PUBLIC§ media is intentionally viewable and must be treated as capturable after delivery.
- §PROTECTED§ and §STRICT§ access checks decide who may receive media; they cannot guarantee that an authorized recipient will not retain it.
- Public render should serve approved derived variants rather than raw originals when the variant pipeline exists.
- Short-lived signed URLs reduce the reuse window but do not revoke bytes already received by a client.
- Disabling right-click, hiding URLs, overlays, canvas/WebGL rendering, and similar techniques are optional usability friction only.
- These techniques must not be described as DRM, encryption, or a security boundary.
- Watermarks and reduced-resolution previews may discourage redistribution but do not prevent capture.
- Strong playback DRM for licensed streaming content is a separate future module and is not part of the current media render contract.

## Sensitive Preview Policy

Status: frozen target policy. Current signed-read behavior remains usable while F5 adds derived previews, explicit strict-download enforcement, and durable audit storage.

### Protected Preview

- An authorized owner or admin may preview a `PROTECTED` file after the owner, site, scope, entity type, and entity ID checks applicable to the route.
- The temporary foundation behavior may return the full stored file through a signed URL.
- Protected preview uses `MEDIA_SIGNED_READ_TTL_SECONDS`, currently defaulting to 300 seconds.
- Preview is `inline` with `private, no-store`.
- Download is a separate explicit user action and must not be triggered by ordinary preview UI.
- A signed URL limits the access window but cannot revoke bytes already received by an authorized client.

### Strict Preview

- The temporary foundation behavior permits full-file `STRICT` preview only for `admin` or `root-admin`.
- Strict preview uses `MEDIA_STRICT_READ_TTL_SECONDS`, currently defaulting to 30 seconds.
- Preview is `inline` with `private, no-store`.
- Strict download is disabled by default in the target policy. Future full-original download requires a separately authorized and durably audited action.
- Every strict preview attempt must eventually produce a durable audit record containing actor, tenant/site, media, business context, action, result, request ID, application/client context, and timestamp. Signed URLs and secrets must never be stored.
- Current service logs are transitional and do not satisfy the durable audit requirement.

### Derived Preview Trigger

When the F5 variant worker and immutable original/variant model exist:

- protected features may opt into downsized previews according to business risk;
- strict previews default to downsized and/or watermarked derivatives;
- full protected/strict originals remain outside ordinary preview flows;
- full-original strict access requires explicit permission, a dedicated action, and durable audit;
- preview variants retain the owning tenant/site, access class, source relationship, and lifecycle state.

Current implementation mismatch:

- `createReadUrl()` already applies protected/strict TTL and `private, no-store` behavior.
- Current strict read-url routes accept the generic `download=true` option and do not enforce the target default-deny strict-download rule.
- Strict access currently produces service logs only.
- F5 must close these gaps before strict media is described as durably audited or derivative-preview protected.

## SEO Image Policy

Frozen launch contract:

- Approved public `variant=web` media is index-eligible by default.
- Eligibility requires `accessClass=PUBLIC`, `visibility=public`, `status=READY`, `scanStatus=CLEAN`, S3-backed storage under `MEDIA_PUBLIC_FOLDER`, and successful rendering through `GET /media/render/:id?variant=web`.
- Image sitemap output should be generated by the public web app from indexable public content records that reference media IDs, such as product, blog, page, category, or site settings records.
- Canonical image URLs in sitemap output must use `GET /media/render/:id?variant=web`.
- Storage provider URLs, presigned URLs, admin read URLs, protected/strict media, raw/original variants, private filenames, and storage keys must never be emitted into sitemap inputs.
- Media-service owns asset eligibility, access class, lifecycle state, and render URL policy.
- Product, blog, page, category, and settings records own semantic image usage: featured image, gallery role, ordering, alt text, captions, crop intent, and page context.
- The filemanager is the picker/library for assets. It should not become the SEO metadata editor for page-specific image meaning.

## Current HTTP Contract

All current media management HTTP actions require `admin/root-admin`. The
`/health` routes and `GET /media/render/:id` are public.

Global admin delete remains available to both `admin` and `root-admin` because admins are the main site maintenance layer. Lane-specific delete wrappers still exist so the filemanager UI can call safer lane-aware endpoints.

Routes:

- `GET /health`, `/health/live`, `/health/ready`
- `GET /media`
- `GET /media/browse`
- `GET /media/public-library/browse`
- `GET /media/protected-library/browse`
- `GET /media/strict-library/browse`
- `GET /media/my/protected-library/browse`
- `GET /media/render/:id?variant=web`
- `GET /media/:id`
- `POST /media`
- `DELETE /media/:id`
- `DELETE /media/public-library/:id`
- `DELETE /media/protected-library/:id`
- `DELETE /media/strict-library/:id`
- `POST /media/public-library/delete-preview`
- `POST /media/public-library/delete-confirm`
- `POST /media/presign`
- `POST /media/public-library/presign`
- `POST /media/protected-library/presign`
- `POST /media/strict-library/presign`
- `POST /media/finalize`
- `POST /media/public-library/finalize`
- `POST /media/protected-library/finalize`
- `POST /media/strict-library/finalize`
- `POST /media/:id/read-url`
- `POST /media/public-library/:id/read-url`
- `POST /media/protected-library/:id/read-url`
- `POST /media/strict-library/:id/read-url`
- `POST /media/my/protected-library/:id/read-url`

Notes:

- All public/protected/strict presign responses return `uploadUrl` plus required
  `uploadHeaders` (Content-Type and signed opaque upload-binding metadata).
  Clients send those headers unchanged on PUT before finalize. Bind metadata is
  signed as a header for S3-compatible providers; missing/tampered binding is
  denied. The unknown-body signer avoids an incorrect empty-file checksum;
  processing/internal clients retain normal checksums, ETag and SHA256 checks.
  Deploy Media, Gateway and upload consumers together. The
  [SeaweedFS transition](../reports/2026-10-28-seaweedfs-transition.md) has native
  S3/restart, object-preserving cutover, processing/derivative/metadata/recovery,
  browser-style upload CORS and Product/Gateway acceptance. Hosted snapshot
  acceptance and a fresh release-security scan remain separate gates.

- Readiness checks DB, S3-compatible storage, and the S2S replay store;
  liveness is dependency-free.
- HTTP bind resolution is `MEDIA_HTTP_PORT`, then generic `PORT`, then `3007`; gRPC resolves `GRPC_PORT`, then `MEDIA_GRPC_PORT`, then `50058`.
- `GET /media/browse` and `GET /media/public-library/browse` return Supabase-style `{ folders, files, items }` output for public filemanager navigation under `MEDIA_PUBLIC_FOLDER`.
- `POST /media` exists for direct non-S3 metadata creation and is legacy-compatible; S3-compatible rows are rejected and must use finalize.
- `POST /media/presign` and `POST /media/public-library/presign` return a public filemanager upload URL and storage metadata. If the requested display name already exists in the same scope/folder, it returns the next numeric name.
- `POST /media/finalize` and `POST /media/public-library/finalize` verify the uploaded object and create the DB row. The public-library wrapper forces `PUBLIC`/`public`.
- `GET /media/protected-library/browse` and `GET /media/strict-library/browse` return `{ folders: [], files, items, context }` for a required owner/scope/entity context.
- `GET /media/my/protected-library/browse` is the user-panel protected list route. It requires `scope`, `entityType`, and `entityId`, forces `ownerId` to the authenticated user, and never lists another user's protected files.
- Protected/strict presign/finalize wrappers force `private` visibility and their matching access class.
- Protected/strict upload and browse require resolved `ownerId`, explicit `scope`, `entityType`, and `entityId`.
- Strict wrappers use opaque keys and generated safe filenames; `originalFilename` is stored as `null`.
- `POST /media/:id/read-url` is the current global admin read-url endpoint. It only returns a signed URL when the row is `status=READY` and `scanStatus=CLEAN`; the signed response is inline by default, private/no-store, and attachment only when `download=true`.
- `POST /media/public-library/:id/read-url` is the public-lane read-url wrapper and rejects non-public media.
- `POST /media/protected-library/:id/read-url` and `POST /media/strict-library/:id/read-url` reject rows outside their lane.
- `POST /media/my/protected-library/:id/read-url` is the user-panel protected preview route. It requires the same feature context as browse, forces owner to the authenticated user, and returns a read URL only when the row belongs to that user and exact feature context.
- Pending, queued, blocked, deleted, infected, failed, or unscanned rows return `media_not_available` instead of a preview/download URL.
- `GET /media/render/:id?variant=web` is the website-facing public render route. It streams S3-backed `PUBLIC` media only, requires `status=READY` and `scanStatus=CLEAN`, rejects protected/strict media and unsupported variants such as `original`, and sends `inline` plus conservative public cache response headers. It does not return storage credentials or an admin read-url payload.
- `DELETE /media/:id` is the current global admin delete endpoint.
- `DELETE /media/public-library/:id` is the public-lane delete wrapper and rejects non-public media.
- `DELETE /media/protected-library/:id` and `DELETE /media/strict-library/:id` reject rows outside their lane.
- `POST /media/public-library/delete-preview` returns a two-step delete plan for selected public files and folder paths. Non-empty folders require `recursive=true`.
- `POST /media/public-library/delete-confirm` requires the actor-bound preview token and re-checks the plan before deleting public media rows and storage objects.
- Public-library delete-confirm refuses oversized sync plans above `MEDIA_SYNC_DELETE_MAX_FILES`; those plans are reserved for a later worker/queue executor.

## Current gRPC Contract

Service: `MediaService`

Methods:

- `Ping`
- `Create`
- `GetById`
- `List`
- `DeleteById`
- `PresignUpload`
- `FinalizeUpload`
- `ListPublicLibrary`
- `ListProtectedLibrary`
- `ListStrictLibrary`
- `ListMyProtectedLibrary`
- `PresignPublicLibraryUpload`
- `PresignProtectedLibraryUpload`
- `PresignStrictLibraryUpload`
- `FinalizePublicLibraryUpload`
- `FinalizeProtectedLibraryUpload`
- `FinalizeStrictLibraryUpload`
- `CreatePublicLibraryReadUrl`
- `CreateProtectedLibraryReadUrl`
- `CreateStrictLibraryReadUrl`
- `CreateMyProtectedReadUrl`
- `DeletePublicLibraryById`
- `DeleteProtectedLibraryById`
- `DeleteStrictLibraryById`
- `PreviewPublicLibraryDelete`
- `ConfirmPublicLibraryDelete`

Notes:

- `Create` is kept for compatibility and marked legacy in proto comments.
- `Create` rejects S3-compatible rows; S3 writes must use `PresignUpload` and `FinalizeUpload`.
- `Media`, `CreateReq`, `ListReq`, `PresignUploadReq/Res`, and `FinalizeUploadReq` carry `entityType` and `entityId` for protected/strict business context.
- Generic `PresignUpload`/`FinalizeUpload` remain compatibility paths. Explicit public/protected/strict RPC methods are preferred for backend jobs and filemanager lane calls.
- Protected/strict lane RPCs force private/opaque-key behavior through media-service methods and require owner/scope/entity context.
- `ListMyProtectedLibrary` and `CreateMyProtectedReadUrl` omit owner/access/visibility authority from their wire requests. The controller derives the owner from verified actor context, fixes the lane to `PROTECTED`/`private`, and reuses the service's exact scope/entity checks.
- `PreviewPublicLibraryDelete` and `ConfirmPublicLibraryDelete` reuse the HTTP path's bounded plan, actor/role-bound short-lived token, plan re-check, and synchronous deletion cap. The legacy direct public delete RPC remains for internal compatibility; the F3 gateway manifest exposes only preview/confirm.
- `ListReq.status` and `ListReq.scanStatus` are mapped by `media-grpc.controller.ts`.
- `Ping` is currently used for stronger gRPC readiness in media-service tests.
- Media gRPC methods are protected by S2S/auth guard behavior. Administrative actions require admin/root-admin; the two explicit owned protected methods also allow a user and derive ownership from verified actor context.

## Important Env

- `MEDIA_STORAGE_DRIVER`
- `MEDIA_STORAGE_PROVIDER`
- `MEDIA_S3_ENDPOINT`
- `MEDIA_S3_INTERNAL_ENDPOINT`
- `MEDIA_S3_PUBLIC_ENDPOINT`
- `MEDIA_S3_REGION`
- `MEDIA_S3_BUCKET`
- `MEDIA_S3_ACCESS_KEY`
- `MEDIA_S3_SECRET_KEY`
- `MEDIA_S3_FORCE_PATH_STYLE`
- `MEDIA_SIGNED_UPLOAD_TTL_SECONDS`
- `MEDIA_SIGNED_READ_TTL_SECONDS`
- `MEDIA_STRICT_READ_TTL_SECONDS`
- `MEDIA_DELETE_CONFIRM_TTL_SECONDS`
- `MEDIA_SYNC_DELETE_MAX_FILES`
- `MEDIA_PUBLIC_FOLDER`
- `MEDIA_PRIVATE_FOLDER`

Folder env rules:

- Folder roots must be relative S3-style paths.
- No leading slash.
- No backslashes.
- No double slashes.
- No `.` or `..` path segments.

Production S3 startup also requires `MEDIA_S3_PUBLIC_ENDPOINT`, because signed
browser URLs cannot use a container-only storage address.

## Current DB Shape

The root Prisma commands include this service after settings-service. Its seed
is intentionally empty because media-service currently requires no base rows.
See [Local Development And Docker Boot](../architecture/local-dev-and-docker-boot.md)
for the shared commands and complete database order.

Important Prisma fields:

- `storage`
- `bucket`
- `path`
- `filename`
- `folderPath`
- `displayName`
- `originalFilename`
- `mimeType`
- `sizeBytes`
- `ownerId`
- `identityRealmId` and `subjectId` (R2 additive owner coordinate)
- `visibility`
- `scope`
- `entityType`
- `entityId`
- `accessClass`
- `sha256`
- `status`
- `scanStatus`
- `scannedAt`
- `scanError`
- `quarantineReason`
- `etag`
- `promotedAt`

Indexes exist for owner, access class, visibility, scope, owner/scope/entity context, folder path, display name, lifecycle fields, and promoted time.

R2 adds nullable realm/subject columns beside `ownerId`. The migration and
compatibility trigger map identified owners to default realm
`b1000000-0000-4000-8000-000000000001` and the same UUID subject. Anonymous
owners remain all-null; partial, mismatched, wrong-realm, and actorless pairs
reject. Existing owner readers and resource checks stay primary, with no
cross-service foreign key or tenant/site scope added here.
`pnpm db:verify:f4-r2-default-actors` passed populated upgrade, unchanged
business-row snapshots, zero-row backfill rerun, and legacy-write/denial checks.

Docker migration note:

- If Docker tests fail with `The column entityType does not exist in the current database`, apply the media migration against Docker Postgres from the repo root:

```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:15432/nebula_media?schema=public"
pnpm --filter @nebula/media-service prisma:migrate:deploy
```

- Keep that same `DATABASE_URL` override in the shell when running HTTP e2e against Docker, because the HTTP test file uses Prisma directly for setup/verification.

## Current Tests

HTTP:

- `GET /health/ready` reports DB, S3-compatible storage, and S2S replay checks;
  `/health` is the compatibility alias.
- `POST /media/presign` denies normal user and allows admin.
- Presign uses browser-usable URL and does not expose Docker-only `minio`.
- Public filemanager storage key is `uploads/<folderPath>/<displayName>`.
- Public duplicate file names are auto-renamed with numeric suffixes during presign.
- Public-library presign -> PUT -> finalize -> get -> list -> folder-filter -> pending read-url blocked -> delete works for admin.
- Public render streams ready/clean public S3 media without admin credentials.
- Public render blocks pending and non-public media.
- Public render rejects original/raw variants; saved thumbnail/card/detail/mobile presets join `web` after the Batch B deployment and require an eligible approved generation.
- Public-library read-url/delete wrappers reject non-public media.
- Public-library delete preview/confirm handles bulk selected file deletes and recursive folder-path deletes.
- `GET /media/browse` returns Supabase-style folders/files and supports search.
- Direct S3 row creation through `POST /media` is rejected.
- Protected/strict filemanager uploads and descriptive protected/strict paths are rejected.
- Protected-library presign requires context and returns opaque private keys.
- Strict-library presign hides sensitive original filenames behind generated safe filenames.
- Protected-library browse lists files by owner/scope/entity context and returns no folders.
- User-panel protected-library browse/read-url routes only expose the authenticated user's files for the requested feature context.
- Normal user cannot list/get/browse/read-url/delete through current admin endpoints.

Unit:

- `MediaService` maps `visibility=public` to `PUBLIC`.
- `MediaService` maps `visibility=private` to `PROTECTED`.
- Explicit `accessClass` overrides legacy `visibility`.
- `PUBLIC` and `PROTECTED` read URLs use `MEDIA_SIGNED_READ_TTL_SECONDS`.
- `STRICT` read URLs use `MEDIA_STRICT_READ_TTL_SECONDS`.
- Protected list queries are scoped by owner and feature context.
- Protected feature read URLs require matching owner, scope, entity type, and entity id.
- Public render rejects both `PROTECTED` and `STRICT` media before opening a storage stream.

gRPC:

- Presign -> PUT -> FinalizeUpload -> GetById -> List -> DeleteById works with admin S2S metadata.
- `ListReq.status` and `ListReq.scanStatus` filtering is covered in the gRPC flow.
- Direct S3 row creation through `Create` is rejected.
- Missing gRPC signature fails.
- Public filemanager storage key and metadata echoes are asserted.
- Protected/strict filemanager uploads and descriptive protected/strict paths are rejected.
- Lane-specific public/protected/strict presign RPCs are covered for public key shape, required protected context, protected opaque keys, and strict filename privacy.
- Focused controller tests prove owned list/read actor derivation, fixed protected/private lane values, admin-only delete preview/confirm, actor forwarding, response mapping, missing-context denial, and strict DTO rejection.
- The live gRPC suite includes actor-derived owned list/read and two-step public delete scenarios. Their updated execution remains assigned to the later service-stack checkpoint.

## Related Files

Core:

- `apps/media-service/src/media.service.ts`
- `apps/media-service/src/media.controller.ts`
- `apps/media-service/src/media-render.controller.ts`
- `apps/media-service/src/grpc/media-grpc.controller.ts`
- `apps/media-service/src/media.module.ts`
- `apps/media-service/src/main.ts`

Contracts:

- `packages/protos/media.proto`
- `apps/media-service/src/dto/create-media.dto.ts`
- `apps/media-service/src/dto/list-media.dto.ts`
- `apps/media-service/src/dto/get-media.dto.ts`
- `apps/media-service/src/dto/delete-media.dto.ts`
- `apps/media-service/src/dto/presign-upload.dto.ts`
- `apps/media-service/src/dto/finalize-upload.dto.ts`
- `apps/media-service/src/dto/render-media.dto.ts`
- `apps/media-service/src/dto/protected-feature-media.dto.ts`

Runtime And Storage:

- `apps/media-service/src/config/env.validation.ts`
- `apps/media-service/src/health.controller.ts`
- `apps/media-service/src/prisma.service.ts`
- `apps/media-service/prisma/schema.prisma`
- `apps/media-service/scripts/s3-smoke.mjs`
- `apps/media-service/scripts/presign-put.mjs`

Tests:

- `apps/media-service/test/http/media.http.e2e.spec.ts`
- `apps/media-service/test/media.service.access.spec.ts`
- `apps/media-service/test/media-grpc-gateway-contracts.unit.spec.ts`
- `apps/media-service/test/grpc/media.e2e.spec.ts`
- `apps/media-service/test/grpc/helpers.ts`
- `apps/media-service/test/setup/wait-for-services.ts`
- `apps/media-service/test/jest.env.ts`
- `apps/media-service/jest.unit.config.ts`

## Known Gaps

- Public `MediaFolder` records and folder action routes are not implemented yet.
- Public delete preview/confirm does not delete explicit folder records yet because `MediaFolder` records are not implemented yet.
- Public delete preview/confirm does not execute oversized plans inline; worker/queue execution is future work.
- Public duplicate handling is service-level, not a DB-level uniqueness/reservation system for concurrent in-flight presigns.
- Strict durable audit storage is not implemented yet; current strict wrappers only emit service logs.
- Strict app-level encryption is not implemented yet; current privacy layer is opaque keys, safe DB filenames, no original filename storage, and short read TTLs.
- Focused protected/strict HTTP and gRPC e2e validation passes against Docker after applying the media context migration.
- The Supabase CLI scaffold is retired. Seaweed supply, the 302-object cutover and native Media acceptance are complete; maintenance/B0 evidence remains in current-focus.
- Move/copy/rename/edit filemanager actions are future work.
- Scan/promotion, real ClamAV, saved cropped sizes, watermarking, metadata and
  restart recovery have native evidence. Cloud/CDN and tenant implementation
  remain deferred; storage adapters remain compatibility scope.

## Latest Verification

Nov 2: Salar reports Media test:e2e, derivatives, metadata, recovery, ready-Media
Product references and F3 live all pass on active SeaweedFS. Agent confirms
post-recovery health and provider selection. Counts/skip totals were not supplied;
the two opt-in DB suites retain their separately accepted Oct 31 evidence. The
eight-owner type gate (125 files) and focused Media recheck (21 files) pass.
Older dated counts below are historical, not current suite totals. No new
full-service lint pass is inferred from feature execution.

- `pnpm --filter @nebula/media-service build` passes as of 2026-08-11.
- The focused gateway-contract and existing access-policy unit suites pass 21 tests as of 2026-08-11; media-service type-check and focused lint also pass.
- `pnpm --filter @nebula/media-service test:unit` passes with 13 tests as of 2026-07-15, including explicit public-render denial for `PROTECTED` and `STRICT` media.
- `pnpm --filter @nebula/media-service test:e2e -- --runTestsByPath test/http/media.http.e2e.spec.ts --runInBand` passes with 20 tests as of 2026-07-01 when `DATABASE_URL` points at Docker Postgres on `127.0.0.1:15432`.
- The HTTP e2e suite now includes a strict-media public-render denial assertion; the current native suite passes as reported Nov 2.
- `pnpm --filter @nebula/media-service test:e2e -- --runTestsByPath test/grpc/media.e2e.spec.ts --runInBand` last passed its prior 9-test form on 2026-07-01. The suite now contains 11 scenarios; the current suite passes as reported Nov 2; those older counts are not current.
- `pnpm --filter @nebula/media-service lint` is intentionally left for the later `lint:fix` cleanup pass and currently fails on Prettier formatting in modified media files.

## Descriptive metadata (Batch C deployment checkpoint)

Salar reports demo migrations, updated containers, health and metadata live proof
passed. Media/Product integration and D1/F3 regressions also passed; Batch C is
closed. See the checkpoint for supplied counts and separately gated DB tests.
Media owns nullable title (200 characters), defaultAlt (180) and a metadata-only
revision. Admin PATCH `/api/v1/admin/media/:id/metadata` requires expectedVersion,
at least one text field and the existing idempotency/actor boundary. Omission
preserves text, null clears it, empty string is intentional. Unicode plain text
is supported; control characters are rejected. Stale writes return 409; deleted
records cannot be edited. Text edits do not rename files or regenerate images.

Product owns thumbnail/gallery overrides. Missing overrides inherit current
eligible Media defaults; explicit empty alt stays decorative. Gallery alt is
preserved in migration. Defaults reach Product through the signed reference
resolver, never a cross-service DB read. Saved sizes share the Media defaults.
See [Batch C checkpoint](../reports/2026-10-10-media-descriptive-metadata.md) for
the field/transport rules, local evidence and operator commands.
