<!-- Designing GraphQL schema in apps/graphql-server — type design, nullability, pagination, errors, security. Use when editing *.schema.ts or schema/root.ts. -->


# GraphQL Schema Design

Schema lives per entity in `apps/graphql-server/src/entities/<entity>/<entity>.schema.ts`, merged at `src/schema/root.ts`. See the [graphql-server skill](../skills/graphql-server/SKILL.md) for entity layout. This rule covers the design rules for the GraphQL types themselves.

## Nullability

| Pattern    | Meaning                              | When to use |
|------------|--------------------------------------|--------------|
| `String`   | nullable                             | Truly optional fields |
| `String!`  | always has a value                   | IDs, required scalars |
| `[Foo!]!`  | non-null list, non-null items        | **Default for lists** — prefer empty list over null |
| `[Foo]`    | nullable list, nullable items        | Avoid |

Use `!` (non-null) whenever the field cannot legitimately be null — it makes the client easier to write and removes empty branches in UI.

## Type design

- Model types around **domain concepts** (`Post`, `Conversation`), not database tables.
- One entity = one folder = one main type + its inputs.
- Keep types focused; flatten over deep nesting.
- Use **interfaces** for shared fields (`interface Node { id: ID! }`) and **unions** for mutually exclusive shapes.

## Mutations

- Single input pattern: `mutation createPost(input: CreatePostInput!): Post!`.
- Return the affected entity (so clients can update their cache without refetching).
- Model around business operations, not CRUD verbs (e.g. `publishPost`, not `updatePostStatus`).

## Errors vs Problem types

- **Errors** (thrown, surfaced via `response.errors[].extensions.code`): use for `NOT_FOUND`, `NOT_AUTHORIZED`, server failures.
- **Problem types** (union `MutationResultSuccess | MutationResultProblem` with `invalidInputs: [{ field, message }]`): use when the **user can fix the input** (invalid email, weak password). Don't over-use — reserve for actionable validation.

## Pagination

- Use Relay-style **connections** for any list that can grow unbounded: `posts(first: Int, after: String): PostConnection!` with `edges`, `nodes`, `pageInfo`.
- Cap page sizes with `DEFAULT_PAGE_SIZE` / `MAX_PAGE_SIZE` from `src/util/connection.ts`.
- Never expose an unbounded list field without `first`/`limit`.

## Security

- Apply `@auth(roles: [...])` at the **type** level (e.g. `Profile`, `Admin`) so nested fields inherit, and at the **root** field level on every Query/Mutation.
- Audience constants live in `src/auth/roles.ts` (`MOBILE_ROLES`, `ADMIN_ROLES`, `AUTHENTICATED_ROLES`).
- Never expose internal DB columns, audit timestamps, or raw email lists without explicit auth checks.

## Naming

- Types: `PascalCase` (`Profile`, `Exercise`).
- Fields: `camelCase` (`createdAt`, `authorId`).
- Enums: `SCREAMING_SNAKE_CASE` values (`DRAFT`, `PUBLISHED`).
- Inputs: `<Action><Entity>Input` (`CreateExerciseInput`, `UpdateProfileInput`).

## Ground rules

- Use `!` whenever the field cannot be null.
- Lists are `[Type!]!`.
- Every root field has `@auth(roles: [...])` — caught by `src/schema/schema-auth-audit.test.ts`.
- Add `"""description"""` above **every named type** (`type` / `input` / `enum` / `union` / `interface` / `directive`) and **every field** (including root `Query` / `Mutation`). Prefer one concise sentence on what it is, who it’s for, and what the value means (nullability, empty-list gotchas, viewer-relative fields). Enum values and trivial args (`first` / `after`) are optional unless ambiguous.
- Never break existing fields without deprecation (`@deprecated(reason: "...")`).
