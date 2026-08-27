# Supabase Migrations Reference

## snake_case rule

Every **table name** and **column name** in migrations must be **snake_case**. This matches PostgreSQL convention and keeps the schema consistent with generated TypeScript types and RLS.

| Allowed   | Not allowed   |
|----------|----------------|
| `created_at`, `avatar_image` | `createdAt`, `avatarImage` |
| `profiles`, `user_roles`                      | `Profiles`, `userRoles`                   |

Enum **type names**: snake_case (e.g. `profile_role`). Enum **values** may be UPPER when they represent roles or flags (e.g. `'ADMIN'`, `'ATHLETE'`).

## Commands (from repo root)

Link the Supabase CLI to the **staging** project once (`cd packages/supabase-migrations && pnpm exec supabase link --project-ref <ref>`).

| Command | Purpose |
|--------|--------|
| `MIGRATION_NAME=name pnpm nx run supabase-migrations:migration-new` | Create new migration file |
| `pnpm nx run supabase-migrations:db-push` | Apply migrations to linked project (staging while developing) |
| `pnpm nx run supabase-migrations:db-pull` | Pull remote schema into a new migration |
| `pnpm nx run supabase-migrations:gen-types` | Generate TypeScript types to supabase-client (from linked remote) |

Full details: `packages/supabase-migrations/README.md`.
