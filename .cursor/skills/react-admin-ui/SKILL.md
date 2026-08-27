---
name: react-admin-ui
description: Vite/React admin CRM app (apps/admin). Covers React Router routes, Radix Themes + Tailwind CSS v4, Apollo Client 4, session auth via GraphQL, VITE_* env vars, and ADMIN role gating. No Supabase in the browser. Use when adding or changing admin screens, components, or GraphQL operations. Pair with the react-best-practices and react-view-transitions rules (.cursor/rules/) for performance and animations.
---

# React Admin UI (apps/admin)

**Context:** Timed Fit Admin is a static React SPA for **ADMIN** users (CRM). It talks only to the GraphQL server.

## Companion rules (read with this skill)

When this skill is invoked, also read the matching rule under `.cursor/rules/`:

- `react-best-practices` — React SPA performance (waterfalls, bundle size, re-renders)
- `react-view-transitions` — `<ViewTransition>`, route and state animations
- `apollo-client` — Apollo Client 4 patterns (queries, mutations, cache)
- `graphql-operations` — naming, fragments, codegen for the colocated `graphql.ts` files

## Hard rules

- **No Supabase** in `apps/admin` — no `@timed-fit/supabase-client` or `@supabase/supabase-js`.
- **ADMIN role required** — after `me` loads, users without `ADMIN` see `WrongAudienceScreen` and must sign out. Server enforces `@auth(roles: [ADMIN])` on admin fields.
- **Build-time env:** `VITE_GRAPHQL_URI` (must include `/graphql` path). Never put secrets in Vite env.
- **No raw form controls** — use Radix Themes `Button`, `TextField`, `Heading`, `Text`, etc. Do not add native `<button>`, `<input>`, `<label>`, or heading tags for standard UI.
- **Follow the design system** — read [apps/admin/DESIGN.md](../../apps/admin/DESIGN.md) before any UI work (required).
- **Mobile-first** — design and implement layouts from the smallest viewport up; verify at &lt;768px before desktop polish.

## Structure

```
apps/admin/src/
  main.tsx, App.tsx
  theme/
    vercel-tokens.css         # DESIGN.md → Radix CSS variable overrides
    interaction-baseline.css  # pointer / not-allowed cursors (no Tailwind preflight)
  components/
    AdminTheme.tsx            # Theme provider + PRIMARY_BUTTON_PROPS
    AdminAppShell.tsx         # Protected chrome: sidebar + top bar + mobile drawer
    AdminProtectedLayout.tsx  # Wraps protected routes with AdminAppShell + Outlet
    AdminPageShell.tsx        # Bare/auth pages only (sign-in, loading, wrong audience)
    AdminPageHeader.tsx       # Title/subtitle/actions helper (used inside AppShell)
    AdminAuthCard.tsx         # Sign-in card chrome
    ThemeToggle.tsx
    PageLoading.tsx
    WrongAudienceScreen.tsx
  context/AuthContext.tsx
  lib/graphql.ts, lib/roles.ts
  routes/
    sign-in/                  # SignInPage.tsx + graphql.ts
    dashboard/                # DashboardPage.tsx + graphql.ts
  generated/graphql-types.ts
```

## Routing

- **React Router** (`BrowserRouter` in `App.tsx`, inside `AdminThemeProvider`).
- `/sign-in` — public; redirects to `/` when session exists.
- `/*` — protected; requires session + `ADMIN` on `me.roles`.
- SPA: CloudFront must map 403/404 → `index.html` (see `apps/admin/README.md`).

## GraphQL

- Operations colocated per route in `src/routes/<route>/graphql.ts`.
- Use generated types: `useQuery<MeQuery>(ME)`, etc.
- Run `pnpm nx run admin:codegen:full` after schema changes.

## Design system (required)

**Source of truth:** [apps/admin/DESIGN.md](../../apps/admin/DESIGN.md) (Vercel-inspired CRM look).

### Theme setup

- `AdminThemeProvider`: `accentColor="blue"`, `grayColor="gray"`, `radius="small"` (6px), `panelBackground="solid"`.
- Tokens in `src/theme/vercel-tokens.css` map DESIGN.md colors to Radix CSS variables (`--admin-canvas-soft`, `--gray-12`, `--blue-9`, etc.).
- **Light default**; `ThemeToggle` + `localStorage` key `admin.theme.appearance`.

