---
name: graphql-server
description: >
  Structures and evolves the GraphQL server (apps/graphql-server) using models, connectors, and schema per Apollo best practices; applies auth role directives and Zalando-style error handling (extensions.code, Problem types) so types and fields are queryable only by allowed profile roles (ADMIN, ATHLETE) as defined in the Supabase profiles table. Use when adding or changing GraphQL types, resolvers, data access, authorization, or error handling in the backend. Pair with the layer-specific rules under `.cursor/rules/` (`graphql-schema`, `graphql-operations`, `apollo-server`, `supabase-query-performance`) when the work touches those layers.
---

# GraphQL Server (Models, Connectors, Schema, Auth)

**Context:** Timed Fit is a fitness app for athletes plus an **admin CRM**. The GraphQL server is the only backend; it exposes athlete APIs to `apps/mobile` and admin APIs to `apps/admin`. Subscription billing is a future entitlement, not a role.

Apply this skill when working in **`apps/graphql-server`**: defining or changing schema, resolvers, data access, or role-based access. Keep a clear separation between **schema**, **resolvers**, and **models** per entity, with **connectors** shared and **auth directives** applied globally. Structure is **entity-based**: each entity (auth, profile, etc.) lives in its own folder with that entity’s schema, model, and resolvers.

## Related rules (broader GraphQL context)

This skill is **repo-specific** (Timed Fit layout, auth directives, errors). When the work touches how the API is shaped, consumed, or hosted, **also read** the matching rule under `.cursor/rules/` (or `.claude/rules/` for Claude) so decisions stay consistent end to end:

| Rule | When to read it |
|------|------------------|
| **graphql-schema** (`.cursor/rules/graphql-schema.mdc`) | Designing or reviewing types, nullability, pagination, error patterns, and schema-level security. Complements the “Schema” and “Errors vs Problem types” sections here. |
| **graphql-operations** (`.cursor/rules/graphql-operations.mdc`) | Naming operations, fragments, fetch shape, and efficiency—useful when you add fields a client app will query or when reviewing operation files. |
| **apollo-server** (`.cursor/rules/apollo-server.mdc`) | Apollo Server 5 mechanics: context, plugins, `formatError`, auth integration, performance—pairs with `main.ts` and server-wide behavior beyond entity folders. |
| **apollo-client** (`.cursor/rules/apollo-client.mdc`) | Client caching, hooks, and error handling—use when a server change affects how a client should query or handle `extensions.code`. |
| **supabase-query-performance** (`.cursor/rules/supabase-query-performance.mdc`) | **Mandatory for model/data work:** DataLoaders, batched Supabase/PostgREST queries, aggregates/RPCs, avoiding N+1, indexes for hot paths. |

**Agent convention:** If the task spans schema shape, GraphQL documents, server wiring, or any GraphQL client, load the relevant rule(s) in the same session before finalizing the change. **Any change that adds or changes Supabase access in models** must also read **supabase-query-performance** end-to-end.

## Target and scope

- **Target**: `apps/graphql-server` only. Data access uses `@timed-fit/supabase-client` (no direct Supabase in mobile).
- **Roles**: Supabase `public.profiles.roles` is `profile_role[]`: `ADMIN`, `ATHLETE`. A profile can have multiple roles.

## Layer overview

| Layer | Purpose |
|-------|--------|
| **Schema** | GraphQL type definitions and field declarations; documents which types/fields require which roles via directives. Defined per entity and merged at the root. |
| **Resolvers** | Thin mapping: forward (parent, args, context) to the appropriate **model** function. No business logic or DB calls. Defined per entity and merged at the root. |
| **Models** | One per entity. Contain business logic and permission checks; call **connectors** for data. |
| **Connectors** | Wrap `@timed-fit/supabase-client` with GraphQL-friendly error handling, logging, optional batching. One per backend (here: Supabase), shared by all entities. |

