# Architecture

Timed Fit is a **fitness app** (timed routines for athletes) plus an **admin CRM** for staff. Subscription billing is planned as an **entitlement** (e.g. `me.subscription`), **not** a GraphQL/DB role.

## High-level data flow

```mermaid
flowchart LR
  subgraph clients [Clients]
    Mobile[apps/mobile - ATHLETE]
    Admin[apps/admin - ADMIN]
  end
  subgraph server [Backend]
    GQL[GraphQL Server]
  end
  subgraph data [Data]
    Supabase[(Supabase DB)]
  end
  Mobile -->|"GraphQL over HTTP"| GQL
  Admin -->|"GraphQL over HTTP"| GQL
  GQL -->|"queries"| Supabase
```

1. **Mobile app** (`apps/mobile`) – React Native (Expo). **ATHLETE** role. No direct Supabase access.
2. **Admin app** (`apps/admin`) – React SPA (Vite), deployed to **S3 + CloudFront**. **ADMIN** role. No direct Supabase access.
3. **GraphQL server** – Single backend. Express: `GET /health`, `POST /graphql`. Supabase via `@timed-fit/supabase-client`. Role checks via `@auth` and `src/auth/roles.ts`.
4. **Supabase** – Postgres + auth. Schema from **supabase-migrations**.

Dual-role users (`ATHLETE` + `ADMIN`) may use both apps.

## Role matrix (API)

| Role | Mobile app | Admin CRM | Athlete GraphQL fields | Admin GraphQL fields |
|------|------------|-----------|------------------------|----------------------|
| ATHLETE | Yes | No | Yes | No |
| ADMIN | No | Yes | No | Yes |
| ATHLETE + ADMIN | Yes | Yes | Yes | Yes |

Do **not** add a `SUBSCRIBER` role. Paid access belongs on a future subscriptions table / field.

## Components

### Apps

| App | Role |
|-----|------|
| **graphql-server** | Node.js Apollo Server 5 + Express. Env: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`. Local dev uses **hosted staging** Supabase. |
| **mobile** | Expo React Native. `EXPO_PUBLIC_GRAPHQL_URI` (include `/graphql`). EAS deploy. |
| **admin** | Vite React SPA. `VITE_GRAPHQL_URI` (include `/graphql`). S3 + CloudFront. |

### Packages

| Package | Role |
|---------|------|
| **supabase-client** | Typed Supabase client for server-side code. |
| **supabase-migrations** | CLI config, SQL migrations, auth settings. |
| **tsconfig** | Shared TypeScript configs. |

## Deploy and schema flow

- **Supabase:** Release on `develop` → staging DB; `main` → production. PRs dry-run only.
- **GraphQL:** Docker → ECR → **Amazon ECS Express Mode** (staging/production per branch). See [docs/aws-ecs-express.md](./docs/aws-ecs-express.md).
- **Mobile:** EAS iOS/Android (Release checkboxes).
- **Admin:** `pnpm nx run admin:build` → S3 sync → CloudFront invalidation.

Clients never import Supabase. Staging clients point at staging GraphQL (and thus staging Supabase); production likewise.

## GraphQL codegen

```bash
pnpm nx run graphql-server:export-schema
pnpm nx run mobile:codegen:full
pnpm nx run admin:codegen:full
```
