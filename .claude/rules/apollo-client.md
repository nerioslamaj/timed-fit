<!-- Apollo Client 4.x patterns for React applications (mobile, admin). Use when writing queries, mutations, fragments, cache logic, or configuring Apollo Client in any client app. -->


# Apollo Client 4.x

Use Apollo Client 4 patterns in `apps/mobile` and `apps/admin`. Each app wires its own `ApolloClient` in `src/lib/graphql.ts` (admin) or its provider (mobile).

## Hooks

- `useQuery` for client-side data; always handle `loading`, `error`, and empty states in the UI.
- `useMutation` for writes; rely on the mutation's return value to update the cache when the server returns affected entities.
- `useSuspenseQuery` / `useBackgroundQuery` are preferred in new client code when a `<Suspense>` boundary exists upstream.
- Never store `ApolloClient` in `useState`; create it at module scope or in context.

## Queries

```tsx
import { gql, useQuery } from "@apollo/client";

const GET_USER = gql`
  query GetUser($id: ID!) {
    user(id: $id) {
      id
      name
    }
  }
`;

const { data, loading, error } = useQuery<GetUserQuery>(GET_USER, {
  variables: { id },
});
```

- One query per page, composed from colocated fragments.
- Use generated types from `src/generated/graphql-types.ts` for `useQuery<...>` / `useMutation<...>`.
- Fragments are for **colocation**, not reuse — each fragment describes one component's data needs.

## Mutations

- Schema should return everything needed to update the cache; avoid manual `cache.modify` or wide `refetchQueries`.
- For optimistic UI, use `optimisticResponse` and a narrow `update`/`refetchQueries` only when the server response is insufficient.
- Catch errors via the mutation result (`error`) or the rejected promise from `mutate(...)`.

## Cache and fetch policies

- **Admin:** Default `cache-first` for read-heavy data; `network-only` for real-time or after-mutation reads.
- Configure `typePolicies.keyFields` for types without `id`. Set `keyFields: false` for grouping wrapper types.
- Enable data masking in new apps so components only see fields declared in their own fragments.

## Mobile (`apps/mobile`) — focus-aware fetching

**Default for screen-level reads:** `useFocusedQuery` from `@/hooks/useFocusedQuery` — not raw `useQuery` — unless the user explicitly asks otherwise. See the [react-native-ui skill](../skills/react-native-ui/SKILL.md) for full guidance.

| Concern | Pattern |
|---------|---------|
| Tab / stack screen UGC (feeds, profiles, messages, notifications) | `useFocusedQuery` → skips when unfocused, `cache-and-network` on every focus |
| Auth gate (`app/index.tsx`) | `useQuery` (`ME` before tabs) |
| Tab bar badges | `useHasUnreadMessages` / `useHasUnreadNotifications` with `cache-and-network` |
| Global tag colors | `TagColorProvider` → `useQuery` + `cache-first` on `CATEGORIES` |
| List items / presentational components | No queries — data from props |
| Settings / forms (low churn) | `useQuery` until migrated |

```tsx
import { useFocusedQuery } from "@/hooks/useFocusedQuery";

const { data, loading, error, refetch } = useFocusedQuery<HomeFeedResult>(
  HOME_FEED,
  { variables },
);
```

- Loading UX: `LoadingScreen` only when `loading && !data`; keep cached UI on refocus.
- Relay pagination: `homeFeed`, `conversations`, `Profile.posts`, etc. have merge policies in `apps/mobile/src/lib/graphql.ts`.
- Screen tests: mock `useFocusEffect` from `expo-router` (see `apps/mobile/src/test-utils/setup.ts`). The global setup also mocks `usePathname`; per-test `vi.mock("expo-router", …)` overrides must include `usePathname` when rendering components that use it (e.g. `PostCard`, `CommentRow`).

## Errors

- Branch on `error.graphQLErrors[0]?.extensions?.code` (e.g. `NOT_AUTHORIZED`, `NOT_FOUND`) — never parse messages.
- The shared error link in each app handles 401/`NOT_AUTHORIZED` retries; do not add per-call retry logic.

## Codegen

After any schema change run, in order:

```bash
pnpm nx run graphql-server:export-schema
pnpm nx run mobile:codegen:full       # or admin:codegen:full
```

## References

- [Apollo Client docs](https://www.apollographql.com/docs/react)
- [Apollo Client GitHub](https://github.com/apollographql/apollo-client)
