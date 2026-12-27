# Nebula Docker Release Flow

This release path is for servers where you do not want Docker to build images or download npm dependencies.

The deployable package is:

- `docker-compose.release.yml`
- `deploy/.env.production`
- `deploy/nebula-images.tar`
- `scripts/db/init-multiple-dbs.sh`
- `scripts/db/ensure-tenant-authority-db.sh`
- `scripts/db/ensure-realm-auth-dbs.sh`

> Build-cleanup Segment 3 accepted on 2026-10-27: eleven backend images and five
> unique infrastructure references form the sixteen-image archive. Hosted boot,
> integration, image scans and the identity-preserving archive round trip pass.
> [Final receipt](../docs/reports/2026-10-27-build-cleanup-segment3-exit.md).
> Server delivery/deployment remains manual; rebuild after relevant source changes.

The [D8 closeout](../docs/current-focus.md#maintenance-d8) verifies the local
image IDs and production dependency audit dated November 28. B4 verifies the
archive with the intended release configuration. B5 owns the current hosted
lane. Run the prepared backend live proofs and scan the exact candidate images
before archiving them. [B0 evidence checklist](../docs/current-focus.md#b---reconcile-backend-ecommerce-release-b0)

## 1. Build Images On A Machine With Internet

From the repository root:

```powershell
.\scripts\docker\build-backend.ps1
```

This is the supported Docker Desktop build path. It validates Compose, derives
the backend targets from the root inventory, and runs the official Bake targets
sequentially so expensive shared dependency/runtime layers are reused. Use
`-Pull` to refresh base images or `-Clean` to invalidate the first target's
shared layers deliberately.

## 2. Save Images Into One Archive

```powershell
.\scripts\docker\save-release-images.ps1
```

Verify the complete list and repository-root resolution without writing a tar:

```powershell
.\scripts\docker\save-release-images.ps1 -WhatIf
```

This creates:

```text
deploy/nebula-images.tar
```

It includes:

- Eleven backend runtime images, including the default Realm Auth shadow and
  tenant-authority foundations. The optional operator shadow reuses its image.
- `nebulanv-vendor-postgres:18.6-gosu1.20-go1.26.10`, built/scanned using the
  [pinned PostgreSQL recipe](../docs/docker-configs.md#postgresql-18-vendor-image)
  before archiving.
- `redis:7.4.12-bookworm` (digest pinned in Compose)
- `minio/minio:latest`
- `minio/mc:latest`
- The digest-pinned Media scanner image selected by Compose.

The inventory is derived by `scripts/docker/release-image-inventory.mjs` from
actual Compose configuration, including profile images and the scanner override.
PostgreSQL 18 mounts fresh `pgdata18` at `/var/lib/postgresql`; its inherited
PGDATA is `/var/lib/postgresql/18/docker`. Do not reuse a PostgreSQL 17 cluster
without an explicit major-version migration. The local seeded demo is disposable;
this does not authorize discarding a future production database.
The published MinIO vendor cache supplies only its two vendor images; CI does
not publish the full backend release archive or deploy a server automatically.

## 3. Prepare Production Env

```powershell
Copy-Item deploy\.env.production.example deploy\.env.production
```

Edit `deploy/.env.production` and replace every `change-me-*` value with real secrets.

Authority requires `AUTHORITY_MEMBERSHIP_EPOCH_HMAC_KEY_ID` and
`AUTHORITY_MEMBERSHIP_EPOCH_HMAC_KEY` as well as its audit inputs. The template
names both; the secret must be at least 32 characters and its ID must satisfy the
existing Authority schema. Supply new deployment values deliberately. For an
existing deployment, preserve its current membership-epoch key ID/key; adding
missing Compose wiring is not a key-rotation operation.

Important: keep `deploy/.env.production` private. Commit only `deploy/.env.production.example`.

## 4. Copy Files To The Server

Copy these files/folders to the server:

```text
docker-compose.release.yml
deploy/.env.production
deploy/nebula-images.tar
scripts/db/init-multiple-dbs.sh
scripts/db/ensure-tenant-authority-db.sh
scripts/db/ensure-realm-auth-dbs.sh
```

Keep the same relative paths, or update the volume path in `docker-compose.release.yml`.

## 5. Load Images On The Server

```powershell
.\scripts\docker\load-release-images.ps1
```

Or directly:

```powershell
docker load -i deploy\nebula-images.tar
```

## 6. Start The Stack Without Building

```powershell
docker compose --env-file deploy\.env.production -f docker-compose.release.yml up -d --no-build
```

Check status:

```powershell
docker compose --env-file deploy\.env.production -f docker-compose.release.yml ps -a
```

## Notes

- `docker-compose.release.yml` has no `build:` blocks. It runs only preloaded images.
- Release publishes the gateway API and bundled MinIO data endpoint only;
  authority and other backend HTTP/gRPC, PostgreSQL, Redis, and MinIO console
  ports remain private.
- Replace the example HTTPS application origins and every placeholder secret
  before deployment.
- `GATEWAY_APPLICATION_REGISTRY_JSON` is required deployment configuration in
  F3. Public client IDs are not secrets; records must still be reviewed for
  exact origins, fixed tenant/site/channel mapping, enabled state, and profile.
  F4 replaces this static adapter with persistent authority rather than making
  client-supplied context trusted.
- The shared `prod-deps` stage installs production dependencies with eleven
  backend filters, `--ignore-scripts`, and `--frozen-lockfile`. Final
  images combine that dependency layer with the compiled runtime artifacts.
- Database data is stored in Docker volumes, not inside app images.
- `AUTHORITY_DB_RUNTIME_PASSWORD` provisions the dedicated non-superuser
  `nebula_authority_runtime` login on the first Postgres volume initialization.
  It is not the migration administrator password. Use a 32-128 character
  random value containing only letters, digits, `_`, and `-`; the same exact
  bytes are used for role provisioning and the Prisma URL.
- Migrations still need a proper deployment step. For now, run migrations deliberately before promoting a real production stack.
- If `POSTGRES_PASSWORD` contains URL-special characters, URL-encode it before
  using it in database URLs. Do not URL-encode
  `AUTHORITY_DB_RUNTIME_PASSWORD`; its contract is already URL-safe.
