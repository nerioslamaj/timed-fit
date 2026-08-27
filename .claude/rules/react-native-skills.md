<!-- React Native + Expo performance and UI rules — list virtualization, animations, navigation, scroll, styling. Use when writing or reviewing code in apps/mobile. -->


# React Native Skills (Mobile)

Condensed Vercel Engineering guidance for `apps/mobile` (Expo, Expo Router, Reanimated, NativeWind). Full original document: [vercel/react-skills](https://github.com/vercel/react-skills).

## 1. Core rendering (CRITICAL — prevents crashes)

- **Never `{value && <Component />}` when `value` can be falsy** (`0`, `""`). Use ternary: `{value ? <Component /> : null}`.
- **Strings must live inside `<Text>`** — a bare string child of `<View>` crashes RN.

## 2. List performance (HIGH)

- **Always virtualize** lists with `LegendList` or `FlashList` — never `<ScrollView>{items.map(...)}</ScrollView>`.
- **Memoize list items** with `memo()`; pass **primitives** as props so memoization actually skips re-renders.
- **Hoist callbacks out of `renderItem`** — pass one stable function down with an `id` argument.
- **No inline objects/styles inside `renderItem`** — they break memoization. Hoist to module scope or derive inside the memoized child.
- **Compressed images** in lists (request `?w=200&h=200&fit=cover` from your CDN, not full resolution).
- **Use `getItemType`** for heterogeneous lists (headers + messages + images) so recycling pools stay clean.
- **Keep list items lightweight** — no `useQuery` / `useFocusedQuery`, no expensive `useMemo`, no multiple `useContext` per item. Screen-level fetching belongs in the route via `useFocusedQuery` (see `react-native-ui` skill).

## 3. Animation (HIGH)

- **Animate `transform` and `opacity` only** — animating `width` / `height` / `top` / `left` triggers per-frame layout.
- **`useDerivedValue`**, not `useAnimatedReaction`, for deriving one shared value from another.
- **`GestureDetector` + `Gesture.Tap`** for animated press states — UI-thread worklets, no JS round-trip.
- Store the **state** (`pressed: 0 | 1`) in a shared value and derive scale/opacity via `interpolate`. State, not visuals.
- With React Compiler, use `shared.get()` / `shared.set()`, not `shared.value`.

## 4. Scroll (HIGH)

- **Never `useState(scrollY)`** — re-renders on every frame. Use a Reanimated shared value (`useAnimatedScrollHandler`) or a ref.

## 5. Navigation (HIGH)

- **Native stack** (`@react-navigation/native-stack`) and **native tabs** (`react-native-bottom-tabs` or Expo Router's `NativeTabs`) — never the JS `createStackNavigator` / `createBottomTabNavigator`.
- Configure headers via native `options` (`headerLargeTitleEnabled`, `headerSearchBarOptions`), not custom `header` components.

## 6. State

- **Minimize state; derive values during render** — don't store `total` and `itemCount` in state when they come from `items`.
- **Fallback state, not synced state:** `const value = userPref ?? defaultPref;` keeps the fallback reactive.
- **Functional setState updaters** when next state depends on previous.

## 7. UI

- **`expo-image`** for all images (caching, blurhash, progressive load) — not RN's `<Image>`.
- **`<Pressable>`**, not `TouchableOpacity` / `TouchableHighlight`.
- **`contentInsetAdjustmentBehavior="automatic"`** on root `ScrollView` instead of wrapping in `SafeAreaView`.
- **Native `<Modal presentationStyle="formSheet">`** or React Navigation's native form sheet — not JS bottom-sheet libs.
- **`zeego`** for dropdowns / context menus — native accessibility, native UX.
- **`@nandorojo/galeria`** for image lightboxes / galleries.
- **Modern styling:** `gap` over child margins, `padding` over wrapper margins, `experimental_backgroundImage` for gradients, `boxShadow` strings, `borderCurve: 'continuous'` with `borderRadius`.

## 8. Compound components, not polymorphic children

- A component that can receive a string child must be a `*Text` variant (e.g. `<ButtonText>`).
- Buttons compose: `<Button><ButtonIcon><Save /></ButtonIcon><ButtonText>Save</ButtonText></Button>`.

## 9. Monorepo

- **Install native deps in `apps/mobile/package.json` directly** — autolinking only scans the app's `node_modules`.
- **Single version per dependency** across the workspace (enforce with `syncpack` or `pnpm.overrides`).

## 10. JavaScript and fonts

- **Hoist `Intl.NumberFormat` / `Intl.DateTimeFormat`** to module scope — instantiation is expensive.
- **`expo-font` config plugin** to embed fonts at build time, not `useFonts` at runtime.

## Anti-patterns checklist

- [ ] `{0 && <Comp />}` or `{"" && <Comp />}` — will crash
- [ ] Bare string inside a `<View>` (not wrapped in `<Text>`)
- [ ] `<ScrollView>{items.map(...)}</ScrollView>` for a list that can grow
- [ ] Animating `width` / `height` / `top` / `left`
- [ ] `useState` updated from a `scroll` listener
- [ ] `TouchableOpacity` or `TouchableHighlight` in new code
- [ ] JS-based bottom-tab navigator or stack navigator

## References

- [vercel/react-skills](https://github.com/vercel/react-skills)
- [Reanimated docs](https://docs.swmansion.com/react-native-reanimated)
- [Expo docs](https://docs.expo.dev)
