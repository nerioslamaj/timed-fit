# GraphQL Server

Backend for **Timed Fit** (athlete mobile app + admin CRM). Node.js GraphQL API (Apollo Server 5 on Express) that uses `@timed-fit/supabase-client` to talk to Supabase.

- `GET /health` — ALB / ECS health check (`200 ok`)
- `POST /graphql` — GraphQL endpoint

Role constants and `authDirective()` live in `src/auth/roles.ts`. Root field `@auth` lists are enforced by tests in `src/schema/schema-auth-audit.test.ts`.

Admin CRM fields nest under `Query.admin` (`type Admin`). Do not add admin-only fields on the root Query.

## How to run

From the **repo root**:

```bash
pnpm nx run graphql-server:serve
```

The server listens on **port 4000** by default. Override with the `PORT` env var.

## Environment

Copy `.env.example` to **`.env.local`**. The server loads `.env` first, then `.env.local` (overrides). Use the **hosted staging** Supabase project.

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Staging API URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role secret |
| `SUPABASE_ANON_KEY` | Publishable anon key (user JWT + RLS) |
| `PORT` | Listen port (default 4000) |

OTEL (`OTEL_EXPORTER_OTLP_ENDPOINT`, `GRAFANA_CLOUD_OTLP_*`) is optional; unset locally.

## Docker

From the **repo root**:

```bash
docker build -f apps/graphql-server/Dockerfile -t timed-fit-graphql:local .
```

Pass `SUPABASE_*` at runtime (never in the image). Deploy via Amazon ECS Express Mode (see `docs/aws-ecs-express.md`).
