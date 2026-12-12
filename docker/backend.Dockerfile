# syntax=docker/dockerfile:1.7

ARG BACKEND_BUILD_PIPELINE=graph

FROM node:24.22.2-bookworm@sha256:e7add2a490bb17d97b485b8641bd88455fff7839ade0f5eba493c3508124d413 AS build-base
WORKDIR /app

ENV PNPM_HOME=/root/.local/share/pnpm
ENV COREPACK_HOME=/root/.cache/node/corepack
ENV PATH=$PNPM_HOME:$PATH

# Keep the prepared package manager in the build-base layer. A cache mount here
# hides Corepack's files from descendant stages and makes each stage download
# pnpm again before it can use the offline dependency store.
RUN set -eu; \
    corepack enable; \
    attempt=1; \
    until corepack prepare pnpm@10.17.1 --activate; do \
      if [ "$attempt" -ge 3 ]; then exit 1; fi; \
      attempt=$((attempt + 1)); \
      sleep 5; \
    done

# Keep dependency resolution independent from application source changes.
FROM build-base AS dependency-metadata
WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc ./

COPY apps/auth-service/package.json apps/auth-service/package.json
COPY apps/realm-auth-service/package.json apps/realm-auth-service/package.json
COPY apps/tenant-authority-service/package.json apps/tenant-authority-service/package.json
COPY apps/blog-service/package.json apps/blog-service/package.json
COPY apps/gateway/package.json apps/gateway/package.json
COPY apps/media-service/package.json apps/media-service/package.json
COPY apps/order-service/package.json apps/order-service/package.json
COPY apps/product-service/package.json apps/product-service/package.json
COPY apps/settings-service/package.json apps/settings-service/package.json
COPY apps/taxonomy-service/package.json apps/taxonomy-service/package.json
COPY apps/user-service/package.json apps/user-service/package.json

COPY packages/clients/package.json packages/clients/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/grpc-auth/package.json packages/grpc-auth/package.json
COPY packages/migration-artifacts/package.json packages/migration-artifacts/package.json
COPY packages/protos/package.json packages/protos/package.json

FROM dependency-metadata AS deps
RUN --mount=type=cache,id=nebula-pnpm-store,target=/root/.local/share/pnpm/store,sharing=locked \
    pnpm fetch --frozen-lockfile

# Install build dependencies. Full backend builds share one compilation layer;
# an incremental target may select its own application and dependency graph.
FROM build-base AS legacy-build
WORKDIR /app

COPY --from=deps /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/package.json /app/.npmrc ./
COPY --from=deps /app/apps ./apps
COPY --from=deps /app/packages ./packages

# Workspace postinstall scripts generate Prisma clients, so schemas must exist
# before the full development install. Run lifecycle scripts serially because
# concurrent Prisma engine downloads can exhaust/reset the Docker TLS path.
# Later source copies merge with this tree.
COPY apps/blog-service/prisma/schema.prisma apps/blog-service/prisma/schema.prisma
COPY apps/blog-service/prisma.config.ts apps/blog-service/prisma.config.ts
COPY apps/tenant-authority-service/prisma/schema.prisma apps/tenant-authority-service/prisma/schema.prisma
COPY apps/tenant-authority-service/prisma.config.ts apps/tenant-authority-service/prisma.config.ts
COPY apps/media-service/prisma/schema.prisma apps/media-service/prisma/schema.prisma
COPY apps/media-service/prisma.config.ts apps/media-service/prisma.config.ts
COPY apps/order-service/prisma/schema.prisma apps/order-service/prisma/schema.prisma
COPY apps/order-service/prisma.config.ts apps/order-service/prisma.config.ts
COPY apps/product-service/prisma/schema.prisma apps/product-service/prisma/schema.prisma
COPY apps/product-service/prisma.config.ts apps/product-service/prisma.config.ts
COPY apps/settings-service/prisma/schema.prisma apps/settings-service/prisma/schema.prisma
COPY apps/settings-service/prisma.config.ts apps/settings-service/prisma.config.ts
COPY apps/taxonomy-service/prisma/schema.prisma apps/taxonomy-service/prisma/schema.prisma
COPY apps/taxonomy-service/prisma.config.ts apps/taxonomy-service/prisma.config.ts
COPY apps/user-service/prisma/schema.prisma apps/user-service/prisma/schema.prisma
COPY apps/user-service/prisma.config.ts apps/user-service/prisma.config.ts
COPY apps/realm-auth-service/prisma/schema.prisma apps/realm-auth-service/prisma/schema.prisma
COPY apps/realm-auth-service/prisma.config.ts apps/realm-auth-service/prisma.config.ts

