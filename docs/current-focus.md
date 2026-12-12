# Current Focus - Dependency Maintenance And B0

Updated 2026-12-12. The adopted route is accepted Media/Seaweed, dependency
maintenance, B0 evidence, then separately planned F7/D3 admin integration.
Maintenance D1-D12 are distinct from similarly named product phases.

## Next action

Development, builds and runtime proofs use the local workstation through
first-release preparation. B1–B4 are accepted locally. The B5
candidate is prepared against the live public GitHub `main` ref.
Review the publication target for the draft pull request that will
run hosted CI. B6 sign-off follows B5. The server-side transfer test
waits for the first deployment target.
[B5 preparation](reports/2026-10-31-b0-release-evidence.md#december-12-b5-snapshot-and-hosted-ci-preparation)

B1 scoped startup and B2 Orders and Checkout recovery are accepted. B3
showcase and limits reruns, clean Seaweed bootstrap and D2 limits
reset/recreation passed. The isolated PostgreSQL and Seaweed restores
matched the original D1 showcase rows and all ten checked Media objects.
Both isolated Redis restores passed. B4 is accepted locally. All 15
Linux/amd64 release images loaded and their exact IDs matched. The
isolated Media scan with daily 28202 and production `offline` mode is
accepted. Further scanner proofs follow their task-list order.

The December 12 B3 rehearsal resumed on the accepted image IDs and
passed all 15 readiness checks. D1 reset and recreation retired the
original 27 fixture IDs and verified 18 Products, two clean Media
records and seven Taxonomies under new IDs, exit 0. Independent
review matched the seven retained Orders, unrelated catalogue rows,
19 protected container bindings and three active journals, exit 0.
The offline rehearsal scanner stopped. D4 production freshness
retains its deferred scope.
[B3 local acceptance](reports/2026-10-31-b0-release-evidence.md#december-12-b3-local-acceptance)
[B3 startup and recreation commands](reports/2026-10-31-b0-release-evidence.md#december-12-b3-same-container-resume-preparation)
[B3 readiness check](reports/2026-10-31-b0-release-evidence.md#december-12-b3-recreation-readiness-check)
[B3 recreation handoff](reports/2026-10-31-b0-release-evidence.md#december-8-b3-d1-reset-and-recreation-preparation)
[B3 startup handoff](reports/2026-10-31-b0-release-evidence.md#december-8-b3-isolated-startup-and-showcase-handoff)
[B3 target preparation](reports/2026-10-31-b0-release-evidence.md#december-8-b3-isolated-backend-preparation)
[B1 startup acceptance](reports/2026-10-31-b0-release-evidence.md#december-5-b1-startup-acceptance)
[B2 recovery acceptance](reports/2026-10-31-b0-release-evidence.md#december-5-b2-checkout-recovery-acceptance)
[B3 showcase rerun acceptance](reports/2026-10-31-b0-release-evidence.md#december-5-b3-showcase-rerun-acceptance)
[Runtime restore acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-local-runtime-restore-acceptance)
[D2 limits acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-d2-limits-seed-acceptance)
[D1 limits acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-d1-limits-seed-acceptance)
[Limits rerun acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-limits-rerun-acceptance)
[Clean Seaweed acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-clean-seaweed-bootstrap-acceptance)
[D2 limits recreation acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-d2-limits-recreation-acceptance)
[PostgreSQL restore acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-isolated-postgresql-restore-acceptance)
[Seaweed restore acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-isolated-seaweed-restore-acceptance)
[Redis restore acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-isolated-redis-restore-acceptance)
[B4 local acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b4-local-recovery-acceptance)
[D1 scope review](reports/2026-10-31-b0-release-evidence.md#december-7-b3-d1-reset-recreation-scope-review)
[Isolated scanner stop](reports/2026-10-31-b0-release-evidence.md#december-7-b3-scanner-definition-version-stop)
[Daily 28204 acquisition result](reports/2026-10-31-b0-release-evidence.md#december-7-b3-daily-28204-acquisition-stop)
[Scanner alternative review](reports/2026-10-31-b0-release-evidence.md#december-7-scanner-alternative-and-mirror-review)
[Local scanner preparation](reports/2026-10-31-b0-release-evidence.md#december-8-b3-local-scanner-preparation)
[Scanner health check review](reports/2026-10-31-b0-release-evidence.md#december-8-b3-scanner-health-check-review)
[Media probe production mode review](reports/2026-10-31-b0-release-evidence.md#december-8-b3-media-probe-production-mode-review)
[B3 isolated scanner acceptance](reports/2026-10-31-b0-release-evidence.md#december-8-b3-isolated-scanner-acceptance)

D5 and D6 are accepted on the host. The 15-project Nest 11.2.12 link
passed all seven operator stages. The installed proof passed 85 tests,
including User 6/6 and contract preflight 24/24. Test types passed for
231 files. D7 retains its documented host/native acceptance.
[D6 host acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november25-d6-nest-11212-linked-host-acceptance)

D8 local image rollout, packaged runtime parity and the image gate are
accepted for all eleven patched image IDs. The Gateway recovery exited 0.
The probes matched 2,080 artifact hashes and all seven Debian package
fixes. Trivy recorded zero blockers and 34 unfixed Debian findings per
image under the existing policy.
[D8 local image acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november28-d8-patched-local-image-acceptance)

The backend-only production dependency audit passed, exit 0. Trivy
reported all 409 locked package versions and zero high or critical
findings on the November 28 database. D8 local packaging is closed. B0
retains live readiness, recovery and current hosted verification.
[D8 closeout](reports/2026-10-31-dependency-maintenance-execution.md#november28-d8-local-closeout-and-release-handoff)

D9 reconciled the repository entrypoints and verification guides. D10
corrected CI selection for the frozen install and e2e dispatch. The live
scoped dependency audit passed, exit 0. All six workspace `clean` commands
passed in disposable fixtures. Windows Protos generation matched all ten
files and `proto:check` passed. D11 removed the two approved D5 fixture
caches, verified the protected inputs and measured 3.54 GiB remaining.
D12 reconciled all 18 selected manifest/lock importers, the installed policy,
the D8 image inputs and the D10 workflow seal. B5 retains the fresh hosted
and packaged proof on the later source inputs.
[D12 reconciliation](#maintenance-d12)

## Direction and scope

- Existing `apps/web` remains excluded from active modernization, repair and
  testing. Future admin architecture and component reuse remain undecided.
  No manual Web source/manifest/configuration inspection or deletion is authorized.
- Latest explicit direction supersedes the temporary Web locked-graph freeze,
  annotation ledger and Web-specific metadata tracing/approval gates. Normal
  automatic pinned pnpm/Turbo metadata discovery may occur while preparing the
  selected backend commands; it no longer requires a Web preservation proof.
  No manual Web inspection, frontend task, audit, installation, modification,
  deletion or membership change. Preserve every pre-existing Web edit.
- The replacement admin panel is the next product priority. Architecture,
  component reuse and integration inputs remain undecided; this dependency
  correction does not select or start an admin implementation.
- Active scope: root +11 backend apps +6 shared packages =18 projects. Physical
  workspace/lock membership still includes legacy Web; no configuration was
  changed to remove it. Preserve pre-existing Web edits without inspecting them.
- Earlier all19/Web-upgrade decisions are superseded. Their audits/inventories
  remain historical evidence, not current upgrade instructions.
- Preserve gateway-only external access, service/database ownership, S2S/auth
  controls, runtime CommonJS and existing architecture. F4/cross-tenant remains
  DEFERRED except separately justified critical compatibility/security/integrity.
- D4/ClamAV remains DEFERRED: demo daily28145/October6 only, with reduced malware
  coverage. No updater/CDN/offline implementation, import, cooldown change or
  generic scanner restart. Production freshness is unresolved.
- Node 24.22.2 and pnpm 10.17.1 remain fixed. Continue routine development and
  compatibility fixes within the adopted scope. Use interactive approval for
  architectural decisions.

<a id="active-modernization-checkpoint---full-workspace"></a>

## Verified checkpoint

| Observation | Recorded evidence and limits |
| --- | --- |
| Git | `agent/f2-quality-reproducibility` at `e68ea24a529dad9a99104be9a75e038475786345`. December 5 pre-edit check recorded 156 in-scope modified/untracked paths and an empty scoped index. Publication held. |
| Maintenance D5 | Host tooling and C1 accepted. The named cache case, 15 source builds and native Windows watch passed. The closure check confirmed 60 shared module paths and ten constructors. [D5 closure evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-d5-host-cohort-closure) |
| D7 / D4 / F4 | D7 Prisma host/native accepted across nine owners with recorded provenance. D4 scanner deferred with demo signatures 28145. F4 remains deferred. |
| Runtime and release | The December 7 restore passed 11/11 readiness checks on the same D8 image IDs. PostgreSQL, both Redis containers and SeaweedFS reported healthy on their original volumes. The retained MinIO container is stopped. [Recorded state](reports/2026-10-31-b0-release-evidence.md#december-7-local-runtime-restore-acceptance) |

The [maintenance reconciliation](reports/2026-10-31-dependency-maintenance-execution.md#november21-d5-reconciliation---single-source-of-truth)
links the dated receipts and explains their scope.

<a id="exact-next-action-and-ownership"></a>

## Maintenance ledger and remaining course

The table is a progress overview. The [detailed D1-D12 checklist](#maintenance-d-checklist)
below owns each task's actionable requirements and acceptance conditions.

Historical acceptance stays scoped to recorded inputs. M1-M7 and product D1/
F5 Core/D2 are accepted history, not latest-image/B0 acceptance.

| Task | Status | Owner and next required outcome / starting files |
| --- | --- | --- |
| D1 inventory | ACCEPTED historical | Nov2 host19-importer/516-entry0-drift receipt; later18-project scope above supersedes all19 upgrade instructions. |
| D2 attribution/Joi | ACCEPTED historical | Nov3 audit runtime0/tooling0/unresolved0/deferred-Web47; does not clear current lock/images. |
| D3 Node | ACCEPTED host and local image parity | The Windows native evidence covers Node 24.22.2. D8 checked the eleven Linux images. B5 retains hosted verification. |
| D4 infrastructure | DEFERRED scanner obligation | Retain PG18.6/gosu/Redis/Seaweed evidence and demo scanner exception. Production freshness/update ownership still open; no immediate action. |
| D5/C1 | ACCEPTED host | [Closure checklist and completed log](#maintenance-d5). Recorded upstream matcher dispositions and transferred runtime, image and tooling follow-ups to their owners. |
| D6 framework/runtime libraries | ACCEPTED host | Auth Redis, Throttler, qs, Swagger YAML, Prisma Effect, Media Smithy, gRPC and Protos retain their recorded scopes. Nest 11.2.12 passed the 15-project frozen link and 85 installed cases. Test types passed for 231 files. |
| D7 Prisma | ACCEPTED host/native and local packaged parity | Prisma 7.10.1 across nine owners. Eight installed native JSON receipts record success and cleanup. Media final installed proofs and some broad counts have operator provenance. D8 verifies the nine client/adapter bindings in the local images. |
| D8 packaging | CLOSED LOCAL PACKAGING | Eleven patched images passed runtime parity and the Trivy image gate. The 409-version production audit passed. B1–B5 retain the live, recovery and hosted proofs. |
| D9 documentation | ACCEPTED | Canonical entrypoints, setup, verification and dependency notes agree with current source and the dated receipts. |
| D10 tooling ownership | ACCEPTED local preparation | Scoped CI selection, the live advisory gate, six owned cleanup commands and Windows Protos parity passed. B5 retains fresh hosted execution. |
| D11 artifact retention | ACCEPTED scoped workspace cleanup | The two approved fixture caches were removed, exit 0. The repeated scope matched the 1,984-file removal and D: gained 619.16 MiB. Retention and protected-asset decisions are recorded. |
| D12 sign-off | ACCEPTED local reconciliation | Matched 18 importers, 60 module paths and ten constructors, exit 0. The current lock and dated image/audit evidence retain their scopes. D4 stays demo-only. |
| B0/B1-B6 | ACTIVE on B3 and B4 restore | B1 startup, B2 commerce/recovery and B3 reruns, clean bootstrap and D2 limits reset/recreation passed. PostgreSQL and Seaweed restored and matched the original showcase. Run the two isolated Redis restores. |

Continue with B3. Legacy Web replacement
and F7/D3 each require their own later plan.

<a id="maintenance-d-checklist"></a>

## D - Close dependency maintenance

This is the primary maintenance execution checklist. D1-D12 are maintenance IDs,
not the earlier Catalogue/Commerce roadmap phases. Detailed execution logs remain
in the maintenance report; each task below retains its purpose, files, dependency
and acceptance gate so it can be followed without reconstructing that history.

Reconciled from the original segment:

- Retain the concrete compiler, runtime-library, image-parity, executable,
  documentation and retention obligations that the summary omitted.
- Replace all 19/Web repair and legacy-Web rollback instructions with the approved
  18-project scope. Physical workspace membership is unchanged; no Web deletion
  or metadata exception is implied.
- Preserve accepted Node/Prisma/infrastructure work; remove obsolete per-owner
  install instructions, Prisma6 migration deadlines and scanner retry commands.
- Treat old target versions, vulnerability counts and deployed-image versions as
  dated observations. Do not promote them to current measurements or new targets.

### Execution rules and task dependencies

- Classify findings as confirmed defects, stale implementation/documentation,
  optional hardening or future scaling; do not turn optional work into a blocker.
- One active implementation slice at a time. Trace exact affected owners and
  direct/indirect consumers before editing; record changed, unchanged-with-reason
  and explicitly deferred consumers in the report after the change.
- Follow the [mandatory preparation gate](testing/pre-suite-checklist.md).
  Known cheap failures block broad handoff. Preserve assertions, inventory counts,
  codecs and security controls; no force fixes, blind overrides, warning
  suppression, artificial snapshot refresh or broad skipping.
- Distinguish REVIEWED, PREPARED, INSTALLED, VERIFIED and DEPLOYED observations.
  A checked condition is scoped to its recorded inputs; historical/cached passes
  do not prove a newly built image, native database or current service health.
- Codex owns inspection, routine implementation, preparation and focused checks.
  Salar owns installs, broad/long suites, builds and operational proofs.
  Commands below are future acceptance references, not execution authorization.
- Give Salar-run commands one attempt, zero automatic retries and no agent-added
  timeout. Preserve the exit code and logs.
- D1/D2/D3/D7 supply accepted constraints. The C1 command boundary and D5 host
  tooling are accepted. Use the D5 closure scope when preparing D6 cohorts.
  D7 was completed early for PostgreSQL compatibility.
- Verify each source cohort while changing it; do not defer all testing to D8.
  Group final compatible image exports/rollout under D8 to preserve build gains.
  D9-D11 hygiene runs alongside changes; final cleanup/sign-off follows rollout.
- Reuse accepted proofs unless relevant changed inputs invalidate them. No
  automatic recreation of a missing local receipt, reinstall, native rerun,
  cache purge or infrastructure reset.
- D4's demo scanner obligation, F4/cross-tenant and legacy Web remain deferred.
  Obtain interactive approval for architectural decisions.

### D1 - Finalize the compatible maintenance cohort

**Status: ACCEPTED historical inventory.** Codex owns inventory/compatibility review;
Salar owns any later authorized installed/image observations. No repeat install.

**Purpose:** establish actual declared, locked, installed and deployed inputs,
compatible supported targets, affected owners and justified retained versions.
**Files:** root/in-scope owner manifests, `pnpm-lock.yaml`,
`pnpm-workspace.yaml`, `.npmrc`; dependency assessment and maintenance report.
**Dependency:** reuse accepted frozen realignment and Media/Seaweed supply evidence.

- [x] Record actual owner inventory and explain duplicate runtime/dev dependency
  normalization rather than treating it as missing installation.
- [x] Separate host versions from image versions and record engine/peer/native/
  compiler constraints and concrete exceptions before choosing a major.
- [x] Preserve the November 2 host receipt: 19 historical importers/516 declarations,
  0 drift; images/upstream receipts are dated observations.
- [x] Reconcile current active scope: 18 manifests/522 declarations, 0 importer
  mismatches in the November 16 review. Legacy Web stays excluded.
- [x] Retain accepted Seaweed/go-jose digest, scan and compatibility receipts;
  no repeat vendor rebuild absent relevant changed inputs/advisory/proof need.

**Acceptance retained:** inventory identifies every selected owner/input,
compatibility decision and evidence limit. Later target refreshes and changed
cohort proofs belong to D5/D6/D8; D1 acceptance does not certify today's upstream
latest versions or final running images.
**Evidence:** `.ci-evidence/dependency-review/2026-11-02-{host,images,upstream}.json`;
November 16 report handoff and `webpack-explicit-peer/installed-review.json`
under the C1 evidence root below.

### D2 - Resolve dependency-audit attribution and shipping scope

**Status: ACCEPTED historical classifier/Joi checkpoint.**
Codex owns attribution/consumer tracing; Salar owns authorized future scans.
**Files:** `scripts/backend.mjs`, `scripts/backend.test.mjs`, root/in-scope
manifests/lock, `.github/workflows/ci.yml`, `docker-compose.release.yml`;
`docs/architecture/testing-and-health.md`.
**Dependency:** D1 inventory; changed graphs require their own later security review.

- [x] Classify findings using actual parent/consumer/shipping paths, separating
  runtime, tooling and excluded ownership; unknown/mixed attribution fails closed.
- [x] Retain the Joi18.3.1 fix, declared/installed identity review, classifier
  regressions and focused compatibility/type results for their recorded inputs.
- [x] Retain the November 3 raw accepted-audit summary:
  runtime=0/tooling=0/unresolved=0/deferredWeb=47. It is not a current-graph audit.
- [x] Preserve the historical full-workspace audit, including all severity levels
  and excluded Web findings; do not relabel them as safe or subtract them to
  manufacture active-scope clearance.

**Acceptance retained:** strict attribution and evidenced shipping boundaries.
Future security checks must scope attribution and output to the approved backend
paths. The dated backend advisory comparison and remaining owner decisions are
recorded in [D5](#maintenance-d5) and D6. D8/D12 retain final shipping review.
**Evidence:** `.ci-evidence/dependency-review/2026-11-03-d2-accepted-audit.json`;
report D2 acceptance; historical audit in `webpack-explicit-peer/`.

### D3 - Align the selected supported Node runtime

**Status: ACCEPTED host baseline; Linux/image/hosted proof remains D8/B5.**
**Purpose:** keep local tooling, CI and build/runtime images on a supported,
mutually compatible runtime without breaking native modules or development tools.
**Files:** `.node-version`, root/owner engines and Node types,
`docker/backend.Dockerfile`, `.github/workflows/ci.yml`,
`scripts/backend{,.test}.mjs`, `scripts/backend-dev{,.test}.mjs`,
README/Setup/Docker/dev instructions.
**Dependency:** D1 engine/native constraints and the fixed pnpm policy.

- [x] Select Node 24.22.2/pnpm 10.17.1; preserve the chosen engine policy and both
  Docker base/Corepack/CI/command assertions for later parity.
- [x] Retain actual bcrypt/Sharp/Prisma and compiled-import compatibility:
  12/12 native observations on the selected host baseline.
- [x] Retain preload/watch/process cleanup and shared producer/cache-restoration
  evidence; 91 tooling and 16 dev results are historical operator reports.
- [x] Keep host acceptance distinct from the still-unverified final Linux images
  and current hosted run; do not revive superseded Node 26 proposals.

**Acceptance retained:** actual native/import/dev behavior on the selected host
runtime; D8 must finish declared/local/CI/build/runtime agreement. Do not upgrade
pnpm or Node again just to repeat this task.
**Evidence:** `.ci-evidence/dependency-review/2026-11-03-d3-native.json`;
report D3 acceptance and the accepted build/dev workflow reports.

### D4 - Apply selected infrastructure maintenance patches

**Status: PARTIALLY COMPLETED; ClamAV obligation DEFERRED, not accepted.**
Codex reviews evidence/compatibility; Salar owns separately authorized runtime work.
**Files:** Compose/release configuration, `docker/{postgres,seaweedfs}/`,
release-image inventory, backend tooling/CI, Media scanner, shared config and
`scripts/security/clamav-maintenance*`.
**Dependency:** infrastructure support/digest/security evidence and D7 PG18 compatibility.

- [x] Preserve recorded PostgreSQL 18.6/gosu, Redis, pinned ClamAV 1.4.6 and
  SeaweedFS supply/compatibility observations; no automatic rebuild or rescan.
- [x] Preserve the demo-only daily 28145/October 6 decision, reduced coverage warning,
  cooldown/signature volume state and retained independent source work.
- [x] Prove private GitHub Release delivery and resumption with a synthetic
  asset on the workstation. The full digest matched after HTTP 206 resumed
  at byte 4,096. The downloader retries one interrupted transfer and records
  both attempts. Operator candidate verification has no default deadline.
- [ ] **DEFERRED production requirement:** after explicit reactivation, approve
  an authorized source of fresh signatures and verify GitHub delivery on the
  intended route. Prove the signed bundle through the existing offline
  verification and activation requirements before accepting maintenance.
- [ ] **DEFERRED verification:** prove current authenticated signatures, native
  validity, disk/loaded version agreement, daemon VERSION/PING, health and
  benign/EICAR controls on the approved installation.
- [ ] **DEFERRED design acceptance:** any offline/bootstrap/mode transition or
  activation/rollback path still needs its own approved design and applicable
  drain/crash/recovery proof; source preparation is not operational acceptance.
- [ ] Verify final infrastructure digest/version/security/persistence parity as
  part of D8's approved rollout, not a new scanner investigation here.

**Acceptance:** retained patch evidence plus actual required native controls for
the selected deployment. The demo exception cannot close production freshness.
An expired cooldown or old healthy observation grants no update authorization.
No immediate FreshClam/CDN/offline/import/startup task; preserve volumes/rollback.
**Evidence:** report D4/PG18 sections and
`.ci-evidence/dependency-review/d4-closeout/2026-11-10/closeout.json`.
[GitHub delivery and verifier review](reports/2026-10-31-b0-release-evidence.md#december-8-d4-github-release-delivery-and-verifier-deadline)

<a id="maintenance-d5"></a>

### D5 - Apply the selected compiler/test/lint compatibility cohort

**Accepted on the host as of 2026-11-23.** This section records the completed
checklist, detours and follow-up owners. The maintenance report holds the dated
attempts and evidence.

The backend scope is 18 projects (root, 11 apps and six shared packages).
The reviewed cohort uses Node 24.22.2, pnpm 10.17.1, TS 6.0.3,
Nest CLI 12.0.15, Schematics 12.0.13, Jest 30.5.2, ts-jest 29.4.15,
Prettier 3.10.1, concurrently 10.0.7 and webpack 5.112.2. Runtime Nest remains
11.2.5. The verified host lint cohort is ESLint 10.15.0 and typescript-eslint
8.73.0. The wanted lock SHA-256 at D5 closure was
`4f657403748aa11d09168436c227659c46f639b88b484c5e74ebacffa122358f`.
C1 command selection and the four-command host gate retain their accepted
baseline scope. Current installed checks match all 60 module paths and ten
constructors. The CLI update passed frozen completion and focused fixtures.
All ten actual `nest build` owners and five shared producers passed on the host.

#### D5 closure checklist

- [x] **1. Resolve the tooling findings through their owning dependencies.**
  Compatible wait-on, paired lint, form-data, diff, picomatch, Babel and Turbo
  changes passed the recorded host checks. The two remaining matcher records
  have upstream parent dispositions. SWC and checker bindings keep the existing
  alternate builder contract. [Parent dispositions](reports/2026-10-31-dependency-maintenance-execution.md#remaining-matcher-and-alternate-builder-paths)
- [x] **2. Finish the override decisions with D10.** Revalidated 10 active and
  nine inactive selectors. All 19 have a keep decision, owner and revisit
  condition. D10 owns stale dormant ranges and the `rimraf` executable gap.
  D6 retains runtime pins and their evidence requirements.
  [Override dispositions](reports/2026-10-31-dependency-maintenance-execution.md#all-19-override-dispositions)
- [x] **3. Prove the affected owners against the final tooling cohort.** The
  injected-cache fixture passed 1/1 and the actual source build passed 15/15
  with zero cache hits. The native Windows `nest start --watch` fixture
  compiled with zero errors. One Ctrl+C stopped the CLI, shell and compiled
  child, exit 0. The four controlled watch-hook cases retain their scope.
  [Owner build result](reports/2026-10-31-dependency-maintenance-execution.md#november23-d5-cache-and-owner-build-results)
  [Native watch result](reports/2026-10-31-dependency-maintenance-execution.md#november23-d5-host-cohort-closure)
- [x] **4. Reconcile final evidence and close D5.** The final check exited 0.
  All 18 importers and ten constructor identities passed. The scoped lock
  comparison reproduced the 17 retained virtual-store snapshot differences
  and separately confirmed the installed paths. The dated comparison moved
  from 54 to nine saved advisory matches. The two tooling findings have
  upstream dispositions. Runtime, image and tooling follow-ups retain their
  D6, D8 and D10 owners. [Final receipt](reports/2026-10-31-dependency-maintenance-execution.md#november23-d5-host-cohort-closure)

Codex owns tracing, routine edits and focused checks. Salar owns installs,
broad suites/builds and native operations. Follow the preparation checklist for
dependency changes. The dependency refreshes and both final D5 proof commands
are consumed. Resume with [D6](#maintenance-d6).

#### Advisory and owner evidence

The saved November 21 registry comparison matched 54 advisory records across
13 package names. Of those, 47 records across 10 names match versions reachable
only through development dependencies. Seven records have a production-declared
path. These counts describe version matches. Actual use and deployment reach
are separate questions. The evidence and full parent paths are in the report.

| D5 tooling package | Matched version(s) | Records | Parent or consumer |
| --- | --- | --- | --- |
| axios | 1.13.2 | 35 | root wait-on 9.0.3 |
| follow-redirects | 1.15.11 | 1 | Axios |
| lodash | 4.17.21 | 2 | wait-on 9.0.3 |
| form-data | 4.0.4 | 1 | Axios and Superagent test paths |
| @babel/core | 7.28.4 | 1 | Jest transforms and Istanbul |
| diff | 4.0.2 | 1 | ts-node 10.9.2 |
| picomatch | 2.3.1 | 2 | micromatch 4.0.8 and anymatch 3.1.3 |
| minimatch | 9.0.9, 10.2.6 | 1 | ESLint, typescript-estree, test-exclude, Glob and SWC CLI |
| glob | 10.5.0, 13.0.7 | 1 | test-exclude and Jest |
| turbo | 2.5.8 | 2 | root task runner |

The matcher work belongs to item 1. The installed ESLint/parser pair moves their
two matcher paths to 11.0.9. The optional native TypeScript peer is unbound.
CLI uses 11.0.9 and config-array keeps 11.0.8. The remaining 9.0.9 and 10.2.6
paths go through SWC CLI, test-exclude and Glob. The older 3.1.5 paths are
recorded in the parent inventory.
The D5 closure graph matched nine saved records, seven production-declared and
two tooling. The remaining tooling records are Glob and minimatch. The published
Jest, Istanbul/test-exclude and SWC CLI ranges stop before the patched releases.
The checker 9.2.0 still uses `node-abort-controller` and adds an affected
minimatch edge. Retain checker 9.1.0. The remaining [parent dispositions](reports/2026-10-31-dependency-maintenance-execution.md#remaining-matcher-and-alternate-builder-paths)
identify each upstream owner and revisit event. Linux Turbo execution stays D8.

| Carried work | Owner and scope |
| --- | --- |
| qs 6.14.0 and 6.16.1 | Five D5 matches and a separate applicable maintainer record were compared in D6. One installed 6.17.1 copy serves all 33 checked parent edges, with six in-process parser cases passed. [Accepted evidence](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-qs-host-acceptance) |
| js-yaml 5.2.3 (1 record) | Gateway resolves the reviewed 5.5.0 override. Four installed cases and 24/24 contract tests passed. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-swagger-host-acceptance) |
| effect 3.20.0 (1 record) | One installed Effect 3.22.5 copy serves the root and all nine Prisma owners. Frozen link and all 12 config cases passed. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-prisma-effect-host-acceptance) |
| Throttler 6.4.0 and 6.5.0 | Separate D6 maintainer advisory GHSA-5wh8-6fqf-738g. All ten host owners resolve 6.8.0 and the installed Gateway proof passed 19/19. D8 owns image parity. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-throttler-host-acceptance) |
| Smithy logger redaction | Media uses the SDK's default logger. Core 3.38.1 and types 4.19.0 passed the Media link, eight installed SDK cases, 32 unit tests and source types. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-media-smithy-host-acceptance) |
| Auth native Redis (8 cases) | Accepted under D6 on a verified disposable instance. Jest and fixture cleanup exited 0. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-d6-auth-redis-native-acceptance) |
| Packaging and release | D8 owns grouped image parity. D9–D12 and B0 retain documentation, tooling, retention, final security and release gates. |

The seven carried D5 version records have D6 host dispositions for
Express/qs, Swagger/js-yaml and Prisma config/Effect. D2 retains
attribution, D8 retains installed image parity, and D12 retains final
security sign-off.

#### Affected owner proofs

| Actual build consumers | Evidence or gap |
| --- | --- |
| User, Realm Auth, Tenant Authority, Settings, Media, Taxonomy, Product, Blog, Order and Gateway | Ten `nest build` paths passed under the patched CLI, each with an actual cache miss. |
| Auth | Direct `tsc -p tsconfig.build.json`. Its retained checks need review only if a relevant input changes. |
| Shared producers | Five real producer builds passed. The injected-cache fixture confirmed restore before consumer build. |
| All 11 app `start:dev` scripts | Call `nest start --watch`. The representative native Windows compile and one Ctrl+C passed. The custom `dev:watch` runner has separate compiled-process evidence. |

Seven standard Jest configs (User, Settings, Media, Taxonomy, Product, Blog and
Order) have live-service setup hooks. Auth's default selection includes Redis
and separate migration tests. Choose the actual unit config for focused work,
and check its hooks and inputs. The source check had 21 cached tasks. The 195
tooling tests, original User tests, client checks and prior owner proofs retain
the inputs recorded in their receipts. The report has the exact command map.

#### Detours and returns

These are changes in the workstream. The Git branch stayed
`agent/f2-quality-reproducibility` at the current checkout's recorded HEAD.

| Date | Why work branched off | Where it returned |
| --- | --- | --- |
| Nov 10–11 | D7 finished early for PG18 compatibility and D4 scanner investigation was parked. The first baseUrl edit preserved compiler resolution but changed runtime alias origins. | D5 resumed with the CommonJS preload and the bounded three-config cleanup. |
| Nov 11 | Glob 10 cancellation prototype stalled in the synchronous stream proof. | Returned to upstream tooling parents. Prototype remains blocked and unintegrated. |
| Nov 11–14 | The tooling-first cohort exposed matcher and compiler peer constraints. | Kept the supported TS 6 bridge and paired CLI, test and lint tooling. |
| Nov 14 | A Docker recovery query timed out before changes. A tooling-first Product candidate also exceeded the initial proof deadline. | Resumed source-only C1. Salar completed the existing Product unit suite (15/15, exit 0) before the tooling-first handoff. |
| Nov 14–16 | The webpack update exited 0 but left incompatible automatic CLI peers. | Explicit compatible webpack declarations for 11 owners resolved the peer gate. Returned to source, test and contract checks. |
| Nov 16 | Inventory discovery reached excluded apps and workspace tooling needed separate discovery approval. | Inventory-only graph and no-access regression passed. Pinned tool metadata discovery was allowed. Actual selection showed 21 intended tasks and zero Web tasks. |
| Nov 16–18 | Lint retries uncovered the User exception constructor split. The isolated proof stopped at a missing offline archive. Shared-lock discovery, the interrupted attempt and the inherited preload worker failure blocked later attempts. | Chose the coordinated guard and peer alignment. Retired temporary Web graph preservation gates. The approved frozen repair returned to the original User and four-command checks. |
| Nov 18 | Owner-specific lint failures stopped the original batch at several points. | Narrow owner fixes and layout-only autocorrection led to the completed four-command gate. |
| Nov 18 | Reviewed the Helmet stubs and reconciled two old follow-ups. | Accepted stub-only removal. Auth Redis data proof stayed under D6 and changed-owner build evidence stayed under D5. |
| Nov 18–21 | Nx/clone refresh first failed on unsupported pnpm update options. The corrected update exited 0 but left clone 1.3.0. | Nx retirement and the approved Jest-worker parent pin passed installed/frozen checks and 15 behavior cases. |
| Nov 21 | Existing backend containers were restarted. A separate publishing proposal was reviewed. | Returned to local D5 parent review. Publishing is held, and the existing-image restart is dated runtime evidence. |
| Nov 21 | CLI update hit the whole-operation cap and produced three additional in-range edges. The registry request needed exact payload approval. | Reviewed the three edges, completed the uncapped frozen run and focused checks, and compared the authorized advisory response. The four closure items tracked the return to tooling and owner proofs. |
| Nov 21–23 | Root wait-on refresh changed one unrelated Testing peer edge and stopped at the original guard. | Restored that edge, passed the original lock guard and verified frozen metadata. Pinned partial-install behavior ruled out the proposed in-place reconciliation. Returned to the lint cohort review. |

#### Completed D5 log

- **Nov 10–11 — Alias and config cleanup accepted.** Rebased inherited aliases
  using the existing CommonJS preload approach and completed the three-config
  baseUrl cleanup. Retained 30 fixture cases and the operator-reported Gateway
  OpenAPI check. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-11-bounded-baseurl-checkpoint---accepted)
- **Nov 11–16 — Installed the compatible tooling cohort.** TS 6 and CLI 12
  bridge, paired Jest/ESLint tooling, real test configs and webpack 5.112.2
  peers. Preserved CommonJS, alias/decorator behavior, Product injection and
  Gateway's lazy test imports. Removed the incompatible global Glob override
  and retained the scoped Glob 13 async result. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november16-explicit-webpack-installed-verification---peer-gate-passed)
- **Nov 16 — Saved semantic, contract and client passes.** Source 21 cached
  tasks exit 0, test types 15 projects and 231 files with zero errors,
  preflight four suites and 24 tests, client build and 50 tests plus browser
  and React Native checks. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november16-sourcetestpreflight-and-client-platform-receipt-reconciliation)
- **Nov 16–18 — Corrected shared and owner lint failures.** Kept exact rule and
  behavior assertions through the migration-artifacts (3 tests) and grpc-auth
  (62 tests) changes and the Realm/Clients, User/Authority, Auth,
  Blog/Taxonomy, Product/Order and Media fixes. Owner types, focused tests
  and checked emit comparisons are in the dated reports. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-18-d5c1-four-command-functional-gate-verified)
- **Nov 16 — Fixed discovery and verified task eligibility.** The backend
  inventory controls app manifest reads. The excluded-access regression
  and all graph assertions remain. Graph/planner/packaging passed six cases.
  The actual wrapper and launcher selected 21 backend/shared tasks and zero
  Web tasks. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-16-approved-automatic-discovery---operator-preparation)
- **Nov 17 — Replaced the stopped isolated peer approach.** The control install
  lacked an offline archive. The coordinated policy and guard-first alternative
  replaced it. Interrupted, Web-boundary and worker attempts remain in the
  report. Salar retired the temporary Web graph preservation requirement.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-17-backend-only-continuation---web-gates-retired)
- **Nov 18 — Accepted the C1 dependency identity fix.** Frozen repair exit 0.
  grpc-auth, Auth and Gateway use ioredis 5.11.1 within the retained ^5.9.2
  ranges. grpc-auth retains its framework peer and the reviewed development
  dependency. The installed guard verified 60 shared module identities and all
  ten identical RpcException constructors. Original User tests passed 6/6.
  Eight type projects, scoped lint and 34 focused consumer tests exit 0.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-18-frozen-repair-result---installed-identity-and-user-regression)
- **Nov 18 — Accepted the original four-command host gate.** Operator 9e408929
  finished 16 layout-only passes and all four commands with exit 0. Lint
  finished 21/21 tasks with 18 cached and 1,071 warnings. Tooling 168, dev 16
  and graph 11 total 195 passing tests and zero skips. The 231 checked input
  hashes matched. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-18-d5c1-four-command-functional-gate-verified)
- **Nov 18 — Accepted Helmet stub cleanup.** Removed three empty
  `@types/helmet` dev entries. Runtime Helmet 8.1.0 remains active in five
  consumers with one runtime/type copy. Candidate types (10 projects),
  HTTP-policy (18 tests), lock/link checks and frozen metadata passed.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#helmet-stub-cleanup-accepted---frozen-result-reviewed)
- **Nov 18 — Assigned follow-up evidence to its owners.** Inspected the actual
  test selections and hooks. Auth Redis remains pending under D6. Required
  changed-owner proofs stay in D5, and image parity stays in D8.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-18-scope-check---c1-follow-ups-d6-redis-and-owner-proofs)
- **Nov 18–21 — Recorded retained tooling policies.** TS 6.0.3 fits the
  installed ts-jest/parser ranges. All 11 Nest selectors use tsc. SWC's
  optional helper is absent from the backend lock. The build script policy is
  retained. The specific deepmerge advisory was withdrawn, so its existing
  parent paths retain 4.3.1. Kept upstream ownership of the remaining tooling
  findings. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-18-d5-remainder---swc-disposition-and-narrow-tooling-proposal)
- **Nov 21 — Accepted Nx removal and clone refresh.** Removed the unused root
  Nx declaration and 57 exclusive backend snapshots. Jest-worker 30.5.1 uses
  the approved parent-specific clone 1.4.0 pin. All five operator stages
  exited 0 with frozen lock unchanged. Verified 13 Jest owners, one physical
  copy and 15 process/thread/value tests. Revisit the pin when the parent changes.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november-21-nx-and-clone-host-acceptance---backend-publication-scope-review)
- **Nov 21 — Verified CLI frozen completion and focused compatibility.** Run
  b235b72e passed all four stages on 18 projects in 41.1s with zero downloads
  and unchanged lock. CLI 12.0.15, minimatch 11.0.9 and the reviewed ancillary
  edges passed. Compiler 4, controlled watch 4 and schema/source-map 9 total
  17 passing cases. All 11 configured builder selectors returned tsc.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#frozen-completion-and-local-functional-results---november21)
- **Nov 21 — Completed the approved advisory comparison.** HTTP 200 and
  comparison exit 0. Baseline 55 to current 54 records. Zero new matches
  or affected-version pairs. One Ajv match removed. The remaining records
  are tracked above. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#explicitly-authorized-registry-comparison---november21)
- **Nov 21 — Reconciled the D5 checkpoint.** Verified the current 18-project,
  1,144-snapshot lock and mapped all 85 old entries. The 80 checked entries
  are retained as grouped history. The five open entries map to the four
  remaining groups and the recorded D6 ownership above.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november21-d5-reconciliation---single-source-of-truth)
- **Nov 23 — Verified the wait-on host repair.** Restored the exact previously
  generated Testing peer edge. Original lock guard and isolated 18-manifest
  frozen metadata check passed with exit 0. Installed wait-on 9.5.1, TCP 3/3,
  C1 60 paths/10 constructors and original User 6/6 passed. The saved November
  21 comparison drops 38 of 54 advisory matches. Six stored metadata edges
  remain recorded separately from verified links. The consumed refresh stays
  closed. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-wait-on-wanted-lock-repair-and-frozen-metadata-proof)
- **Nov 23 — Verified the paired lint cohort.** Frozen link and all four
  supporting operator stages exited 0. All 18 project resolutions report
  ESLint 10.15.0 and typescript-eslint 8.73.0. C1 kept 60 matching module paths
  and ten constructors. Five focused checks passed with zero errors and
  warnings. The two lint parents resolve minimatch 11.0.9. Remaining matcher
  paths stay in item 1. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-paired-lint-accepted-and-form-data-attribution)
- **Nov 23 — Accepted form-data 4.0.6 on the host.** The four-project frozen
  link exited 0 in 5.7 seconds with zero downloads and the wanted hash intact.
  All seven paths and wait-on resolve one physical copy. The multipart fixture
  and installed policy exited 0, with 60 matching modules and ten constructors.
  The lock comparison attributes one fewer saved advisory record to the
  wanted backend graph. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-form-data-host-acceptance)
- **Nov 23 — Accepted diff 4.0.4 and picomatch 2.3.2 on the host.** The
  combined 13-project frozen link exited 0 in 5.6 seconds with zero downloads.
  The three installed parent checks and policy guard exited 0. The wanted hash
  stayed exact. Three additional saved matches drop out. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-diff-and-picomatch-host-acceptance)
- **Nov 23 — Accepted Babel 7.29.13 on the host.** Frozen link exited 0 in
  15.6 seconds after the seven reviewed downloads. All 26 installed bindings
  share one core copy. Three transform and coverage cases, the original User
  6/6 and installed policy passed. One more saved match drops out.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-babel-7-host-acceptance)
- **Nov 23 — Accepted Turbo 2.9.14 on the host.** Root-only link exited 0 in
  26.7 seconds with the lock intact. The installed Windows launcher and binary
  match the reviewed archives. Managed plans, prune and dependency policy exited
  0. The saved match count falls by two. [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-turbo-2914-host-acceptance)

- **Nov 23 — Accepted the named cache and real owner build proofs.** The cache
  fixture passed 1/1. The ten Nest apps and five shared producers all built
  from cache misses, exit 0. All 96 inputs matched and post-build policy
  confirmed 60 module paths and ten constructors.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-d5-cache-and-owner-build-results)
- **Nov 23 — Accepted native Windows watch and closed D5.** The watched
  fixture compiled, received one Ctrl+C and exited with its parent processes.
  The final lock and installed-policy review exited 0. The saved advisory
  comparison retained two tooling and seven production-declared matches.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#november23-d5-host-cohort-closure)

<a id="maintenance-d6"></a>

### D6 - Resolve the Nest/framework and runtime-library cohorts

**Status: ACCEPTED on the host. Nest 11.2.12 linked and verified.**
Codex owns paired consumer tracing/preparation; Salar owns broad/native proofs.
**Files:** root/in-scope app/shared manifests/lock, owner bootstrap/module/config/
health/worker files, `packages/config/src/`, `packages/grpc-auth/src/`,
Gateway DTO/OpenAPI tests, Media storage/processing and Product/Order consumers.
**Purpose:** compatible supported runtime packages must agree across the actual
auth, transport, validation, lifecycle and storage boundaries. CLI 12 is tooling;
it does not mean runtime Nest 12 has been migrated or accepted.

- [x] Complete the carried native Redis data proof for
  `apps/auth-service/test/redis/auth-redis.service.spec.ts`. The actual test
  connection verified the disposable Redis 7.4.12 run ID before any flush.
  Jest passed all eight cases against the owned DB15 over an ephemeral
  loopback port, exit 0. Verified removal of the same container, exit 0.
  The named command is consumed.
  [Accepted result](reports/2026-10-31-dependency-maintenance-execution.md#november23-d6-auth-redis-native-acceptance)
- [x] Review Config and JWT within the installed Nest framework family.
  One Config 4.0.4 copy serves 13 direct owners, and one JWT 11.0.2
  copy serves three. Auth passed its 23 original tests and the in-process
  proof of the real Config and JWT registration. Retain these major lines.
  [Framework review](reports/2026-10-31-dependency-maintenance-execution.md#november25-d6-framework-compatibility-review)
- [x] Accept the five-package Nest 11.2.12 update on the linked host.
  All seven operator stages exited 0. The fresh review verified 63
  direct framework edges, 1,136 archive files, 10 matching constructors
  and 60 module paths. Both injected Config copies resolve 11.2.12.
  The installed specs passed 85/85, including User 6/6 and preflight
  24/24. The command is consumed.
  [Linked host acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november25-d6-nest-11212-linked-host-acceptance)
- [x] Review the other non-Web runtime cohorts. Retain the proved S3
  client/presigner pair, Redis client contexts and Express/validation/
  Joi/Helmet versions with their owner types as reviewed below.
  [Retained runtime versions](reports/2026-10-31-dependency-maintenance-execution.md#november25-d6-retained-runtime-versions)
- [x] Recheck installed edges and dated upstream fixes for the selected
  cohorts. Record retained version decisions and revisit triggers.
- [x] Trace the affected auth, transport, validation, OpenAPI/codegen,
  configuration and Media SDK callers. Carry forward earlier lifecycle,
  native and commerce evidence within its recorded boundaries.
- [x] Record host dispositions for the seven version records carried
  from the dated [D5 advisory register](#advisory-and-owner-evidence).
  The qs, Swagger and Prisma config checks below cover those paths.
  D10 retains scoped override ownership and D12 retains final security
  sign-off. The separate Throttler proof is recorded above.
- [x] Accept qs 6.17.1 for the host parser and serializer slice. The frozen
  link passed across 15 projects, exit 0. All 33 edges resolve one copy and
  six in-process cases passed. The wanted lock and consumed command receipt
  are sealed. The stored pnpm lock retains three older references after the
  filtered link. Live Gateway HTTP is deferred for this pass.
  [qs accepted evidence](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-qs-host-acceptance)
- [x] Accept Gateway's scoped js-yaml 5.5.0 update on the host. The
  one-project link and all eight stages exited 0. Four installed checks
  matched, including the exact OpenAPI JSON. Contract preflight exited 0
  with four suites and 24/24 tests. Live Gateway HTTP stays deferred.
  [Swagger host acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-swagger-host-acceptance)
- [x] Accept Effect 3.22.5 through the existing Prisma config override.
  All eight frozen-link and installed check stages exited 0. Ten projects
  resolve one copy with Prisma CLI/config 7.10.1. All 12 installed config
  cases and 363 file comparisons passed. D8 retains image parity.
  [Prisma Effect host acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-prisma-effect-host-acceptance)
- [x] Accept the scoped Media Smithy fix. All seven link stages
  exited 0. The 41 parent paths resolve one core 3.38.1 and one types
  4.19.0 copy, with eight installed SDK cases passed. Media unit checks
  passed 32/32 and source types exited 0. The SDK pair is aligned at
  3.1106.0. The inactive XML override retains D10 ownership.
  [Media Smithy host acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-media-smithy-host-acceptance)
- [x] Accept the scoped protobufjs 7.6.6 parser refresh. All eight link
  stages, nine installed schemas, 171 RPCs and 15 round-trips passed.
  The four linked preflight suites passed 24/24, exit 0. Native
  code generation is a separate review.
  [Protobufjs host acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-protobufjs-host-acceptance)
- [x] Accept the 15-project gRPC JS 1.14.7 frozen link and linked
  preflight. Frozen link exited 0. The original post-link guard reused
  stale module resolutions and exited 1. Fresh-process verification
  exited 0 with ten matching constructors, 60 module paths, 37 indirect
  bindings and all six transport cases passed. Four preflight suites
  passed 24/24, exit 0. The original command is consumed.
  [gRPC host acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november24-d6-grpc-js-host-acceptance)
- [x] Review protoc, ts-proto and the exported protobuf runtime as a
  generator cohort. Use the accepted D5 owner build as the native
  baseline and compare candidate-generated inventory, types and wire
  behavior before promotion. All three native cases and the D5 parity
  check exited 0. All generated type checks, four consumer projects,
  15 wire cases and 182 default codecs passed. The compiler change
  affected only version comments when the plugin was held constant.
  [Native generator acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november25-d6-native-protobuf-comparison-accepted)
- [x] Accept protoc 36.2.0, ts-proto 2.23.9 and Buf 2.17.0 on the
  linked host. All 11 recovery stages exited 0 after the initial
  registry reset. All 16 promoted lock edges agree, and 13 consumers
  resolve one injected Protos copy. The build matched ten generated
  and 22 compiled files. The 171 RPC paths, 15 wire cases and 182
  codec registrations passed. Linked preflight passed 24/24, exit 0.
  The recovery command is consumed. D10 owns the launcher warning.
  [Linked protobuf acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november25-d6-linked-protobuf-host-acceptance)
- [x] Apply the reviewed compatible patches and record the remaining
  version dispositions. Runtime major and architecture decisions retain
  their separate review gates.
- [x] Verify the installed codec, auth, validation and OpenAPI behavior.
  The linked framework check passed 11 suites and 85 tests, and the
  no-emit test type check passed 15 projects and 231 files, exit 0.
- [x] Record the operator-owned offline links, Protos build and scoped
  native Redis result. D8 owns grouped image builds and packaged
  parity. SQL, Media, commerce and F4 retain their recorded scopes.

**Acceptance:** selected runtime families are declared/installed compatible and
their affected behavior passes; unresolved required findings or retained older
versions have concrete approved dispositions, owners and revisit triggers.
The D8 local image proof separately verifies packaged runtime and artifact
parity for the selected cohort.

<a id="maintenance-d7"></a>

### D7 - Resolve Prisma maintenance independently

**Status: ACCEPTED source/installed host/native PG18 cohort across 9 owners.**
**Owners:** Product, Order, Media, Taxonomy, Settings, Blog, User, Realm Auth,
Tenant Authority and root tooling. Dormant-owner compatibility is not F4 activation.
**Files:** root/nine-owner Prisma manifests, configs/schemas/generators/seeds,
Prisma services/options/import paths, `scripts/backend.mjs`, `scripts/db/`,
`packages/migration-artifacts/`, Docker/watch/recovery consumers.
**Dependency resolved:** PG18 RESTRICT mapping required the selected client/adapter.

- [x] Match CLI/client/adapter/config/generation inputs at 7.10.1, with intended
  model/contract preservation, CJS generated paths and seed lifecycle compatibility.
- [x] Verify actual PG18 mappings/owner behavior, including expected
  RESTRICT23001 -> P2003/409 dependent-delete behavior, invalid-child SQLSTATE23503,
  valid controls, reads/precision/dates, transaction rollback and owner constraints.
- [x] Verify clean/populated deployment, idempotent seed/migration reruns,
  relevant stock/replay/recovery consumers and pool/owned-database cleanup.
- [x] Retain source/spec/tools types, typed lint, focused units and actual SQL/
  CLI evidence. Do not repeat completed installation/native proofs without an
  affected input or relevant failure.

**Acceptance retained:** all nine owners' host/native contracts.
Eight raw installed native JSONs explicitly record success/cleaned; Media final
installed clean/upgrade acceptance and Tenant clean-CLI numeric exit have
operator provenance. D8 separately verified the nine in-image client/adapter
bindings. Retain the origin of each result when reconciling release evidence.
**Evidence:** `.ci-evidence/dependency-review/d7-prisma/` and report D7 final
acceptance/owner receipts; concise provenance remains in the verified checkpoint.

<a id="maintenance-d8"></a>

### D8 - Reconcile installed and packaged dependency cohorts

**CLOSED LOCAL PACKAGING.** Live and release proofs remain open under B0.
**Files:** lock, `docker/backend.Dockerfile`, `docker-bake.hcl`,
`scripts/docker/backend-build-graph{,.test}.mjs`,
`scripts/docker/verify-runtime-imports.mjs`, backend/dev tooling,
`.github/backend-cache.hcl`, CI workflows and `turbo.json`.
**Dependency:** stable approved source cohorts, required audits/preparation,
D3/D4/D7 recorded constraints and eligible backend-only tooling.

- [x] Correct production metadata scope and exclude legacy Web from
  the backend context. Frozen metadata passed for 16 selected projects.
- [x] Accept the named copy-only BuildKit proof for all 59 local COPY
  inputs, exit 0. Reviewed the saved receipt and its 29 input hashes.
- [x] Seal the reviewed 612-file source snapshot, wanted lock, Node base pins
  and 11-target Bake plan. Pinned Turbo/pnpm verified 17 pruned projects
  and nine Prisma owners. Packaged artifact and vendor digest checks follow.
- [x] Prepare one local image run with a version check before any build.
  All selected exports use one graph scope, sequential execution and warm
  layers. It records before/after image IDs and direct runtime versions.
  [Proof and command](reports/2026-10-31-dependency-maintenance-execution.md#november25-d8-copy-acceptance-and-grouped-image-proof)
- [x] Observe the 11 local tags and retain their IDs. The initial build
  stopped at User's frozen fetch, exit 1, before image export. Restore
  the Config directory record in the generated lock and verify both
  dependency partitions with pinned tools. Six focused checks passed.
  [Failure and repair](reports/2026-10-31-dependency-maintenance-execution.md#november25-d8-frozen-fetch-failure-and-repair)
- [x] Accept the native cache-only graph-deps proof, exit 0. The full
  selection completed frozen fetch and the 17-project offline install
  on Linux under pnpm 10.17.1.
- [x] Verify shared producer compilation, injected dependency synchronization,
  cache restoration and changed/unrelated-source isolation using the pinned
  graph checks and actual exports. Ten exports reused the compiler layer.
  The image proof matched the compiled outputs of five shared packages.
- [x] Accept the grouped image build, exit 0. Export and inspected IDs match
  for all 11 targets. Node v24.22.2 and 160 direct runtime versions matched.
  Linux generated nine Prisma clients and passed the build's import gates.
- [x] Accept packaged runtime parity, exit 0. Eleven pinned image IDs
  passed 2,080 artifact hashes, 132 package bindings, 60 framework paths,
  ten constructors, nine Prisma clients/options, two bcrypt checks and
  Sharp font rendering. [Parity acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november28-d8-packaged-runtime-acceptance-and-image-security)
- [x] Review the fresh Trivy scan of all eleven local image IDs, exit 1.
  The reports repeat seven fixable Debian records across three advisories
  and 34 unfixed Debian records per image.
- [x] Accept the User image pilot, exit 0. All seven Debian fixes are
  installed and 124 artifact hashes match. Trivy reports zero blockers
  and 34 unfixed Debian findings under the existing policy.
- [x] Review the partial OS rollout, exit 1. Ten exports completed.
  BuildKit's Gateway frontend closed before export.
- [x] Review the first recovery attempt, exit 1. Docker returned HTTP 500
  on the User tag lookup. The repeated invocation exited 1 at the
  evidence directory guard. Both stopped before any Gateway build.
- [x] Verify the restored Docker image lookup, exit 0. Inspected IDs match
  all ten saved exports and the prior Gateway ID. The native Bake print
  and endpoint check also passed, exit 0.
- [x] Accept the Gateway-only recovery, exit 0. The new Gateway export and
  the ten retained exports passed eleven runtime probes, 2,080 hashes,
  160 direct version checks and the seven Debian package floors. All
  eleven Trivy scans passed with zero blockers and 374 repeated unfixed
  Debian records across the images.
  [Patched local image acceptance](reports/2026-10-31-dependency-maintenance-execution.md#november28-d8-patched-local-image-acceptance)
- [x] Complete the backend-only production dependency audit, exit 0.
  The 413 reachable lock snapshots match the image's wanted lock. The 409
  resolved package versions include 386 eligible on Linux/amd64 under
  the locked platform constraints. All were scanned, with zero high or
  critical findings and owner paths retained.
  [Production audit](reports/2026-10-31-dependency-maintenance-execution.md#november28-d8-backend-production-dependency-audit)
- [x] Record the release handoff. B1/B2 own scoped startup, dependency
  readiness and only the missing or invalidated live feature proofs. B3
  owns clean-machine Seaweed/bootstrap evidence. B4 owns rollback inputs,
  image archives and data recovery. B5 owns current hosted selection and
  security gates. Preserve D4's demo-only limit.
  [D8 closeout](reports/2026-10-31-dependency-maintenance-execution.md#november28-d8-local-closeout-and-release-handoff)

**Acceptance:** the eleven local tags, packaged dependency graph, runtime
imports and security results match the verified inputs. Reuse the saved
graph/cache and runtime evidence for these IDs. B0 owns live readiness,
archive recovery and hosted acceptance.

<a id="maintenance-d9"></a>

### D9 - Reconcile canonical documentation and navigation

**ACCEPTED CANONICAL DOCUMENTATION.** The reviewed entrypoints and affected
notes match current source and the dated results.
**Files:** docs index, README/Setup, AI_CONTEXT/current-focus/adopted roadmap,
service/package/architecture notes and existing dated reports.
**Owner/dependency:** Codex reconciles docs against current code and saved
proofs. Salar retains operator-owned runs and decisions about architecture.

- [x] Inventory current claims and links across 38 in-scope documents.
  Record future vision, dated acceptance and open live proofs.
- [x] Keep phase order in TODO-ALTERNATIVE, actionable execution/acceptance here,
  current behavior in service/package/runbooks and full receipts in dated reports.
  Preserve the original TODO as historical comparison.
- [x] Correct Web-inclusive setup examples, outdated runtime status and
  unsupported admin assumptions. Retain the D4, F4 and B0 boundaries.
- [x] Link nine Prisma owner notes to D7/D8 evidence. Preserve migration and
  rollback history and summarize the active state in this ledger.
- [x] Repair the roadmap's D8 bookmark and retain the older Setup and Seaweed
  anchors. Check local links, documented commands and the eleven port rows.
- [x] Review the documentation diff. Preserve archived reports, Web notes
  and dormant design history. Track code and CI follow-ups in D10/B5.

[D9 verification](reports/2026-10-31-dependency-maintenance-execution.md#november28-d9-canonical-documentation-reconciliation)

<a id="maintenance-d10"></a>

### D10 - Reconcile tooling ownership and repository patterns

**Status: ACCEPTED local preparation.** Fresh hosted execution remains in B5.
**Files:** `scripts/`, root/in-scope commands, CI workflows, Docker COPY/build
inputs, backend/dev/build helpers, `turbo.json` and owner notes.
**Purpose:** each tool has an evidenced purpose, owner and entrypoint; consolidate
only where actual consumers justify it, preserving working mechanisms.

- [x] Inventory reviewed tools and trace package commands, imports, CI, Docker
  COPY inputs, dynamic inventories, tests and operator instructions before any
  proposed move/merge/removal. A missing text reference is not proof of dead code.
- [x] Scope both CI frozen installs and e2e dispatch to the backend inventory.
  Pinned selector proof matched 18 install projects. The native fixture
  dispatched all eight existing service suites after the build. The hosted
  lane uses those backend commands and keeps the legacy compatibility alias
  available separately.
  [CI selection proof](reports/2026-10-31-dependency-maintenance-execution.md#november30-d10-ci-workspace-scope)
- [x] Wire the scoped production graph into the existing dependency audit.
  A pinned native run captured exactly 17 importers and 409 production
  versions. The local clean, blocker and registry-failure cases each made
  one request and produced their expected exit.
- [x] Record the completed live scoped dependency audit. Exit 0 and zero
  blocking findings. B5 retains the fresh hosted workflow proof.
  [Live audit result](reports/2026-10-31-dependency-maintenance-execution.md#live-operator-audit-acceptance)
- [x] Replace the six unavailable `rimraf dist` calls with guarded Node
  cleanup. Gateway and packages api-client/clients/config/grpc-auth/protos
  each passed the pinned pnpm launch in a disposable workspace.
  [Owned cleanup proof](reports/2026-10-31-dependency-maintenance-execution.md#november30-d10-owned-dist-cleanup-commands)
- [x] Correct the Windows Protos launch. The replacement uses the installed
  compiler's declared Node entry and the existing plugin shim. The
  spaced-path fixture generated ten byte-identical files and
  `pnpm proto:check` exited 0.
  [Windows launcher proof](reports/2026-10-31-dependency-maintenance-execution.md#november30-d10-windows-protos-launcher)
- [x] Verify the cleanup owner boundary. Tests reject path arguments,
  foreign owners, file targets and top-level output junctions. An outside
  destination linked from inside a fixture `dist` remained intact.
- [x] Complete Nx caller/config review and host retirement. The unused root dev
  declaration was removed and the backend lock/installed result was accepted in
  the [D5 completed log](#completed-d5-log). Retain the ignored-build entry, inert
  Docker exclusion and unrelated Redis NX usage.
- [x] Record legacy override purpose, active edges and decisions with D5.
  [Evidence](reports/2026-10-31-dependency-maintenance-execution.md#all-19-override-dispositions)
- [x] Retain the dormant `fstream`, `inflight` and `rimraf` policies. Their
  resolved package counts are zero. Revisit a returning parent with its
  D6 compatibility owner.
- [x] Retain Auth toolchain ownership. The fourteen named config consumers
  and installed module resolution were checked, exit 0.
- [x] Retain active verifiers, seed/reset tools, recovery and contract-generation
  entrypoints. Their caller and execution boundaries are recorded.
  [Local dispositions](reports/2026-10-31-dependency-maintenance-execution.md#local-tooling-dispositions)

**Acceptance:** reviewed tools/candidates have caller-backed keep/fix/remove
dispositions, confirmed executable gaps have safe reproducible resolutions and
eligible CI/dev/build commands retain their contracts. Actual removal needs
separate authorization and must not erase security obligations.

<a id="maintenance-d11"></a>

### D11 - Apply measured artifact and disk-retention cleanup

**Status: ACCEPTED scoped workspace cleanup.** The authorized cache
removal and verified remaining inventory are recorded.
**Files:** ignore rules, existing ignored evidence/security directories, root
logs/archives/generated outputs, Docker/cache inventories, build-cleanup report
and Docker runbook. Do not inspect private file contents.
**Owner/dependency:** Codex classifies authorized read-only measurements; Salar
owns approved heavy/destructive cleanup after callers/rollback needs are known.

- [x] Measure the scoped workspace artifacts. The complete metadata pass
  counted 46,767 files and 4,444,694,415 logical bytes with zero traversal
  errors. Docker engine usage remains a separate authorized measurement.
- [x] Record retention decisions, owners and reproduction rules. The two
  isolated D5 resolver cache children measured 645,612,309 logical bytes
  before removal.
  [Inventory and targets](reports/2026-10-31-dependency-maintenance-execution.md#november30-d11-workspace-artifact-inventory)
- [x] Record protection for raw receipts, private state, persistent data,
  migrations, fixtures, generated contracts and B4 recovery inputs.
  Both Seaweed archives, the dated Trivy cache and stopped MinIO retain
  their recovery or evidence holds.
- [x] Retain the approved 40 GiB BuildKit target and measured warm host caches.
- [x] Obtain and apply explicit approval for the two isolated D5 resolver
  cache children. Resolved paths and metadata were verified before removing
  the two exact cache directories, exit 0.
- [x] Record 645,612,309 logical bytes removed, a 649,236,480-byte increase
  in D: available space and 3,799,082,106 logical bytes remaining.
  The repeated scan and retained evidence checks passed.
  [Removal and verification](reports/2026-10-31-dependency-maintenance-execution.md#november30-d11-approved-d5-cache-removal)
- [x] Document future routine logs under existing ignored output folders.
  Retain accepted and meaningful failure logs with the owning receipts.

**Acceptance:** measured retention/disposition and authorized results are
reproducible, protected assets survive and real reclaimed/remnant sizes are
recorded. A plan or repository size estimate alone does not complete D11.

<a id="maintenance-d12"></a>

### D12 - Close the maintenance ledger

**Status: ACCEPTED local maintenance ledger reconciliation on December 5.**
**Files:** maintenance report, dependency assessment/realignment/build-cleanup
reports, current-focus and adopted roadmap. This is maintenance sign-off, not B0.
**Owners:** Codex reconciles evidence; Salar supplies pending operator results
and explicit decisions/publication authorization where required.

- [x] Map every selected in-scope cohort to its actual reviewed/prepared/
  installed/verified/deployed inputs and required acceptance result.
- [x] Record the accepted compatibility results, dated security proofs and
  explicit remaining dispositions. D4 production freshness, upstream matcher
  and merge follow-ups, and B5 fresh security execution retain their owners.
- [x] For retained older versions/TS6 bridge, record the concrete compatibility
  or replacement blocker, support/security evidence, owner and upgrade/revisit
  trigger. Age alone is neither a defect nor an indefinite exception.
- [x] Reconcile the 18 selected manifest/lock importers and installed bindings,
  eleven accepted image IDs and D10 workflow seal. Record ten changed D8 source
  inputs for B5 and retain the original proof provenance.
- [x] Confirm D9 canonical docs, D10 tooling dispositions and D11 measured
  retention/cleanup acceptance; preserve optional package/env redesign deferrals.
- [x] Keep D4 production freshness DEFERRED and disclose its exact demo-only
  limitation in B0 evidence. It is not production acceptance or an automatic
  scanner restart/update task.
- [x] Preserve excluded Web findings/replacement boundary and F4/cloud/new-admin
  deferrals. No new phase or feature is activated by maintenance completion.
- [x] Update this checklist and roadmap from actual final receipts and carry
  the remaining release obligations into B1–B6.

The [D12 receipt](reports/2026-10-31-dependency-maintenance-execution.md#december5-d12-maintenance-ledger-reconciliation)
records the input comparisons, support decisions and carried proofs. The
[B0 evidence ledger](reports/2026-10-31-b0-release-evidence.md) tracks current
startup, commerce, demo, recovery, packaged and hosted verification.


<a id="november-4-device-handoff"></a>
<a id="d2-entry-audit"></a>

Historical compatibility pointers: the November4 device handoff is superseded
by this checkpoint; no old operational command resumes automatically.
The [D2 entry audit](reports/2026-10-13-d2-entry-audit.md) remains historical.

## Evidence index and read-first context

- D5's [completed log](#completed-d5-log) links dated acceptance. The
  [maintenance report](reports/2026-10-31-dependency-maintenance-execution.md#november21-d5-reconciliation---single-source-of-truth)
  indexes the primary C1, Helmet, clone, CLI and advisory receipts and the
  full mapping from the previous checklist. Local ignored receipts may be
  unavailable on another device. Keep recorded provenance when they are absent.
- Historical C1 evidence root is
  `.ci-evidence/dependency-review/workspace-modernization/2026-11-11/inventory-d1e0378c-1076-4d64-b9fb-7e3f9b34e938/c1-compiler-2026-11-14-f32e70e0-64b3-4e01-a0d6-f8806cf8ac4e/`.
  It holds the webpack, source/types/contracts/client and narrow lint receipts.
- `.ci-evidence/dependency-review/d7-prisma/`: owner installed receipts;
  maintenance report's D7 final acceptance distinguishes raw versus operator evidence.
- `.ci-evidence/dependency-review/d4-closeout/2026-11-10/closeout.json`:
  DEFERRED, saved cooldown SHA/health, no current runtime verification.
- [Product D1 history](reports/2026-10-12-d1-exit-report.md),
  [Commerce D2 history](reports/2026-10-28-d2-exit-proof.md),
  [Media/Seaweed history](reports/2026-10-28-seaweedfs-transition.md),
  [build cleanup](ASAP-BUILD-CLEANUP.md). Do not repeat accepted unchanged work.

Read AGENTS.md, AI_CONTEXT.md, this file and the adopted TODO. Follow the
[mandatory preparation gate](testing/pre-suite-checklist.md) for the selected
boundary. Use the dated report to recover an older decision or a result.

## B - Reconcile backend ecommerce release B0

Record results in the [B0 evidence ledger](reports/2026-10-31-b0-release-evidence.md).
Feature history remains valid for the inputs actually tested.

- [x] **B1 - Reconcile the exact B0 requirement-to-evidence ledger.**
      Files: TODO-ALTERNATIVE.md B0 gate;
      docs/reports/2026-10-12-d1-exit-report.md;
      docs/reports/2026-10-28-d2-exit-proof.md;
      Media transition and maintenance execution reports.
      Complete when: each B0 row identifies source/image inputs, observed versus
      operator/hosted results and only missing/invalidated proofs. Keep accepted
      history; do not treat old CI as coverage of changed inputs.
      The Compose review covered the nine prior hash-label differences and
      matched the checked runtime fields. The scoped startup bound the verified
      B4 inputs and passed all six stages. The operator's eleven readiness
      responses and independent image/container verification are recorded.
      [Startup receipt](reports/2026-10-31-b0-release-evidence.md#december-5-b1-startup-acceptance)
      [D8 evidence and carryover](reports/2026-10-31-dependency-maintenance-execution.md#november28-d8-local-closeout-and-release-handoff)

- [x] **B2 - Verify the integrated Gateway-only commerce journey.**
      Files: packages/api-client/test/{d1-product-live,d1-variants-live,
      d1-references-live,d2-cart-live,d2-checkout-live,d2-checkout-recovery,
      d2-demo-payment-live,d2-order-cancellation-live,f3-live-flows}.mjs;
      root/client package scripts. Admin reads use d2-checkout-live.mjs
      with --admin-reads; payment/cancellation modes use the same entrypoint.
      Complete when: B1's necessary proofs cover admin publication, customer
      Cart/Checkout, immutable Order, permitted admin transition, exact stock,
      role/owner denial, replay and affected degraded-dependency recovery on the
      accepted images. Reuse unchanged proofs; prepare fixtures/health and
      preflight before broad handoff. Demo payment is not real settlement.
      Record readiness of the exact running image IDs and their backing
      dependencies before the live proof.
      The Orders run passed all six markers on the accepted B1 containers.
      The recovery run passed all four markers for scoped cache loss,
      Product outage and Order restart. All eleven accepted container/image
      identities and four backing providers were verified afterward.
      [Orders acceptance](reports/2026-10-31-b0-release-evidence.md#december-5-b2-orders-live-acceptance)
      [Checkout recovery acceptance](reports/2026-10-31-b0-release-evidence.md#december-5-b2-checkout-recovery-acceptance)

- [x] **B3 - Verify repeatable showcase and limits demo setup.**
      Files: scripts/demo/{run,gateway,runner,state,demo.test,commerce-catalog,
      commerce-runner,commerce-state,commerce.test}.mjs;
      docs/architecture/d2-demo-workflow.md; relevant Product/Order/Media seeders.
      Complete when: applicable profiles pass seed/verify/rerun/owned reset/
      recreate against final storage/contracts, preserving immutable Order history
      and unrelated data. Honor journal recovery, signed headers, current versions,
      configured shop currency and bounded rate-limit handling.
      Fresh clones do not inherit the ignored local storage/Compose settings.
      Verify prepared Seaweed selection/bootstrap in a clean environment before
      advertising a fresh release recipe; bare base Compose is retained MinIO
      rollback. Existing workspace health is not clean-machine setup evidence.
      Both showcase profiles verified and reran, exit 0. D1 retained its
      catalogue and D2 verified all seven existing Orders after refreshing
      its expired Cart. D2 limits seeded three Products and seven demo Orders,
      verified the exact free-line maximum and preserved both showcase
      journals. D1 limits verified 122 Products, 50 Media records and 71
      Taxonomies with the original showcase and both D2 journals intact.
      Both limits reruns passed. D1 kept its exact journal hash and D2
      refreshed the limits Cart with the same seven Orders. The isolated
      Seaweed bootstrap passed. The D2 limits reset/recreation retained
      seven original Orders and verified seven new ones. D1 reset covers
      the shared catalogue journal and needs a separate target. The
      isolated PostgreSQL restore found the original showcase. The
      isolated Seaweed restore matched both source images and eight
      approved derivatives. Both isolated Redis restores passed. The
      isolated scanner create exited 0. Definition staging exited 1 when
      the signed daily file reported 28202 instead of 28145. The
      disposable scanner is still in `created` state. The 28204
      acquisition exited 17 on CDN 403 and retained signed 28202 seed
      evidence. The December 8 local run verified all three signatures and
      hashes, exit 0. Scanner startup exited 1 on the inherited health check
      and the isolated container stopped cleanly, exit 0. The explicit IPv4
      probe passed native scanner startup, exit 0. The Media fixture scan
      exited 1 on the missing production update mode. The same-container
      recovery passed with production `offline` mode, exit 0. The three
      definition hashes matched, the packaged Media client scanned the
      fixture clean on ClamAV 1.4.6 daily 28202, and the isolated scanner
      stopped cleanly. The 27 original showcase entries and isolated
      Compose configuration passed preparation. Native selection stopped
      at Docker’s Linux engine with HTTP 500, exit 1. After Docker Desktop
      recovered, Salar’s selector passed every stage. Four working copies
      matched their sources, all 15 isolated services were healthy and
      Gateway verified the 27 showcase fixtures, exit 0. The final
      wrapper exited 1 on mount ordering. Independent preservation
      review matched all 19 protected containers and accepted the
      showcase, exit 0. On December 12 all seven same-container startup
      groups passed. The D1 reset retired the original 27 fixture IDs
      and seed verified their replacements, exit 0. The independent
      check matched the retained Order and unrelated catalogue rows,
      all 19 protected bindings and the three active journals, exit 0.
      Both recreated Media were ready and clean. The scanner stopped
      after the rehearsal attachment was removed.
      [Showcase rerun acceptance](reports/2026-10-31-b0-release-evidence.md#december-5-b3-showcase-rerun-acceptance)
      [D2 limits acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-d2-limits-seed-acceptance)
      [D1 limits acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-d1-limits-seed-acceptance)
      [Limits rerun acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-limits-rerun-acceptance)
      [Clean Seaweed acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-clean-seaweed-bootstrap-acceptance)
      [D2 limits recreation acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b3-d2-limits-recreation-acceptance)
      [D1 target preparation](reports/2026-10-31-b0-release-evidence.md#december-8-b3-isolated-backend-preparation)
      [D1 isolated startup handoff](reports/2026-10-31-b0-release-evidence.md#december-8-b3-isolated-startup-and-showcase-handoff)
      [D1 isolated showcase acceptance](reports/2026-10-31-b0-release-evidence.md#december-8-b3-isolated-showcase-result-review)
      [D1 reset and recreation handoff](reports/2026-10-31-b0-release-evidence.md#december-8-b3-d1-reset-and-recreation-preparation)
      [D1 reset and recreation acceptance](reports/2026-10-31-b0-release-evidence.md#december-12-b3-local-acceptance)

- [x] **B4 - Verify the final release-image recovery package.**
      Files: docker-compose.release.yml; deploy/.env.production.example;
      scripts/docker/release-image-inventory.mjs;
      scripts/docker/record-image-identities.mjs;
      scripts/docker/save-release-images.ps1;
      scripts/docker/load-release-images.ps1; scripts/backend.mjs;
      docs/docker-configs.md.
      Complete when: the backend/vendor archive round trip preserves exact image
      identities; release configuration and appropriate migration/backup/restore
      evidence match the final cohort, including objects and filer metadata.
      Establish a reloadable rollback source since the old app image lookups
      exited 1. The accepted D8 app archive verified all eleven indexes and
      131 blobs. The current PostgreSQL backup verified all ten dumps. Both
      Redis restore files and the Seaweed archive passed content verification.
      All ten PostgreSQL dumps restored and matched 78 public tables.
      Seaweed archive comparison passed across the eight filer manifest
      pairs, and the ten D1 object hashes matched. The isolated Redis
      restores verified three serving backend keys and the empty default
      Realm Auth snapshot. Both stopped. Local and release Compose
      selected all 15 expected images and the exact IDs matched, exit 0.
      Save, content verification, load and independent review exited 0.
      All 15 Linux/amd64 images and 186 blobs verified. All 15 image IDs
      matched before load, after load and at independent inspection.
      The local recovery receipt records two digest-only bindings for
      fresh-store use. B5 retains hosted and current packaged proof.
      [Archive verification](reports/2026-10-31-b0-release-evidence.md#december-5-app-archive-verification)
      [Backing storage verification](reports/2026-10-31-b0-release-evidence.md#december-5-backing-storage-verification)
      [PostgreSQL restore acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-isolated-postgresql-restore-acceptance)
      [Seaweed restore acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-isolated-seaweed-restore-acceptance)
      [Redis restore acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-isolated-redis-restore-acceptance)
      [B4 local acceptance](reports/2026-10-31-b0-release-evidence.md#december-7-b4-local-recovery-acceptance)

- [ ] **B5 - Validate the reviewed current snapshot in hosted CI.**
      Files: .github/workflows/ci.yml; .github/backend-cache.hcl;
      scripts/backend.test.mjs; scripts/docker/; scripts/backend-dev.test.mjs;
      root package scripts and all reviewed changed/new files.
      Complete when: a deliberately reviewed commit/publication has green
      applicable quality, contracts, native/live, security and image/archive jobs;
      record commit, run and image identities. Review generated artifacts,
      credentials and unrelated files before staging. Prior CI does not certify
      current local tooling; use publication authorization only where applicable.
      Verify the fresh scoped install and live dispatch on the hosted runner.
      Reuse D10's accepted local audit evidence and verify the same scoped
      gate in the hosted run.
      The December 12 local candidate contains 151 modified and twelve
      new files against live `main`. Its Web tree matches that base.
      Contract preflight, test types, scoped CI policy assertions, the
      previous Product lint regression and the changed-file secret
      scan passed. Hosted verification awaits the publication choice.
      The private GitHub Release transfer test passed on the development PC.
      Retain the prepared download and SHA-256 check for the first deployment
      target. Fresh-store image resolution is part of that deployment proof.
      Current hosted verification remains a first-release requirement.
      [Release transfer evidence](reports/2026-10-31-b0-release-evidence.md#december-7-private-github-release-transfer-test)

- [ ] **B6 - Close B0 and stop this checklist.**
      Files: the new B0 evidence report; TODO-ALTERNATIVE.md B0 checkboxes;
      docs/current-focus.md; docs/reports/2026-10-28-d2-exit-proof.md;
      docs/services/media-service.md; docs/services/order-service.md.
      Complete when: all B0 rows match actual results and explicit limits. Label
      default-site/single-realm and demo-payment only. Record F7/D3 as the next
      separately planned stage without starting admin work or claiming tenant,
      cloud or real-payment readiness.
