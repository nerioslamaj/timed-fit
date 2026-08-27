---
name: implement-athlete-feature-e2e
description: Implements an athlete mobile feature end-to-end across Supabase (migrations), GraphQL server (entities), and React Native (screens/components). For admin CRM, use implement-admin-feature-e2e. Use when adding or changing a feature that touches the database, backend API, and the mobile app. When invoked, also read the react-native-skills and mobile-components-ui rules (.cursor/rules/) for mobile UI work.
---

# Implement Feature End-to-End

**Context:** Timed Fit is a fitness app. Athlete features will span profiles, timed routines, and auth. Do not invent a SUBSCRIBER role for paid access.

**Mobile only.** For admin CRM (`apps/admin`), use [implement-admin-feature-e2e](../implement-admin-feature-e2e/SKILL.md).

## Companion rules (read with this skill)

When this skill is invoked, also read the matching rule under `.cursor/rules/`:

- `react-native-skills` — list performance, animations, RN UI patterns, monorepo native deps
- `mobile-components-ui` — NativeWind-first styling and component-library conventions
- `apollo-client`, `graphql-operations`, `graphql-schema`, `supabase-query-performance` as the work touches each layer

Apply this skill when implementing a **single feature** that spans:

1. **Database** – new or changed tables/columns in Supabase  
2. **API** – new or changed GraphQL types, queries, mutations  
3. **Mobile** – new or changed screens and components

Work in that order. Use the dedicated skills for each layer; this skill coordinates them and keeps naming and structure consistent.

## Order of work

| Phase | Where | Skill to follow |
|-------|--------|------------------|
| 1. Database | `packages/supabase-migrations` | [supabase-migrations](../supabase-migrations/SKILL.md) |
| 2. GraphQL | `apps/graphql-server` | [graphql-server](../graphql-server/SKILL.md) |
| 3. Mobile UI | `apps/mobile` | [react-native-ui](../react-native-ui/SKILL.md) + `react-native-skills` + `mobile-components-ui` rules |

- **Phase 1**: Add migrations (tables, columns, RLS, enums). With the Supabase CLI linked to **staging**, run `db-push`, then `gen-types` so the typed client is up to date.
- **Phase 2**: Add or update the entity (`<entity>.schema.ts`, `<entity>.model.ts`, `<entity>.resolver.ts`), wire root Query/Mutation, apply `@auth` where needed. Data access uses the new/updated types from the client.
- **Phase 3**: Add or update screens and components. Call GraphQL only (no Supabase in mobile). Use the same conceptual naming as the API (e.g. same field names in UI as in GraphQL).

Do not skip phases or do mobile before the API exists.

## Naming and structure alignment

Keep the same **conceptual entity and fields** across layers; only the syntax changes:

| Layer | Tables / types | Fields |
|-------|----------------|--------|
| **Supabase** | `snake_case` tables (e.g. `post_poll_votes`) | `snake_case` columns (e.g. `created_at`, `user_id`) |
| **GraphQL** | PascalCase types (e.g. `PostPollVote`), one entity folder per resource | camelCase fields (e.g. `createdAt`, `userId`) – map from snake_case in the model |
| **Mobile** | Screens/components: PascalCase (e.g. `PostPollVoteList`). One main component per file. | Props and GraphQL result fields: match API (camelCase from GraphQL) |

- One **entity** in GraphQL = one **table** (or main table) in DB = one **feature area** in the app (routes under `src/app/` and/or shared components).
- If the feature needs a new table, add a new GraphQL entity and corresponding screens/components. If it only adds columns or a new query, extend the existing entity and UI.

## Before you start

1. **Scope the feature**: List what should exist in DB (tables/columns), in API (queries/mutations/types), and in the app (which screens/components).
2. **Name the entity**: Pick a single name (e.g. `PostPollVote`). Use it for the table name (snake_case: `post_poll_votes`), entity folder (`post-poll-vote` or `postPollVote` as used in the codebase), and UI (e.g. `PostPollVoteList` screen).

Optional: draft a short feature plan (see [reference.md](reference.md)).

## Phase 1 – Database

- **Read and apply**: [supabase-migrations SKILL](../supabase-migrations/SKILL.md).
- Create or alter tables/columns in `packages/supabase-migrations/supabase/migrations/`. All names **snake_case**.
- Enable RLS and add policies for user-scoped data.
- From repo root (CLI linked to staging): `pnpm nx run supabase-migrations:db-push` then `pnpm nx run supabase-migrations:gen-types`. Production is updated when the branch merges to `main` (CI), not from your laptop.

## Phase 2 – GraphQL

- **Read and apply**: [graphql-server SKILL](../graphql-server/SKILL.md).
- **New entity**: Create folder under `apps/graphql-server/src/entities/<entity>/` with `<entity>.schema.ts`, `<entity>.model.ts`, `<entity>.resolver.ts`. Add types and fields; map DB snake_case to GraphQL camelCase in the model. Wire root in `schema/root.ts` and `schema/index.ts`, merge resolvers in `resolvers/index.ts`.
- **Existing entity**: Add or change types/inputs in that entity’s schema file, extend model and resolver. Update root if you add Query/Mutation fields.
- Use `context.connectors` for data; apply `@auth(roles: [...])` on types or fields that are role-restricted.

## Phase 3 – Mobile UI

- **Read and apply**: [react-native-ui](../react-native-ui/SKILL.md) and the `react-native-skills` rule.
- **Routes (screens)**: Add or update under `apps/mobile/src/app/` using **Expo Router** file-based routing (e.g. `(app)/my-screen/index.tsx`, route groups `(auth)`, `(onboarding)`, `(app)`). Colocate GraphQL queries in the route folder (e.g. `graphql.ts`). One main component per `index.tsx`. For granular UI tokens, see the `mobile-components-ui` rule.
- **Data fetching:** Screen-level reads use **`useFocusedQuery`** (`@/hooks/useFocusedQuery`) — not raw `useQuery` — unless the user explicitly asks otherwise. See [react-native-ui](../react-native-ui/SKILL.md#data-fetching-default-for-screens).
- **Tests**: Screen/route tests live in `apps/mobile/src/__tests__/`, importing from `@/app/...` (not inside `app/`).
- **Components**: Add or update under `apps/mobile/src/components/`. Reusable, presentational; receive data via props.
- Style with NativeWind (`className` + Tailwind). Use theme tokens and `dark:` where relevant.

## Checklist (all layers)

- [ ] **DB**: Migrations in place; table/column names snake_case; RLS and policies set; `db-push` and `gen-types` run.
- [ ] **GraphQL**: Entity has `<entity>.schema.ts`, `<entity>.model.ts`, `<entity>.resolver.ts`; root Query/Mutation updated; resolvers merged; auth directives on protected types/fields; model uses connectors and maps snake_case → camelCase.
- [ ] **Mobile**: New/updated routes under `src/app/` and components; only GraphQL for data; screen reads via `useFocusedQuery`; NativeWind for styling; same conceptual names as API; no Supabase imports in mobile.

## Additional resources

- Feature plan template and naming map: [reference.md](reference.md).
- Monorepo and NX: [AGENTS.md](../../../AGENTS.md) at repo root.
