---
title: "Timed Fit — Business & Product Wiki"
scope: root
module: null
path: "."
status: draft
last_updated: 2026-08-27
owners: []
tags: [business-model, audience, customers, product-decisions, risks]
related_docs: [README.md, AGENTS.md, ARCHITECTURE.md, CLAUDE.md]
children:
  - apps/graphql-server/wiki/index.md
  - apps/mobile/wiki/index.md
  - apps/admin/wiki/index.md
  - packages/supabase-client/wiki/index.md
  - packages/supabase-migrations/wiki/index.md
  - packages/tsconfig/wiki/index.md
---

# Timed Fit — Business & Product Wiki

Business and product knowledge lives here, alongside the code. [`AGENTS.md`](../AGENTS.md) and [`ARCHITECTURE.md`](../ARCHITECTURE.md) describe how the code is structured; this wiki captures **why**.

Each app under `apps/` and each package under `packages/` has its own `wiki/index.md` (see `children` in the frontmatter). Use this root page for product-wide context; use a module page for context that belongs to one app or package.

## Frontmatter schema

Every wiki page uses the same fields. Extend a page if it needs more, but keep these aligned:

| Field | Meaning |
|-------|---------|
| `title` | Page heading |
| `scope` | `root` \| `app` \| `package` |
| `module` | Nx project name, or `null` on the root |
| `path` | Repo-relative path of the module (`.` on the root) |
| `status` | `draft` until the page has real content; then `active` |
| `last_updated` | ISO date (`YYYY-MM-DD`) |
| `owners` | People or teams responsible for the page |
| `tags` | Freeform topic labels |
| `related_docs` | Code docs to cross-link (`README.md`, `ARCHITECTURE.md`, …) |
| `children` | Root only — module wiki paths |
| `parent` | Module pages only — `../../../wiki/index.md` |

Prefer many small, cross-linked pages over one large document. A module can later add `wiki/<topic>.md` (e.g. `wiki/risks.md`) if `index.md` grows.