RUN --mount=type=cache,id=nebula-pnpm-store,target=/root/.local/share/pnpm/store,sharing=locked \
    pnpm install --frozen-lockfile \
    --child-concurrency=1 \
    --filter=@nebula/protos... \
    --filter=@nebula/grpc-auth... \
    --filter=@nebula/gateway... \
    --filter=@nebula/user-service... \
    --filter=@nebula/auth-service... \
    --filter=@nebula/realm-auth-service... \
    --filter=@nebula/tenant-authority-service... \
    --filter=@nebula/settings-service... \
    --filter=@nebula/media-service... \
    --filter=@nebula/taxonomy-service... \
    --filter=@nebula/product-service... \
    --filter=@nebula/blog-service... \
    --filter=@nebula/order-service...

# Copy only backend build inputs. Documentation, reports, tests, local env files,
# and the web application are deliberately absent from this build context slice.
COPY turbo.json tsconfig.base.json ./
COPY apps/auth-service ./apps/auth-service
COPY apps/realm-auth-service ./apps/realm-auth-service
COPY apps/tenant-authority-service ./apps/tenant-authority-service
COPY apps/blog-service ./apps/blog-service
COPY apps/gateway ./apps/gateway
COPY apps/media-service ./apps/media-service
COPY apps/order-service ./apps/order-service
COPY apps/product-service ./apps/product-service
COPY apps/settings-service ./apps/settings-service
COPY apps/taxonomy-service ./apps/taxonomy-service
COPY apps/user-service ./apps/user-service
COPY packages/clients ./packages/clients
COPY packages/config ./packages/config
COPY packages/grpc-auth ./packages/grpc-auth
COPY packages/migration-artifacts ./packages/migration-artifacts
COPY packages/protos ./packages/protos

# A Turbo cache hit skips pnpm's post-build injected-dependency sync. Build the
# small shared workspaces first so Nest can resolve their package names. The
# proto package generates its ignored TypeScript contracts inside this stage,
# so the image never depends on host-generated output. Keep verified Docker
# artifacts in a versioned cache namespace.
ARG TURBO_FORCE=0
ARG BACKEND_BUILD_SERVICE=all
ARG BACKEND_BUILD_CONCURRENCY=1
RUN --mount=type=cache,id=nebula-pnpm-store,target=/root/.local/share/pnpm/store,sharing=locked \
    --mount=type=cache,id=nebula-turbo,target=/app/.turbo,sharing=locked \
    pnpm --filter=@nebula/protos build && \
    pnpm --filter=@nebula/grpc-auth build && \
    pnpm --filter=@nebula/migration-artifacts build && \
    pnpm --filter=@packages/config build && \
    pnpm --filter=@nebula/clients build && \
    if [ "$BACKEND_BUILD_SERVICE" = "all" ]; then \
      set -- \
        --filter=@nebula/user-service... \
        --filter=@nebula/auth-service... \
        --filter=@nebula/realm-auth-service... \
        --filter=@nebula/tenant-authority-service... \
        --filter=@nebula/gateway... \
        --filter=@nebula/settings-service... \
        --filter=@nebula/media-service... \
        --filter=@nebula/taxonomy-service... \
        --filter=@nebula/product-service... \
        --filter=@nebula/blog-service... \
        --filter=@nebula/order-service...; \
    else \
      case "$BACKEND_BUILD_SERVICE" in \
        user-service|auth-service|realm-auth-service|tenant-authority-service|gateway|settings-service|media-service|taxonomy-service|product-service|blog-service|order-service) ;; \
        *) echo "Unknown backend build service: $BACKEND_BUILD_SERVICE" >&2; exit 1 ;; \
      esac; \
      set -- "--filter=@nebula/${BACKEND_BUILD_SERVICE}"; \
    fi && \
    if [ "$TURBO_FORCE" = "1" ]; then set -- --force "$@"; fi && \
    pnpm turbo run build --cache-dir=/app/.turbo/runtime-imports-v2 \
      --concurrency="$BACKEND_BUILD_CONCURRENCY" "$@"

