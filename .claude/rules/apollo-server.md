<!-- Apollo Server 5.x internals for apps/graphql-server — context, plugins, error formatting, lifecycle. Use when editing main.ts, context wiring, request plugins, or formatError. -->


# Apollo Server 5.x

`apps/graphql-server` runs Apollo Server 5 with Express integration (`@as-integrations/express5`). Schema and resolvers come from `src/schema/` and `src/resolvers/`; context lives in `src/context.ts`. See the [graphql-server skill](../skills/graphql-server/SKILL.md) for entity layout — this rule covers server-wide mechanics.

## Server bootstrap

```ts
const server = new ApolloServer<GraphQLContext>({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
  formatError, // from src/errors.ts — never let stack traces leak
});

await server.start();

app.get("/health", (_req, res) => res.status(200).send("ok"));

app.use(
  "/graphql",
  cors(),
  express.json(),
  expressMiddleware(server, {
    context: createContext, // per-request
  }),
);
```

## Context

- Type the context generic on `ApolloServer<GraphQLContext>` and on `expressMiddleware`.
- Build context per request: authenticate from headers, load `profile`, attach `connectors` (Supabase clients) and `loaders` (per-request DataLoaders).
- Never reuse context across requests; never store request-specific state in module scope.

## Error formatting

- Use `formatError` from `src/errors.ts` to:
  - Preserve `extensions.code` for known errors (`NOT_FOUND`, `NOT_AUTHORIZED`, `BAD_USER_INPUT`).
  - Map anything unknown to `INTERNAL_SERVER_ERROR` with a generic message in production.
- Resolvers throw via the `throwNotFound` / `throwNotAuthorized` / `throwBadUserInput` / `throwInternal` helpers; never throw bare `Error` from a resolver.

## Plugins

- `ApolloServerPluginDrainHttpServer` is required for graceful shutdown.
- Custom plugins (auth audit, logging, etc.) implement `ApolloServerPlugin<GraphQLContext>` and live under `src/plugins/`.
- Per-request hooks (`requestDidStart` → `didResolveOperation`, `willSendResponse`, `didEncounterErrors`) are the right place for logging and tracing.

## Performance

- Resolvers never touch the DB directly — they delegate to models or load through `context.loaders` to avoid N+1.
- Use `DataLoader` instances created **per request** inside context (see `src/loaders/`).
- Reach for `@defer` / `@stream` only when a clear field-level latency benefit exists.

## Ground rules

- Apollo Server 5 only (not v4 patterns).
- Authentication in context, authorization via the `@auth` directive (and `requireRoles` in models for defense in depth).
- Never expose stack traces or raw DB errors to clients.

## References

- [Apollo Server docs](https://www.apollographql.com/docs/apollo-server)
- [`@as-integrations/express5`](https://github.com/apollo-server-integrations/apollo-server-integration-express5)
