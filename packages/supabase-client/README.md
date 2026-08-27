# @timed-fit/supabase-client

Typed Supabase client for **server-side** use (the GraphQL server). Mobile and admin must never import this package — they talk to GraphQL only.

After applying migrations, regenerate types:

```bash
pnpm nx run supabase-migrations:gen-types
```
