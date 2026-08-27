---
name: implement-admin-feature-e2e
description: Implements an admin CRM feature end-to-end across Supabase migrations, GraphQL server (admin entity), and apps/admin UI. Use when a feature touches DB, API, and the admin portal — not the athlete mobile app. When invoked, also read react-best-practices and react-view-transitions rules (.cursor/rules/) for admin UI work.
---

# Implement Admin Feature End-to-End

**Context:** Admin CRM features use the same database and GraphQL server as the athlete app, but a separate React admin client and **ADMIN-only** API surface (exercise library and training-plan moderation later).

## Companion rules (read with this skill)

When this skill is invoked, also read the matching rule under `.cursor/rules/`:

- `react-best-practices` — React SPA performance (waterfalls, bundle size, re-renders)
- `react-view-transitions` — `<ViewTransition>`, route and state animations
- `apollo-client`, `graphql-operations`, `graphql-schema`, `supabase-query-performance` as the work touches each layer

## Order of work

| Phase | Where | Skill |
|-------|--------|--------|
| 1. Database | `packages/supabase-migrations` | [supabase-migrations](../supabase-migrations/SKILL.md) |
| 2. GraphQL | `apps/graphql-server` — prefer `entities/admin/` + `schema/root.ts` | [graphql-server](../graphql-server/SKILL.md) |
| 3. Admin UI | `apps/admin` | [react-admin-ui](../react-admin-ui/SKILL.md) + `react-best-practices` + `react-view-transitions` rules |

Do not skip phases. Do not add admin UI before the API exists.

## GraphQL conventions

- Add CRM types and fields under **`entities/admin/`** (or new entity folders referenced from the admin namespace).
- Root entry: extend `type Admin` (prefer this) with `@auth(roles: [ADMIN])`. Do **not** add admin-only fields on root Query/Mutation.
- Apply **type-level** `@auth(roles: [ADMIN])` on sensitive admin object types.
- Use `requireRoles(context, ADMIN_ROLES)` in models when using the service-role client.
- Athlete-only fields use `MOBILE_ROLES` (`[ATHLETE]`).

## Admin UI conventions

- Routes under `apps/admin/src/routes/`.
- GraphQL documents in `src/routes/<route>/graphql.ts`; run `pnpm nx run admin:codegen:full` after schema export.
- No Supabase in admin.

## Codegen

```bash
pnpm nx run graphql-server:export-schema   # writes mobile + admin schema.graphql
pnpm nx run admin:codegen:full
pnpm nx run mobile:codegen:full            # only if shared types (e.g. Profile) changed
```

## Checklist

- [ ] Migration applied (`db-push` staging locally); `gen-types` run
- [ ] GraphQL entity + `@auth(roles: [ADMIN])` + tests
- [ ] `export-schema` + admin codegen
- [ ] Admin route/UI + typed operations; UI follows DESIGN.md + `AdminPageShell`
- [ ] No Supabase import in `apps/admin`

## Other clients

- Student app: [implement-feature-e2e](../implement-feature-e2e/SKILL.md)
- Admin CRM: [implement-admin-feature-e2e](../implement-admin-feature-e2e/SKILL.md)
