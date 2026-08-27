# Agent guidance for Timed Fit

Timed Fit is a **fitness app** (profiles, timed routines, exercise library — product domain still empty) plus an **admin CRM**. This file gives context to AI agents working in this repo.

## Monorepo layout

- **apps/** – Runnable applications. Do not put shared libraries here.
  - **graphql-server** – The only backend. Uses `@timed-fit/supabase-client`.
  - **mobile** – React Native (Expo) for **ATHLETE** users. GraphQL only — no Supabase.
  - **admin** – React (Vite) CRM for **ADMIN** users. GraphQL only — no Supabase.
- **packages/**
  - **supabase-client** – Typed Supabase client; used by the GraphQL server only.
  - **supabase-migrations** – Supabase CLI: auth config, DB migrations, type generation.
  - **tsconfig** – Base TypeScript configs.

## Conventions

- **TypeScript**: Prefer strict mode. Path aliases `@timed-fit/*`.
- **Internal dependencies**: workspace protocol, e.g. `"@timed-fit/supabase-client": "workspace:*"`.
- **Backend data access**: Only the GraphQL server uses `@timed-fit/supabase-client`. **Mobile and admin must not import it.**
- **Schema and auth**: All Supabase schema and auth config live in `packages/supabase-migrations`.
- **Local vs hosted**: Local apps use **hosted staging** Supabase. PRs never apply migrations.

## Roles

`ATHLETE` (mobile) and `ADMIN` (CRM). Dual-role users may use both. **Subscription is not a role** — add a future entitlement field/table when billing ships.

## Skills and rules

Skills live under [`.cursor/skills/`](./.cursor/skills/) and are mirrored under [`.claude/skills/`](./.claude/skills/). Rules live under [`.cursor/rules/`](./.cursor/rules/) and [`.claude/rules/`](./.claude/rules/).

## Useful NX commands

- `pnpm nx run graphql-server:serve`
- `pnpm nx run mobile:start`
- `pnpm nx run admin:serve`
- `pnpm nx run supabase-migrations:db-push`
- `pnpm nx run supabase-migrations:gen-types`

See [ARCHITECTURE.md](./ARCHITECTURE.md) for data flow. Product and business context lives in [wiki/index.md](./wiki/index.md) (one `wiki/index.md` per app and package).
