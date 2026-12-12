# Backend Ecommerce Release B0 Evidence

Opened 2026-12-05. B0 covers the default-site, single-realm backend and demo
payment. The [current focus](../current-focus.md#b---reconcile-backend-ecommerce-release-b0)
owns execution. Historical feature and packaging evidence retains its original
input and execution scope.

## Requirement-to-evidence ledger

| Gate | Accepted evidence and inputs | Outstanding proof and owner |
| --- | --- | --- |
| B1 requirements and scoped startup | [D12](2026-10-31-dependency-maintenance-execution.md#december5-d12-maintenance-ledger-reconciliation) reconciled the wanted lock and installed policy. Salar ran all six startup groups on December 5. All eleven readiness responses passed and the independent inspection matched all eleven accepted IDs and four backing containers. [B1 acceptance](#december-5-b1-startup-acceptance) | Accepted for the scoped local startup. B2–B6 retain their own proof inputs and outcomes. |
| B2 Gateway-only commerce | The December 5 Orders and Checkout recovery proofs passed on the accepted B1 images. The original D1 and D2 owner proofs retain their historical scope. [Orders acceptance](#december-5-b2-orders-live-acceptance) [Recovery acceptance](#december-5-b2-checkout-recovery-acceptance) | Accepted for the integrated commerce journey and the affected degraded-dependency checks. Current demo catalogue, Media references and repeatability continue in B3. |
| B3 Showcase and limits setup | Showcase and limits reruns, clean Seaweed bootstrap and D2 limits reset/recreation passed. The isolated, Seaweed-backed D1 rehearsal retired all 27 original fixture IDs and verified their replacements. Seven retained Orders, unrelated catalogue rows and protected bindings matched. [D2 recreation acceptance](#december-7-b3-d2-limits-recreation-acceptance) [B3 local acceptance](#december-12-b3-local-acceptance) | Accepted for the local demo. D4 retains production signature freshness. |
| B4 Archive and data recovery | Ten PostgreSQL databases and 78 tables restored. The Seaweed archive, ten D1 object digests and both Redis restores matched. The 15-image Linux/amd64 archive passed save, content review and exact-ID local load. [B4 local acceptance](#december-7-b4-local-recovery-acceptance) | Accepted for the recorded local image store and isolated data restores. Fresh-store deployment and current hosted evidence retain their separate scopes. |
| B5 Current hosted verification | The local candidate, contract preflight, test types, policy assertions, historical lint regression and changed-file secret scan passed preparation. [B5 candidate preparation](#december-12-b5-snapshot-and-hosted-ci-preparation) | Resolve the public publication choice, then prove the scoped hosted install, live dispatch, quality, contracts, security, images and archive. Record the candidate commit, tested merge SHA, workflow run and image IDs. |
| B6 Release sign-off | D12 closes the local maintenance ledger. Feature, packaged and hosted history keep their dated scopes. | Reconcile B1–B5 actual results and explicit limits. Close the [roadmap gate](../../TODO-ALTERNATIVE.md#backend-ecommerce-exit-gate---release-b0) before the separate F7/D3 admin plan. |

The earlier D4 demo exception used daily 28145 (October 6). The isolated
B3 rehearsal used retained daily 28202 in offline mode. Production
freshness is unresolved. D8's November 28 image
gate recorded 374 deferred unfixed Debian findings across eleven images and
zero blockers on its dated inputs. The host observations below provide no new
security or release acceptance. Existing Web and F4 remain deferred.

## December 5 startup preparation

**Status** `BLOCKED_BY_NAMED_PREPARATION_FAILURE`. The December 5 observation
was read-only. App startup and integrated live verification remain pending.

| Check | Observed result and limit |
| --- | --- |
| Docker and backing containers | Docker 28.4.0, Linux amd64, and Compose 2.39.4-desktop.1 responded, exit 0. The scoped inspect of 16 containers exited 0. PostgreSQL, both Redis containers and Seaweed reported healthy. MinIO was stopped. Docker health is the observed backing-service evidence for this check. |
| Apps and accepted tags | User, Auth, Realm Auth, Tenant Authority, Settings, Media, Taxonomy, Product, Blog, Order and Gateway were exited on older image IDs. All eleven `nebulanv-main-*:latest` lookups exited 0 and matched the accepted D8 IDs exactly. Each of the older immutable image lookups exited 1. |
| Selected Compose model | The native default render and explicit Seaweed selection agree for all eleven app hashes, exit 0. The explicit local boundary passed with `docker-compose.yml`, `docker/seaweedfs/compose.storage.yml`, `docker/seaweedfs/compose.bootstrap.yml` and `.github/seaweed-runtime.yml`. The selected model retains Seaweed and the eleven expected image references. |
| Older container configuration | Current rendered hashes match the November 28 review. Realm Auth and Tenant Authority match their stopped container hash labels. Nine other labels still differ. The selected environment values, published port bindings, networks, restart policy and mount counts match across all eleven comparisons. The label inspection exited 0. Eight of the nine differing services carry the same four Compose file paths as the current selection. Gateway carries the base file only, as do the two matching services. These labels narrow the remaining comparison to the older rendered model. |
| Initializer metadata | `seaweed-init` exited 0 in its retained container state. The Realm Auth initializer lookup returned no matching container. App and schema readiness still require their live checks. |
| Rollback source | Docker could not resolve the older app image IDs. The documented `deploy/nebula-images.tar` path was absent. D11's two retained image archives cover Seaweed. The older app archive path or an explicitly reviewed recovery basis remains necessary before recreation. |

The exact old and accepted image IDs and exit codes are in `startup-observation.json`.
The eleven selected hashes are in `startup-compose-review.json` and the stored
file selections are in `startup-container-composition.json`. The receipts are
in `.ci-evidence/dependency-review/d12-closeout/2026-12-05/`.

The older image archive location was unavailable. The
[archive preparation](#december-5-recovery-archive-preparation) below records
the scoped search and the usable inputs for a replacement recovery point.
Once the B1/B4 prerequisites pass, the Salar-run startup handoff will use the
eleven accepted IDs and return their readiness evidence in one attempt with
zero automatic retries and no added timeout. The normal live checks follow
their existing preparation gates.

## December 5 recovery archive preparation

The documented `deploy/nebula-images.tar`, repo release/artifact locations and
the project evidence folders yielded no archive of the eleven older backend
image IDs. The two retained Docker archives contain Seaweed. The other known
matches are a small invalid-archive fixture, a gosu source archive and Turbo
cache files. The archive index for the adjacent `nebulaNV-main-backup.zip`
contains no image archive member. The earlier hosted release proof streamed
its Docker archive through load and retained no tar. [Hosted archive proof](2026-10-27-build-cleanup-segment3-exit.md#final-evidence)

The replacement candidate uses the exact November 28 D8 image IDs as the
application recovery target. This changes the recovery target to the accepted
versions. The earlier image IDs remain unavailable in the reviewed scope.
The database, object store and Redis inputs require their own recovery review.

| Consumer or input | Preparation and result |
| --- | --- |
| Eleven backend images and recorded D8 identities | Fresh Docker `desktop-linux` image inspection matched all eleven tags and IDs on `linux/amd64`, exit 0. The archive command reads `accepted-images.json` and requires the same eleven IDs immediately before saving. `startup-recovery-inputs.json` records those bindings and sizes. |
| Compose-bound services and data | The scoped container check exited 0. All eleven apps are stopped with zero mounts. The four backing services reported healthy with their storage mounts. The app archive step uses only the eleven accepted image references. Compose startup and the remaining hash reconciliation are still B1-owned. |
| `scripts/docker/save-release-images.ps1` and `scripts/docker/release-image-inventory.mjs` | The existing release path derives a broader backend/vendor archive. This local recovery input uses native `docker image save --output` with the eleven exact app tags. The final release archive and reload proof remain under B4. |
| Root `db:backup` and `scripts/backend.mjs` | The existing `.nebula-backups/batch3b-final` manifest and seven dumps date to August 3. The current backup command covers ten maintenance databases and checks that the backend runtimes are stopped before dumping. A current SQL backup and applicable Redis/Seaweed recovery inputs remain to be verified. |
| Operator command preparation | PowerShell parser, native CLI option inspection and `-VerifyOnly` exact image selection passed, exit 0. No application, contract or packaging source inputs changed, so their existing focused evidence carries forward. |

**Handoff readiness** `READY FOR NAMED PROOF` for the eleven-image archive.
The operator command makes one local save into a fresh evidence directory,
with zero automatic retries and no added timeout. An exit 0 and nonempty tar
produce `D8_BACKEND_ARCHIVE_SAVED_REVIEW_PENDING`. Review the archive's image
identities and retain the save log before advancing the recovery proof. B1
startup remains held pending the usable recovery inputs and Compose review.

```powershell
& '.\.ci-evidence\dependency-review\b0-recovery\2026-12-05\accepted-image-archive\operator-commands.ps1'
```

Keep the archive and logs through B4 review. The save command is consumed.
Image reload, current data backup and live startup are separate operator proofs.

## December 5 app archive verification

Salar's save exited 0. The archive contains 209,650,688 bytes and its
SHA-256 is `6bd51a6ef012de67cca30975f2410e1c3d216463a06e8518ceb70706b5410d8b`.
The independent content check exited 0. All eleven OCI image indexes match
the exact accepted Docker IDs and tags. Each index resolves the same
`linux/amd64` configuration and layers listed in the Docker archive manifest.
All 131 stored blobs match their SHA-256 names and descriptor sizes. Docker's
local `.Id` is the OCI index digest for each of these images. The config
digest names its platform-specific configuration inside that index.

The result is `D8_BACKEND_ARCHIVE_CONTENTS_VERIFIED` in
`.ci-evidence/dependency-review/b0-recovery/2026-12-05/accepted-image-archive/archive-review.json`.
This verifies the local app recovery archive's contents. B4 retains actual
reload and final release archive verification.

The additional Compose comparison exited 0. Commands, runtime users, working
directories, stop signals, health checks, selected environment values and the
checked security and DNS fields match for the eleven apps. All eleven are
stopped. The stopped containers, selected model and accepted images have zero
app volume mounts. This reconciles the checked runtime settings for scoped
startup. The historical cause of the nine differing config-hash labels
remains unverified. The per-owner differences and dependency names are in
`startup-runtime-fields.json` under the December 5 D12 evidence directory.

## December 5 PostgreSQL backup preparation

The next recovery proof is a fresh logical backup of the existing local
PostgreSQL databases. The named command uses the backup implementation
registered as `db:backup`. Its read-only `pg_database` query qualifies all ten
maintenance owners before any dumps are written. Initial volume creation
provisions nine databases. The separate Realm Auth initializer provisions the
profiled operator database. The live catalogue will establish its current
presence. If any expected owner is absent, the command preserves the catalogue
log and stops for scope review before dumping or provisioning.

| Consumer or input | Preparation and result |
| --- | --- |
| `scripts/backend.mjs` and root `db:backup` | Use `backupLocalDatabases`, the existing stopped-app and PostgreSQL readiness guard, and `validateBackupManifest` for the exact configured owner inventory. The wrapper validates each custom dump signature after the command succeeds. |
| Local PostgreSQL binding | `desktop-linux` and the default Compose selection resolve to the same PostgreSQL container ID and the `nebulanv-main_pgdata18` volume. The selection, observed container health and operator script syntax checks passed, exit 0. |
| Storage inputs | The two Redis containers use their existing Docker-managed `/data` volumes. Seaweed uses `nebulanv-main_seaweed-data` with LevelDB filer metadata under `/data/filerldb2`. The current volume identities are recorded in the backup preparation receipt. Redis, Seaweed and actual PostgreSQL restore evidence keep their B4 ownership. |
| Contract and runtime scope | The script reuses the established backup code and data inventory. No application, migration, packaging or public contract inputs changed. The catalogue and custom dumps are the actual operator-owned proofs pending for this step. |

**Handoff readiness** `READY FOR NAMED PROOF` for the PostgreSQL backup.
The pinned Node entrypoint checks the local target again and uses a fresh
`.nebula-backups/b0-2026-12-05-postgres` directory. Catalogue and backup logs
stay under the ignored evidence directory. Each stage has one attempt and the
runner adds no timeout.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-05\postgres-backup\run-postgres-backup.mjs'
```

Return the exit records and `B0_POSTGRES_BACKUP_SAVED_REVIEW_PENDING` if the
catalogue and dumps pass. Retain the dumps and manifest for B4 verification.
B1 startup still requires review of the recovery inputs and existing
initializer/readiness prerequisites.

## December 5 PostgreSQL backup verification

The saved operator receipt records a successful backup at 11:33 UTC. The
catalogue, dump operation and dump inventory checks exited 0. A later
invocation stopped at the existing-target guard. Use the original receipt
and dumps in `.nebula-backups/b0-2026-12-05-postgres`.

The agent review matched all ten database names across the live catalogue
log, maintenance inventory, manifest and operator receipt. It checked the
custom dump signatures and measured 426,468 bytes across the ten files.
`postgres-backup-review.json` records the manifest and per-file SHA-256 values
and exit 0. The archive's contents are verified. B4 retains the actual restore
proof. The PostgreSQL command is consumed.

## December 5 backing storage backup preparation

The selected Media configuration enables both background workers on S3.
`apps/media-service/src/processing/media-processing.worker.ts` can delete
objects while processing queued cleanup, and `media-derivative.worker.ts`
can discover and write derivatives after startup. Capture the current backing
data before enabling these workers on the accepted images.

| Consumer or input | Preparation and result |
| --- | --- |
| `redis` and `realm-auth-default-redis` | The exact healthy local container IDs and `/data` bindings match the prepared inputs. Redis 7.4.12 supports `redis-cli --rdb -` for a binary snapshot to stdout. The runner captures both existing stores in separate files. [Redis 7.4.12 CLI source](https://raw.githubusercontent.com/redis/redis/7.4.12/src/redis-cli.c) |
| Selected Seaweed `/data` | Briefly stop the exact Seaweed container for a file-level copy of `nebulanv-main_seaweed-data`. Docker's unlimited graceful stop setting waits for exit. The runner starts the same container after the copy and checks that it is running. Seaweed health and archive contents receive review after the operator run. [Docker stop reference](https://docs.docker.com/reference/cli/docker/container/stop/) |
| Local tar helper and archive structure | The verified D8 User image supplies the local tar helper. The operator command first checks the native tar entrypoint. The copy mounts only the Seaweed data volume read-only in a temporary helper with networking disabled. The host checks the archive list for the configured LevelDB filer metadata. |
| Guards and source changes | Node syntax and the read-only selection proof passed, exit 0. All eleven apps and the optional Realm Auth runtime are checked before the storage operation. The archive and SQL receipts are present. This preparation changes evidence and documentation, with existing application and contract evidence retained. |

**Handoff readiness** `READY FOR NAMED PROOF` for the two Redis snapshots and
the Seaweed volume copy. It makes one attempt with no time cap and saves the
local backup files under a fresh `.nebula-backups` directory. The operator
logs are under `.ci-evidence/dependency-review/b0-recovery/2026-12-05/backing-storage-backup/`.
The operator result was `B0_BACKING_STORAGE_SAVED_REVIEW_PENDING`. The command
is consumed. Review results and the startup handoff follow below.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-05\backing-storage-backup\run-backing-storage-backup.mjs'
```

## December 5 backing storage verification

Salar's reported selection, native helper, both Redis transfers, Seaweed
stop/copy/start and archive listing each exited 0. The independent evidence
check found Seaweed healthy on its original container ID and the same data
volume. PostgreSQL and both Redis containers also reported healthy on their
original bindings.

The first checksum check found a 40-byte Redis diskless replication marker
after each valid RDB payload. Redis 7.4.12 writes the marker to stdout in
this mode. Both native logs report the exact payload byte counts. The review
preserved the raw files and wrote checksum-verified restore copies of 366 and
172 bytes under the backup's `redis-recovery` directory. [Redis 7.4.12 transfer implementation](https://raw.githubusercontent.com/redis/redis/7.4.12/src/redis-cli.c)

The 25,169,920-byte Seaweed archive contains 381 members, including matching
volume data and index files and all eight filer `CURRENT`/manifest pairs.
The review exited 0. `backing-storage-review.json` records SHA-256 values for
the raw captures, Redis restore copies and Seaweed archive in the backing
storage evidence directory. B4 retains a separate restore proof.

## December 5 scoped backend startup preparation

The verified D8 image archive, ten current PostgreSQL dumps and backing
storage copies form the local recovery point. The eleven older app containers
remain stopped. Docker's writable-layer checks exited 0 with zero changes
in all eleven. Those app containers have zero mounts. The storage and
database providers keep their existing IDs and mounts during app startup.

| Consumer or input | Preparation and result |
| --- | --- |
| Accepted D8 tags and current Compose selection | All eleven tags and local image IDs, four explicit Compose inputs, all eleven hashes and old stopped container IDs match the prepared guard. The checked runtime fields match across the nine older hash-label differences. |
| PostgreSQL and Media prerequisites | The existing PostgreSQL, Redis and Seaweed bindings passed. Existing Docker metadata shows healthy Media scanner and `seaweed-init` exit 0. The startup command checks nine PostgreSQL database login/connect bindings with a read-only catalogue query before starting any app containers. |
| Compose groups and readiness | The first all-app `--wait` dry run read the old stopped container state and exited 1. Six dependency-ordered dry runs then exited 0 and previewed exactly the eleven intended recreations. Each live group uses the existing image health checks with native `--wait`. The startup command adds no wait cap. [Pinned Compose wait implementation](https://raw.githubusercontent.com/docker/compose/v2.39.4/pkg/compose/start.go) |
| Startup scope | Run the six app groups once each with `--no-deps --no-build --pull never`. The child environment disables orphan removal. The operator command checks all eleven resulting image IDs and host `/health/ready` responses. |
| Handoff checks | Node syntax, current artifact hashes, app selection, storage health and dependency metadata passed, exit 0. The read-only preparation leaves the `operator` directory available for the named run. `startup-plan-review.json` retains the dry-run scopes and writable-layer checks. |

**Handoff readiness** `READY FOR NAMED PROOF` for B1 local startup. Expected
result `B1_BACKEND_STARTUP_REVIEW_PENDING` with eleven images and eleven ready
responses. A failed stage stops the sequence and leaves its evidence for
review. B2 live commerce and B4 restore execution retain their own proofs.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-05\scoped-startup\run-backend-startup.mjs'
```

## December 5 B1 startup acceptance

Salar's recovery file and image selection guards, database catalogue and all
six startup groups exited 0. The catalogue log contained the nine expected
application bindings. The operator runner recorded eleven successful host
readiness responses in `scoped-startup/operator/result.json`.

Independent Docker inspection at 12:32 UTC exited 0. All eleven current
container IDs and image IDs match the operator receipt and the accepted D8
images, with healthy state reported for every app. PostgreSQL, both Redis
containers and Seaweed use their original healthy IDs and volumes. Retained
MinIO is stopped. `scoped-startup/startup-review.json` records that observation
and the operator result. B1 is accepted and the startup command is consumed.

## December 5 B2 Orders live preparation

Use the existing `test:d2:orders:live` command as the first current-image
commerce proof. It starts at the confirmed default-site Gateway on loopback.
It requires the seeded operator/customer logins and an empty demo customer
cart. The original fixture registers a distinct ordinary customer if its
owner-denial account is absent, cleans up fixture-owned Product and Cart data,
and retains the demo Order history.

| Caller or evidence | Selection and disposition |
| --- | --- |
| `package.json` and `packages/api-client/package.json` | The pinned `pnpm` selector returned only `@nebula/api-client`, exit 0. The root command builds that package and invokes `packages/api-client/test/d2-checkout-live.mjs --admin-reads`. |
| Gateway Order/Product/Auth routes and generated SDK | The original driver creates fixtures, publishes a variant product, adds base/variant and unmanaged lines, and checks checkout totals, decrement-once stock, admin reads/pagination, role/owner denial, immutable facts, transitions and original reply replay. Its one same-key replay after the named concurrent response is a behavior assertion. |
| `d2-checkout-recovery.mjs`, `d2-demo-payment-live.mjs`, `d2-order-cancellation-live.mjs` | Syntax of the selected driver and three imports passed, exit 0. These optional modes have their own entrypoints and evidence scope. Review the base integrated result before preparing the relevant recovery and lifecycle checks. |
| Contract and test prerequisite receipts | The accepted D6 preflight passed four suites and 24 tests, and test types passed 15 projects and 231 files, exit 0. The wanted lock, stored lock, OpenAPI file and generated client still match their recorded SHA-256 values. The ten later D8 input changes were D9 documentation and D10 tooling, including the native Protos launcher with output parity. Existing contract/type passes carry forward. |
| Operator host and fixture scope | The PowerShell parser, Node 24.22.2/pnpm 10.17.1 and live image/container selection passed, exit 0. The runner binds the Gateway URL to `http://127.0.0.1:3002` for this proof. The original driver checks its fixture's empty Cart before creating any catalogue or Order fixtures. |

**Handoff readiness** `READY FOR NAMED PROOF` for the integrated Orders
run. The operator command runs once with no added timeout. It records the
original driver's required success markers and exit code in the ignored B0
evidence directory. Expected result `B2_ORDERS_LIVE_REVIEW_PENDING`.

```powershell
& '.\.ci-evidence\dependency-review\b0-recovery\2026-12-05\b2-orders\operator-commands.ps1'
```

## December 5 B2 Orders live acceptance

The operator Orders run exited 0 on the eleven accepted B1 images. The
saved log matched all six markers for exact stock effects, admin reads,
role and owner denial, replay, immutable snapshots and status transitions,
and owned cleanup. The expected demo Order and receipt history remain.
`b2-orders/orders-review.json` records the marker list and log SHA-256.
The Orders command is consumed. The checkout recovery proof is the next
separate B2 operation.

## December 5 B2 checkout recovery preparation

The existing recovery driver evicts one actor/application/route-scoped
Gateway cache entry, stops Product, verifies fresh Checkout failure and
completed Checkout replay, then exercises a fixture Product-specific SQL
finalization fault across an Order restart. It restores both app containers
and removes the fixture trigger. Current inspection matched all eleven
accepted images and four healthy backing providers, exit 0.

| Consumer or input | Required preparation and scope |
| --- | --- |
| `packages/api-client/test/d2-checkout-recovery.mjs` | Remove the Docker child process and Compose readiness caps. Use unlimited graceful stop and existing-container restoration with pull, build and dependency startup disabled. Consume each app restoration attempt before launch and retain independent fault cleanup. |
| `packages/api-client/test/d2-checkout-recovery.test.mjs` | Verify exact Product and Order stop/start arguments and cover a failed restore attempt. Retain the SQL fixture, scoped Cache loss, owner-state and no-duplicate-stock assertions, and the original bounded read/replay behavior. |
| `packages/api-client/test/d2-checkout-live.mjs`, root and client package scripts | Keep the existing `--recovery` mode and named entrypoint. The accepted Orders mode used the common Checkout path. The recovery callbacks are entered only in the recovery mode. |
| Active local Compose, Gateway Redis and PostgreSQL fixtures | Guard the accepted app IDs, four explicit Compose inputs and local Gateway binding. Evict one proven fixture key. Use the existing fixture transaction and PostgreSQL lock/statement safeguards; recovery and cleanup remain Salar-owned. |

The source edit targets the operator-side driver and its focused tests.
Application images, generated contracts and the accepted type/preflight
inputs carry forward. Native recovery remains pending.

Focused recovery tests passed 22/22, including each one-attempt restore
failure and the existing owner lease/replay assertions. Scoped ESLint and
the diff check exited 0. Four native Compose dry runs exited 0 and selected
only the intended Product or Order container. The PowerShell parser and
read-only check of the live container IDs and eleven Compose hashes passed,
exit 0. No image rollout is needed for this operator-driver correction.

**Handoff readiness** `READY FOR NAMED PROOF`. The pinned launcher selects
the existing local Gateway and exact Compose project. The run temporarily
stops Product, then Order, restores each existing container, and removes its
fixture-scoped SQL fault. It verifies restored container identity after the
original live assertions and cleanup. The operator invocation has one
attempt and no added process timeout. Expected result
`B2_CHECKOUT_RECOVERY_REVIEW_PENDING` with four recovery markers and owned
fixture cleanup.

```powershell
& '.\.ci-evidence\dependency-review\b0-recovery\2026-12-05\b2-checkout-recovery\operator-commands.ps1'
```

## December 5 B2 Checkout recovery acceptance

Salar's Checkout recovery run exited 0. The saved log matched all four
native recovery markers and owned catalogue, Cart and session cleanup. The
scoped cache loss replay, fresh Checkout rejection during Product outage,
post-commit finalization fault and Order restart each passed. The retained
Checkout replies and stock effects matched the original assertions.

Independent Docker inspection at 13:09 UTC exited 0. Product and Order have
new start times on their original container IDs. All eleven apps are healthy
on the accepted images. The four backing services retain their healthy IDs
and volumes. `b2-checkout-recovery/recovery-review.json` records the four
markers, restored containers and log SHA-256. The recovery command is
consumed.

B2 is accepted on the named local images. Orders covers publication,
checkout, exact stock, admin transition, role and owner denial and immutable
replay. Recovery covers the affected outage and restart path. The earlier
D2 payment/cancellation and D1 coverage retain their recorded scope. B3 owns
the current catalogue, Media/Taxonomy and repeatable demo profile evidence.

## December 5 B3 showcase verification preparation

The first B3 run verifies the existing D1 and D2 showcase journals on the
accepted local stack. The D1 journal owns 18 Products, two Media and seven
Taxonomies. The D2 journal owns three Products and seven Orders and is ready
with no reset in progress. Both target the same loopback Gateway and use the
same stored currency. D1 has only the showcase profile in its shared journal.
The D2 limits journal is absent. Limits and repeatability remain separate B3
checks against the current data state.

| Consumer or input | Preparation and result |
| --- | --- |
| `scripts/demo/run.mjs`, `state.mjs`, `commerce-state.mjs` and both `.nebula-demo` journals | Both journals passed the existing state validators and the owned fixture count check. All four D1/D2 showcase/limits plan commands exited 0 with their expected inventories. The handoff pins the two active journal inputs. |
| `scripts/demo/runner.mjs` and `scripts/demo/commerce-runner.mjs` | D1 verify covers existing Taxonomy, public Product visibility, Media source/delivered hashes and validation-denial cases. D2 verify checks its Product, order, stock, currency and Cart expectations. Its existing Cart check can report `expired`, which identifies the next refresh action. |
| `scripts/demo/gateway.mjs` and the built API-client SDK | The recovery run already built this SDK. The preparation checked the actual loaded SDK entrypoint and linked client/generated files. The handoff reuses those sealed files and the original demo runner on the loopback Gateway. The existing session and fixture ownership checks apply. |
| Live target and cheap checks | PowerShell and demo-driver syntax, both journals, SDK hashes and eleven accepted healthy app identities passed, exit 0. The accepted preflight/type evidence carries forward with unchanged contract and test inputs. |

**Handoff readiness** `READY FOR NAMED PROOF`. Run each existing showcase
verification once, sequentially, with no added process timeout. The runner
records both exits and the D2 Cart observation in the ignored evidence output.
Expected result `B3_SHOWCASE_VERIFIED_REVIEW_PENDING`. Review the live result
before preparing the applicable seed/rerun/reset and limits checks.

```powershell
& '.\.ci-evidence\dependency-review\b0-recovery\2026-12-05\b3-showcase-verify\operator-commands.ps1'
```

## December 5 B3 showcase verification

Both operator commands exited 0. D1 verified its 18 products, two Media
records and seven Taxonomies against the existing journal. D2 verified its
three products and seven Orders and reported normal expiry of the editable
Cart. The agent review confirmed both logs and all five prepared SDK and
journal hashes, exit 0. `b3-showcase-verify/showcase-review.json` records the
result. The verification command is consumed.

## December 5 B3 showcase rerun preparation

The next proof runs the existing showcase seed command against each complete
journal. D1 revisits the owned catalogue entries. D2 enters its ready-state
branch, verifies the seven Orders and refreshes the expired editable Cart.
The driver checks Cart ownership before adding the three configured lines.

| Consumer or input | Preparation and result |
| --- | --- |
| `scripts/demo/runner.mjs` and `.nebula-demo/d1.json` | All 18 Product and two Media fixture facts, all seven Taxonomies and the showcase profile are present. The live rerun compares the three owned catalogue collections with the verified journal. |
| `scripts/demo/commerce-runner.mjs` and `.nebula-demo/d2-showcase.json` | The current journal is ready with seven Orders and no reset in progress. The rerun checks the Cart readiness marker and compares generation, customer, products, Order snapshots and all checkout command records with the verified journal. |
| CLI, Gateway and existing SDK | Use the original local `scripts/demo/run.mjs seed showcase` entrypoints and the SDK built during Checkout recovery. Node syntax, journal and SDK hashes and all eleven exact healthy app IDs passed the read-only preparation, exit 0. |
| `scripts/demo/demo.test.mjs` and `scripts/demo/commerce.test.mjs` | The focused existing D1 rerun and D2 expired-Cart cases passed 2/2, exit 0. They cover ID reuse without fixture rewrites and refresh after replay expiry without additional checkout. No application or contract sources changed. |

**Handoff readiness** `READY FOR NAMED PROOF`. Each showcase rerun executes
once in order with no added process timeout. The expected result is
`B3_SHOWCASE_RERUN_REVIEW_PENDING`, seven Orders, and `cart=ready`. Review
that result before the next limits or owned reset proof.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-05\b3-showcase-rerun\run-showcase-rerun.mjs'
```

## December 5 B3 showcase rerun acceptance

The selection and both seed commands exited 0. D1 verified the same 18
Products, two Media records and seven Taxonomies. D2 verified the same
three Products and seven Orders. It refreshed the expired editable Cart
and verified its three selections. The runner compared all seven Order
snapshots and the Checkout journal entries before and after the refresh.
The agent checked the saved logs and Cart journal and recorded
`B3_SHOWCASE_RERUN_ACCEPTED` in
`b3-showcase-rerun/rerun-review.json` under the December 5 evidence directory.

## December 7 local runtime resume

Docker Desktop's `desktop-linux` engine answered read-only checks, exit 0.
All eleven backend containers exited with code 255 at approximately
10:18:43 Tehran time. Their container IDs, image IDs and current local tags
match the accepted B1 containers and D8 image archive, 11/11. All eleven
Linux/amd64 image definitions specify Node 24.22.2. PostgreSQL 18.6
(gosu 1.20), both Redis 7.4.12 Bookworm instances, and SeaweedFS 4.51
reported healthy. Their container IDs and storage volumes matched B1.
The retained MinIO container is stopped. The cause of the application exits
is unconfirmed.

| Consumer or input | Required action and result |
| --- | --- |
| December 5 `scoped-startup/{inputs,startup-review}.json` and `accepted-image-archive/archive-review.json` | Read the accepted six startup groups and exact IDs. Container and image metadata inspection passed, exit 0. Start only the stopped containers by ID, preserving the existing image and runtime bindings. |
| `scripts/backend.mjs` `composeServices` / `checkBackendHealth` and root `package.json` backend inventory | Use the existing eleven loopback readiness probes after Docker reports the containers healthy in each dependency group. Start the recorded app IDs with their configured bindings. |
| `scripts/demo/{run,gateway,commerce-catalog,commerce-runner,commerce-state,state,commerce.test}.mjs` | Prepare the separate D2 limits customer and journal after readiness is restored. The normal CLI plan passed, exit 0, with three Products, seven Orders and a maximum free-line quantity of 2,147,483,647. Focused existing limits, target/customer drift and journal isolation cases passed 3/3, exit 0. |
| `packages/api-client/dist/{index.js,src/client.js,src/generated.js}` and the D1/D2 journals | Reuse the SDK built during B2 and preserve the accepted showcase journals. Fresh limits live evidence is pending application readiness. Existing preflight, test-type, B2 and B3 results retain their original scope. |

The inspection is saved in
`.ci-evidence/dependency-review/b0-recovery/2026-12-07/backend-restore/runtime-observation.json`.
All three SDK hashes and both accepted rerun log hashes matched, exit 0.
The D2 limits journal and lock were absent, and the effective profile
customer addresses were distinct in the prepared environment. The two
profiles use separate journals and namespace each generation. The demo
runner checks the customer role and existing Cart before creating fixtures.
The current Cart's live state will be determined by the next live proof.

**Handoff readiness** `READY FOR NAMED PROOF` for starting the existing
backend. Formatting, pinned Node syntax and the read-only selection check
each exited 0. Selection found all eleven expected stopped apps and four healthy
backing services. The one-attempt runner starts only the recorded app IDs
in the accepted six groups, waits for Docker health and runs the existing
HTTP readiness check per group. It records each start exit and stops on a
failed health check. Each start gets one attempt and uses the existing
Docker healthcheck timing. App startup and current readiness are pending
this command. The new files are an ignored launcher and its observation,
so existing application and contract checks carry forward. Limits live
evidence and B4 restore/B5 hosted work remain pending. D4 owns scanner
maintenance.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\backend-restore\run-backend-restore.mjs'
```

Return `B0_EXISTING_BACKEND_RESTORED`, `ready=11`, and `backingHealthy=4`.
The runner saves the result and per-group logs under `backend-restore/operator`.

## December 7 local runtime restore acceptance

Salar's six container starts and all eleven HTTP readiness checks passed.
The operator result exited 0 with eleven ready apps and four healthy
backing services. A follow-up inspection matched all fifteen container IDs,
images and volume selections and confirmed Docker health, exit 0. A fresh
read-only readiness request to the loopback Gateway also passed, exit 0.
The independent receipt is `backend-restore/restore-review.json` in the
December 7 evidence directory.

## December 7 B3 D2 limits preparation

Use the restored Gateway to seed one fresh generation for the separate
limits customer. The fixture exercises three Products, seven demo Orders,
the exact maximum on one free unmanaged Cart line, and HTTP 400 for zero
and maximum-plus-one. The normal seed verifies the live Cart, catalogue,
stock and Order snapshots after it finishes.

| Consumer or input | Required action and result |
| --- | --- |
| `scripts/demo/run.mjs`, `gateway.mjs`, `commerce-runner.mjs` and `commerce-catalog.mjs` | Reuse the normal demo connection, customer session, rate-limit handling and seed implementation. Compare the authenticated limits customer ID with the showcase journal's customer ID before the seed can write Products or Orders. The existing runner owns all validation, idempotency, demo payment and logout behavior. |
| `scripts/demo/{commerce-state,state,commerce.test}.mjs` and `docs/architecture/d2-demo-workflow.md` | Keep normal journal locking, validation and the limits fixture. The reviewed workspace has no limits journal or lock. Require a fresh limits journal under its lock. Check the resulting own customer, three Products, seven Orders and exact three Cart quantities. |
| B3 showcase journals and installed SDK | Their two journal hashes and the three compiled SDK hashes are checked at selection. Verify both showcase journals again after the seed. Same SDK and fixture contracts as B2 and the showcase proofs. |
| Restored B1 containers and Gateway | Verify all fifteen exact container/image identities, mounted volume selections and Docker health. The Gateway readiness check must pass before the demo seed. The new launcher uses the local target sealed by the showcase and restore receipts. |
| Existing focused checks and operator proof | The limits plan and the 3/3 limits, binding and journal-isolation cases passed, exit 0. The earlier contract preflight and test types cover the same application/contract inputs. The operator owns the new live seed. Keep the limits journal and logs if the run stops. |

**Handoff readiness** `READY FOR NAMED PROOF`. Formatting, Node syntax and
the read-only selection each exited 0. Selection matched all eleven app
images, the four backing services, the three SDK files and both showcase
journals. The Gateway readiness check passed. The launcher uses the
existing session and journal functions and verifies the live limits
customer ID before invoking `seed()`. The normal runner checks both
invalid quantities, the exact valid maximum and the owned Order facts.
The launcher verifies both showcase journal hashes after the run. There
is one operator attempt with the existing client's request behavior.
B4 data restore, B5 hosted execution and the remaining B3 checks retain
their own evidence requirements.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b3-d2-limits\run-d2-limits.mjs'
```

Return `B3_D2_LIMITS_SEEDED_REVIEW_PENDING` and the exit line. The proof
records three Products, seven demo Orders, `cart=ready`, one free line at
2,147,483,647 and preservation of both showcase journals. Evidence is
under `b3-d2-limits/operator`.

## December 7 B3 D2 limits seed acceptance

The selection, customer isolation and live seed exited 0. The live result
verified three Products, seven demo Orders and a ready Cart with
2,147,483,647 on the free line. The existing seed includes the HTTP 400
checks for zero and maximum-plus-one. The independent review matched the
saved result and all required log markers, exit 0. It verified the different
customer and generation, the seven owned demo snapshots, the three Cart
quantities and the two preserved showcase journal hashes. The receipt is
`b3-d2-limits/seed-review.json` in the December 7 evidence directory. The
fresh limits seed command is consumed.

## December 7 B3 D1 limits preparation

The earlier D1 limits seed/verify passed before the current image and
storage cohort. On the restored stack, the D1 journal contains the 18
Products, two Media records and seven Taxonomies verified in the showcase.
The limits plan includes those same definitions and extends the catalogue
to 122 Products, 50 Media records and 71 Taxonomies. This adds 104 Products,
48 Media records and 64 Taxonomies to the local demo. The normal seed
verifies the inventory, delivered Media hashes, variant and gallery limits,
and public pagination.

| Consumer or input | Required action and result |
| --- | --- |
| `scripts/demo/{run,catalog,runner,state}.mjs` and `.nebula-demo/d1.json` | Use the normal `seed limits` entrypoint and shared D1 journal. The plan/profile and all existing fixture definition hashes matched, exit 0. Its owned-record checks reject collisions. Compare all existing showcase records across the seed and verify the exact final inventory. D1 reset covers the entire shared journal and will need its own reviewed target. |
| `scripts/demo/{demo.test,png,gateway}.mjs`, Product and Media contracts | The existing catalogue superset, owning Media validator and limits seed/rerun pagination cases passed 3/3, exit 0. Keep the existing request, media processing and recovery behavior. The accepted contract and test-type evidence applies to the same inputs. |
| B2 SDK and existing D2 journals | The sealed three SDK hashes and both accepted D2 journal hashes carry into the handoff. Compare them before the seed and preserve the D2 snapshots throughout the D1 run. |
| Restored backend and Seaweed | The same accepted stack supplies the local Gateway and existing storage. The new live operation is the D1 seed and verification. Clean-environment bootstrap and B4 restore retain separate operator evidence. |

**Handoff readiness** `READY FOR NAMED PROOF`. Formatting, Node syntax,
read-only Docker selection and the live precheck exited 0. The eleven
backend containers matched the accepted IDs. All four backing services
reported healthy. Auth, Product, Media and Gateway readiness passed. The
existing public inventory contained exactly the 14 expected showcase IDs.
All three SDK files and all three existing demo journals matched their
prepared hashes. The startup and showcase evidence carries forward.

The launcher invokes `scripts/demo/run.mjs seed limits` once through the
existing SDK. The seed includes live verification. It saves the output,
compares the prior showcase records with the expanded journal and checks
both D2 journal hashes. It adds no command timeout or automatic rerun.
Live D1 limits acceptance remains pending. Preservation of historical
repeatability and owned reset evidence does not establish a new
reset/recreation result on this stack.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b3-d1-limits\run-d1-limits.mjs'
```

Return `B3_D1_LIMITS_SEEDED_REVIEW_PENDING` and the exit line. The proof
records the full 122 Products, 50 Media and 71 Taxonomies, plus the
preserved showcase entries and two D2 journals. The run saves both
success and failure evidence under `b3-d1-limits/operator`.

## December 7 B3 D1 limits seed acceptance

The selection and seed exited 0. D1 verified all 122 Products, 50 Media
records and 71 Taxonomies. The Gateway limiter waited five times for a
reported total of 264 seconds and the seed completed. The independent
review verified every definition hash and exact inventory, rebuilt the
showcase portion of the journal and matched its original hash, exit 0.
Both D2 journals also matched. The receipt is `b3-d1-limits/seed-review.json`
in the December 7 evidence directory. The fresh seed command is consumed.

## December 7 B3 limits rerun preparation

The next proof revisits the now-populated profiles and compares the
accepted state before and after each seed. The D1 limits inventory includes
the 104 Products, 48 Media records and 64 Taxonomies first created in the
current seed. A rerun exercises the existing-record branches for that
expanded inventory. D2 limits must reuse its seven Orders and preserve
the maximum quantity on the free Cart line. A normal expired Cart can
refresh through the existing runner.

| Consumer or input | Required action and result |
| --- | --- |
| `scripts/demo/{run,runner,catalog,state}.mjs` and `.nebula-demo/d1.json` | Run the standard D1 limits seed on the accepted populated journal. Require the exact catalogue summary and the same complete journal hash after the run. The existing D1 limits seed/rerun focused case covered inventory, pagination and identical state without duplicate fixture writes. |
| `scripts/demo/{commerce-runner,commerce-state,commerce.test}.mjs` and `.nebula-demo/d2-limits.json` | Run the standard D2 limits seed on its existing customer and generation. Verify the same Orders and Checkout journal, all Cart quantities and the no-new-purchase marker. If the expired Cart refreshes, allow its three owned Cart-add records and refreshed Cart fields. The earlier focused limits and expired-Cart cases cover those branches. |
| The three compiled SDK files and `.nebula-demo/d2-showcase.json` | Check the accepted input hashes. Preserve the showcase commerce journal across both operator calls. Contract, fixture and client code carry the existing evidence. |
| Restored backend images and backing services | Require the same B1 containers/images and scope the readiness checks to Auth, Media, Product, Order and Gateway. The prior rate-limit timing is recorded in the D1 acceptance. Each seed uses the existing client and limiter. |

**Handoff readiness** `READY FOR NAMED PROOF`. Formatting, Node syntax,
read-only selection and the five readiness checks exited 0. Selection
matched the eleven approved app IDs, four healthy backing services, three
SDK files and three demo journals. The saved showcase refresh and limits
Cart command records match the expected three customer Cart additions,
including the variant binding and exact quantities, exit 0.

The launcher runs each existing limits seed once, in order, and saves each
log. D1 must preserve its complete journal. D2 must preserve the seven
existing Orders and all previous command entries. The showcase commerce
journal is checked across both runs. The command keeps the existing
request and rate-limit handling. Owned reset/recreation and clean-environment
Seaweed bootstrap remain separate B3 proofs.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b3-limits-rerun\run-limits-rerun.mjs'
```

Return `B3_LIMITS_RERUN_REVIEW_PENDING` and both rerun exits. The proof
records the unchanged D1 inventory, seven D2 Orders and the final D2 Cart
state under `b3-limits-rerun/operator`.

## December 7 B3 limits rerun acceptance

Both limits seed reruns exited 0. D1 verified 122 Products, 50 Media and
71 Taxonomies. D2 verified its existing seven Orders and the maximum
quantity on a refreshed free Cart line. The operator runner compared all
previous D2 command records and allowed only the owned Cart additions.
Independent review matched the D1 and D2 showcase journal hashes, verified
the seven Checkout records and checked the three saved Cart additions,
exit 0. `b3-limits-rerun/rerun-review.json` records the accepted result.

## December 7 B3 clean Seaweed bootstrap preparation

Use the tracked local Compose selection and the existing Media-image
initializer on a fresh directory with settings generated from templates.
Select an independent Compose project, loopback port and Seaweed volume.
The existing local project and demo journals supply preservation evidence.
This proof covers fresh storage selection and bootstrap. Owned reset and
recreation require their own target and proof.

| Consumer or input | Required action and result |
| --- | --- |
| Root and backend `.env.example` files, `scripts/backend.mjs environment` and `.github/workflows/ci.yml` | Reproduce the existing fresh environment generation from templates in the owned directory. Use the root inventory for backend app templates. |
| `docker-compose.yml`, `docker/seaweedfs/compose.storage.yml`, `docker/seaweedfs/compose.bootstrap.yml` and `.github/seaweed-runtime.yml` | Render the actual four-file selection and verify Media's Seaweed endpoints, startup dependencies and scoped settings. Verify the storage-only selection before creating resources. |
| `scripts/storage/seaweed-setup.mjs`, `docker/seaweedfs/filer.toml`, and the accepted Media and Seaweed image IDs | Generate new scoped credentials with the existing prepare command. Use the actual initializer and the accepted image IDs on an empty Seaweed volume. The initializer verifies the bucket, stored CORS and scoped Media access. |
| Existing demo journals, active Seaweed volume and B4 recovery assets | Compare original runtime and journal identities across the proof. Operator execution is limited to the owned storage project. B4 retains archive reload and actual data restore. |

The existing environment command generated the root and eleven backend
env files from copied templates. The existing setup command generated
fresh Seaweed credentials and the Media env file, exit 0. Native Compose
2.39.4 rendered Media's scoped S3 selection and the isolated two-service
selection with one volume and one network, exit 0. The scoped settings,
the initializer entrypoint and the two local image IDs matched. Focused
preparation, secret scope, missing-bucket initialization and CORS drift
tests passed 4/4, exit 0.

The Compose dry run for Seaweed startup selected only the isolated network,
volume and server, exit 0. Installed Compose rejects an attached
initializer dry run. The detached simulation checked initializer selection,
exit 0. All three sandbox resource listings remained empty after
simulation. The actual initializer will run in the foreground and
provide its real exit and log.

**Handoff readiness** `READY FOR NAMED PROOF`. Formatting, Node syntax and
read-only selection exited 0. Selection verified 37 sealed inputs, the
free loopback port and the existing stack's fifteen container/image
identities and three journals. The launcher starts only the isolated
Seaweed server, runs the existing Media-image initializer once, then stops
the isolated server on success. Its test containers and volume are retained
for review. Live bucket/CORS/Media access verification is pending the
operator result.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b3-clean-seaweed\run-clean-seaweed.mjs'
```

Return `B3_CLEAN_SEAWEED_BOOTSTRAP_REVIEW_PENDING` and the startup,
bootstrap and stop exit codes. The result and logs are under
`b3-clean-seaweed/operator`.

## December 7 B3 clean Seaweed bootstrap acceptance

Selection, server startup, loopback readiness, initializer and server stop
all exited 0. The initializer verified the bucket, stored CORS and scoped
Media access on the fresh volume. Independent inspection matched the two
expected image IDs and confirmed both isolated containers exited 0. The
new volume belongs to the isolated project and remains available for
review. All fifteen original runtime identities, their volume bindings and
the three demo journal hashes matched. The independent review exited 0.
`b3-clean-seaweed/bootstrap-review.json` holds the receipt.

## December 7 B3 D2 limits reset and recreation preparation

The limits generation is the smallest current owned reset target. Its
three Products and seven demo Orders belong to its own customer and
journal. Reset cancels the three pending Orders and settles/cancels the
processing Order, removes the owned Cart lines if present, and
hard-deletes the three Products. The seven original Order records and
their commercial snapshots are retained. The next generation creates
three new Products and seven new demo Orders. D1 reset iterates every
entry in its shared journal, so its live proof needs a separate target.

| Consumer or input | Required action and result |
| --- | --- |
| `scripts/demo/{run,commerce-runner,commerce-state,state,gateway}.mjs` and `.nebula-demo/d2-limits.json` | Use the existing reset and seed functions under the normal limits-journal lock. Require the exact accepted generation and customer, three owned Products, seven owned Orders and fully acknowledged commands. Save the original journal as proof input, verify the live profile before reset, and compare the old Order and Checkout records after recreation. |
| Product hard delete, Order cancellation and Cart remove | `apps/gateway/src/product/gateway-product.controller.ts` routes the existing admin delete to Product's owner delete. `apps/product-service/src/product/product.service.ts` uses the specific Product ID, with dependent-row conflicts surfaced. Order's stored item snapshots in `apps/order-service/prisma/schema.prisma` keep Product IDs independently. The seeder cancels only eligible owned Orders and verifies stock and snapshot facts. |
| `scripts/demo/commerce.test.mjs`, SDK and showcase journals | Actual generated SDK envelopes, foreign Cart ownership, reset/recreation and interrupted deletion tests passed 4/4, exit 0. Three SDK and three journal hashes matched. Both showcase Product inventories are disjoint from the three targets, exit 0. |
| Current runtime and recovery records | Require the existing approved backend IDs and local Gateway. Keep the D1 and D2 showcase journal hashes through both steps. The accepted clean Seaweed, B4 recovery assets and hosted work retain their own proof scope. |

**Handoff readiness** `READY FOR NAMED PROOF`. Formatting, Node syntax and
read-only selection exited 0. Selection confirmed the eleven approved
app identities, four healthy backing services, three Products, seven
existing Orders and zero pending journal commands. Auth, Settings, Product,
Order and Gateway readiness passed. The existing contract and SDK evidence
applies to the same inputs.

The launcher takes the normal limits-journal lock and verifies the live
owner and fixtures. It captures the pre-reset journal then runs one reset
and one recreation. It checks all three old Products return 404, the owned
Cart clears, and the previous generation retains each Order and Checkout
reference. It also checks the previous live Orders' commercial snapshots
and final statuses after the new generation verifies. Failures preserve
the current journal and proof logs for review.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b3-d2-limits-recreation\run-d2-limits-recreation.mjs'
```

Return `B3_D2_LIMITS_RECREATION_REVIEW_PENDING` and both step exit codes.
Evidence is under `b3-d2-limits-recreation/operator`.

## December 7 B3 D2 limits recreation acceptance

The owned reset and recreation exited 0. The original three Products were
removed and three new Products created. The operator verified all seven
original Order snapshots after four eligible cancellations and seven new
Orders. The reset began with the Cart already expired and recreation
verified a ready limits Cart. Independent review matched the pre-reset
journal seal, archived Order and Checkout keys, the same customer, and the
two showcase journals, exit 0. All new Product, Order and Checkout
identities differ from those in the archived generation.
`b3-d2-limits-recreation/recreation-review.json` holds the receipt.

## December 7 isolated PostgreSQL restore preparation

D1 reset iterates every journalled Product, Media and Taxonomy entry. The
current shared journal holds 122 Products, 50 Media records and 71
Taxonomies. Use the existing B4 recovery assets to build a separate
target. The first step restores all ten verified December 5 dumps to a
new PostgreSQL 18.6 volume and checks whether those dumps contain the
original D1 showcase. The other backing services and a D1-capable
Gateway are later stages of that target.

| Consumer or input | Required action and result |
| --- | --- |
| `scripts/backend.mjs`, `db:restore`, and the B0 manifest and dumps | Reuse the manifest validator, empty template database creation and the existing binary `pg_restore` flags. The workspace restore targets its Compose PostgreSQL and drops existing databases. This proof instead creates empty databases in a new container. Compare each restored table inventory with its archive. |
| `docker-compose.yml`, `docker/postgres/security.Dockerfile` and the installed vendor image | Use the accepted PostgreSQL 18.6 vendor image ID and its PostgreSQL 18 volume path. Create and verify an owned volume, a network-isolated container and a generated private password file. Scope all PostgreSQL operations to that container ID. |
| `scripts/demo/{catalog,runner,state}.mjs` and the Product, Media and Taxonomy owner schemas | Derive the original showcase projection from the current D1 journal and compare it with the original journal hash. Check those exact fixture identities in the restored databases. Application owner roles, bytes/filer recovery and a live D1 rehearsal retain their own preparation and proof. |
| Current runtime and journals | Compare the existing container and mount identities and all three latest demo journal hashes across the rehearsal. Retain the stopped PostgreSQL proof container and restored volume for review. |

**Handoff readiness** `READY FOR NAMED PROOF`. Formatting, Node syntax and
read-only selection exited 0. Selection matched the PostgreSQL 18.6 image
ID, ten dump seals totaling 426,468 bytes, the original fifteen runtime
identities and all three journals. The reconstructed D1 showcase projection
matched the original journal hash and defines the 18 Product, two Media
and seven Taxonomy checks. The focused backup/restore manifest tests
passed 2/2, exit 0. Node reported the existing module-type warning while
loading the maintenance config helper.

The operator command creates one PostgreSQL container with Docker
network mode `none` and one new volume. It checks the starting database
catalogue, lists and restores each custom archive, verifies its public
table inventory and checks the three D1 fixture owners. The server stops
after verification and its volume remains available for review. Native
restore, application access and the remaining recovery stages have
separate results.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b4-postgres-restore\run-postgres-restore.mjs'
```

Return `B4_POSTGRES_RESTORED_REVIEW_PENDING` and any failed stage. The
per-database logs and D1 fixture counts are under `b4-postgres-restore/operator`.

## December 7 isolated PostgreSQL restore acceptance

The operator restored all ten dumps in the isolated PostgreSQL 18.6
container, verified its database catalogue and stopped it, exit 0.
Independent review matched all 78 restored public table names to the
archives and confirmed the 18 Product, two Media and seven Taxonomy
identities of the original D1 showcase, exit 0. The stopped container
uses network mode `none` and the new recovery volume. All fifteen
original container/image identities and three demo journals matched.
`b4-postgres-restore/restore-review.json` holds the receipt.

## December 7 isolated Seaweed restore preparation

Restore the December 5 archive into a new Seaweed volume and compare its
contents before the server starts. Read the D1 Media object references
from the restored PostgreSQL copy and compare the recovered S3 object
bytes with the original showcase's two source and eight approved derivative
hashes. The isolated server uses a fresh pair of scoped credentials for
the recorded `media` bucket. This proves an additional recovery stage and
supplies the Media data needed for an isolated D1 reset.

| Consumer or input | Required action and result |
| --- | --- |
| B0 Seaweed archive and D8 User tar helper | The sealed 25,169,920-byte archive has 351 regular files, 30 directories and eight paired filer manifests. All paths are relative, exit 0. Reuse the native GNU tar 1.34 helper with a fresh volume, preserving numeric ownership. Compare the extraction against the archive before launching Seaweed. |
| Tracked Seaweed Compose selection, filer config and `scripts/storage/seaweed-setup.mjs` | Reuse the clean-bootstrap templates and prepare new storage credentials in an owned directory. Select only Seaweed and its new loopback binding. Read the archived bucket and CORS as restored, and fetch the fixture objects with the scoped Media credentials. |
| `apps/media-service/prisma/schema.prisma` and `scripts/demo/runner.mjs` | Read `Media`, `MediaVerifiedSource`, `MediaDerivativeState` and the approved `MediaDerivative` rows from the isolated PostgreSQL copy. Use the verified source metadata when present and compare to the accepted D1 source digests. Check each approved generation ID, view, recipe hash, size and object SHA-256. |
| Existing runtime, three journals and B4 records | Verify the existing app and backing identities and the accepted journals before and after the restore. Keep the recovered PostgreSQL and Seaweed volumes for the isolated D1 target. Redis and final image archive evidence keep their B4 ownership. |

**Handoff readiness** `READY FOR NAMED PROOF`. Formatting, Node syntax and
read-only selection exited 0. Selection matched 37 staged file hashes,
the archive, the two image IDs, the stopped PostgreSQL copy and the
free loopback port. All four Media tables appear in the accepted restored
catalogue. Compose's native create dry run selected only the isolated
network, volume and Seaweed container, exit 0. The installed host GNU
tar streamed comparison fixture accepted a matching file and detected a
changed file, exit 0. The live extraction uses the accepted Linux GNU
tar helper.

The command starts the restored PostgreSQL copy to read the Media
catalogue, then stops it. It restores and compares the archive before
starting the new Seaweed container. The S3 reads check archived CORS and
ten original showcase objects against the recovered owner metadata and
accepted digests. The proof stops the new Seaweed server on success and
retains its volume. Each native stage gets one attempt.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b4-seaweed-restore\run-seaweed-restore.mjs'
```

Return `B4_SEAWEED_RESTORED_REVIEW_PENDING` or the failed stage. The
archive, catalogue and Media results are recorded under
`b4-seaweed-restore/operator`.

## December 7 isolated Seaweed restore acceptance

The recovered PostgreSQL catalogue read, Seaweed extraction, archive
comparison, startup, Media reads and both stops exited 0. The comparison
covered all 381 archive members and eight filer manifest pairs. The
restored bucket supplied one CORS rule and ten D1 objects totaling
1,235,246 bytes. Both source and all eight approved derivative hashes
verified. Independent review matched the recovered catalogue, the
stopped containers and the Seaweed volume, plus all fifteen original
runtime identities and three demo journals, exit 0.
`b4-seaweed-restore/restore-review.json` holds the receipt.

## December 7 isolated Redis restore preparation

Restore the two verified standalone RDB copies into separate fresh
volumes using the accepted Redis 7.4.12 image. Redis native startup
accounts for snapshot keys as loaded or expired. Retain the stopped
containers and volumes for recovery review and the separate B3 runtime.

| Consumer or input | Required action and result |
| --- | --- |
| December 5 Redis recovery files | Use the checked 366-byte backend Redis RDB and 172-byte Realm Auth RDB. The original replication captures are preserved separately. Verify each seal against its recorded SHA-256, RDB header and CRC footer before copying. |
| `docker-compose.yml` Redis image and `backend-restore/runtime-observation.json` | Select the installed digest-qualified Redis reference and its exact image ID for both stores. Use individual network-isolated containers with no published ports and the standard Redis health check. |
| Redis `redis-check-rdb`, startup log and `INFO keyspace` | Compare native checksum and archived key counts with loaded and expired counts. Record live key counts without key names or values. The pinned checker and loader define these counts. [Checker source](https://github.com/redis/redis/blob/7.4.12/src/redis-check-rdb.c#L1214) [Loader source](https://github.com/redis/redis/blob/7.4.12/src/rdb.c) |
| Existing runtime, demo journals and accepted PostgreSQL/Seaweed restores | Verify identity and volume selections before and after the proof. Keep Redis files on the new volumes and the other recovery containers stopped. Application readiness against the restored providers remains a separate B3 check. |

**Handoff readiness** `READY FOR NAMED PROOF`. Formatting, Node syntax
and read-only selection exited 0. Both `REDIS0012` headers, CRC footers
and SHA-256 seals matched. The digest-qualified Redis image and D8 User
helper resolved to the approved IDs. The Windows argv check verified the
empty Redis save argument. All fifteen existing container/image bindings
and three demo journals matched. The prior PostgreSQL and Seaweed recovery
containers are stopped on their verified volumes.

The launcher creates and loads each isolated store once. It checks PING,
the file checksum, the native RDB checker and the archived, loaded,
expired and serving key counts. It stops both restored containers and
retains their volumes for review. Native Redis restore and application
readiness remain pending.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b4-redis-restore\run-redis-restore.mjs'
```

Return `B4_REDIS_RESTORED_REVIEW_PENDING` or the failed stage. The
per-store proof logs are under `b4-redis-restore/operator`.

## December 7 isolated Redis restore acceptance

Both restores and both stops exited 0. Independent review, exit 0,
matched the accepted Redis 7.4.12 image, volumes and RDB SHA-256 seals
with the native RDB checker, startup, PING and keyspace evidence. The
backend snapshot contained three persistent DB0 keys and all three
served. The default Realm Auth snapshot verified empty and served zero
keys. Each recovered container is stopped on its separate volume. All
fifteen tracked active container and volume bindings and three demo
journals matched. The PostgreSQL and Seaweed recovery containers remain
stopped. `b4-redis-restore/restore-review.json` records both results.

The active D1 journal covers 122 Products, 50 Media records and 71
Taxonomies. Its reset would affect the current limits and showcase data.
The restored PostgreSQL and Seaweed copies hold the earlier showcase.
`scripts/demo/runner.mjs` still needs a scoped backend for D1 reset and
recreation. `apps/media-service/src/processing/media-processing.worker.ts`
requires a scan before approving new uploads. Media readiness covers
storage, database, jobs and replay. Existing approved object delivery
does not establish the scan path for a recreated upload. The current
scanner is on the demo network without a published port. Full D1
recreation needs a scoped scanner route. D4 keeps its documented demo
exception.

## December 7 selected release archive preparation

Prepare the final local image archive from the selected Seaweed release
topology. This is the remaining B4 image proof after acceptance of the
PostgreSQL, Seaweed and Redis restores. The December 5 eleven-image
archive keeps its independent D8 verification.

| Consumer or input | Required action and result |
| --- | --- |
| `docker-compose.yml`, `docker-compose.release.yml`, `deploy/.env.production.example`, `docker/seaweedfs/compose.storage.yml`, `docker/seaweedfs/compose.bootstrap.yml`, `.github/seaweed-runtime.yml` | Derive the local and release inventories with sealed fixture env files and explicit Compose selections. Reuse the `releaseArchiveImages` helper and require both models to produce the same fifteen references as the accepted app and vendor inventory. |
| `accepted-image-archive/archive-review.json` and `backend-restore/runtime-observation.json` | Match eleven app IDs and the PostgreSQL, Redis and Seaweed image IDs. Match the scanner's configured pinned digest to its local image metadata. The scanner is included as archived image content. |
| `scripts/docker/save-release-images.ps1`, `scripts/docker/load-release-images.ps1`, `.github/workflows/ci.yml`, `scripts/backend.test.mjs`, `docs/docker-configs.md` | Keep their image selection and before/after identity expectations. Save the verified set once to a dedicated local evidence path. Review the archive structure and hashes before preparing the native load. Hosted workflow proof remains B5-owned. |
| Docker Engine 28.4.0 containerd archive | Retain exact targets by using the default export selection. A specific platform export can substitute the platform manifest for the image index. Digest-qualified Redis and scanner entries carry content IDs in the archive and may lack repository tags. Bind their original refs to the exact IDs in the accompanying receipt. Verify restored references explicitly in the load stage. [Engine exporter](https://github.com/moby/moby/blob/v28.4.0/daemon/containerd/image_exporter.go) [Engine name resolution](https://github.com/moby/moby/blob/v28.4.0/daemon/containerd/image.go) |

**Handoff readiness** `READY FOR NAMED PROOF`. The disposable save
launcher and its inputs are in `b4-release-archive`. Node syntax and
Prettier exited 0. Verify-only matched all 18 sealed inputs and both
Compose inventories, exit 0 each. Image lookup matched the 15 accepted
Linux/amd64 IDs on `desktop-linux`, exit 0. Docker save help confirmed
the output option, exit 0. The archive export uses existing images.
Application types, contracts, builds and live tests retain their earlier
scope because this launcher only renders configuration, inspects image
metadata and saves a tar. B3 D1 recreation and B5 hosted verification
stay open.

From the repository root, run the save once. The native export has no
automatic retries or added timeout. A new `operator` directory holds
the exact references and IDs, native exit codes, log and archive SHA-256.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b4-release-archive\run-release-archive-save.mjs'
```

Return `B4_RELEASE_IMAGE_ARCHIVE_SAVED_REVIEW_PENDING` or the failed
stage. Archive content and load acceptance remain pending.

## December 7 release archive save and load review

The operator reported exit 0 for local selection, release selection,
image selection and save. `b4-release-archive/operator/result.json`
records 15 inputs, 1,306,278,912 bytes and SHA-256
`162ab21a79e7ea32acc9564766eb7f3e73678de76d83682db436892cf044cd5b`.

| Consumer or input | Required action |
| --- | --- |
| `b4-release-archive/inputs.json`, `operator/image-selection.json`, `operator/result.json`, prior D8 archive receipt | Recompute the saved tar hash and compare the selected references and IDs with the accepted inputs. Confirm the prior eleven runtime config and layer selections. |
| Docker archive `index.json`, `manifest.json`, `oci-layout` and content blobs | Check all 15 top-level IDs, every stored blob digest and each complete Linux/amd64 config and layer closure. Reconcile the legacy manifest with that inventory. The observed OCI index has 13 named and two digest-only records. Preserve the Redis and scanner mappings for restore. |
| `scripts/docker/load-release-images.ps1`, `docs/docker-configs.md`, `.github/workflows/ci.yml` and existing `desktop-linux` store | Use one native load of the verified tar and compare the exact prepared IDs by reference before and after. Require the native load output to account for every selected record. Moby can report a per-image unpack error with command exit 0, so check that output separately. Record the scope as the existing local store. [Engine loader](https://github.com/moby/moby/blob/v28.4.0/daemon/containerd/image_exporter.go#L290-L347) |

Independent review exited 0. The whole-file SHA-256 matched. All 186
stored blobs matched their content addresses. All 15 OCI IDs matched,
and the complete Linux/amd64 image manifest, config and layers for each
image matched the corresponding legacy record. The eleven D8 config
digests and per-image layer counts also matched. Ten additional
platform or attestation descriptors refer to blobs outside this archive.
`b4-release-archive/archive-review.json` records the size, SHA-256,
runtime manifests and 13 named plus two digest-only load records.

The Redis and scanner entries carry their exact image IDs, with their
original release references and cold-restore tags recorded in the
receipt. The current local store already resolves both pinned refs.
A fresh store needs the corresponding repository names attached to
those loaded IDs before checking the pinned refs. The load below
exercises the existing local store and its exact image references.

**Handoff readiness** `READY FOR NAMED PROOF`. Node syntax, Prettier,
Docker load help and the read-only load selection all exited 0. The
verified tar matches the reviewed byte count. The current context,
engine, exact image IDs and host platform matched. Focused transcript
controls accept the full 15-record inventory and reject a missing
record or an unpack failure. The archive SHA-256 is checked again by
the operator launcher before the single native load. This is a local
archive import using existing builds. Application contracts and their
prior preflight evidence have the same inputs. B5 hosted acceptance
and B3 D1 recreation remain open.

From the repository root, run one load. The launcher has zero automatic
retries and no added timeout. `load-operator` retains the log, exit
codes and the exact before/after image IDs.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b4-release-archive\run-release-archive-load.mjs'
```

Return `B4_RELEASE_IMAGE_ROUND_TRIP_REVIEW_PENDING` or the failed
stage. Native load and identity acceptance remain pending.

## December 7 B4 local recovery acceptance

The operator verified the archive SHA-256, loaded it in `desktop-linux`
and checked all 15 image IDs, exit 0 for each stage. The native log has
13 named loads and two loads by digest. Independent review, exit 0,
matched the sealed inputs, exact native log, all before/after IDs and
the 15 current image lookups. The accepted archive is 1,306,278,912
bytes, with 186 verified blobs and SHA-256
`162ab21a79e7ea32acc9564766eb7f3e73678de76d83682db436892cf044cd5b`.

The independent Docker metadata read matched the fifteen active
container image and volume identities. It observed eleven healthy apps
and four healthy backing containers. This is a dated observation. The
recovery results come from the separate isolated PostgreSQL, Seaweed
and Redis proofs. `b4-release-archive/round-trip-review.json` binds those
receipts, the load log and the original release references for the two
digest-only records. B4 is accepted on the existing local store. A
fresh-store restore must reattach the two recorded repository tags and
verify the full pinned refs. B5 retains hosted packaging and fresh
security evidence.

## December 7 B3 D1 reset recreation scope review

The December 7 scope check matched the four stopped recovery containers,
their four owned volumes, and the three active journal hashes. The
recovered showcase has 18 Products, two Media records and seven
Taxonomies, with ten verified Media object hashes. The earlier full
showcase reset and recreation retain their October proof. B3 needs the
same transition on the final Seaweed-backed topology. [Original D1 owner proof](2026-10-10-d1-batch4-demo-seeders.md)

| Consumer or input | Required preparation or disposition |
| --- | --- |
| `scripts/demo/{run,gateway,runner}.mjs` and the D1 journal | Use a separate script workspace with its own `.nebula-demo` journal and an explicit loopback `NEBULA_LIVE_GATEWAY_BASE_URL`. `run.mjs` resolves the journal relative to the script. `runner.mjs` reset enumerates every journalled Product, Media and Taxonomy. The active journal holds both profiles. Use the original recovered showcase projection and preserve the active journals. |
| B4 restores and `scripts/db/{ensure-tenant-authority-db,ensure-realm-auth-dbs}.sh` | Prepare a separate project and bind only owned recovery data. Re-establish the required application role grants in the isolated PostgreSQL target before application startup. The canonical recovery inputs stay available for a fresh rehearsal. |
| `scripts/demo/runner.mjs` `seedMedia` and `apps/media-service/src/processing/media-processing.worker.ts` | Recreated Media send generated fixtures through presign, upload and finalize, then require `READY` and `CLEAN`. Processing checks scanner availability before claiming jobs and scans each upload. The current scanner listens inside the demo network. The isolated target needs a separately scoped scan path, with the D4 demo-only limitation preserved. |

**Handoff readiness** `BLOCKED BY NAMED PREPARATION FAILURE`. The scope
review found no approved scanner route for the isolated runtime. A
separate D1 scanner using the existing demo definitions would require a
bounded scope decision. The reviewed alternative keeps B3 open during B5
snapshot preparation. Native reset and recreation remain pending a
reviewed target.

## December 7 B3 isolated scanner preparation

Start the D1 rehearsal by proving the Media scan dependency in an owned
Docker project. The exact B4 image archive provides the installed scanner
entrypoint, clamd binary, healthcheck, and signature inventory. The image
bundles daily 28171. Use the existing demo daily 28145 set from the named
volume on a read-only mount so this rehearsal matches the agreed demo
inputs. Current signature/version verification belongs to the disposable
proof. D4 production freshness stays deferred.

| Consumer or input | Required action |
| --- | --- |
| `b4-release-archive/{archive-review,round-trip-review}.json`, pinned ClamAV and Media images | Bind the installed images to the accepted B4 IDs. Read the actual scanner archive layers for `/usr/sbin/clamd`, `sigtool`, the `clamdcheck.sh` health probe and the `clamav` user. The archive inspection exited 0. |
| `docker-compose.yml` `media-scanner` and D4 `inspection-Y5qurk/daily-info.log` | Copy the three named definition files into a new owned volume using a network-disabled helper with a read-only source mount. Verify source and copy SHA-256, native signature checks and daily 28145. Reuse the deployed scanner limits. Start clamd directly in the disposable container, with the definition mount read-only and an internal network for the Media probe. The archived healthcheck performs the local PING. [ClamAV scan configuration](https://docs.clamav.net/manual/Usage/Scanning.html#clamd) [Docker internal networks](https://docs.docker.com/reference/cli/docker/network/create/#network-internal-mode---internal) |
| `scripts/demo/{catalog,png}.mjs` and packaged `apps/media-service/dist/processing/clamav-scanner.js` | Render one showcase PNG. Use the accepted packaged Media client to scan that PNG from the isolated network and verify ClamAV 1.4.6 reports daily 28145. This tests the real transport and `stream: OK` handling used by the worker. |
| Existing deployment, B4 data restores and D1 journals | Guard the observed original scanner binding and keep the disposable project separate. This stage exercises the scan dependency. The restored data, Gateway verification and D1 reset/recreation are later stages. |

**Handoff readiness** `READY FOR NAMED PROOF`. Node and shell syntax,
Prettier, Docker selection and the pinned Compose dry run all exited 0.
Selection matched ten input seals, both B4 image IDs, the existing
scanner mount, and one new private network and definitions volume.
The earlier Media parity receipt precedes the D8 OS refresh. The exact
final B4 image layer supplied the client SHA-256, which matched the
recorded parity hash. The launcher checks the same packaged client
before it runs the single showcase PNG scan.

The native run copies the three definitions through a read-only mount,
checks the copied signatures and hashes, starts a directly invoked
clamd on the internal network, and runs the packaged Media client
against it. The isolated scanner stops after the attempt and its owned
volume is retained for review. Each native stage gets one attempt with
no added operation timeout. This launcher exercises the existing Media
scanner contract. Application source, generated contracts and image
inputs carry their prior preflight evidence. The D1 backend binding,
reset and recreation have separate pending proofs.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b3-d1-isolated-scanner\run-isolated-scanner.mjs'
```

Return `B3_D1_ISOLATED_SCANNER_REVIEW_PENDING` or the failed stage.
Logs and the copied signature hashes go under `b3-d1-isolated-scanner/operator`.

## December 7 B3 scanner definition version stop

Salar's selection and isolated scanner create exited 0. Definition staging
exited 1. Native `sigtool` verified the copied main definitions and
reported `Verification OK.` for `daily.cld`. The daily file reported
version 28202 and a build time of December 5 at 06:24 UTC. The copy helper
correctly stopped at the expected 28145 check. That expectation came from
the November 10 demo receipt. The December 7 result concerns the copied
disk file. Startup and the Media fixture scan remain pending.

Independent review exited 0. The isolated scanner is still `created`,
with no published ports and the owned partial definition volume mounted
read-only. The active scanner has the same observed image, running state
and named volume binding. `b3-d1-isolated-scanner/attempt-review.json`
binds the failed log and stage exits. Inventory of the retained local
recovery inputs found no saved 28145 definition set. The failed project,
volume and log remain evidence.

The next decision is whether to use the verified 28202 daily file with
its complete signed set for this isolated D1 fixture proof. If approved,
prepare a fresh owned target, pin the accepted copy version, verify all
three signatures and hashes, and report expected and actual versions on
a mismatch. The older 28145 scope needs a verified copy of that complete
set. D4 production freshness and loaded-version evidence stay deferred.

The independent D1 target review identified the release Compose model
as the simpler starting point. `docker-compose.yml` fixes the current
container names and publishes service ports. The selected
`docker-compose.release.yml` and Seaweed overlays can use project-qualified
names, with a staged override binding Gateway and Seaweed to two dedicated
loopback ports. Bind only working copies of the four recovered volumes
and reapply the two existing database role provisioning scripts in the
clone. The test runner must resolve its own journal and exact Gateway URL
before it reaches the reset. This is a static target review. Native
backend startup and readiness remain pending.

## December 7 B3 daily 28204 acquisition preparation

Salar approved using the published 28204 set for the isolated D1 fixture
proof. The current ClamAV DNS record advertises main 63, daily 28204 and
bytecode 339. The accepted B4 scanner archive contains executable
`/usr/bin/freshclam`. Use that pinned tool for one daily-only acquisition in
an owned volume. Live scanner maintenance remains D4-owned.

| Consumer or input | Required action |
| --- | --- |
| `b3-d1-isolated-scanner/attempt-review.json`, B4 archive and approved scanner image | Preserve the first attempt and its partial volume. Use a new acquisition volume and compare the pinned image and actual published versions before creating it. |
| `docker-compose.yml` scanner source and ClamAV 1.4.6 `freshclam.dat` format | Read the current source cooldown on a read-only mount before any CDN request. Seed the acquisition volume with only the three individually verified official definition files. Keep updater state within its own acquisition volume. [Updater state reader](https://github.com/Cisco-Talos/clamav/blob/clamav-1.4.6/libfreshclam/libfreshclam_internal.c#L159-L270) |
| Pinned FreshClam and official signature metadata | Target `daily` with one mirror and `MaxAttempts 1`. Request one signed daily database rather than a delta attempt followed by a full-file fallback. FreshClam's candidate load check stays enabled. Verify the local result independently even when the updater returns 0. [FreshClam configuration](https://github.com/Cisco-Talos/clamav/blob/clamav-1.4.6/etc/freshclam.conf.sample#L65-L85) |
| Isolated D1 scanner and packaged Media client | Require exactly one verified definition for each of main, daily and bytecode and record the versions and SHA-256 values. The next scanner stage will consume those definition files and verify its loaded version and fixture scan. |

**Handoff readiness** `READY FOR NAMED PROOF`. Node and shell syntax,
Prettier, Docker selection and the official DNS version check exited 0.
The saved Linux/amd64 FreshClam v1 state and synthetic controls passed
five cooldown parser cases, exit 0. Selection matched the two installed
B4 image IDs, the existing signature mount and the new volume name.
The definition copy, acquisition and native signature verification
remain the operator proof. Application and generated contract inputs
retain their accepted evidence.

The command seeds an owned acquisition volume with the three signed
files. If the seed already contains 28204, it verifies the result
directly. Otherwise it checks the observed cooldown and performs one
FreshClam daily-only invocation. The working volume retains any
FreshClam state and native logs. The launcher adds no operation timeout
or automatic retry. Scanner startup and Media verification follow
review of the acquired set.

```powershell
& 'C:\Users\asus\AppData\Roaming\fnm\node-versions\v24.22.2\installation\node.exe' '.\.ci-evidence\dependency-review\b0-recovery\2026-12-07\b3-d1-daily-28204\run-daily-acquisition.mjs'
```

Return `B3_D1_DAILY_28204_ACQUIRED_REVIEW_PENDING` or the failed stage.
The `b3-d1-daily-28204/operator` logs and signature hashes identify the
next scanner input.

## December 7 B3 daily 28204 acquisition stop

The first acquisition selected the pinned image and created its owned
volume, exit 0. The complete seed verified as main 63, daily 28202 and
bytecode 339. Source cooldown observation exited 0 and reported zero.
FreshClam saw daily 28204 upstream and the official CDN returned HTTP
403. FreshClam exited 17 and recorded a cooldown through December 8 at
12:51:33 UTC (16:21:33 Tehran). It also reported that the engine was
1.4.6 and its recommended patch was 1.4.7. The log gives multiple possible
causes for the refusal. The acquisition did not complete.

The next invocation stopped at the existing-volume guard before a CDN
request. Read-only review, exit 0, matched the volume label and all stage
logs, with no containers attached to the acquisition volume. The
`b3-d1-daily-28204/attempt-review.json` records the failure, cooldown and
three seed hashes. The consumed attempt, persisted updater state and
owned volume are retained. The isolated scanner and D1 reset remain
pending.

## December 7 scanner alternative and mirror review

Salar asked for an Apache-2.0 option with a deployment path usable in
Iran. The confirmed operational defect is recurring 403 on the current
definition acquisition path. Repeating the local request during the
cooldown would conflict with the recorded vendor response. An authorized
private definition mirror is the narrower option when retaining ClamAV.
Selecting an Apache-2.0 scanner engine is a separate architecture choice.

| Candidate or boundary | Evidence and consequence |
| --- | --- |
| PRX-SD v0.2.3 | Its source offers `MIT OR Apache-2.0`. The pinned CLI takes a single file path, emits per-file JSON and loads local rules and hashes. The released Linux/amd64 binary URL returned HTTP 200 to a HEAD request from this workstation. Its release digest is `sha256:e8027a461e16b03e22f39e7b482a7dbb095f9e4659f7c208617a3934019b77e9`. The documented GHCR image path returned a denial on anonymous access here. The reason for the denial and reachability on a direct Iran IP remain unverified. A locally packaged binary delivered by an authorized private registry or archive avoids depending on that image endpoint. [Engine license](https://raw.githubusercontent.com/openprx/prx-sd/v0.2.3/Cargo.toml) [Pinned release](https://github.com/openprx/prx-sd/releases/tag/v0.2.3) [GitHub trade controls](https://docs.github.com/en/site-policy/other-site-policies/github-and-trade-controls) |
| Signature provenance and licensing | PRX-SD supports a local data directory and a configurable update server. Its aggregated signature repository preserves each source's license and lists noncommercial, GPL and other terms. Qualify each feed before distributing a bundle for NebulaNV. The Apache-2.0 engine option covers the project source. Scan-time rule coverage and update maintenance depend on the qualified data set. [Signature source terms](https://github.com/openprx/prx-sd-signatures#license) [Update configuration](https://docs.openprx.dev/en/prx-sd/signatures/update) |
| Media adapter and qualification | Preserve the worker's pre-claim readiness check, 20 MiB input bound, retry behavior, clean-only promotion and scanner evidence. Replace the ClamAV client seam only after a standalone comparison. Require a result for the exact uploaded bytes and approved rule bundle, and treat suspicious, missing, skipped, expired or failed results as non-clean. Verify the benign fixture, standard antivirus test file, size handling and missing-rule/offline failures. The CLI's embedded first-run rules and successful process exit provide insufficient evidence of the selected rule set. [Media worker](../../apps/media-service/src/processing/media-processing.worker.ts) [PRX-SD initialization](https://github.com/openprx/prx-sd/blob/v0.2.3/crates/cli/src/main.rs#L416-L490) |
| Retain ClamAV with offline files | The existing image can be pinned in a private registry or loaded from the accepted image archive. The definitions need a separate authorized source. ClamAV documents private CVD/CLD mirrors for isolated scanners. Use verified definition bundles acquired through an allowed channel. A preloaded registry or archive supplies the image independently of a cache miss. This path retains the ClamAV license and Media protocol. [Private database mirrors](https://docs.clamav.net/appendix/CvdPrivateMirror.html) [Registry mirror behavior](https://docs.docker.com/docker-hub/image-library/mirror/) |

PRX-SD is a candidate for an isolated comparison. Qualification of the
binary and rules, coverage, performance and integration remains open.
Production scanner policy, D4 freshness and the B3 reset stay at their
recorded dispositions.

## December 7 private GitHub Release transfer test

Salar chose to start with GitHub Releases as a delivery channel for
verified stages to servers in Iran. The authenticated GitHub account
reported that the NebulaNV remote is public. The transfer test uses a
separate personal repository whose API metadata confirmed private
visibility. Its tagged commit contains only the generated README. The
published prerelease has one 10,240-byte tar asset containing generated
text. This lets the target exercise private authentication, asset
download and byte verification before sending a backend archive.

| Consumer or input | Check and disposition |
| --- | --- |
| B4 `b4-release-archive/operator/backend-release-images.tar` and `operator/result.json` | The current file matched the recorded size of 1,306,278,912 bytes and SHA-256, exit 0. Keep it as the backend transfer candidate. The original 15 image ID checks and the cold-store Redis and scanner mappings remain applicable. |
| Release producer and GitHub asset | Repository creation, private visibility review, synthetic archive validation, release publish, asset inventory and exact tag resolution all exited 0. |
| Download consumer on the development PC | Authenticated download into a fresh directory, byte count, SHA-256, tar inventory and exact text comparison passed, exit 0. The target Bash command also passed syntax and a local Git Bash download and checksum, exit 0. |
| `docker-compose.release.yml`, `scripts/docker/release-image-inventory.mjs`, `scripts/docker/save-release-images.ps1` and `scripts/docker/load-release-images.ps1` | Existing B4 production and recovery paths supply the archive, image inventory and restore checks. A fresh Linux/amd64 Docker store still needs to resolve all pinned references after loading. |
| `.github/workflows/ci.yml` and B5 | The transfer is a standalone artifact delivery check. B5 still requires a reviewed backend snapshot and current hosted quality, security, runtime and image evidence. |
| ClamAV signatures and D4 | Keep signature delivery as a separate verified asset. An authorized acquisition source and current loaded-definition evidence remain pending. |

The ignored `git-release-pilot/` directory contains the exact private
release metadata, synthetic archive digest, local results and
`test-target-download.sh`. At first deployment, use that script once on
the selected Linux host with GitHub CLI read access to the private
repository. It preserves the download and checksum logs and exit codes.
Require both exits to be 0 before transferring the full archive.

## December 8 local development and document recovery

Salar confirmed that development, builds and runtime proofs stay on the
workstation through first-release preparation. B3 continues locally. B5
retains its hosted evidence requirements at the first-release stage.
The private release pilot passed from the workstation. Target host
reachability and fresh-store deployment are first-deployment proofs.

The working copies of `docs/current-focus.md` and this report contained
only NUL bytes when work resumed. Both were restored from the last
intact Git blobs matching the observed December 7 pilot text, exit 0.
The corrupt bytes and intact snapshots are preserved alongside the
blob IDs and SHA-256 values in the ignored
`2026-12-08/document-recovery-urw9t_hc/recovery.json` receipt. The cause
and any edits between the intact snapshots and corruption are unverified.

## December 8 B3 local scanner preparation

The December 7 acquisition receipt records three verified definition
files in the attempted acquisition volume before FreshClam exited 17.
Use the retained daily 28202 set as a candidate for the isolated B3 Media
behavior proof. It must match all three recorded hashes and pass native
signature verification before the scanner starts. D4 owns current
production signature acquisition and freshness.

| Consumer or input | Required action |
| --- | --- |
| `b3-d1-daily-28204/attempt-review.json` and its owned acquisition volume | Bind the volume name, acquisition label and exact three seed hashes. Mount the original attempt read-only and copy only those three files. |
| `b3-d1-isolated-scanner/{inputs.json,compose.json,clamd.conf,run-isolated-scanner.mjs,copy-demo-definitions.sh}` | Reuse the reviewed scanner image, internal network, resource caps and read-only mounts in a new project. Check the original live scanner binding, verify the candidate definition set and preserve the failed attempt. |
| `b3-d1-isolated-scanner/{probe-media.cjs,demo.png}` and packaged `apps/media-service/dist/processing/clamav-scanner.js` | Keep the exact fixture and client hashes. Require the Media adapter to scan successfully and report ClamAV 1.4.6 with daily 28202. |
| `scripts/demo/{catalog,png}.mjs` and the existing B4 PostgreSQL, Seaweed and Redis recovery receipts | Retain the matching source seals and recovery outputs for the later isolated D1 verification and reset/recreation. The scanner probe has its own disposable project. |

All ten prior source and fixture hashes matched. The new runner, Media
client probe and POSIX copy helper passed syntax, exit 0. The Compose
model review confirmed the single isolated scanner, exit 0. Native
selection checked the two installed image IDs, the existing live scanner
binding, the unmounted acquisition volume and its ownership label, and
the new project names, exit 0. The scanner create dry run also exited 0.

The seven-input handoff receipt is in the ignored
`2026-12-08/b3-d1-local-scanner-87c3b8a2/` evidence directory. Run the
prepared scanner command once on the workstation. The new scanner starts
only after native signature verification and the three file hashes
match. Return the `B3_D1_ISOLATED_SCANNER_REVIEW_PENDING` result or the
first failed stage. The scanner stop and original binding checks are
part of the run. Runtime proof and B3 D1 reset/recreation remain pending.

## December 8 B3 scanner health check review

The operator verified all three signatures and recorded hashes, exit 0.
`scanner-start` exited 1 when Compose reported the scanner unhealthy.
The daemon initialized and logged its scan limits. Docker recorded ten
failed health checks with `ERROR: Unable to contact server`. The scanner
stopped cleanly, exit 0. Docker reported no OOM kill. The packaged Media
fixture scan remains pending.

Read-only inspection matched the stopped container to its selected image
and project. The accepted image archive contains `clamdcheck.sh`, which
sends `PING` to `localhost` on port 3310. The stopped container's hosts
file maps that name to both `127.0.0.1` and `::1`. The isolated scanner
configuration binds its TCP listener to IPv4 `0.0.0.0`. Use an explicit
IPv4 health check with the same `PING` and exact `PONG` requirement. The
archived health records do not identify the address chosen by `nc`.

| Consumer or input | Required action |
| --- | --- |
| `b3-d1-local-scanner-87c3b8a2/operator/`, stopped scanner and its definition volume | Preserve the consumed attempt and its native evidence. Use new owned project names for the correction. |
| Isolated `compose.json` and `run-isolated-scanner.mjs` selection and container assertions | Set a TCP health check against `127.0.0.1:3310`. Require that exact command in rendered Compose and in the actual owned container. Retain the same timing, resource limits and isolation. |
| `clamd.conf`, `copy-demo-definitions.sh`, `probe-media.cjs`, `demo.png` and the retained acquisition receipt | Reuse the reviewed config, code and exact bytes. Verify the copied definitions, loaded daily 28202 and clean scan through the packaged Media client. |

The original stage exits, health records and log hashes are preserved in
`b3-d1-local-scanner-87c3b8a2/start-review.json`. The recovery proof keeps
the previous scanner, definition and Media inputs. The health command
accepted `PONG` and rejected an incorrect or empty reply in three shell
controls, exit 0 for the review. The first native render check caught
Compose's dollar escaping. The guard now compares the escaped rendering
and separately checks the actual container command. Corrected selection
and the native create dry run both exited 0.
[Pinned Compose renderer](https://github.com/docker/compose/blob/v2.39.4/cmd/compose/config.go)

The seven-input receipt is ready in the ignored
`2026-12-08/b3-d1-scanner-ipv4-8e46d110/` evidence directory. Run the new
local scanner proof once. The result requires the matching definitions,
healthy scanner, clean packaged Media fixture and owned scanner stop.
Actual readiness and the Media scan remain pending.

## December 8 B3 Media probe production mode review

The IPv4 recovery run passed scanner selection, create, all three
signature and hash checks, and scanner startup, exit 0. The packaged
Media probe received the scanner's `VERSION` response and exited 1 in
its maintenance observation with
`clamav_update_mode_required_in_production`. The original runner stopped
the isolated scanner cleanly, exit 0. Its retained health log contains a
successful IPv4 check from the run.

The exact packaged Media image defaults to `NODE_ENV=production` and has
no default update mode. The packaged scanner client and config source
from the accepted B4 archive match the failing call order. The shared
resolver requires an explicit mode in production. Pass
`CLAMAV_UPDATE_MODE=offline` to the isolated Media probe because this
scanner uses a read-only signed definition bundle. The production guard
remains active.

| Consumer or input | Required action |
| --- | --- |
| `b3-d1-scanner-ipv4-8e46d110/operator/`, retained scanner and its definition volume | Preserve the completed scanner and definition evidence. Bind the exact stopped container, stopped time, project, internal network and read-only mounts. Match the retained file hashes before restarting. |
| `b3-d1-scanner-ipv4-8e46d110/{compose.json,clamd.conf}` and the local scanner readiness check | Reuse the same isolated project and container. Require the established IPv4 check at startup and stop only the reviewed scanner after the probe. |
| `apps/media-service/src/processing/clamav-scanner.ts`, `packages/config/src/clamav-maintenance.ts` and their packaged counterparts | Verify the shipped production resolver rejects a missing mode and accepts `offline`. Change only the probe invocation to supply the mode. |
| `b3-d1-scanner-ipv4-8e46d110/{probe-media.cjs,demo.png}` | Retain the exact packaged client and fixture hashes, loaded daily 28202 and clean `INSTREAM` assertion. |

The shipped resolver test rejected the missing production setting and
accepted explicit `offline`, exit 0. It evaluated the recorded definition
timestamp at the time of the prior run. D4 production freshness retains
its separate evidence requirement. The Media invocation comparison
confirmed a single added environment setting, exit 0. Native
retained-container and volume selection passed, exit 0.
Compose dry run confirmed startup of that existing container, with no
create or recreate, exit 0. The preview omits the native health wait
because a simulated start leaves the container stopped. The real run
requires health before the fixture scan.

The nine-input receipt in the ignored
`2026-12-08/b3-d1-media-probe-recovery-93fa7104/` directory records
the retained container ID, runtime inputs and prior log hashes. Run that
recovery once. The read-only volume hash check preserves the accepted
signature evidence. The packaged Media fixture and final scanner stop
remain pending.

## December 8 B3 isolated scanner acceptance

The resumed owned scanner passed the retained definition hashes,
readiness, packaged Media fixture scan and stop, each exit 0. Independent
review matched the nine prepared inputs, native exits, the three signed
definition hashes, exact PNG and clean result, exit 0. The Media client
reported ClamAV 1.4.6 with daily 28202 in production `offline` mode. The
ignored recovery directory's `acceptance.json` binds the observed result.
B3 accepts this isolated Media behavior proof. Isolated backend
verification and D1 reset/recreation remain pending. D4 production
freshness retains its separate evidence requirement.

A read-only local Docker check after the proof found the isolated scanner
stopped and the regular `nebulanv-main` scanner running and healthy,
exit 0. Compose service-label selection found the regular Media and
Gateway containers stopped with container exit 255. This is a point-in-time
status check.

## December 8 D4 GitHub Release delivery and verifier deadline

The private Release pilot resumed the synthetic download from byte 4,096.
GitHub returned HTTP 206 and curl transferred 6,144 remaining bytes,
exit 0. The complete 10,240-byte asset matched its SHA-256. The attempt
used the current workstation route, zero automatic retries and no total
transfer deadline. `2026-12-08/git-release-resume-check/result.json`
holds the transport evidence. Direct Iran egress and signature bundle
delivery still require their own proofs.

GitHub Release assets are the candidate delivery channel for a signed
bundle acquired through an authorized ClamAV update source. The existing
maintenance CLI already validates the bundle, signature, installation
baseline and native controls. D4 still needs the source and end-to-end
activation with loaded signatures, health, scan controls and rollback.

| Consumer or input | Required action |
| --- | --- |
| `scripts/security/clamav-maintenance.mjs` `validateNativeSet` | Remove the default deadline for native `sigtool` and `clamscan` checks. Preserve explicitly supplied limits, output cap, direct execution and all validation assertions. |
| `scripts/security/clamav-maintenance-cli.mjs` `export` and `verify` | Both use the validator defaults. The default applies through these existing entry points with their current request fields and evidence receipts. |
| `scripts/security/clamav-maintenance.test.mjs`, loaded by `scripts/backend.test.mjs` | Verify default native calls omit the timeout and retain checks for explicit timeouts, native failures and all successful validation steps. Run the focused suite. |
| `docs/services/media-service.md` native tool contract | Record the operator deadline behavior and preserve failure handling. The Media worker's scan policy has a separate owner. |

The operator `export` and `verify` calls now omit a default child-process
deadline. An explicit caller deadline still passes through and the native
failure and output checks remain in force. The pinned Node 24.22.2
maintenance suite passed 36 tests, exit 0. The scoped Prettier check passed,
exit 0. This source preparation and synthetic transfer leave the D4
production acquisition and activation proofs pending.

## December 8 recovery after a network interruption

Salar asked for a retry when a connection drops. The existing Media
worker routes scanner socket errors and incomplete replies into the
stored upload job's retry budget. A new ClamAV `INSTREAM` connection sends
the full file under a new attempt. A GitHub Release transfer can request
the remaining bytes of the same selected asset.
[ClamD protocol](https://docs.clamav.net/manual/Usage/ClamdProtocol.html#instream)

| Consumer or input | Required action |
| --- | --- |
| `apps/media-service/src/processing/{clamav-scanner,media-processing.worker,media-processing.store,processing-policy}.ts` | Retain the scanner error classification, stored retry and lease rules, and the requirement for a clean verdict before publishing. |
| `apps/media-service/test/{clamav-scanner,media-processing}.unit.spec.ts` | Exercise a dropped loopback scan and full retransmission. Verify that a retry of the same job reads the upload under a new lease and that publication happens only after a clean scan. |
| `scripts/security/download-release-asset.mjs` and the private Release pilot | Stage a pinned asset, make one extra attempt on a network interruption and resume from the saved byte count. Require exact size and SHA-256 before identifying a complete asset. Preserve the partial file and failure receipt for review. |
| `scripts/security/clamav-maintenance.test.mjs`, `scripts/backend.test.mjs` and `docs/services/media-service.md` | Add focused transfer controls under the existing suite registration. Document the downloader alongside the separate signed-bundle verifier. D4 production acquisition and activation remain deferred. |

The downloader now makes a single additional transfer on a recognized
connection interruption. It retains the `.part` file and per-attempt
receipt, requires HTTP 206 when appending, and checks size and SHA-256
before marking the asset complete. HTTP denial, a second interruption
and checksum mismatch all stop in the covered cases. The native curl
attempts use zero internal retries and no total deadline. [libcurl error codes](https://curl.se/libcurl/c/libcurl-errors.html)

A forced loopback disconnect left 4,096 of 32,768 bytes and returned
curl exit 18. The next request resumed at 4,096 with HTTP 206, finished
at the expected size and matched the full SHA-256, exit 0. The new
downloader also verified the existing private synthetic GitHub asset
with one request on the current workstation route, exit 0. Both receipts
are in `2026-12-08/git-release-network-retry/` under the ignored B0
evidence directory.

The focused maintenance and transport suite passed 40 tests, exit 0.
Both Media unit suites passed all 32 tests, exit 0. The new loopback scan
test confirmed that a dropped stream is retryable and the next scan
transmits the full byte sequence. The worker test confirmed clean-only
publication on the replacement lease. These checks cover retry behavior.
The production signed-bundle source and native activation proofs remain
open under D4.

## December 8 B3 isolated backend preparation

B3 resumes with the original D1 showcase on a separate local Compose
project. Verify the restored showcase through Gateway before running the
ownership-aware reset and recreation. Verify includes login, byte
checks and negative write assertions, so it requires the disposable
backend. The regular journals and the accepted B4 restores are recovery
sources. Work from a copy of the recovered data.

| Consumer or input | Required preparation or disposition |
| --- | --- |
| `scripts/demo/catalog.mjs`, `state.mjs`, `runner.mjs` and `.nebula-demo/d1.json` | Select the 18 Product, two Media and seven Taxonomy entries from the shared journal. Match fixture definitions and the identities checked by the B4 PostgreSQL restore. Bind the projected journal to the rehearsal Gateway. |
| `scripts/demo/run.mjs`, `gateway.mjs`, `png.mjs`, `commerce-{catalog,state,runner}.mjs` and `packages/api-client/dist` | Stage the existing driver and client in the rehearsal workspace because the driver resolves the journal relative to its script. Preserve content hashes, normal verify assertions and loopback target validation. |
| `docker-compose.yml`, `docker/seaweedfs/compose.storage.yml`, `docker/seaweedfs/compose.bootstrap.yml` and `.github/seaweed-runtime.yml` | Select the local backend and Seaweed topology. Prepare project-owned working volumes and loopback Gateway and S3 ports. Select the accepted images with pull and build disabled. Restore data and verify the actual container bindings before live commands. |
| `scripts/db/ensure-tenant-authority-db.sh` and `scripts/db/ensure-realm-auth-dbs.sh` | Run existing grant provisioning on the rehearsal PostgreSQL copy before the dependent applications start. Reuse the B4 recovery login for that copy. |
| B4 PostgreSQL, Seaweed and Redis restore reviews and the B4 image archive review | Use the recorded restored volumes and verify the four exact stopped sources before copying. Use their accepted image IDs and the existing archive metadata. Keep application builds, dependencies, contract definitions and long suites outside this slice. |
| `apps/media-service/src/health.controller.ts`, `processing/media-processing.worker.ts` and the December 8 packaged Media proof | Existing approved delivery is checked through database and storage readiness. Use the accepted offline scanner inputs when recreation requires a new upload scan. Further scanner proofs follow their task-list order. |

The journal projection matched all 27 IDs and stored definition hashes.
It also matched the PostgreSQL restore's exact Product ID, slug and SKU
rows, Media ID, filename and folder rows, and Taxonomy ID, slug, kind and
description rows. The showcase plan and staged SDK import both exited 0.
The nine demo modules and three client modules were copied byte-for-byte.
All three active journal hashes matched before and after preparation.
Contract inputs and source behavior carry their existing preflight
evidence. The new journal has only the showcase profile.

Compose rendering selected eleven applications, four backing services and
the two existing database grant jobs, exit 0. The confirmed configuration
uses the `nebula-b3-d1-5ab500db` project, a separate network and four
new project-owned working volume names. Gateway binds `127.0.0.1:61297`
and Seaweed S3 binds `127.0.0.1:61298`. Every other service has no host
port. The plan selects the archived local images with pull policy
`never` and omits build targets. PostgreSQL uses the accepted B4
recovery login through an environment reference. The verification stage
uses the recovered storage bucket and CORS configuration. Media
readiness checks the stored data and approved delivery, so this stage
leaves scanner startup for the recreation prerequisite.

**Handoff readiness** `BLOCKED_BY_DOCKER_ENGINE`. Docker Desktop status
exited 0. Its Linux engine returned HTTP 500 on the version check and
on the named pipe's `/_ping`. The selection script passed Node syntax,
Prettier and all 50 prepared input seals, exit 0, and stopped at the
engine check, exit 1. The native image identities, source volume
bindings, working namespace availability and live readiness are still
pending. The attempt stopped before volume copying, startup or live
demo verification.

The overlay, projected journal, input seal list and read-only selection
script are in
`2026-12-08/b3-d1-target-preparation-i9i8A9/` beneath the ignored B0
evidence directory. Run `check-native-selection.mjs` with Node 24.22.2
after the engine responds. The selection identifies 14 exact image
references and checks the four accepted stopped recovery sources before
working copies are prepared. D1 reset and recreation require a separate
handoff after the isolated showcase verification.

### December 8 Docker engine recovery checkpoint

Salar's selection check passed the prepared input seals, exit 0.
The version query stopped with HTTP 500, exit 1. The Windows
`desktop-linux` named pipe then returned HTTP 500 for `/_ping`,
`/version` and `/v1.51/version`, probe exit 1. Docker Desktop status
and the WSL inventory reported running, exit 0. A read-only Docker WSL
guest process and socket inspection returned `ETIMEDOUT`, exit 1.
The failure reaches the engine path before API version selection or
repository runtime setup. The endpoint results do not identify the
specific internal component that stalled.

Salar owns one Docker Desktop restart. The installed CLI supports
`docker.exe desktop restart`, help exit 0, with its default unlimited
wait. Run the existing read-only selection check only after the restart
exits 0. The selector checks the engine before inspecting any image or
volume. Both the repeat stop and the follow-up probes are recorded in
`engine-endpoint-review.json` in the same B3 preparation directory.

### December 8 B3 isolated startup and showcase handoff

After Docker Desktop recovered, Salar's selector confirmed server 28.4.0,
14 exact local image IDs, four stopped and idle recovery sources, unused
project and volume names, and both free loopback ports. Every stage exited
0. The next proof creates a working copy of the recovered showcase and
verifies it through the existing Gateway driver.

| Consumer or input | Required preparation or disposition |
| --- | --- |
| `compose.rehearsal.yml`, base Compose, Seaweed overlays and `preparation.json` | Select the same 17 services. Use one rehearsal overlay for volume `nocopy` on the four owned destinations so container creation leaves them empty. Inspect actual image IDs, network, ports and mounts before copying or startup. |
| B4 PostgreSQL, Seaweed and Redis recovery volumes and the accepted User image | Use GNU tar in the exact local image. Mount one stopped source read-only and its fresh working volume writable on a network-disabled helper, then compare the copy to the source before startup. Preserve the accepted B4 volumes and regular project. |
| `scripts/db/ensure-tenant-authority-db.sh`, `scripts/db/ensure-realm-auth-dbs.sh` and B1 startup groups | Start and verify the four isolated backing services, check the recovered catalog and Redis counts, run the two existing grant jobs, then start the same six application groups. |
| Staged `scripts/demo/run.mjs`, its journal and the byte-identical API client | Run `verify showcase` against the dedicated Gateway after checking its readiness. Keep the existing Media byte and negative request assertions and preserve both the projected and active journal identities. |
| B3 Media and D4 scanner evidence | This stage verifies the already approved Media fixture deliveries from the restored Seaweed data. D1 reset and recreation and any required scanner startup remain subsequent task-list steps. |

The PostgreSQL image declares a default data volume. The two grant jobs
mount that unused image path on `tmpfs`. The four backing services use
their named working volumes, with volume population disabled during
container creation. The copy helper checks for an empty destination and
a populated source. It streams GNU tar extraction and then compares
the working copy against the read-only source before startup. The
exact accepted User container supplied the Bash, GNU tar and ls paths
through read-only inspection, exit 0. The earlier B4 helper runs used
GNU tar 1.34 on the same image.

**Handoff readiness** `READY FOR NAMED PROOF`. Node and Bash syntax,
Prettier, and the synthetic copy and comparison passed, exit 0. The two
refusal cases returned the expected exit 1 for an empty source or
populated destination. Compose 2.39.4 rendered the expected model and
its dry runs selected 17 containers for creation and only four for
backing startup, exit 0. The trailing native inventory confirmed the
project, working volumes and network were still fresh, exit 0. The
actual `fnm` launch context matched the sealed effective configuration
and all 58 input seals under Node 24.22.2, exit 0. The API client, demo
driver and application images use their accepted bytes. The existing
test-type and contract receipts cover the same inputs.

The live proof is pending. The launcher checks the actual created
bindings before copying volumes. It verifies the PostgreSQL catalog
and both Redis counts on the working copies before the database grant
jobs and application startup. After checking eleven healthy
applications and four healthy backing services, it runs the original
showcase verifier at `http://127.0.0.1:61297`. The result records the
unchanged staged journal and the preserved regular container and source
volume bindings. The rehearsal stays available for the later reset.
The single operator attempt uses the existing healthchecks and driver
limits with zero added retries or operation deadline.

```powershell
fnm exec --using=24.22.2 node '.\.ci-evidence\dependency-review\b0-recovery\2026-12-08\b3-d1-target-preparation-i9i8A9\run-d1-isolated-verify.mjs'
```

Return `B3_D1_ISOLATED_SHOWCASE_REVIEW_PENDING` or the failed stage.
`startup-handoff.json` holds the input seals and dry-run receipt.
The operator logs are written beside it in `startup-operator/`.

### December 8 B3 isolated showcase result review

The operator verified 18 Products, two Media records and seven
Taxonomies, exit 0. The wrapper exited 1 in its final preservation
assertion. It compared each container's serialized mount array, whose
order changed for the regular PostgreSQL and Seaweed containers.
The attempted launcher, its input seals and the exit 1 receipt remain
the recorded operator evidence.

| Consumer or input | Required review |
| --- | --- |
| `startup-operator/{protected-before,protected-after,ready-bindings,d1-showcase-verify}.log` and `failure.json` | Compare complete mount entries by destination and compare container/image identities. Confirm the saved showcase, backing, grant and copy results. |
| `preparation.json`, `startup-handoff.json` and the isolated journal | Recheck the sealed bytes and current rehearsal identities. Read back the live health and the stopped recovery sources without rerunning the startup or showcase proof. |
| D1 reset and recreation preparation | Use the same order-independent mount comparison in its preservation check. Scope the next proof to the verified rehearsal and the accepted offline scanner inputs. |

Independent review matched every mount field, all 19 protected
container and image identities, and the 58 input seals, exit 0. Only
the order of two mount arrays differed. Changing a mount's write mode
or removing a mount still failed the comparison in focused checks.
The current native inspection matched the saved rehearsal bindings
and found all four recovery sources stopped. Eleven apps and four
backing services were healthy, both grant jobs had exited 0, and the
isolated Gateway readiness passed. The showcase is accepted with the
wrapper's original exit 1 retained. The independent result is
`startup-review.json` in the same preparation directory.

### December 8 B3 D1 reset and recreation preparation

Use the already verified rehearsal and D1 journal. The reset operates
through Gateway on the 27 staged showcase records. Recreation uses the
same catalogue through the existing seeder and verifier.

| Consumer or input | Required preparation or disposition |
| --- | --- |
| Staged `scripts/demo/{run,runner,state,gateway}.mjs` and showcase journal | Reuse the ownership preflight and current delete contracts. Check the empty journal and retired identities after reset, and require the same fixture keys with new identities and clean Media after seed. |
| `apps/product-service/prisma/schema.prisma` and `src/product/product.service.ts` | Check that the selected Products and variants have no held checkout stock references before reset. Preserve the existing foreign-key and ownership safeguards. |
| `apps/order-service/prisma/schema.prisma` and the B4 Order table inventory | Check that the D1 Products are distinct from the retained Order items. Compare whole-row digests of the Order, OrderItem, CheckoutReceipt, OrderStatusChange and OrderCancellation tables across both phases. |
| `apps/media-service/src/media.service.ts` and the accepted offline scan container | Verify old Media are absent or deleted and new ones are ready and clean. Temporarily connect only the verified rehearsal Media container to the accepted scanner's internal network, then remove that attachment and stop the scanner. [Docker network connection](https://docs.docker.com/reference/cli/docker/network/connect/) |
| `startup-review.json`, `protected-snapshot.mjs`, and the protected journals and containers | Recheck the rehearsal before mutation. Preserve the exact comparison of protected identities and mounts with stable mount ordering. Additional scanner proofs and D4 updates remain in their task-list order. |

**Handoff readiness** `READY FOR NAMED PROOF`. Pinned Node syntax and
formatting passed, exit 0. The normal `fnm` launch context matched the
staged inputs and live rehearsal. The native selection confirmed all
17 rehearsal container identities and bindings, current health, four
stopped sources, one stopped retained scanner and its empty internal
network. The scoped scanner dry run selected only its existing
container and left it stopped, exit 0. The existing demo driver and
its contract inputs carry the accepted showcase evidence.

The operator proof first checks the selected fixture rows, retained
checkout references and unrelated catalogue and Order rows through
read-only SQL. These checks and the Media scanner readiness check
precede the first delete. Reset must retire all original identities.
Seed then verifies the same showcase under new identities, including
two clean Media records and their delivery assertions. The proof
compares the pre- and post-operation hashes for unrelated catalogue
rows and the five retained Order history tables. The launcher
disconnects the rehearsal Media attachment and stops the exact
retained scanner after the attempt. The original source, regular
container and journal preservation assertions remain in force with
mount ordering normalized. Runtime reset and recreation are pending
the named operator run.

```powershell
fnm exec --using=24.22.2 node '.\.ci-evidence\dependency-review\b0-recovery\2026-12-08\b3-d1-target-preparation-i9i8A9\run-d1-isolated-recreation.mjs'
```

Return `B3_D1_RESET_RECREATION_REVIEW_PENDING` or the failed stage.
`recreation-handoff.json` holds the preparation receipt and
`recreation-operator/` receives the single-attempt logs.

### December 12 B3 recreation readiness check

Docker Desktop's Linux engine answered on 28.4.0. All 17 rehearsal
container and image IDs and all 15 pinned local image references
matched, including the retained offline scanner image. The 19
protected bindings matched and the four recovery sources and retained
scanner were stopped. The 76 input seal checks passed, exit 0. The
recreation attempt remains unused and its journal lock is clear.

Runtime readiness exited 1. All eleven apps and four backing
containers were stopped with exit 255. Both database grant jobs
retained exit 0. Gateway readiness is unavailable. The prepared
recreation is held until the existing isolated containers start and
pass readiness. The accepted December 8 showcase proof still records
the earlier verified state.

### December 12 B3 same-container resume preparation

The existing rehearsal needs startup only. Its working volumes and
the accepted showcase journal are available for the prepared recreation.

| Consumer or input | Required preparation or disposition |
| --- | --- |
| `startup-review.json` and `startup-operator/ready-bindings.log` | Select the 17 exact rehearsal container and image IDs and verify their saved mount and port bindings. Start the 15 runtime containers by ID. Both grant jobs retain their observed successful exits. |
| B1 startup groups, `scripts/backend.mjs` health check and the original Compose healthchecks | Start the four backing services before the six accepted application groups. Require Docker health after each group and the isolated Gateway's readiness response before recreation. |
| `recreation-handoff.json`, `run-d1-isolated-recreation.mjs` and the accepted scanner and source receipts | Recheck the seals and original bindings. After startup, the recreation launcher keeps its own existing readiness checks and owns the temporary scanner connection. |

**Handoff readiness** `READY FOR NAMED PROOF`. Node syntax and
Prettier passed, exit 0. The native read-only run through `fnm` on
Node 24.22.2 passed, exit 0. It verified the input seals, 17 rehearsal
bindings, four stopped sources, the retained scanner and both grant
job exits. It selected 15 stopped services across seven startup
groups. The same-container launcher changes operator tooling only.
Existing contract and image evidence still applies.

The operator launcher starts the exact accepted container IDs in
dependency order. It reads the existing healthchecks between groups
and stops at a failed start or unhealthy service. It has zero
automatic start retries and no added operation deadline. Actual
startup and recreation remain operator-owned and pending.

```powershell
& {
    Set-Location -LiteralPath 'D:\Salar\NebulaBackup\nebulaNV-main' -ErrorAction Stop
    $b3Proof = '.\.ci-evidence\dependency-review\b0-recovery\2026-12-08\b3-d1-target-preparation-i9i8A9'
    fnm exec --using=24.22.2 node (Join-Path $b3Proof 'resume-d1-rehearsal.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'B3 startup stopped. Preserve the evidence.' }
    fnm exec --using=24.22.2 node (Join-Path $b3Proof 'run-d1-isolated-recreation.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'B3 recreation stopped. Preserve the evidence.' }
}
```

The first command reports `B3_D1_REHEARSAL_READY` after the Gateway
readiness check. The second reports
`B3_D1_RESET_RECREATION_REVIEW_PENDING` or the failed stage. The
startup logs are in `resume-2026-12-12-operator/` beside the launcher.

### December 12 B3 local acceptance

The same-container startup returned `B3_D1_REHEARSAL_READY`, exit 0.
All seven startup groups passed and the isolated Gateway was ready.
The reset and recreation returned exit 0 across 52 recorded stages.
The original 18 Product, two Media and seven Taxonomy identities
were retired. Seed verified the same fixture keys under new IDs,
including two ready, clean Media records and their delivery assertions.
The recreated journal SHA-256 matched the operator result.

| Independent check | Observed result |
| --- | --- |
| Ownership and unchanged records | The held checkout stock and Order item reference checks each returned zero. The three unrelated catalogue table digests and five Order history table digests matched before reset, after reset and after recreation. Seven Orders were preserved. |
| Protected data and bindings | The saved post-run snapshot matched the sealed startup baseline in every mount field across 19 protected containers. All four recovery sources were stopped. The three active journal hashes matched. |
| Current rehearsal | All 17 container and image identities and their bindings matched. Eleven apps and four backing services were healthy, both grant jobs retained exit 0, and Gateway readiness passed. |
| Offline scanner | Media used ClamAV 1.4.6 daily 28202. Its readiness log reported stale signatures under the existing freshness policy. The temporary Media attachment was removed, the scanner was stopped and its internal network was empty. D4 retains production freshness. |

The independent review exited 0 and wrote `recreation-review.json`
beside the handoff receipt with status `B3_ACCEPTED_LOCAL`. B3 is
complete for the local default-site, single-realm demo scope. B5
hosted verification and B6 release sign-off remain open for the
first release. Fresh-store delivery remains a first-deployment proof.

### December 12 B5 snapshot and hosted CI preparation

B5 starts from the actual GitHub `main` commit
`e68ea24a529dad9a99104be9a75e038475786345`, which matches local HEAD.
The configured repository is public. The working branch's tracking
branch is 33 commits behind this baseline. The candidate review uses
the current changes against `main`, with the existing Web tree kept
at that base. Candidate preparation uses a separate Git index.

| Consumer or input | Required preparation or disposition |
| --- | --- |
| GitHub `main`, the current non-Web changes, and the published Web tree | Verify the live ref and visibility, enumerate intended tracked and new files, and seal the candidate tree. Review public publication content before creating a commit or branch. |
| `.github/workflows/ci.yml`, `package.json`, `scripts/backend.mjs`, and `scripts/backend.test.mjs` | Reuse the existing `pull_request` trigger, two scoped frozen installs, backend e2e dispatch, and evidence and cache policies. The existing main run failed in backend lint and skipped the dependent live job. [Main baseline run](https://github.com/pain1122/nebulaNV/actions/runs/42380665674) |
| `docker/seaweedfs/vendor-image.json`, `.github/backend-cache.hcl`, and the B4 archive receipt | Preserve the pinned vendor and pruned install paths. Hosted live verification must produce its own tested image IDs, scans and archive round trip. |
| Contract artifacts, new tests and tooling, and evidence documents | Verify the focused contracts and publication inputs. Keep machine-local state, proof logs, backups and private release metadata in their ignored locations. Review the report text as part of the public candidate. |

The candidate has 151 modified paths and twelve added paths. It
includes the new config and tooling tests, release evidence and the
scoped CI entrypoints. The alternate index verified the exact Web
tree object against `main`, and the repository's original index and
HEAD matched throughout preparation. Its changed-file export
excludes live environment files, private storage settings, backups,
demo journals, release archives and ignored evidence. The docs
include workstation command examples. The private release pilot's
exact asset metadata stays in the ignored evidence directory.

| Applicable local gate | Result |
| --- | --- |
| Git staging and formatting | Boundary and whitespace checks passed, exit 0. The Product visibility spec that failed in the prior hosted lint run passed its targeted ESLint check, exit 0. |
| Contract and test types | Node 24.22.2 and pnpm 10.17.1 passed OpenAPI and client generation checks and all four contract suites, 24 tests, exit 0. The no-emit test type check passed 15 projects and 231 files, exit 0. |
| Dependency and CI dispatch | The installed policy passed 18 projects, exit 0. Four scoped tests under CI environment settings passed, exit 0. They cover backend install and e2e dispatch, excluded-app access, evidence retention and bounded caches. |
| Credential review | The offline Trivy secret scan of changed candidate files returned zero findings, exit 0. Hosted source configuration, dependency advisory and image gates remain pending. |

**Handoff readiness** `READY FOR NAMED PROOF` for the reviewed local
inputs. Current images and archived B1–B4 proofs retain their dated
scope. B5 needs fresh hosted images because the candidate changes
the Docker recipe, root dependency metadata, backend tooling and
Media/config source. The draft PR would use the existing workflow.
GitHub tests its merge ref, so the record must bind the candidate head,
base, tested merge SHA and run IDs. [GitHub pull request workflow behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request)

The local candidate and review receipts are under
`.ci-evidence/dependency-review/b0-recovery/2026-12-12/b5-candidate-zSXcLf/`.
The proposed same-repository branch is `agent/backend-b5-2026-12-12`.
Publishing awaits the decision to use the public repository or a private
target. The B5 hosted run and all its actual image and live results are
pending.