Context is built in `main.ts`: inject the Supabase connector(s) and the current user (and their profile/roles) so resolvers and models can use them.

## Directory structure

Group by **entity** (auth, profile, etc.). Each entity folder contains that entity’s schema, model, and resolvers. Shared pieces (connectors, auth directive implementation, root schema) stay at the top level.

```
src/
├── connectors/
│   └── supabase.ts        # Supabase connector (shared)
├── entities/
│   └── <ENTITY_NAME>/
│       ├── <ENTITY_NAME>.directive.ts   # optional; auth uses auth.directive.ts for @auth
│       ├── <ENTITY_NAME>.schema.ts      # entity types and inputs
│       ├── <ENTITY_NAME>.model.ts       # data + business logic; use errors.ts for throws
│       └── <ENTITY_NAME>.resolver.ts    # thin delegation to model
├── schema/
│   ├── index.ts          # Merged typeDefs (entity schemas + root Query/Mutation)
│   └── root.ts           # Root Query and Mutation types (wire entity fields)
├── resolvers/
│   └── index.ts          # Merges entity resolvers + root-only (e.g. health)
├── errors.ts             # Error codes, throw helpers, formatError (Zalando-style)
└── main.ts               # Apollo server, context, formatError, schema + resolvers
```

- **Entity folder** under `entities/` (e.g. `entities/auth/`, `entities/post/`): `<entity>.schema.ts`, `<entity>.model.ts`, `<entity>.resolver.ts` (singular). Optional: `auth.directive.ts` for `@auth` schema transformation (auth entity only).
- **schema/root.ts**: Defines the root `Query` and `Mutation` types with all fields so the schema references entity types.
- **schema/index.ts**: Merges entity schemas and root schema and exports `typeDefs`.
- **Resolvers**: Each entity exports its resolver map from `<entity>.resolver.ts`. A single `resolvers/index.ts` merges them and adds root-only resolvers (e.g. `health`).

## Schema

- **Per entity**: In each entity folder, `<entity>.schema.ts` defines the types and inputs for that entity. Do **not** define the root `Query`/`Mutation` in entity schema; the root is in `schema/root.ts`.
- **Root**: `schema/root.ts` defines `type Query { ... }` and `type Mutation { ... }` with all fields, referencing types from entity schemas.
- **Merge**: `schema/index.ts` concatenates entity schemas and root and exports `typeDefs`.
- For any type or field that is restricted by role, add the **auth directive** and document the allowed roles.

**Role audiences** (`src/auth/roles.ts`):

| Constant | Roles | Use for |
|----------|--------|---------|
| `MOBILE_ROLES` | `ATHLETE` | Athlete mobile API |
| `ADMIN_ROLES` | `ADMIN` | CRM under `Query.admin` / `type Admin` |
| `AUTHENTICATED_ROLES` | `ATHLETE`, `ADMIN` | Shared ops such as `me` |

Build SDL with `authDirective(MOBILE_ROLES)` etc. in `schema/root.ts` so lists do not drift. Use `requireRoles(context, …)` in models for defense in depth.

**Auth directive (convention):**

- Name: `@auth(roles: [ProfileRole!]!)`. Roles: `ADMIN`, `ATHLETE` matching `profile_role`.
- Use on **root** fields and on **OBJECT** types (`Profile`, `Admin`, …) so nested fields inherit checks.
- Implement in `entities/auth/auth.directive.ts`: at runtime, check `context.profile.roles`; allow only if the user has at least one required role; otherwise call `throwNotAuthorized(...)` from `errors.ts` so the client gets `extensions.code: 'NOT_AUTHORIZED'`.
- Tests: `src/auth/auth.directive.test.ts`, `src/schema/schema-auth-audit.test.ts` (every root field must have `@auth` except public auth endpoints).

## Connectors

- **One Supabase connector** in `connectors/supabase.ts` that wraps `createClient` / `createClientAsUser` from `@timed-fit/supabase-client`.
- Resolvers and models receive the connector via **context** (e.g. `context.connectors.supabase`, `context.connectors.supabaseUser`), not by importing the client globally.

