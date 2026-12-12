# NebulaNV Local Setup

Last updated: 2026-12-07

Use this file for the local toolchain and backend entrypoints. B3 verified
template-generated Seaweed settings and bootstrap with the accepted Seaweed
and Media images. [Local Dev And Docker Boot](docs/architecture/local-dev-and-docker-boot.md)
[Bootstrap proof](docs/reports/2026-10-31-b0-release-evidence.md#december-7-b3-clean-seaweed-bootstrap-acceptance)

## 1) Prerequisites

- Node.js `24.22.2` LTS, pinned in `.node-version` (compatible patch line: `>=24.22.2 <25`)
- pnpm `10.17.1`
- Docker Desktop on Windows, preferably with the WSL2 backend

On Windows with fnm installed, select the repository runtime for this shell and
enable the pinned package manager. This does not edit a PowerShell profile,
change fnm's default or replace the system Node installation:

```powershell
fnm install 24.22.2
fnm env --shell powershell | Out-String | Invoke-Expression
fnm use 24.22.2
corepack enable
corepack prepare pnpm@10.17.1 --activate
node --version
pnpm --version
```

Select `v24.22.2` and pnpm `10.17.1` in each native development shell. D3
verified Windows host/native tooling. D8 verified the packaged Linux runtime
on the eleven accepted images. B5 owns the current hosted run. [D8 closeout](docs/current-focus.md#maintenance-d8)

## 2) Install Dependencies

The `pnpm install:backend` entrypoint uses the frozen lock and selects root,
eleven backend apps and six shared packages. Use it for the reviewed
installation under the [preparation checklist](docs/testing/pre-suite-checklist.md).
The [D10 scope proof](docs/current-focus.md#maintenance-d10) records the
selection. B5 owns the fresh hosted install.

## 3) Environment Files

Create local env files from examples:

```powershell
pnpm backend:env
```

This inventory-backed command copies the root and inventory-owned backend runtime
examples only when their local `.env` files do not already exist. It never
overwrites existing local values.

Rules:

- Commit `.env.example` files.
- Never commit real `.env` files.
- Keep variable names consistent across root `.env`, service `.env`, Docker Compose, and tests.
- When a port changes, update `docs/architecture/local-dev-and-docker-boot.md` too.

## 4) Generate gRPC / Proto Clients

Normal backend source and Docker builds generate the ignored TypeScript
contracts automatically through `@nebula/protos`. Run the explicit command
when changing a `.proto` file or when you want to inspect the local output:

```powershell
pnpm -w proto:gen
```

Use the non-mutating check form to prove the pinned generator can produce the
complete expected contract inventory:

```powershell
pnpm -w proto:check
```

## 5) Start The Docker Backend

For the accepted D8 images, use the scoped startup and rollback work tracked
in [B1 and B4](docs/current-focus.md#b---reconcile-backend-ecommerce-release-b0).
Use the prepared [Seaweed selection](docker/seaweedfs/README.md) for the local
topology.

`pnpm backend:boot` is the complete provisioner for a prepared local test
environment. It initializes and migrates databases, applies base seeds, builds
the eleven Bake targets, starts Compose, checks readiness and runs the demo seed.
Use the [boot guide](docs/architecture/local-dev-and-docker-boot.md#docker-compose)
for its prerequisites and scope.

After a scoped startup, check the eleven readiness endpoints:

```powershell
pnpm backend:health
```

`pnpm backend:down` removes the Compose containers and retains named
volumes. Check the active recovery plan before using it on a prepared workspace.

## 6) Run Prisma Migrations

For schema work against an owned development database, use the inventory-backed
migration commands in repository order:

```powershell
pnpm prisma:migrate:dev
pnpm prisma:migrate:status
```

For a deployed/non-development database, use `pnpm prisma:migrate:deploy`
instead of `prisma:migrate:dev`. The root inventory and runner stop at the first
failed service.

## 7) Run Backend Locally

```powershell
pnpm dev:backend
```

This starts all backend services through root `package.json` scripts.

Some services wait for dependency gRPC ports before starting. If the terminal looks quiet for a bit, check `docs/architecture/local-dev-and-docker-boot.md` before assuming it is stuck.

Current local startup dependency idea:

```txt
auth-service first
settings/user/media wait for auth
taxonomy waits for auth + settings
blog/product wait for auth + settings + taxonomy
order waits for auth + settings + product
```

<a id="8-run-web"></a>

## 8) Legacy Web And Admin

The active maintenance scope excludes legacy Web. See the
[adopted roadmap](TODO-ALTERNATIVE.md) for the later F7/D3 planning boundary.

## 9) Verification

Targeted checks are better while cleaning one service:

```powershell
pnpm --filter @nebula/product-service build
pnpm --filter @nebula/product-service exec eslint "{src,apps,libs,test}/**/*.ts"
pnpm --filter @nebula/media-service build
pnpm --filter @nebula/auth-service build
```

Use the preparation checklist before the broad backend build. Run the
contract preflight for affected Gateway, RPC, OpenAPI and generated clients:

```powershell
pnpm test:preflight
pnpm build:backend
```

## 10) Useful Runtime Checks

Check if a gRPC port is open on Windows:

```powershell
netstat -ano | findstr :50052
netstat -ano | findstr :50053
```

Follow Docker logs for one service:

```powershell
docker compose logs -f product-service
```

## 11) Auth Ownership Boundary

- `auth-service` is the source of truth for identity, roles, token issue/refresh/revocation.
- Services should not trust caller-supplied identity fields as authenticated user identity.
- Effective caller identity comes from authenticated guard context.
- Storage policies are defense-in-depth and do not replace app-level authorization.
