# Changesets

Versioning for this monorepo uses `@changesets/cli`.

```bash
pnpm changeset
```

If a change does not require a release (e.g. CI / docs / private-app-only changes), use:

```bash
pnpm changeset --empty
```