## Models

- One **model per entity** (e.g. `ProfileModel` in `entities/profile/profile.model.ts`, `AuthModel` in `entities/auth/auth.model.ts`). Models receive `context` and use `context.connectors`.
- Models contain data access and business logic (including permission checks). Resolvers **only** call model methods.

### Supabase access in models

Read the **supabase-query-performance** rule (`.cursor/rules/supabase-query-performance.mdc`) before writing or reviewing `.from()` / `.rpc()` calls. In short:

- Use **DataLoaders** (`src/loaders/createGraphQLLoaders.ts`) for repeated lookups on list/connection field resolvers.
- **Batch** counts and child rows in SQL (aggregates or RPCs), not by fetching all rows into Node.
- Add **indexes** (and RPCs when needed) via **supabase-migrations** for filters and sorts used in hot paths.

## Resolvers

- **Per entity**: Each entity’s `<entity>.resolver.ts` exports that entity’s Query and/or Mutation field resolvers (thin delegation to the entity model).
- **Merge**: `resolvers/index.ts` merges entity resolvers and adds root-only resolvers (e.g. `Query.health`).

## Error handling

Errors are modeled so clients get **machine-readable codes** in `response.errors[].extensions.code`. Use the shared **`src/errors.ts`** module; do not throw raw `Error` or parse messages on the client.

### Error codes and helpers

| Code | Use when | Helper |
|------|----------|--------|
| `NOT_FOUND` | Resource missing (e.g. entity by ID); front-end can show 404 or retry. | `throwNotFound(message?)` |
| `NOT_AUTHORIZED` | Auth required or insufficient roles; front-end shows login or forbidden. | `throwNotAuthorized(message?)` |
| `BAD_USER_INPUT` | Validation failure; prefer **Problem types in schema** for mutation inputs. | `throwBadUserInput(message)` |
| `INTERNAL_SERVER_ERROR` | Bugs / runtime errors; front-end shows generic error or retry. | `throwInternal(message?)` |

- **Models**: Import from `../../errors` (or `../errors` from entity folder). When a required resource is missing, throw `throwNotFound(...)` instead of returning `null`. When a mutation or field requires auth and the user is missing or lacks role, throw `throwNotAuthorized(...)`.
- **Auth directive**: Uses `throwNotAuthorized(...)` so auth failures surface as `extensions.code: 'NOT_AUTHORIZED'`.
- **Apollo Server**: `main.ts` passes `formatError` from `errors.ts` into the `ApolloServer` constructor so unknown errors get `code: INTERNAL_SERVER_ERROR` and production-safe messages.

### Errors vs Problem types in schema

- **Errors** (thrown, appear in `response.errors` with `extensions.code`): Use for NOT_FOUND, NOT_AUTHORIZED, and internal/server failures. These propagate and let the front-end branch on `code` without parsing messages.
- **Problem types** (union Success | Problem in schema): Use only for **mutation input validation** where the **customer** can fix the input (e.g. invalid email, invalid password). Model as a union result type with e.g. `invalidInputs: [{ field, message }]` so the client can show field-level messages. Do not overuse—reserve for actionable, user-fixable validation.

## Adding a new entity

1. Create a new folder under `src/entities/`, e.g. `src/entities/my-entity/` (use kebab-case for multi-word names, e.g. `post-comment/`).
2. Add `<entity>.schema.ts`: types and inputs for the entity (no root Query/Mutation).
3. Add `<entity>.model.ts`: data access and business logic using `context.connectors`.
4. Add `<entity>.resolver.ts`: resolvers that delegate to the model.
5. In `schema/root.ts`, add the new fields to `Query` and/or `Mutation`.
6. In `schema/index.ts`, include the new entity’s schema in the merge.
7. In `resolvers/index.ts`, merge the new entity’s resolvers.
8. Add `<entity>.model.test.ts` in the same entity folder with unit tests covering auth guards, error paths, and success cases.

