---
name: supabase-migrations
description: Guides creating, deleting, and managing Supabase tables and schema using SQL in packages/supabase-migrations. Enforces snake_case for all column and table names. Use when writing or editing Supabase migrations, adding tables, columns, RLS policies, triggers, or enums in this repo. For indexes and RPCs that support batched GraphQL server queries, also read the supabase-query-performance rule (.cursor/rules/supabase-query-performance.mdc).
---

# Supabase Migrations (SQL)

**Context:** Timed Fit is a fitness app. Platform schema today is `profiles` + `profile_role` (`admin`, `athlete`). Auth config lives in this package. Do not add a subscriber role for billing.

Apply this skill when working in **`packages/supabase-migrations`**: writing or editing SQL migrations to create, alter, or drop tables and related objects in Supabase. All schema names (tables, columns) must be **snake_case**.

**Also read** the **supabase-query-performance** rule (`.cursor/rules/supabase-query-performance.mdc`) when migrations add **indexes**, **batch RPCs**, or schema used by hot paths in `apps/graphql-server` (inbox, feeds, counts).

## Scope

- **Target**: `packages/supabase-migrations`. Schema and auth live here; the GraphQL server uses `@timed-fit/supabase-client` to talk to Supabase.
- **Migrations**: Plain SQL in `supabase/migrations/`. One migration per logical change; run `db-push` to apply, `gen-types` to refresh TypeScript types.

## Naming: snake_case only

- **Table names**: `snake_case`, plural when it’s a collection (e.g. `profiles`, `posts`).
- **Column names**: Always **snake_case** (e.g. `display_name`, `created_at`, `avatar_image`, `cover_image`).
- **Constraints, indexes, policies**: Descriptive names in snake_case or the pattern `table_name_*` (e.g. `profiles_username_key`).
- **Enums**: `snake_case` type name; enum values may be UPPER for role-like values (e.g. `profile_role` with `'ADMIN'`, `'ATHLETE'`).

Do not use camelCase or PascalCase for table or column names in migrations.

## Creating tables

- Use `public` schema for app tables.
- Prefer `CREATE TABLE IF NOT EXISTS` for new tables so migrations are re-runnable where possible.
- Use snake_case for every column.

```sql
CREATE TABLE IF NOT EXISTS public.my_entity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);
```

- For tables tied to auth (e.g. profiles): `id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`.
- Add RLS with `ALTER TABLE public.<table> ENABLE ROW LEVEL SECURITY` and `CREATE POLICY` as needed.

## Altering tables

- Add columns: `ALTER TABLE public.<table> ADD COLUMN IF NOT EXISTS <column_name> <type> ...;` (use snake_case for `<column_name>`).
- Rename columns: `ALTER TABLE public.<table> RENAME COLUMN <old_snake> TO <new_snake>;`
- Drop columns only in a dedicated migration with a clear comment; prefer deprecation or no-op in application first.

## Deleting / dropping

- Drop a table only when it’s no longer used. Use `DROP TABLE IF EXISTS public.<table_name> CASCADE;` and document the migration.
- Drop columns with `ALTER TABLE public.<table> DROP COLUMN IF EXISTS <column_name>;`
- Drop policies before recreating: `DROP POLICY IF EXISTS "Policy name" ON public.<table>;`

## Enums and custom types

- Create enums in snake_case: `CREATE TYPE public.<type_name> AS ENUM ('VAL1', 'VAL2');`
- Use a `DO $$ ... END $$` block and `IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = '<type_name>')` to make creation idempotent.

## RLS and triggers

- Name policies clearly (e.g. "Users can read own profile"). Use `DROP POLICY IF EXISTS` before `CREATE POLICY` so migrations are re-runnable.
- Triggers/functions: use snake_case for function and trigger names (e.g. `set_updated_at`, `profiles_updated_at`).

## Indexes and batch functions for the GraphQL server

When `apps/graphql-server` models filter, sort, or batch-load by column(s), add supporting objects in migrations. See the **supabase-query-performance** rule (`.cursor/rules/supabase-query-performance.mdc`) for patterns.

- **Indexes:** `CREATE INDEX IF NOT EXISTS … ON public.<table> USING btree (<column> [, …]);` on FKs and columns used in `.eq()`, `.in()`, `.order()`, and join filters.
- **Batch RPCs:** use for set operations PostgREST cannot express (e.g. `DISTINCT ON` for latest row per group). `STABLE`, `SECURITY DEFINER`, `SET search_path = public`, grant `EXECUTE` to `service_role` when only the GraphQL server (service role) calls them.
- Example migration: `supabase/migrations/20260519000001_query_perf_indexes_and_batch_functions.sql`.

## Workflow

1. **New migration**: `MIGRATION_NAME=describe_change pnpm nx run supabase-migrations:migration-new` (from repo root). Edit the new file in `supabase/migrations/`.
2. **Apply**: `pnpm nx run supabase-migrations:db-push`
3. **Types** (**mandatory after every `db-push`**): `pnpm nx run supabase-migrations:gen-types` — regenerates `packages/supabase-client/src/generated/database.types.ts`. Always run this; never skip it, even for column renames or additions that seem minor.

## Multi-environment migration rules

This project has two Supabase projects: **staging** (linked to `develop`) and **production** (linked to `main`). Supabase tracks applied migrations in a `supabase_migrations.schema_migrations` table on each project. Mismatches between that table and local files cause CI to fail with:

```
Remote migration versions not found in local migrations directory.
```

**Golden rule: never delete or overwrite a migration file that has been applied to any remote environment.**

### `supabase db pull` — initial setup only

Use `db pull` only once to snapshot an existing database into the first migration file. Do not use it to "update" migrations in an ongoing project — it creates a new full schema dump that conflicts with existing history records on other environments.

### Squashing migrations

Squashing (via `pnpm run squash`) collapses all local files into one and updates the history table of the currently-linked project only. If you squash while linked to staging, production's history still references the old timestamps and CI will fail.

**After every squash, repair all environments:**

```bash
# Repair staging
supabase link --project-ref <STAGING_PROJECT_ID>
supabase migration repair --status reverted <old_timestamp_1> <old_timestamp_2> ...

# Repair production
supabase link --project-ref <PRODUCTION_PROJECT_ID>
supabase migration repair --status reverted <old_timestamp_1> <old_timestamp_2> ...
```

`migration repair --status reverted` clears the stale history records without touching the actual schema.

Squashing is optional. Accumulating incremental files indefinitely is perfectly fine and avoids this risk entirely.

## Checklist

- [ ] All new table and column names are **snake_case**.
- [ ] Migration is in `supabase/migrations/` with a descriptive timestamped filename.
- [ ] RLS and policies are updated if the table is user-scoped.
- [ ] Idempotency considered: `IF NOT EXISTS`, `DROP POLICY IF EXISTS` where appropriate.
- [ ] No existing migration files were deleted or renamed.
- [ ] **`pnpm nx run supabase-migrations:gen-types` was run after `db-push`** and `packages/supabase-client/src/generated/database.types.ts` is up to date.
- [ ] Hot GraphQL paths: indexes (and RPCs if needed) align with the **supabase-query-performance** rule.

## Reference

- Package README: `packages/supabase-migrations/README.md` (db-push, db-pull, gen-types).
- Existing migrations in `supabase/migrations/` for patterns (profiles, RLS, enums, triggers).
- GraphQL server query patterns: `supabase-query-performance` rule under `.cursor/rules/`.
