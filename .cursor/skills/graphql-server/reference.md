# GraphQL Server Reference

## Related rules (broader context)

The main skill is [SKILL.md](./SKILL.md). For cross-cutting GraphQL and Apollo guidance, read these rules under `.cursor/rules/` (or `.claude/rules/` for Claude) alongside it:

- `graphql-schema` — schema design, nullability, pagination, errors at the type level.
- `graphql-operations` — queries, mutations, fragments, operation hygiene.
- `apollo-server` — Apollo Server 5 context, plugins, server auth patterns.
- `apollo-client` — Apollo Client 4 caching, hooks, client-side error handling.

## Apollo: Models and Connectors

- **Schema**: Hides backend details; defines types and fields. In this project, schema is grouped by **entity** under `src/entities/<entity>/`: each entity has `<entity>.schema.ts`; a root schema wires Query/Mutation; `schema/index.ts` merges entity schemas + root.
- **Resolvers**: "Resolve" a field by returning data. Keep them as **thin switches** that call into the model layer. Each entity has `<entity>.resolver.ts`; `resolvers/index.ts` merges them.
- **Models**: Application-specific. One per entity. Live in the entity folder (e.g. `entities/profile/profile.model.ts`, `entities/auth/auth.model.ts`). Read/write via **connectors**; contain business logic and permission checks.
- **Connectors**: Backend-specific (e.g. one for Supabase). Wrap the driver with error handling, logging, optional batching. Implement once; reuse across all entities.

Context is built per-request and should include:
- Connector instances (e.g. `context.connectors.supabase`, `context.connectors.supabaseUser`).
- Current user / profile (including `roles`) for auth and models.

## Auth directive implementation

- **Schema**: Define `directive @auth(roles: [ProfileRole!]!) on OBJECT | FIELD_DEFINITION` and use it on types or fields.
- **Execution**: Implemented in `entities/auth/auth.directive.ts` (schema transformation). Before a type/field is resolved:
  1. Read required roles from the directive (e.g. `@auth(roles: [ADMIN, ATHLETE])`).
  2. Read `context.profile.roles` (from Supabase `profiles.roles`, type `profile_role[]`).
  3. Allow if the user has at least one of the required roles; otherwise throw or return a consistent authorization error (e.g. `throwNotAuthorized` from `errors.ts`).
- **Profile roles**: Source of truth is `public.profiles.roles` — enum `profile_role`: `ADMIN`, `ATHLETE`. Load profile (including `roles`) after validating the request JWT and attach to `context`.

## Supabase profile roles

- Enum: `public.profile_role` → `'admin' | 'athlete'` (GraphQL: `ADMIN` | `ATHLETE`).
- Column: `public.profiles.roles` → `public.profile_role[]`, default `ARRAY['athlete']`.
- Migration: `packages/supabase-migrations/supabase/migrations/20260827120000_init_profiles.sql`.
- Subscription status is **not** a role.
