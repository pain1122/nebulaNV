# Realm Auth Service

Last reviewed: 2026-11-07

This owner's Prisma 7.10.1 host/native work is covered by
[D7 acceptance](../current-focus.md#maintenance-d7). D8 verified the local
image's packaged client and adapter. The preparation checkpoint below retains
the earlier owner evidence. [D8 closeout](../current-focus.md#maintenance-d8)

## Prisma 7 preparation (November 7)

Source adopts matching CLI/client/adapter-pg7.10.1, pg8.23.1 and dotenv17.2.3.
`prisma.config.ts` owns URL/shadow and the existing DEFAULT boundary seed command.
The CJS client generates into `src/generated/prisma` and compiles into dist;
the factory preserves explicit schema/pool/timeout settings and bounded defaults.
Lazy connection, exact sanitized error marker and disconnect remain unchanged.

All five CLI tools and four migration helpers use the updated client wiring.
Their policy bodies,13 models/enums, original migration and fixed deployments
remain unchanged. Spec/tools typed projects replace the default-project fallback;
deployment-isolation assertions remain intact. No paused F4 feature resumes.

Candidate generation/compilation/spec/tools types/strict lint and56 tests pass.
Actual PG18 DEFAULT/OPERATOR checks cover populated legacy preservation, seed/
rerun/conflict/readiness, concurrent operator staging/verify/rollback and shadow
generation guards, encrypted concurrent import/rerun/login/rollback/receipts.
Only owned synthetic data and ephemeral keys were used; artifacts/pools/two DBs
are cleaned. Root install succeeds; actual versions/lock/security, installed
source/spec/tools types/strict lint/56 tests and the same native controls pass.
Complete dual-deployment `pnpm db:verify:f4-r3-realm-auth-foundation` now passes;
Salar's transcript confirms both deployments and two-DB cleanup. No verification
DB remains. These results do not establish runtime image
acceptance or active Realm Auth token/session authority.

## Purpose

Realm Auth is the per-identity-realm durable authentication and session owner
selected by ADR-0014/0015. R3 runs it only as a non-authoritative shadow. Current
User-service still owns credentials, current Auth still owns sessions, Gateway
still uses the static application registry, and no Realm Auth token/session is
issued.

The same package is deployed with one fixed tuple. The deterministic default
realm and platform-operator realm use separate logical PostgreSQL databases,
NOINHERIT runtime roles, Redis endpoints, issuers, route references, and key
references. Environment validation rejects crossed tuples; request data cannot
select a database or realm.

## Durable Shadow Aggregate

The initial Prisma migration owns:

- RealmBoundary and purpose-separated RealmKeyRegistration references;
- RealmSubject, LoginIdentifier, LocalCredential, and ExternalIdentityLink;
- AuthSession, terminal LegacySessionBridge, and terminal RootSsoExchangeGrant;
- append-only AuthAuditEvent, AuthOutboxEvent, and idempotent migration
  manifest/record receipts.

Database checks enforce the frozen identifier normalization pairings, positive
generations, bounded reference shapes, hash formats, lifecycle timestamps,
same-realm relations, immutable identities/key ownership, and terminal state.
The singleton RealmBoundary fixes the realm and principal class for one database.
While it is `SHADOW`, triggers reject AuthSession writes and subject-generation
changes. That fence remains authoritative even if application code is called by
mistake.

`seed-shadow-boundary.ts` creates only the exact boundary and six non-secret key
references under a serializable advisory lock. An exact rerun is read-only;
partial or contradictory state fails. Key material is not tracked or created by
this seed.

## Placement And Current Limits

`realm-auth-service` is the default deployment in the root backend inventory.
`operator-realm-auth-service` reuses the image and is gated by Compose profile
`r3-shadow`. `realm-auth-db-init` creates both databases/roles without dropping
or rewriting them. Dedicated Redis containers are `realm-auth-default-redis`
and `realm-auth-operator-redis`.

The generic backend build/migration inventory covers the default database.
Maintenance backup/restore includes both Realm Auth databases and refuses to
run while either Realm Auth runtime is active. The dual-store disposable
foundation proof passed on 2026-09-09. Plain Compose startup does not apply
migrations or seed boundaries.

## R3 Migration Commands

The R3 path is CLI-only and has no HTTP or gRPC migration endpoint. User-service
exports bounded credentials, current Auth exports bounded active-family facts
from the UUID-only subject selection, and Realm Auth authenticates, decrypts,
validates, and imports the pair in one serializable transaction. The shared
artifact format uses HMAC-SHA256 for records/manifests and destination-bound
AES-256-GCM for the complete payload. Key IDs are UUIDv4 values; each secret is
exactly 32 bytes encoded as 43 unpadded base64url characters.

Use `db:verify:f4-r3-shadow-import` for the disposable proof. It generates
ephemeral keys and files, never prints them, verifies exact import/rerun/login
behavior, and cleans its two databases, Redis container, and artifact directory.
The first populated stateful run passed on 2026-09-09. The expanded completion
run additionally covers adversarial artifacts, missing legacy version evidence,
exact copied-graph reruns, immutable bridge key binding, and idempotent shadow
rollback with retained manifests/receipts; that run also passed on 2026-09-09.
The verifier now begins the valid import with two simultaneous clients and
requires one create plus one exact-current result through a bounded retry of
only Prisma's serialization-conflict code. That concurrent stateful run passed
on 2026-09-09.

No login, refresh, logout, session upgrade, federation, public API, or typed
business RPC exists in this service during R3. Those paths remain ordered behind
later receiver, barrier, and traffic gates.

## R4 Staged Operator Recovery

R4 adds one fixed `PLATFORM_OPERATOR` subject to the isolated operator database
with lifecycle `PROVISIONING`, credential/session generations of 1, and one
local bcrypt recovery credential. The command refuses any deployment other
than `REALM_AUTH_DEPLOYMENT=OPERATOR`. It accepts the password through standard
input, emits only a JSON status, and never creates a login identifier, session,
token, bridge, SSO grant, audit event, outbox event, or Authority grant.

The three package commands are `stage:r4-operator`,
`verify:r4-operator-recovery`, and `rollback:r4-operator`. Staging is
idempotent only when the complete stored subject, bcrypt parameters, revision,
password, and empty related state match. Offline verification compares the
credential without issuing anything. Rollback deletes only this fixed subject
and credential after exact no-use/no-session proof; a second rollback reports
`ALREADY_ABSENT`.

Use the root `pnpm db:verify:f4-r4-admin-split-staged` command for normal proof.
It supplies a disposable recovery secret, starts two simultaneous stage clients
and accepts only one create plus one exact-current result, verifies the
companion Authority constraint and customer-state preservation, and cleans both
temporary databases. Only Prisma's serializable-conflict code is retried, at
most three attempts. The clean proof passed on 2026-09-12. R5 receiver work must
precede any Realm Auth session or context writer.
