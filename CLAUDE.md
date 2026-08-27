# Claude guidance for Timed Fit

Timed Fit is a fitness app (profiles, timed routines, exercise library) plus an admin CRM. Read [AGENTS.md](./AGENTS.md) for monorepo layout, [ARCHITECTURE.md](./ARCHITECTURE.md) for the data-flow diagram, and [wiki/index.md](./wiki/index.md) for product/business context.

## Skills — when to load them

Before writing code in any layer, read the matching skill file end-to-end and follow it.

| Task | Skill to read |
|------|--------------|
| Adding/changing a DB table or column | [supabase-migrations](.claude/skills/supabase-migrations/SKILL.md) |
| Adding/changing a GraphQL type, query, or mutation | [graphql-server](.claude/skills/graphql-server/SKILL.md) |
| Adding/changing a mobile screen or route | [react-native-ui](.claude/skills/react-native-ui/SKILL.md) |
| Feature: DB + API + **mobile** | [implement-athlete-feature-e2e](.claude/skills/implement-athlete-feature-e2e/SKILL.md) |
| Feature: DB + API + **admin CRM** | [implement-admin-feature-e2e](.claude/skills/implement-admin-feature-e2e/SKILL.md) |
| Admin screens / routes / components | [react-admin-ui](.claude/skills/react-admin-ui/SKILL.md) |
| Writing a PR description | [write-pr-description](.claude/skills/write-pr-description/SKILL.md) |

## Rules — read on demand for context

Smaller, focused context files live under [.claude/rules/](./.claude/rules/) and mirror the Cursor rules under [.cursor/rules/](./.cursor/rules/).

| When working on | Rule |
|-----------------|------|
| Apollo Client in any client app | [apollo-client](.claude/rules/apollo-client.md) |
| Apollo Server internals (context, plugins, errors) | [apollo-server](.claude/rules/apollo-server.md) |
| GraphQL operation files in client apps | [graphql-operations](.claude/rules/graphql-operations.md) |
| GraphQL schema design in `apps/graphql-server` | [graphql-schema](.claude/rules/graphql-schema.md) |
| Supabase access from graphql-server models | [supabase-query-performance](.claude/rules/supabase-query-performance.md) |
| Admin React SPA performance | [react-best-practices](.claude/rules/react-best-practices.md) |
| `<ViewTransition>` animations in admin | [react-view-transitions](.claude/rules/react-view-transitions.md) |
| React Native + Expo performance and UI | [react-native-skills](.claude/rules/react-native-skills.md) |
| Mobile shared components (NativeWind styling) | [mobile-components-ui](.claude/rules/mobile-components-ui.md) |

## Hard rules

- **No Supabase in mobile or admin.** All data goes through GraphQL.
- **No direct DB access from resolvers.** Use `context.connectors` only.
- **Role audiences:** Mobile API → `MOBILE_ROLES` (`ATHLETE`). Admin API → `ADMIN_ROLES` (`ADMIN`). See `apps/graphql-server/src/auth/roles.ts`.
- **Subscription is not a role.** Do not add `SUBSCRIBER` to `profile_role`.
- **Naming alignment:** `snake_case` in DB → `PascalCase` GraphQL types + `camelCase` fields → PascalCase UI + `camelCase` props.
- **One entity folder per resource** in `apps/graphql-server/src/entities/<entity>/`.
- **Admin GraphQL** nests under `Query.admin` / `type Admin`. Do not add admin-only fields on the root Query.
- **Migrations never run from a PR.** Only Release on `develop` / `main`.
- **TypeScript strict mode.** Avoid `any`; use generated types from `packages/supabase-client/src/generated/database.types.ts`.
- **Mobile screen data fetching:** Use `useFocusedQuery` for screen-level GraphQL reads — not raw `useQuery` — unless explicitly told otherwise.

## Key NX commands

```bash
pnpm nx run graphql-server:serve
pnpm nx run mobile:start
pnpm nx run admin:serve
pnpm nx run supabase-migrations:db-push
pnpm nx run supabase-migrations:gen-types
pnpm nx run graphql-server:export-schema
pnpm nx run mobile:codegen:full
pnpm nx run admin:codegen:full
```

## Auth

Auth roles are `ADMIN` and `ATHLETE`. Apply `@auth(roles: [...])` using constants from `auth/roles.ts`.

## Error handling

Use Zalando-style errors: `extensions.code` + Problem types in `apps/graphql-server/src/errors.ts`. Do not throw raw JS errors from resolvers.