## Tests

Every model file must have a sibling `<entity>.model.test.ts`. Tests use **vitest** and run with `pnpm nx run graphql-server:test`.

**Pattern** (mirror `notifications.model.test.ts` or `conversation.model.test.ts`):
- Create a `createMockContext` / `makeCtx` factory that accepts per-table mock data and builds a `GraphQLContext` with mocked `supabase` and optional `supabaseUser` connectors.
- Mock each table’s Supabase chain (`.from(table).select().eq()…`) as `vi.fn()` returning `Promise.resolve({ data, error })`.
- Cover at minimum:
  - **Auth guard**: method throws `NOT_AUTHORIZED` (`extensions.code`) when `context.profile` is null.
  - **Not found / no data**: method returns empty array or throws `NOT_FOUND` when the DB returns nothing.
  - **Happy path**: method maps DB rows to the expected output shape (camelCase, correct fields).
  - **Input validation**: method throws `BAD_USER_INPUT` for invalid inputs (empty body, self-reference, etc.).

## Codegen pipeline (mandatory after every schema change)

Any time the GraphQL schema changes — new type, new field, renamed field, new mutation, changed input — run the full codegen pipeline **before** reporting the task as done:

```bash
pnpm nx run graphql-server:export-schema && pnpm nx run mobile:codegen
```

This exports the updated SDL from the server and regenerates `apps/mobile/src/generated/graphql-types.ts`. Never skip it; stale generated types cause type errors in the mobile app that are invisible until the next build.

## Checklist when adding or changing entities

- [ ] Entity has its own folder under `entities/` with `<entity>.schema.ts`, `<entity>.model.ts`, `<entity>.resolver.ts`.
- [ ] New or changed types live in that entity’s schema and root is updated in `schema/root.ts` and `schema/index.ts`.
- [ ] Types or fields that are role-restricted have `@auth(roles: [ProfileRole!]!)` and are documented.
- [ ] Data access is in the entity **model**, using **connectors** from context.
- [ ] **Supabase performance**: list/connection field resolvers use loaders or parent hydration; no N+1 (see `supabase-query-performance` rule).
- [ ] Resolvers only delegate to the entity model.
- [ ] Context provides connectors and current user profile (with `roles`) for directives and models.
- [ ] **Errors**: Model throws from `errors.ts` where appropriate—e.g. `throwNotFound` when a required resource is missing, `throwNotAuthorized` when the operation requires auth and the user is missing or lacks role. Do not return `null` for “not found” on single-resource lookups when the client expects a result; throw so the client gets `extensions.code`.
- [ ] **Problem types**: For mutation input validation that the customer can fix (e.g. invalid email/password), consider a union result type (Success | Problem) with field-level messages; use `response.errors` + codes for NOT_FOUND, NOT_AUTHORIZED, and server failures.
- [ ] **Tests**: `<entity>.model.test.ts` exists alongside the model and covers auth guards, not-found/error paths, and at least one happy path per public method. Run `pnpm nx run graphql-server:test` to verify all tests pass.
- [ ] **Codegen** (**mandatory**): `pnpm nx run graphql-server:export-schema && pnpm nx run mobile:codegen` was run and `apps/mobile/src/generated/graphql-types.ts` is up to date.

## Additional resources

- For the original Apollo structure (models, connectors, resolvers), see [reference.md](reference.md).
- Broader GraphQL / Apollo rules: `graphql-schema`, `graphql-operations`, `apollo-server`, `apollo-client` under `.cursor/rules/` (see **Related rules** above).
- Supabase query performance: `supabase-query-performance` rule under `.cursor/rules/`.
- Supabase profile roles: `packages/supabase-migrations/supabase/migrations/20250308120000_profile_roles.sql` (`profile_role`: ADMIN, ATHLETE).
