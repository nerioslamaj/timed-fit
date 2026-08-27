# Admin CRM

Vite React SPA for **ADMIN** users. GraphQL only — never import `@timed-fit/supabase-client`.

```bash
pnpm nx run admin:serve
```

Set `VITE_GRAPHQL_URI=http://localhost:4000/graphql` (see `.env.example`).

Deploy: S3 + CloudFront via the Release workflow. After schema changes:

```bash
pnpm nx run admin:codegen:full
```
