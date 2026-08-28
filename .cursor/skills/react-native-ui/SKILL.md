---
name: react-native-ui
description: Guides mobile frontend architecture for the React Native (Expo) app: routing, screen vs component placement, navigation, focus-aware data fetching, context, and testing layout. Use when modifying app structure, adding screens or routes, organizing data and auth, or when the user asks about mobile architecture, Expo Router, or where to put code in the mobile app. Pair with the react-native-skills and mobile-components-ui rules (.cursor/rules/) for performance and styling.
---

# React Native Mobile Frontend Architecture

**Context:** Timed Fit is a fitness app. The mobile app is the ATHLETE client (sign-in + Hello World today; timed routines later).

## Companion rules (read with this skill)

When this skill is invoked, also read the matching rule under `.cursor/rules/`:

- `react-native-skills` — list performance, animations, RN UI patterns, monorepo native deps
- `mobile-components-ui` — StyleSheet-first styling with Expo UI and design tokens
- `apollo-client` — Apollo Client 4 patterns
- `graphql-operations` — naming, fragments, codegen for the colocated `graphql.ts` files

Also reference:

- **Design system**: `apps/mobile/design.md` — Nike Training Club-inspired monochrome + red accents, comprehensive design language
- **Design tokens**: `apps/mobile/src/theme/tokens.ts` — colors, spacing, typography, etc.

Apply this skill when making changes **only** to `apps/mobile`, with focus on **where** code lives and **how** screens, data, and navigation are structured. For granular UI and component design, use the `mobile-components-ui` rule and `design.md`.

## Scope

- **Target:** `apps/mobile` only. Do not change `apps/graphql-server` or other packages unless explicitly asked.
- **Design foundation:** All UI work follows `apps/mobile/design.md` and uses design tokens from `@/theme`.

## Structure

| Layer | Location | Purpose |
|-------|----------|---------|
| **Routes (screens)** | `apps/mobile/src/app/` | File-based routing (Expo Router). One screen per route folder as `SCREEN_NAME/index.tsx` (e.g. `(auth)/sign-in/index.tsx`, `(app)/profile/index.tsx`). Colocate GraphQL in the same folder. No `.test` files inside `app/`. Use route groups: `(auth)`, `(onboarding)`, `(app)`. |
| **App screen tests** | `apps/mobile/src/__tests__/` | Tests for app routes/screens. Sibling to `app/`; e.g. `sign-in.test.tsx`, `profile.test.tsx` importing from `@/app/(auth)/sign-in`, `@/app/(app)/profile`. |
| **Components** | `apps/mobile/src/components/` | Reusable UI; presentational or small, focused behavior. Component-level UI and design consistency: see the `mobile-components-ui` rule. |
| **Context / lib** | `apps/mobile/src/context/`, `src/lib/` | Auth, theme, and shared utilities. |

- One main component per file; route screens are the default export of `index.tsx` in each route folder.

## Navigation (Expo Router)

- **Imperative:** Use `router` from `expo-router` (e.g. `router.replace('/profile')`, `router.push('/sign-in')`).
- **Declarative:** Use `<Link href="...">` for navigable links.
- **Redirects:** Use `<Redirect href="..." />` in route components or layouts to send users to another route.

## Data and Responsibility

- **Screens:** Orchestrate data (hooks, context), layout, and composition of components. Keep rendering readable; move complex logic to hooks or `lib/`. Screens live in `src/app/`; the folder path defines the URL.
- **Components:** Receive data and callbacks via props; avoid direct GraphQL or auth inside presentational components when possible.
- **Imports:** Prefer `@/` or project path aliases (e.g. `@/components/Button`, `@/app/(app)/profile`).

## Data fetching (default for screens)

**Use `useFocusedQuery` for screen-level reads** — not raw `useQuery` — unless the user explicitly asks otherwise.

Hook: [`apps/mobile/src/hooks/useFocusedQuery.ts`](../../../apps/mobile/src/hooks/useFocusedQuery.ts)

Native tab screens stay mounted under `NativeTabs`. Without focus-aware fetching, inactive tabs over-fetch on app open and focused tabs serve stale `cache-first` data on revisit. `useFocusedQuery` fixes both:

| State | Behavior |
|-------|----------|
| Screen unfocused | Query **skipped** — no subscription, no network |
| Screen focused (incl. every revisit) | **`cache-and-network`** — show cache immediately, always hit network |
| First load | Full-screen `LoadingScreen` only when `loading && !data` |
| Refocus | Keep showing cached list; update when network returns (optional pull-to-refresh / `networkStatus === refetch`) |

```tsx
import { useFocusedQuery } from "@/hooks/useFocusedQuery";

const { data, loading, error, refetch } = useFocusedQuery<HomeFeedResult>(
  HOME_FEED,
  { variables, skip: !id },
);
```

**Use raw `useQuery` only for these exceptions:**

- Auth gate before tabs: [`app/index.tsx`](../../../apps/mobile/src/app/index.tsx) (`ME`)
- Tab bar badges: `useHasUnreadMessages` in [`(tabs)/_layout.tsx`](../../../apps/mobile/src/app/(app)/(tabs)/_layout.tsx)
- Global semi-static reference data: [`TagColorProvider`](../../../apps/mobile/src/components/TagColorProvider.tsx) (`CATEGORIES`, `cache-first`)
- Presentational components and list items — **never** query inside `renderItem`
- Low-churn settings/forms (profile-setup, edit-profile) until explicitly migrated

**Options:**

- `focused: false` — keep subscribed while unfocused (rare)
- Override `fetchPolicy` / `nextFetchPolicy` when intentional (e.g. explore search uses `network-only`)
- Prefer mutation return values + cache normalization over broad `refetchQueries`; navigation refetch keeps feeds fresh

**Tests:** Screen tests must mock `useFocusEffect` from `expo-router` (see [`src/test-utils/setup.ts`](../../../apps/mobile/src/test-utils/setup.ts)). The global setup also mocks `usePathname` (default `"/"`). If a test file overrides `vi.mock("expo-router", …)` and renders components that call `usePathname` (e.g. `PostCard`, `CommentRow`), include `usePathname` in that override too — return a route string that matches the screen under test when navigation behavior depends on it. Add unit coverage in [`useFocusedQuery.test.ts`](../../../apps/mobile/src/hooks/useFocusedQuery.test.ts) when changing the hook.

## Naming and Conventions

- Clear names: `Button`, `Card`, `OnboardingSlide` for components; route folders match screen purpose.
- PascalCase for components and screen files; consistent file names across the app.
- Share types via `src/types/` or colocated types when trivial.

## Checklist for New Features / Screens

- [ ] Changes are only in `apps/mobile`.
- [ ] New full-screen views go in `src/app/` as a route folder (e.g. `(app)/my-screen/index.tsx`); tests in `src/__tests__/`; reusable UI in `src/components/`.
- [ ] Data and auth live in screens, context, or lib; presentational components stay dumb where possible.
- [ ] Screen-level GraphQL reads use `useFocusedQuery` (not raw `useQuery`), unless a documented exception applies.
- [ ] Navigation uses Expo Router (`router`, `<Link>`, `<Redirect>`).

## Related skills

- [implement-athlete-feature-e2e](../implement-athlete-feature-e2e/SKILL.md)
- `react-native-skills` rule — companion; read whenever this skill is invoked
- `mobile-components-ui` rule — companion for component-library work
- `apps/mobile/design.md` — design system source of truth
