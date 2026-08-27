# Mobile (athletes)

Expo (React Native) app for **ATHLETE** users. Talks to GraphQL only — never import `@timed-fit/supabase-client`.

```bash
pnpm nx run mobile:start
```

Set `EXPO_PUBLIC_GRAPHQL_URI` (see `.env.example`) to `http://localhost:4000/graphql`.

Screen-level reads use `useFocusedQuery`. After schema changes:

```bash
pnpm nx run mobile:codegen:full
```