### Component rules

| Pattern | Implementation |
|---------|----------------|
| **App chrome** | `AdminAppShell` + `AdminProtectedLayout` — sidebar hidden below `md` (768px); hamburger opens overlay drawer; static sidebar at `md+`; drawer closes on navigate, backdrop click, or Escape |
| **Bare / auth layout** | `AdminPageShell` + `AdminPageHeader` — sign-in, loading, wrong-audience only (not protected routes) |
| **Primary CTA** | `<Button {...PRIMARY_BUTTON_PROPS}>` — `color="gray"` `highContrast` (ink `#171717`). One per screen. |
| **Accent / link** | `color="blue"` sparingly — `#0070f3`, at most one accent action per screen |
| **Auth card** | `AdminAuthCard` on sign-in flows |
| **Forms** | `TextField.Root size="2"` (40px height); labels `Text size="2" weight="medium"` |
| **Technical labels** | Geist Mono via `fontFamily: '"Geist Mono", …'` on `Text` (eyebrows, table headers) |
| **Typography** | Geist Sans body; display headings with negative letter-spacing per DESIGN.md |
| **Secondary actions** | `Button variant="outline"` |

### Responsive checklist (new features)

- Collapsible nav via `AdminAppShell` — do not add per-page sidebars.
- Shell content gutters: `px-4 md:px-6`, `py-6 md:py-8`.
- Stack or `wrap` header actions on narrow screens.
- Grids: `grid-cols-1` default; multi-column only at `md` / `lg`.
- 44px minimum touch targets for icon-only controls (`IconButton size="2"`).

### Don’t

- Gradients on CRM surfaces (hero-only in marketing; not admin).
- Extra accent colors beyond ink + gray + link blue.
- Font weight 700 on headings.
- Native `<button>`, `<input>`, `<label>` for standard UI.
- Tailwind for colors/typography on Radix components — use Radix props and theme tokens.
- Permanent visible sidebar on viewports &lt;768px.

### Spacing (4px grid)

Use Radix `gap`, `p`, `m` props: `1`=4px, `2`=8px, `3`=12px, `4`=16px, `5`=20px, `6`=24px, `8`=32px. Tailwind only for page layout: `min-h-screen`, `max-w-*`, `mx-auto`, `px-*`.

## Styling (Radix Themes + Tailwind)

- Package: `@radix-ui/themes`; fonts: `@fontsource/geist-sans`, `@fontsource/geist-mono`.
- Icons: `react-icons` — import per icon set (e.g. `import { HiSun } from 'react-icons/hi2'`). Use `aria-label` on icon-only buttons; set `verticalAlign: 'middle'` on icons (see npm guide).
- **CSS layers** in `src/index.css`: Radix in `layer(radix)`; Tailwind **theme + utilities only** (no preflight) in `layer(tailwind)`; token + interaction overrides in `layer(admin)`. `interaction-baseline.css` restores `cursor: pointer` / `not-allowed` (omitted with preflight). See [Radix styling — Tailwind](https://www.radix-ui.com/themes/docs/overview/styling#tailwind-base-styles).

| Layer | Use for |
|-------|---------|
| **Radix Themes** | `Button`, `TextField`, `Card`, `Callout`, `Heading`, `Text`, `Badge`, `Spinner`, `Flex`, `Box` |
| **Tailwind** | Page layout only — not colors, borders, or typography on Radix elements |
| **admin** | `vercel-tokens.css` overrides |

## Session

- Tokens in `sessionStorage` (`admin.auth.access_token`, `admin.auth.refresh_token`).
- `AuthContext`: `setSession`, `clearSession`, `refreshSession`.
- Apollo: proactive JWT expiry + retry on 401/`NOT_AUTHORIZED`.

## Local dev

```bash
cp apps/admin/.env.example apps/admin/.env.local
pnpm nx run graphql-server:start
pnpm nx run admin:serve
```

## Related skills

- [implement-admin-feature-e2e](../implement-admin-feature-e2e/SKILL.md)
- `react-best-practices` rule — companion; read whenever this skill is invoked
- `react-view-transitions` rule — companion; read whenever this skill is invoked
- [graphql-server](../graphql-server/SKILL.md)
- `graphql-operations` + `apollo-client` rules under `.cursor/rules/`
