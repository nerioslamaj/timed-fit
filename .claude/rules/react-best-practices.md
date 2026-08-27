<!-- React and Next.js / Vite SPA performance rules — waterfalls, bundle size, re-renders, server-side performance. Use when writing or reviewing React code in apps/admin. -->


# React Best Practices (Admin SPA)

Condensed Vercel Engineering guidance for `apps/admin` (Vite + React + React Router + Apollo). Full original document: [vercel/react-skills](https://github.com/vercel/react-skills).

## 1. Eliminate waterfalls (CRITICAL)

- **Parallelize independent async work** with `Promise.all`, not sequential `await`.

  ```ts
  // Bad
  const a = await fetchA(); const b = await fetchB();
  // Good
  const [a, b] = await Promise.all([fetchA(), fetchB()]);
  ```

- **Defer `await` to the branch that uses it** — don't fetch on code paths that early-return.
- **Check cheap sync guards before awaiting flags** — `if (cheap) { const flag = await fetchFlag(); }`.
- **Strategic Suspense boundaries** — wrap slow children in `<Suspense>` so the rest of the layout streams in immediately.

## 2. Bundle size (CRITICAL)

- **Avoid barrel-file imports** (`import { Icon } from 'lucide-react'` can pull thousands of modules). Either configure Vite's `optimizeDeps` / use direct paths, or rely on the library's per-icon entry.
- **Dynamic-import heavy components** (`React.lazy(() => import('./MonacoEditor'))`).
- **Defer non-critical third-party libs** (analytics, error tracking) until after hydration.
- **Preload on user intent** — import the module on `onMouseEnter` / `onFocus` of the trigger.

## 3. Re-render optimization

- **Derive during render**, don't store derived values in state or sync them in `useEffect`.

  ```tsx
  // Bad
  const [full, setFull] = useState('');
  useEffect(() => setFull(`${first} ${last}`), [first, last]);
  // Good
  const full = `${first} ${last}`;
  ```

- **Don't define components inside components** — they remount on every parent render, losing state and DOM.
- **Functional `setState` updaters** for state that depends on previous state — gives stable callbacks and no stale closures.
- **Lazy `useState` init** for expensive defaults: `useState(() => buildIndex(items))`.
- **`useDeferredValue`** for expensive derived renders driven by user input (filtering, search results).
- **`useTransition`** instead of manual `isLoading` state for non-urgent updates.
- **`useRef` for transient values** that change frequently and don't need to re-render (scroll position, mouse coords).
- **Narrow effect dependencies** to primitives (`[user.id]`, not `[user]`).
- **Don't define components inside components.**

## 4. Rendering

- **Use explicit ternaries** for conditionals — `{count > 0 ? <Badge /> : null}`, not `{count && <Badge />}` (renders `0`).
- **Hoist static JSX** outside components when it never changes.
- **CSS `content-visibility: auto`** for very long lists where virtualization isn't worth the cost.
- **Always pair `enter` with `exit`** on `<ViewTransition>` (see `react-view-transitions` rule).

## 5. Client-side data

- **Use Apollo's cache, not duplicate `useEffect` fetches** — see the `apollo-client` rule.
- **Passive event listeners** for scroll/touch when you don't `preventDefault`: `addEventListener('scroll', handler, { passive: true })`.
- **Version localStorage keys** (`userConfig:v2`) and wrap reads/writes in `try/catch` (incognito, quota).

## 6. JavaScript micro-optimizations (apply in hot paths only)

- **Build a `Map` for repeated lookups** instead of `.find(...)` in loops.
- **`.toSorted()` / `.toReversed()`** to avoid mutating props/state.
- **`Set` / `Map` for O(1) membership checks** instead of `array.includes`.
- **Hoist `RegExp` and `Intl` formatters** to module scope.
- **Cache `localStorage` / `sessionStorage` reads** in a module-level `Map`.

## 7. Advanced patterns

- **Initialize app-wide singletons once** (module-level guard, not `useEffect([])`).
- **Store event handlers in refs** when subscribing in an effect that should not re-subscribe.

## Anti-patterns checklist

- [ ] Sequential `await` for independent calls
- [ ] Component defined inside another component
- [ ] State synced from props via `useEffect`
- [ ] `{value && <Comp />}` where `value` can be `0` or `""`
- [ ] `cache.modify` when the mutation response could carry the new data
- [ ] Inline arrow functions / objects passed to memoized list items

## References

- [vercel/react-skills](https://github.com/vercel/react-skills)
- [React docs](https://react.dev)
