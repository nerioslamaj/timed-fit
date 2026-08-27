<!-- Writing GraphQL queries, mutations, and fragments in client apps. Use when editing colocated graphql.ts / *.graphql files in mobile or admin. -->


# GraphQL Operations

Operations live colocated with the screen/route that uses them (e.g. `apps/admin/src/routes/dashboard/graphql.ts`). Generated types come from `src/generated/graphql-types.ts` — run codegen after server schema changes.

## Naming

- Always name operations: `query GetUser`, `mutation CreatePost`, `subscription OnMessageReceived`.
- One named operation per export; one main query per page assembled from fragments.
- Pattern: `Get*` / `List*` / `Search*` for queries, `Create*` / `Update*` / `Delete*` for mutations.

## Variables

- All dynamic values pass through variables — never inline literals (`user(id: "123")`).
- Declare required variables with `!` and add defaults where sensible:

```graphql
query SearchPosts($query: String!, $first: Int = 20, $status: PostStatus) { ... }
```

## Fragments

- **Colocation over reuse** — each fragment describes one component's data, not a generic shared selection.
- Define fragments next to the component that consumes them; compose them into the page-level query.
- Always include `id` for cacheable types so Apollo can normalize.

```ts
export const USER_AVATAR_FRAGMENT = gql`
  fragment UserAvatar on User {
    id
    name
    avatarUrl
  }
`;
```

## Field selection

- Request only the fields the UI uses — over-fetching bloats network and cache and creates spurious re-renders.
- Avoid deep, speculative nesting ("might need it later") — add it when a real consumer exists.
- Use `@include(if: ...)` / `@skip(if: ...)` for conditional fields driven by variables.

## Mutations

- Mutation responses should return everything Apollo needs to update the cache — push that requirement back into the GraphQL server.
- Pair mutations with the smallest possible `refetchQueries` only when the schema can't return enough.

## Codegen and tooling

```bash
pnpm nx run graphql-server:export-schema
pnpm nx run mobile:codegen:full       # or admin
```

Use the generated `*Query`, `*QueryVariables`, `*Mutation`, `*MutationVariables` types in component code; never re-declare them by hand.

## Ground rules

- All operations are named.
- No hardcoded values — always variables.
- Always include `id` on cacheable types.
- Fragments live next to their owning component.