# Selected graph: prune once, then let content-addressed copies isolate install,
# generation and compilation inputs. Unrelated source can rerun pruning only.
FROM build-base AS graph-pruner
RUN pnpm add --global turbo@2.9.14
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc turbo.json tsconfig.base.json ./
COPY apps/auth-service ./apps/auth-service
COPY apps/realm-auth-service ./apps/realm-auth-service
COPY apps/tenant-authority-service ./apps/tenant-authority-service
COPY apps/blog-service ./apps/blog-service
COPY apps/gateway ./apps/gateway
COPY apps/media-service ./apps/media-service
COPY apps/order-service ./apps/order-service
COPY apps/product-service ./apps/product-service
COPY apps/settings-service ./apps/settings-service
COPY apps/taxonomy-service ./apps/taxonomy-service
COPY apps/user-service ./apps/user-service
COPY packages/clients ./packages/clients
COPY packages/config ./packages/config
COPY packages/grpc-auth ./packages/grpc-auth
COPY packages/migration-artifacts ./packages/migration-artifacts
COPY packages/protos ./packages/protos
COPY scripts/backend.mjs ./scripts/backend.mjs
COPY scripts/docker/backend-build-graph.mjs ./scripts/docker/backend-build-graph.mjs
ARG BACKEND_BUILD_SERVICE=all
RUN node scripts/docker/backend-build-graph.mjs prune "$BACKEND_BUILD_SERVICE" /pruned

FROM build-base AS graph-fetch
COPY --from=graph-pruner /pruned/fetch/ ./
RUN --mount=type=cache,id=nebula-pnpm-store,target=/root/.local/share/pnpm/store,sharing=locked \
    pnpm fetch --frozen-lockfile

# Inherit the fetched virtual store. Only workspace Prisma postinstall is
# removed from generated install manifests; approved native scripts still run.
FROM graph-fetch AS graph-deps
COPY --from=graph-pruner /pruned/json/ ./
RUN --mount=type=cache,id=nebula-pnpm-store,target=/root/.local/share/pnpm/store,sharing=locked \
    pnpm install --offline --frozen-lockfile --child-concurrency=1
COPY scripts/backend.mjs ./scripts/backend.mjs
COPY scripts/docker/backend-build-graph.mjs ./scripts/docker/backend-build-graph.mjs

FROM graph-deps AS graph-prisma
COPY --from=graph-pruner /pruned/schemas/ ./
RUN --mount=type=cache,id=nebula-pnpm-store,target=/root/.local/share/pnpm/store,sharing=locked \
    node scripts/docker/backend-build-graph.mjs generate

FROM graph-prisma AS graph-build
COPY --from=graph-pruner /pruned/full/ ./
ARG BACKEND_BUILD_SERVICE=all
ARG BACKEND_BUILD_CONCURRENCY=1
ARG TURBO_FORCE=0
RUN --mount=type=cache,id=nebula-turbo,target=/app/.turbo,sharing=locked \
    node scripts/docker/backend-build-graph.mjs build "$BACKEND_BUILD_SERVICE"

# All targets use graph by default. The runner passes the same selected union to
# every image in a batch; the explicit legacy override remains diagnostic only.
FROM ${BACKEND_BUILD_PIPELINE}-build AS build
ARG BACKEND_BUILD_SERVICE=all

# A backend artifact must resolve shared workspaces through their package names.
# Relative paths into packages/* bypass the injected production dependency graph
# and can make an otherwise successful image fail only when its process starts.
# Copy this check after compilation so changes to the verifier do not invalidate
# the expensive Turbo build layer.
COPY scripts/backend.mjs ./scripts/backend.mjs
COPY scripts/docker/verify-runtime-imports.mjs ./scripts/docker/verify-runtime-imports.mjs
COPY scripts/docker/backend-build-graph.mjs ./scripts/docker/backend-build-graph.mjs
RUN node scripts/docker/backend-build-graph.mjs verify "$BACKEND_BUILD_SERVICE"

# Collect only the selected graph's built runtime libraries. The external
# production dependency layer remains stable and shared across image targets.
RUN node scripts/docker/backend-build-graph.mjs artifacts "$BACKEND_BUILD_SERVICE"

