# Feature plan and naming reference

## Feature plan template

Use this when scoping a feature before implementing (optional but recommended).

```markdown
## Feature: [Name]

### Database (supabase-migrations)
- **Tables**: [table_name(s)] – [brief purpose]
- **Columns**: [list or "see migration"]
- **RLS**: [who can read/write]

### GraphQL (graphql-server)
- **Entity**: [EntityName] (folder: entities/entity-name)
- **Types**: [TypeName, InputName]
- **Query/Mutation**: [queryName], [mutationName]
- **Auth**: [@auth(roles: [...]) if applicable]

### Mobile (apps/mobile)
- **Routes**: [ScreenName] – [path, e.g. src/app/(app)/settings/index.tsx]
- **Components**: [ComponentName] – [purpose]
- **Data**: Calls [queryName] / [mutationName] via GraphQL
```

## Naming map (same concept, different syntax)

| Concept        | Supabase (DB)   | GraphQL (API)   | Mobile (UI)        |
|----------------|-----------------|-----------------|--------------------|
| Entity/table   | `exercises`      | `Exercise`       | `ExerciseList`      |
| Field          | `created_at`     | `createdAt`      | props/state same    |
| Field          | `user_id`        | `userId`        | same from API      |
| Enum           | `profile_role`  | `ProfileRole`    | use API enum value  |

- DB: always snake_case (tables, columns, enums type name).
- GraphQL: PascalCase for types/enums, camelCase for fields; entity folder name matches codebase convention.
- Mobile: PascalCase for components; routes live under `src/app/` (Expo Router); field names from GraphQL (camelCase) when using API data.
