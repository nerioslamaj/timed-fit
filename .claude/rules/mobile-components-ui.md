<!-- NativeWind-first styling and conventions for the mobile component library (apps/mobile/src/components). Use when creating or editing shared mobile components or making design-system decisions. -->


# Mobile Components UI

Scope: `apps/mobile/src/components` and any UI decision that touches shared components.

## Styling — NativeWind first

- Use `className` with Tailwind utility classes on RN primitives (`View`, `Text`, `Pressable`, `Image`).
- Prefer semantic tokens from `tailwind.config.js` over raw hex (e.g. `bg-surface`, `text-foreground`).
- Apply `dark:` variants on theme-sensitive components (`bg-white dark:bg-gray-900`).
- Allow callers to extend with an optional `className?: string` prop merged onto the base classes.

## When to use the `style` prop

Use `style` only when `className` cannot express the value:

- **Dynamic values** driven by state/props: `style={{ width: progress * 100 + '%' }}`, `style={{ opacity }}`.
- **Third-party APIs** that require a style object (charts, native libs).
- **Animated values** from `react-native-reanimated`.
- **Layout quirks** like `style={{ flex: 1 }}` on `SafeAreaView`.

Keep static visual styling in `className`.

## Component conventions

- **Location:** `apps/mobile/src/components/<ComponentName>/` (one main component per file).
- **Naming:** `PascalCase` for both component and file.
- **Tests:** Colocate as `<ComponentName>.test.tsx`. If the test overrides `vi.mock("expo-router", …)` and the component (or a child) calls `usePathname`, include `usePathname` in the mock — see `apps/mobile/src/test-utils/setup.ts`.
- **Props:** Minimal, clear; avoid screen-specific logic. Use a small map of variant strings rather than many boolean flags.
- **Variants:** Encode as a `variant` prop (`'primary' | 'secondary' | 'ghost'`) mapped to class strings.

## Design consistency

- Reuse existing components (`Button`, `Pill`, `LabeledInput`, `FieldDisplay`, `OnboardingSlide`, `LoadingScreen`) before adding new ones.
- Match spacing, radii, and typography of existing components (`rounded-lg`, `py-3`, `text-sm`/`text-base`).
- Single source of truth for color and spacing — prefer Tailwind theme tokens so dark mode and future theme shifts stay consistent.

## Checklist

- [ ] Lives under `src/components/` (or clearly extends a component there).
- [ ] Styling uses `className` by default; `style` only for dynamic or required cases.
- [ ] Optional `className` prop supported where overrides are sensible.
- [ ] Dark mode considered via `dark:` for theme-sensitive components.
- [ ] Existing components reused where they fit; new components stay generic.