# Create one production workspace dependency graph. This stage intentionally
# receives only dependency metadata, never compiled first-party files. The
# resulting large node_modules layer therefore changes only when dependency
# metadata changes, not whenever Nebula source code is rebuilt.
FROM build-base AS prod-deps
WORKDIR /app

COPY --from=dependency-metadata /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/package.json /app/.npmrc ./
COPY --from=dependency-metadata /app/apps ./apps
COPY --from=dependency-metadata /app/packages ./packages

RUN --mount=type=cache,id=nebula-pnpm-store,target=/root/.local/share/pnpm/store,sharing=locked \
    pnpm install \
      --prod \
      --ignore-scripts \
      --frozen-lockfile \
      --filter=@nebula/user-service... \
      --filter=@nebula/auth-service... \
      --filter=@nebula/realm-auth-service... \
      --filter=@nebula/tenant-authority-service... \
      --filter=@nebula/gateway... \
      --filter=@nebula/settings-service... \
      --filter=@nebula/media-service... \
      --filter=@nebula/taxonomy-service... \
      --filter=@nebula/product-service... \
      --filter=@nebula/blog-service... \
      --filter=@nebula/order-service...

FROM scratch AS shared-runtime-artifacts
COPY --from=build /app/.runtime-packages /packages

# This layer is referenced by every final service image. The layer is shared in
# a registry/local store, but is still part of each image manifest, so every
# image remains independently pushable, pullable, savable, and runnable.
FROM node:24.22.2-bookworm-slim@sha256:c86ecead9e55a5210ac1727de38a4ca840bf03dcaf34dc9749addbf383b1920c AS runtime-base
WORKDIR /workspace

ENV NODE_ENV=production

# Upgrade the affected Bookworm packages with retries disabled while updating APT.
RUN apt-get -o Acquire::Retries=0 update --error-on=any && \
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::Retries=0 install -y --no-install-recommends \
      ca-certificates openssl libpcre2-8-0 perl-base \
      apt libapt-pkg6.0 libpam-modules libpam-modules-bin \
      libpam-runtime libpam0g libzstd1 \
      libc-bin libc6 zlib1g \
      bsdutils libblkid1 libmount1 libsmartcols1 libuuid1 \
      mount util-linux util-linux-extra && \
    rm -rf /var/lib/apt/lists/* && \
    rm -rf /usr/local/lib/node_modules/npm \
      /usr/local/lib/node_modules/corepack \
      /opt/yarn-* && \
    rm -f /usr/local/bin/npm /usr/local/bin/npx \
      /usr/local/bin/corepack /usr/local/bin/yarn \
      /usr/local/bin/yarnpkg /usr/local/bin/pnpm /usr/local/bin/pnpx

COPY --link --from=prod-deps /app/node_modules ./node_modules
COPY --link --from=shared-runtime-artifacts /packages ./packages

# pnpm's injectWorkspacePackages mode places deployable copies of first-party
# packages inside the virtual store. Overlay the compiled artifacts onto every
# prepared slot that exists. A package can legitimately have no slot in a
# filtered production graph; the service-specific checks below remain the
# authority for whether each target's declared internal dependencies resolve.
# This keeps frozen-lockfile behavior and standalone images while preventing
# source edits from recreating the 320 MB dependency layer.
RUN --mount=from=shared-runtime-artifacts,source=/packages,target=/built-packages,ro \
    --mount=from=prod-deps,source=/app/packages,target=/production-packages,ro \
    set -eu; \
    for source in /built-packages/*; do \
      directory="${source##*/}"; \
      package_name="$(node -p "require('$source/package.json').name")"; \
      scope="${package_name%/*}"; \
      name="${package_name#*/}"; \
      if [ -d "/production-packages/$directory/node_modules" ]; then \
        cp -a "/production-packages/$directory/node_modules" "/workspace/packages/$directory/node_modules"; \
      fi; \
      for target in /workspace/node_modules/.pnpm/*/node_modules/"$scope"/"$name"; do \
        [ -d "$target" ] || continue; \
        cp -a "$source"/. "$target"/; \
      done; \
    done

# Root is required only while preparing the shared runtime filesystem. Every
# service target inherits this unprivileged runtime user.
USER node

