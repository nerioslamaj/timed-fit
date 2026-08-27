<!-- React `<ViewTransition>` API for the admin SPA — directional navigation, shared elements, Suspense reveals, list reorder, CSS recipes. Use when adding or editing page transitions or component enter/exit animations. -->


# React View Transitions

Animate between UI states using `document.startViewTransition` via React's `<ViewTransition>` (React 19 / canary). Declare *what* with `<ViewTransition>`, trigger *when* with `startTransition` / `useDeferredValue` / `Suspense`, control *how* with CSS classes.

CSS recipes live in each app's `src/theme/view-transitions.css`. Don't write new animation CSS — copy from there.

## When to animate

Every `<ViewTransition>` must communicate a spatial relationship. If you can't articulate what, don't add it. Implementation order:

1. **Shared element** (`name`) — "same thing — going deeper"
2. **Suspense reveal** (`enter`/`exit`) — "data loaded"
3. **List identity** (per-item `key`) — "same items, new arrangement"
4. **State change** (`enter`/`exit`) — "something appeared/disappeared"
5. **Route change** (page-level type-keyed) — "going to a new place"

Reserve directional slides for **hierarchical navigation** (list → detail) and ordered sequences. Lateral / tab-to-tab navigation should use a fade or bare `<ViewTransition>` — directional slides falsely imply spatial depth.

## Core component

```tsx
import { ViewTransition, startTransition } from 'react';

<ViewTransition default="none" enter="slide-up" exit="slide-down">
  <Panel />
</ViewTransition>
```

- Triggers fire only inside `startTransition`, `useDeferredValue`, or `<Suspense>` — plain `setState` does not animate.
- Place `<ViewTransition>` **before any DOM node** of its child — wrapping it in a `<div>` suppresses enter/exit.
- Use `default="none"` liberally; without it, every VT fires the browser cross-fade on every transition.

## Directional navigation pattern

```tsx
import { startTransition, addTransitionType } from 'react';

startTransition(() => {
  addTransitionType('nav-forward');
  navigate('/detail/1');
});
```

```tsx
// In the page component (not the layout — nested VTs don't fire enter/exit)
<ViewTransition
  enter={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' }}
  exit={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' }}
  default="none"
>
  <PageContent />
</ViewTransition>
```

- Always pair `enter` with `exit`.
- TypeScript: type-keyed objects **require** a `default` key.
- `router.back()` and browser back/forward do **not** trigger view transitions (`popstate` is synchronous). Use `router.push('/explicit-url')`.

## Shared element pattern

```tsx
// Source view
<ViewTransition name={`product-${id}`} share="morph">
  <img src={thumb} />
</ViewTransition>

// Detail view — same name
<ViewTransition name={`product-${id}`} share="morph">
  <img src={full} />
</ViewTransition>
```

- Names must be globally unique at any given moment (only one VT with a given name can be mounted).
- `share` takes precedence over `enter`/`exit`. When no pair forms, `enter`/`exit` fires as fallback.

## List items with shared elements

Two nested `<ViewTransition>` layers — outer for list identity, inner for the shared element:

```tsx
{items.map(item => (
  <ViewTransition key={item.id}>                       {/* list identity */}
    <Link to={`/items/${item.id}`}>
      <ViewTransition name={`item-${item.id}`} share="morph">
        <img src={item.image} />
      </ViewTransition>
    </Link>
  </ViewTransition>
))}
```

## Suspense reveal pattern

```tsx
<Suspense fallback={<ViewTransition exit="slide-down"><Skeleton /></ViewTransition>}>
  <ViewTransition enter="slide-up" default="none">
    <Content />
  </ViewTransition>
</Suspense>
```

Use **simple string props** for Suspense reveals — Suspense resolves fire without transition types, so type-keyed maps wouldn't match.

## Accessibility

Always include reduced-motion CSS in the global stylesheet:

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(*),
  ::view-transition-new(*),
  ::view-transition-group(*) {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
  }
}
```

## Common mistakes

- **Bare `<ViewTransition>` without `default="none"`** — fires cross-fade on every transition.
- **Directional VT in a layout** — layouts persist across navigations; enter/exit never fire there. Put them in the page component.
- **Fade-out exit on pages with shared morphs** — conflicts with morph; use a directional slide.
- **Writing custom animation CSS** — use `view-transitions.css` recipes.
- **`router.back()` for "back" navigation** — use `router.push('/list')`.
- **Persistent elements (header, sidebar) without `viewTransitionName` isolation** — they get captured in the page snapshot and animate with it.

## References

- React docs: [`<ViewTransition>`](https://react.dev/reference/react/ViewTransition)
- App recipes: `apps/admin/src/theme/view-transitions.css`, `apps/admin/src/theme/view-transitions.css`
