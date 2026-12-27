# 🌌 NebulaNV

![Repo Size](https://img.shields.io/github/repo-size/pain1122/nebulaNV?color=green)
![Last Commit](https://img.shields.io/github/last-commit/pain1122/nebulaNV?color=orange)
![Stars](https://img.shields.io/github/stars/pain1122/nebulaNV?color=yellow)
![Forks](https://img.shields.io/github/forks/pain1122/nebulaNV?color=purple)
![License](https://img.shields.io/github/license/pain1122/nebulaNV?color=blue)

**Author:** Salar Abbasi — 25, Iran  
**Experience:** Senior Software Engineer since 19  
**Education:** Computer Science Diploma

NebulaNV is an **e-commerce monorepo** with an eleven-service NestJS backend.
Its product vision includes multi-tenancy, polyglot services, cloud deployment,
and 3D and AI integrations. Follow the [adopted roadmap](TODO-ALTERNATIVE.md)
for the order and acceptance gates of that work.

---

## 🚀 Core Highlights

- 🧩 **Backend services** for identity, catalog, commerce, content, settings
  and media, with external HTTP access through Gateway.
- 💾 **Persistence** through PostgreSQL, Redis and an S3-compatible Media
  storage boundary.
- 🎨 **Media processing** for validated uploads, derivatives and watermarking.
- 🔐 **Service and user identity** through signed internal calls, gateway JWT
  validation and service-owned authorization.

The roadmap retains planned state coordination, storefront and mobile clients,
AI and analytics, 3D tooling and cloud infrastructure. Replacement admin
architecture and component reuse await the separate F7/D3 plan.

---

## 🗂 Media, Storage & Polyglot Boundaries

NebulaNV's media layer is intentionally split between **file storage**, **security policy**, and **heavy processing**.

### Media-Service Is The Security Boundary

`media-service` owns media privacy and file access. External clients use
Gateway's Media routes and the short-lived URLs those routes return.

`media-service` owns:

- media metadata and database records
- owner/user relationships
- `PUBLIC`, `PROTECTED`, and `STRICT` access classes
- upload authorization
- short-lived signed upload/read URLs
- admin file-manager actions: list, search, upload, finalize, read, delete
- future edit/variant records for thumbnails, optimized images, and edited versions

### Object Storage Roles

The accepted local SeaweedFS transition used the existing S3-compatible
boundary. It verified a 302-object copy, scoped access, upload CORS,
persistence, processing, derivatives, metadata and restart recovery. The
documented setup reserves the earlier MinIO data for guarded rollback. See the
[transition report](docs/reports/2026-10-28-seaweedfs-transition.md).

The unused Supabase CLI scaffold is retired. Media-service remains the privacy and metadata authority; storage holds bytes behind its existing S3-compatible boundary.

Cloud provider selection and CDN integration remain deferred to F9. See [current-focus](docs/current-focus.md) and the [Seaweed setup](docker/seaweedfs/README.md) for actual transition status.

For the prepared Compose profile, the active storage endpoint split is:

```env
MEDIA_S3_INTERNAL_ENDPOINT=http://seaweed:8333
MEDIA_S3_PUBLIC_ENDPOINT=http://127.0.0.1:19000
```

### Access Classes

- `PUBLIC`: safe public assets after validation/promotion; suitable for CDN/public URLs.
- `PROTECTED`: authenticated or owner-scoped assets; served through short-lived signed URLs.
- `STRICT`: sensitive assets; prefer very short-lived URLs, backend-mediated access, and audit logging.

### Planned Polyglot Responsibilities

- **TypeScript/NestJS:** request-path APIs, auth, media policy, service contracts, admin/public app integration.
- **Go:** state-service, Redis/NATS coordination, search/audit services, and production workers such as media-worker, showroom-asset-worker, and streaming-worker.
- **Rust:** performance-critical 3D/media tooling, WebAssembly helpers, GLB/GLTF processing, scene/geometry optimization, and browser/mobile showroom acceleration.
- **Python:** AI, recommendations, analytics, tagging, and offline intelligence workflows.

The guiding rule is: **storage holds bytes, media-service enforces access, workers process heavy jobs, and the frontend never receives permanent storage credentials.**

---

## 🛠 Tech Stack

| Layer                  | Technology                                                                                                                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Backend**            | Node.js 24.22.2, NestJS, TypeScript, HTTP Gateway and internal gRPC |
| **Persistence**        | PostgreSQL, Prisma, Redis and S3-compatible Media storage |
| **Infrastructure**     | Docker Compose and BuildKit |
| **Auth & Security**    | JWT, signed service-to-service calls and token versioning |
| **Developer Tools**    | pnpm 10.17.1, Turbo, ts-proto, Jest, ESLint and Prettier |

---

## Roadmap (backend-ecommerce-first rebaseline)

The detailed source of truth is [`TODO-ALTERNATIVE.md`](TODO-ALTERNATIVE.md).
The active execution checklist is [`docs/current-focus.md`](docs/current-focus.md).

| Order               | Phase           | Current intent                                                           |
| ------------------- | --------------- | ------------------------------------------------------------------------ |
| Complete            | F0-F3           | Preserve media/security/quality foundations and the gateway              |
| Paused after R5     | F4              | Preserve dormant authority/Realm Auth/V3 work; resume after F9           |
| Accepted            | D1              | Product and catalog scope recorded in the D1 exit proof                  |
| Accepted            | D2              | Cart, idempotent demo checkout and Order scope recorded in the D2 proof   |
| B0                  | Backend release | Prove ecommerce through gateway APIs without a frontend                  |
| 3                   | F7, D3          | Plan replacement admin integration and prove operator workflows          |
| Non-gating after B0 | D4              | Build a storefront only from concrete client requirements                |
| 5                   | M2              | Add CMS, composition, and content                                        |
| 6                   | F5              | Add bounded media processing and delivery; file-manager work starts here |
| 7                   | M5              | Deliver a bounded 3D showroom with proven jobs                           |
| 8                   | M3S             | Add demonstrated advanced media and storage compatibility only           |
| 9                   | F8, F6, D5      | Add mobile commerce and evidence-backed module compatibility             |
| 10                  | AI0, M7         | Add evaluated default-site AI/RAG and analytics                          |
| 11                  | F9              | Prove the primary cloud and actual storage topology                      |
| 12                  | F4              | Resume at R6.1 and complete tenant/realm isolation                       |

M3S keeps media-service as policy authority and SeaweedFS as local storage. It uses
only required S3-compatible operations until F9 selects and proves the primary
cloud. General M6 infrastructure and commercial SaaS expansion remain deferred.

---

## ⚡ Getting Started

The native toolchain target is Node `24.22.2` from `.node-version` with pnpm
`10.17.1`; [Setup.md](Setup.md) shows the session-local Windows selection.
D8 accepted the eleven local Linux images and the backend production audit.
B0 retains startup on those image IDs, clean-machine setup, recovery and
current hosted CI. [Current focus](docs/current-focus.md#maintenance-d8)

Use the [boot guide](docs/architecture/local-dev-and-docker-boot.md) for the
prepared local topology. A fresh clone needs the private Compose selection
and scoped storage credentials. B3 verified Seaweed bootstrap in an isolated
project with the accepted Seaweed and Media images.
[Seaweed setup](docker/seaweedfs/README.md)

---

## 📁 Directory Overview

```
/apps
  ├── auth-service        # JWT, refresh, token versioning
  ├── realm-auth-service  # Realm-scoped identity and readiness
  ├── tenant-authority-service # Authority records and internal contracts
  ├── user-service        # Profiles, roles, CRUD
  ├── product-service     # Product, category, specs
  ├── order-service       # Cart, checkout, invoices
  ├── blog-service        # Posts, SEO, metadata
  ├── settings-service    # KV store, app config
  ├── taxonomy-service    # Manage grouping and labeling post types
  ├── media-service       # Upload, derivatives and scoped media access
  ├── gateway             # External HTTP API and contract
  └── web                 # Legacy workspace excluded from backend work

/packages
  ├── protos              # .proto files + ts-proto outputs
  ├── config              # Env & schema validation
  ├── clients             # gRPC clients per service
  ├── api-client          # External client generated from the Gateway contract
  ├── migration-artifacts # Shared migration evidence helpers
  └── grpc-auth           # Cross service auth handling
```

---

## 👨‍💻 About the Author

**Salar Abbasi**  
🚀 Full-stack engineer & architecture enthusiast  
🧠 Passionate about scalable systems, AI-driven development, and modular design  
🎨 Combining software engineering with 3D & game-dev experience  
🇮🇷 Based in Iran — building globally

---

## 📬 Contact

- **GitHub:** [pain1122](https://github.com/pain1122)
- **Email:** [abbasisalar24@gmail.com](mailto:abbasisalar24@gmail.com)

---

## 🧭 Vision

> “NebulaNV isn’t just an e-commerce platform — it’s a living ecosystem.”  
> Built to scale across services, devices, and realities — from backend APIs to immersive 3D environments — with an architecture that grows smarter, faster, and stronger with every phase.