FROM runtime-base AS user-runtime
WORKDIR /workspace/apps/user-service
COPY --link --from=prod-deps /app/apps/user-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/user-service/node_modules ./node_modules
COPY --link --from=build /app/apps/user-service/dist ./dist
COPY --link --from=build /app/apps/user-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3100 50051
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3100/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS auth-runtime
WORKDIR /workspace/apps/auth-service
COPY --link --from=prod-deps /app/apps/auth-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/auth-service/node_modules ./node_modules
COPY --link --from=build /app/apps/auth-service/dist ./dist
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3001 50052
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3001/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS realm-auth-runtime
WORKDIR /workspace/apps/realm-auth-service
COPY --link --from=prod-deps /app/apps/realm-auth-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/realm-auth-service/node_modules ./node_modules
COPY --link --from=build /app/apps/realm-auth-service/dist ./dist
COPY --link --from=build /app/apps/realm-auth-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3012
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "const u=process.env.REALM_AUTH_HTTP_PORT?'http://localhost:'+process.env.REALM_AUTH_HTTP_PORT+'/health/ready':'http://localhost:3012/health/ready'; fetch(u).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS tenant-authority-runtime
WORKDIR /workspace/apps/tenant-authority-service
COPY --link --from=prod-deps /app/apps/tenant-authority-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/tenant-authority-service/node_modules ./node_modules
COPY --link --from=build /app/apps/tenant-authority-service/dist ./dist
COPY --link --from=build /app/apps/tenant-authority-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p); require.resolve('@nebula/protos/tenant_authority.proto')"
EXPOSE 3011 50059
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3011/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS settings-runtime
WORKDIR /workspace/apps/settings-service
COPY --link --from=prod-deps /app/apps/settings-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/settings-service/node_modules ./node_modules
COPY --link --from=build /app/apps/settings-service/dist ./dist
COPY --link --from=build /app/apps/settings-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3010 50054
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3010/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS media-runtime
WORKDIR /workspace/apps/media-service
COPY --link --from=build /app/apps/media-service/assets ./assets
COPY --link --from=prod-deps /app/apps/media-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/media-service/node_modules ./node_modules
COPY --link --from=build /app/apps/media-service/dist ./dist
COPY --link --from=build /app/apps/media-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
RUN node -e "require('sharp')({create:{width:1,height:1,channels:3,background:'#ffffff'}}).png().toBuffer().catch(()=>process.exit(1))"
EXPOSE 3007 50058
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3007/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS taxonomy-runtime
WORKDIR /workspace/apps/taxonomy-service
COPY --link --from=prod-deps /app/apps/taxonomy-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/taxonomy-service/node_modules ./node_modules
COPY --link --from=build /app/apps/taxonomy-service/dist ./dist
COPY --link --from=build /app/apps/taxonomy-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3006 50057
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3006/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS product-runtime
WORKDIR /workspace/apps/product-service
COPY --link --from=prod-deps /app/apps/product-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/product-service/node_modules ./node_modules
COPY --link --from=build /app/apps/product-service/dist ./dist
COPY --link --from=build /app/apps/product-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3003 50053
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3003/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS blog-runtime
WORKDIR /workspace/apps/blog-service
COPY --link --from=prod-deps /app/apps/blog-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/blog-service/node_modules ./node_modules
COPY --link --from=build /app/apps/blog-service/dist ./dist
COPY --link --from=build /app/apps/blog-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3004 50055
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3004/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS order-runtime
WORKDIR /workspace/apps/order-service
COPY --link --from=prod-deps /app/apps/order-service/package.json ./package.json
COPY --link --from=prod-deps /app/apps/order-service/node_modules ./node_modules
COPY --link --from=build /app/apps/order-service/dist ./dist
COPY --link --from=build /app/apps/order-service/prisma ./prisma
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3005 50056
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3005/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]

FROM runtime-base AS gateway-runtime
WORKDIR /workspace/apps/gateway
COPY --link --from=prod-deps /app/apps/gateway/package.json ./package.json
COPY --link --from=prod-deps /app/apps/gateway/node_modules ./node_modules
COPY --link --from=build /app/apps/gateway/dist ./dist
RUN node -e "const d=require('./package.json').dependencies||{}; for(const p of Object.keys(d).filter(p=>p.startsWith('@nebula/')||p.startsWith('@packages/'))) require(p)"
EXPOSE 3002
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://localhost:3002/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]
