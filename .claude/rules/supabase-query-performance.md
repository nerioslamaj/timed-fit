<!-- Efficient Supabase access patterns from apps/graphql-server models — DataLoaders, batched queries, aggregates/RPCs, indexes, avoiding N+1. Use when editing entity models, resolvers that touch the DB, or migrations that add indexes/RPCs. -->


# Supabase Query Performance (GraphQL server)

The GraphQL server is the only backend. All Postgres access happens in **models** (`apps/graphql-server/src/entities/*/*.model.ts`) via `context.connectors.supabase` (service role) or `context.connectors.supabaseUser` (RLS). Clients never touch Supabase directly.

## Goals

| Optimize | Avoid |
|----------|-------|
| Round-trips per request | N+1 from field resolvers |
| Rows transferred vs. data needed | Fetching all child rows to count in JS |
| Index-friendly filters | Unbounded `.in(...)` on full-table scans |
| One batched query per relation per request | Per-node `getById` in loops |

## Rule 1 — Resolvers must not query the DB

Field resolvers that call `Model.getX(ctx, parent.id)` once per parent cause N+1. Use a DataLoader on `context.loaders` or hydrate the field on the parent in the list/query model method.

```ts
// resolver — batched via DataLoader
lastMessage: (parent, _, ctx) =>
  ctx.loaders.conversationLastMessage.load(parent.id),
```

Existing loaders live in `src/loaders/createGraphQLLoaders.ts`. The map starts empty; extend that file (and `GraphQLLoaders` in `src/context.ts`) when adding a new loader.

## Rule 2 — Batch list fields in the model, not per row

- Paginate first (indexed sort column), then batch fetch only the page's IDs for `lastMessage` / `unreadCount` / `tags`.
- Replace `for (const id of ids) { await count(id) }` with one `.in('id', ids)` and group in memory.

## Rule 3 — Count and aggregate in SQL, not Node

Use PostgREST aggregates for feed cards:

```ts
await client
  .from('post_poll_votes')
  .select('post_id, poll_option_kind, count:id.count()')
  .in('post_id', postIds);
```

Keep a narrow row-fetch fallback if aggregates fail in edge environments.

## Rule 4 — Filter with joins, not materialized ID lists

```ts
// Good — inner join via PostgREST
client
  .from('posts')
  .select(`${POST_COLS}, profiles!inner(catalog entity_id)`)
  .eq('profiles.catalog entity_id', catalog entityId);
```

Map nested `profiles` out via a `pickPostRow()` helper so it doesn't leak into domain types.

## Rule 5 — Use RPC when PostgREST cannot batch

Examples in repo (`packages/supabase-migrations/supabase/migrations/*_query_perf_indexes_and_batch_functions.sql`):

- `batch_conversation_last_messages(uuid[])` — `DISTINCT ON (conversation_id)` latest message.
- `batch_conversation_unread_counts(uuid, uuid[])` — unread counts for an inbox page.

RPCs should be `STABLE`, `SECURITY DEFINER`, `SET search_path = public`, and `GRANT EXECUTE … TO service_role`. Always provide a per-id fallback in the model so local dev without the migration still works.

## Rule 6 — Indexes match model filter/sort columns

When a model filters or sorts on a column, add a btree index in a migration. Common ones already present:

| Table | Index | Supports |
|-------|-------|----------|
| `conversation_participants` | `(profile_id)` | User's conversation list |
| `messages` | `(conversation_id, created_at DESC)` | Last message, unread |
| `conversations` | `(updated_at DESC)` | Inbox ordering |
| `profiles` | `(catalog entity_id)` | University-scoped feed join |
| `posts` | `(created_at DESC)`, `(author_id)` | Feeds |

After `db-push`: **`pnpm nx run supabase-migrations:gen-types`** is mandatory.

## Rule 7 — Pagination caps

Use `DEFAULT_PAGE_SIZE` / `MAX_PAGE_SIZE` from `src/util/connection.ts`. Never return unbounded lists.

## Anti-patterns checklist

- [ ] Field resolver calls `Model.getById` per array element
- [ ] Hydration fetches all poll vote/comment rows for a page of posts
- [ ] `ILIKE '%keyword%'` on large tables without accepting seq-scan cost
- [ ] `auth.admin.listUsers` pagination to find one email
- [ ] Loading entire catalog tables on every request
- [ ] `.select('*')` when fewer columns map to GraphQL

## Workflow for a new batched field

1. Identify the N+1 (sibling field resolvers on a list/connection).
2. Add `batchGet…` on the entity model (single round-trip or RPC).
3. Register a DataLoader in `createGraphQLLoaders.ts` and `GraphQLLoaders` in `context.ts`.
4. Point the resolver at `ctx.loaders.<name>.load(key)`.
5. New filters/sorts → migration index (RPC only when PostgREST cannot batch).
6. Extend `<entity>.model.test.ts` mocks for the batch / `.rpc` chain.
7. Run `pnpm nx run graphql-server:test` and `graphql-server:typecheck`.

## Reference

- Loaders: `apps/graphql-server/src/loaders/createGraphQLLoaders.ts`
- Conversation batching: `entities/conversation/conversation.model.ts`
- Post feed hydration: `entities/post/post.model.ts`
- Index/RPC migration: `packages/supabase-migrations/supabase/migrations/*_query_perf_indexes_and_batch_functions.sql`
