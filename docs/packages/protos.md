# Protos Package

## Purpose

`@nebula/protos` is the shared gRPC contract package for NebulaNV.

It owns the `.proto` files that define service boundaries between backend services, plus generated TypeScript types used by NestJS gRPC controllers, clients, tests, and shared guards.

The linked D6 cohort resolved protoc 36.2.0, ts-proto 2.23.9 and
`@bufbuild/protobuf` 2.17.0. The owner build, generated-output comparison
and wire checks passed. D10 owns the Windows generator launcher review.
[D6 generator acceptance](../reports/2026-10-31-dependency-maintenance-execution.md#november25-d6-linked-protobuf-host-acceptance)

This package is contract-level only. It should not contain business logic, auth policy, database logic, or service implementation code.

## Location

Package root:

`packages/protos`

Important files:

- `packages/protos/*.proto`
- `packages/protos/generated/*.ts`
- `packages/protos/index.ts`
- `packages/protos/scripts/generate.mjs`
- `packages/protos/package.json`
- `packages/protos/turbo.json`
- `packages/protos/tsconfig.json`

## Proto Contracts

Current source proto files:

- `auth.proto`: AuthService registration, token issuing/validation, refresh,
  logout, and profile lookup.
- `user.proto`: UserService user lookup, profile update, and auth-facing user/hash methods.
- `settings.proto`: SettingsService string key-value reads, writes, and deletes.
- `taxonomy.proto`: TaxonomyService canonical taxonomy CRUD/list/get-by-slug.
- `media.proto`: MediaService media metadata, listing, deletion, presigned uploads, and finalize upload.
- `product.proto`: ProductService product CRUD, gallery, discount methods, and product taxonomy facade.
- `blog.proto`: BlogService post CRUD/list and blog taxonomy facade.
- `order.proto`: OrderService cart, checkout, order lookup/list, and status update.
- `tenant_authority.proto`: internal TenantAuthorityService registration,
  origin, target-scope, entitlement-reference, and actor/target authority
  resolution.

## Generated Output

Generated files live in:

`packages/protos/generated`

Current generated files include:

- `auth.ts`
- `user.ts`
- `settings.ts`
- `taxonomy.ts`
- `media.ts`
- `product.ts`
- `blog.ts`
- `order.ts`
- `typeRegistry.ts`

Generated files are ignored build artifacts and should not be hand-edited or
committed. The proto package build generates them before TypeScript
compilation, and the backend Docker build generates its own copy inside the
build stage rather than accepting host-generated output.

Regenerate with:

```powershell
pnpm proto:gen
```

Check that the pinned compiler and plugin can generate the complete expected
contract inventory without changing the working tree:

```powershell
pnpm proto:check
```

`proto:check` generates into an isolated temporary directory, verifies that
each source contract and `typeRegistry.ts` were produced, then removes the
temporary output. Unrelated working-tree changes do not affect it. The normal
package build separately generates the ignored output and compiles it, proving
that the generated TypeScript remains usable.

On Windows, generation uses the installed `protoc` package's declared Node
entrypoint and the existing ts-proto plugin shim. The launcher check generated
the same ten files in a path containing spaces. [D10 Windows launcher proof](../reports/2026-10-31-dependency-maintenance-execution.md#november30-d10-windows-protos-launcher)

## Public Exports

`packages/protos/index.ts` currently exports:

- `authv1`
- `userv1`
- `productv1`
- `settings`
- `blogv1`
- `taxonomy`
- `media`
- `orderv1`
- `tenantauthorityv1`
- `messageTypeRegistry`

## How Services Use This Package

There are two valid usage patterns.

### Raw Proto Path For gRPC Transport

Services and tests use `require.resolve("@nebula/protos/<name>.proto")` when configuring Nest gRPC transports or test clients.

Examples:

- Auth-service uses `auth.proto` and `user.proto`.
- User-service uses `user.proto` and `auth.proto`.
- Settings-service uses `settings.proto` and `auth.proto`.
- Product-service uses `product.proto`, `auth.proto`, `settings.proto`, and `taxonomy.proto`.
- Blog-service uses `blog.proto`, `auth.proto`, `settings.proto`, and `taxonomy.proto`.
- Taxonomy-service uses `taxonomy.proto`, `auth.proto`, and `settings.proto`.
- Media-service uses `media.proto` and `auth.proto`.
- Order-service uses `order.proto`, `auth.proto`, `product.proto`, and `settings.proto`.
- Tenant-authority-service uses `tenant_authority.proto`.

### Generated Types For Controllers And Guards

Service code imports generated namespaces from `@nebula/protos`.

Examples:

- `authv1` is used by auth-service and grpc-auth.
- `userv1` is used by auth-service and user-service.
- `settings` is used by settings-service.
- `taxonomy` is used by taxonomy-service.
- `media` is used by media-service.
- `productv1` is used by product-service.
- `blogv1` is used by blog-service.
- `orderv1` is used by order-service's gRPC controller boundary.

## Contract Change Checklist

When changing a proto contract:

1. Edit the source `.proto` file.
2. Run `pnpm proto:gen`.
3. Check generated output under `packages/protos/generated`.
4. Update `packages/protos/index.ts` if a new generated namespace should be public.
5. Update affected service controllers, clients, and tests.
6. Run the focused service tests first.
7. Run broader contract/e2e tests after the focused tests pass.

Backward-compatibility and deprecation rules live in `docs/architecture/api-and-proto-versioning.md`.

## Known Watch Points

- Do not hand-edit `packages/protos/generated`.
- Keep `protoc` and `ts-proto` owned and versioned by this package; do not add a
  second system or CI-only generator path.
- Do not treat proto fields as database truth; Prisma schemas still define persisted storage.
- User-service no longer exposes refresh-token persistence or a token-update
  RPC. Field number `5` and the name `refreshToken` remain reserved in both
  hash-bearing user responses so they cannot be reused accidentally.
- Keep proto contracts backward-aware because several services consume them directly.
