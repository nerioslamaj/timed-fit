# @timed-fit/supabase-migrations

Supabase CLI project for **Timed Fit**: auth config (`supabase/config.toml`), database migrations (`supabase/migrations/`), and TypeScript type generation.

## Local development model

- Developers **do not** run Docker Supabase locally for this repo’s default workflow.
- **Link the Supabase CLI to the hosted staging project** and run `db-push` from your machine while you develop schema changes. The GraphQL server should use the same staging project via `apps/graphql-server/.env.local`.
- **Production** gets migrations when changes under `packages/supabase-migrations/` are released from `main` (manual Release workflow). Pull requests **do not apply** migrations; CI runs `db push --dry-run`.
- **Staging** is updated when Release runs on `develop`.

## First-time CLI setup (staging)

Create two hosted Supabase projects (staging and production) in the dashboard, then:

```bash
cd packages/supabase-migrations
pnpm exec supabase login
pnpm exec supabase link --project-ref <STAGING_PROJECT_REF>
```

Then:

```bash
pnpm nx run supabase-migrations:db-push
pnpm nx run supabase-migrations:gen-types
```

Copy staging API keys into `apps/graphql-server/.env.local` (see that app’s `.env.example`).

Dashboard → Auth → URL Configuration → Redirect URLs should include `timed-fit://auth/callback` (mobile) and the admin origin.

## Schema without the UI

- **Tables / schema**: Add SQL under `supabase/migrations/`. Run `db-push`, then `gen-types`.
- **Auth**: Edit `supabase/config.toml`.
- **Manual migration**: `MIGRATION_NAME=add_my_table pnpm nx run supabase-migrations:migration-new`.

Platform tables today: `profiles` + `profile_role` (`admin`, `athlete`). Subscription billing is a future entitlement table, not a role.

## CI

See the root README. Secrets: `SUPABASE_ACCESS_TOKEN`, `STAGING_PROJECT_ID`, `STAGING_DB_PASSWORD`, `PRODUCTION_PROJECT_ID`, `PRODUCTION_DB_PASSWORD`.
