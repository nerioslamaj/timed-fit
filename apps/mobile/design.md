# Timed Fit Mobile Design System

**Version:** 1.0.0  
**Last Updated:** August 28, 2026

## Design Philosophy

Timed Fit's mobile design is inspired by **Nike Training Club** — clean, athletic, and focused on performance. The design language emphasizes:

- **Monochrome foundation**: Black, white, and grays create a neutral, professional base
- **Bold red accents**: Red communicates energy, urgency, and brand identity
- **Functional clarity**: Every element serves a purpose; no decorative clutter
- **Athletic precision**: Sharp, confident, performance-oriented aesthetics
- **Adaptive theming**: Seamless light and dark modes for any environment

This is a **fitness and automotive-inspired industrial design** — think high-performance equipment, not playful consumer apps.

---

## Color Palette

### Brand Colors

| Token | Light Mode | Dark Mode | Usage |
|-------|------------|-----------|-------|
| `primary` | `#DC2626` (red-600) | `#EF4444` (red-500) | Primary actions, active states, brand moments |
| `primaryHover` | `#B91C1C` (red-700) | `#DC2626` (red-600) | Hover/press states for primary elements |
| `primaryDisabled` | `#FCA5A5` (red-300) | `#7F1D1D` (red-900) | Disabled primary buttons |

### Neutrals (Monochrome Core)

| Token | Light Mode | Dark Mode | Usage |
|-------|------------|-----------|-------|
| `background` | `#FFFFFF` | `#0A0A0A` | Screen background |
| `surface` | `#F5F5F5` | `#171717` | Cards, elevated surfaces |
| `surfaceHover` | `#E5E5E5` | `#262626` | Interactive surface hover |
| `border` | `#E5E5E5` | `#404040` | Dividers, outlines |
| `borderStrong` | `#A3A3A3` | `#737373` | Emphasized borders |

### Text & Icons

| Token | Light Mode | Dark Mode | Usage |
|-------|------------|-----------|-------|
| `textPrimary` | `#0A0A0A` | `#FAFAFA` | Headings, primary content |
| `textSecondary` | `#525252` | `#A3A3A3` | Secondary labels, metadata |
| `textTertiary` | `#A3A3A3` | `#525252` | Placeholder, disabled text |
| `textInverse` | `#FFFFFF` | `#0A0A0A` | Text on primary/dark backgrounds |

### Status Colors

| Token | Light Mode | Dark Mode | Usage |
|-------|------------|-----------|-------|
| `success` | `#16A34A` (green-600) | `#22C55E` (green-500) | Success states, completed |
| `warning` | `#EA580C` (orange-600) | `#F97316` (orange-500) | Warnings, attention |
| `error` | `#DC2626` (red-600) | `#EF4444` (red-500) | Errors, destructive actions |
| `info` | `#0284C7` (cyan-600) | `#06B6D4` (cyan-500) | Info, tips |

### Overlays

| Token | Light Mode | Dark Mode | Usage |
|-------|------------|-----------|-------|
| `overlay` | `rgba(0,0,0,0.5)` | `rgba(0,0,0,0.75)` | Modal backdrops |
| `scrim` | `rgba(0,0,0,0.1)` | `rgba(0,0,0,0.3)` | Light shading |

---

## Typography

### Font Family

- **Primary**: System default (`-apple-system`, `Roboto`)
- **Monospace** (timers, metrics): `Menlo`, `Courier New`

> **Note**: For production, consider embedding **SF Pro Display** (iOS) or **Roboto Bold** (Android) via `expo-font` for branded typography.

### Type Scale

| Token | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `h1` | 32px | 40px | 700 (Bold) | Screen titles |
| `h2` | 24px | 32px | 700 (Bold) | Section headings |
| `h3` | 20px | 28px | 600 (Semibold) | Subsection headings |
| `h4` | 18px | 24px | 600 (Semibold) | Card titles |
| `bodyLarge` | 18px | 28px | 400 (Regular) | Large body text |
| `body` | 16px | 24px | 400 (Regular) | Default body text |
| `bodySmall` | 14px | 20px | 400 (Regular) | Secondary content |
| `caption` | 12px | 16px | 400 (Regular) | Captions, metadata |
| `overline` | 12px | 16px | 700 (Bold) | Labels (uppercase) |
| `button` | 16px | 24px | 600 (Semibold) | Button labels |

### Font Weights

- `400`: Regular (body text)
- `600`: Semibold (emphasis, buttons)
- `700`: Bold (headings)

---

## Spacing & Layout

### Spacing Scale (multiples of 4px)

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 4px | Tight spacing (icon padding) |
| `sm` | 8px | Small gaps (list item internal spacing) |
| `md` | 12px | Standard component padding |
| `lg` | 16px | Card padding, section spacing |
| `xl` | 24px | Large section gaps |
| `2xl` | 32px | Screen padding |
| `3xl` | 48px | Extra-large sections |

### Grid & Safe Areas

- **Screen horizontal padding**: `lg` (16px) on small devices, `xl` (24px) on tablets
- **Safe area insets**: Always use `SafeAreaProvider` and `useSafeAreaInsets` for top/bottom
- **Content max width** (tablets): 600px centered

---

## Components

### Buttons

**Variants:**

1. **Primary** (filled red)
   - Background: `primary`
   - Text: `textInverse`
   - Height: 48px
   - Border radius: 12px
   - Padding: `md` (12px) vertical, `lg` (16px) horizontal
   - Font: `button` (16px, semibold)

2. **Secondary** (outlined)
   - Background: transparent
   - Border: 2px `borderStrong`
   - Text: `textPrimary`
   - Same dimensions as primary

3. **Ghost** (text-only)
   - Background: transparent
   - Text: `primary`
   - No border
   - Padding: `md` (12px) vertical, `lg` (16px) horizontal

**States:**
- **Hover/Press**: Reduce opacity to 0.8 or use `primaryHover`
- **Disabled**: `primaryDisabled` background, 0.4 opacity text

**Example:**
```tsx
<Button variant="primary" size="large" disabled={false}>
  Start Workout
</Button>
```

### Text Inputs

- **Height**: 48px (matches button height)
- **Border radius**: 12px
- **Border**: 1px `border` (default), 2px `primary` (focused)
- **Padding**: `md` (12px) vertical, `lg` (16px) horizontal
- **Placeholder**: `textTertiary`
- **Background**: `surface` (light), `background` (dark)

**Label** (when present):
- Position: Above input, 8px gap
- Font: `bodySmall` (14px, regular)
- Color: `textSecondary`

### Cards

- **Background**: `surface`
- **Border radius**: 16px
- **Padding**: `lg` (16px) or `xl` (24px)
- **Shadow** (light mode only): `0px 2px 8px rgba(0,0,0,0.08)`
- **Border** (dark mode): 1px `border`

### Lists

- **Item height**: 56px minimum
- **Item padding**: `lg` (16px) horizontal, `md` (12px) vertical
- **Divider**: 1px `border` between items
- **Icon size**: 24px × 24px
- **Use**: `FlashList` or Expo UI `List` for performance

### Badges & Pills

- **Height**: 24px
- **Border radius**: 12px (fully rounded)
- **Padding**: 4px horizontal, 2px vertical
- **Font**: `caption` (12px, bold, uppercase)
- **Variants**: Primary (red), secondary (gray), success, warning, error

### Bottom Sheets / Modals

- **Background**: `background`
- **Border radius** (top): 24px
- **Handle** (drag indicator): 32px × 4px, `borderStrong`, 8px from top
- **Padding**: `xl` (24px)
- **Use**: Expo UI `BottomSheet` or React Navigation modal

### Icons

- **Default size**: 24px × 24px
- **Small**: 16px × 16px
- **Large**: 32px × 32px
- **Color**: Inherit from parent text or explicit `primary`
- **Recommended**: Use [Lucide React Native](https://lucide.dev/) or SF Symbols (iOS)

---

## Layout Patterns

### Screen Structure

```tsx
<SafeAreaView style={{ flex: 1, backgroundColor: tokens.background }}>
  <ScrollView contentContainerStyle={{ padding: tokens.xl }}>
    <Heading level={1}>Screen Title</Heading>
    {/* Content */}
  </ScrollView>
</SafeAreaView>
```

### Grid & Flex

- **Default flex direction**: `column`
- **Gap**: Use `gap` property (supported in RN 0.81+) — prefer `tokens.md` or `tokens.lg`
- **Alignment**: Center content horizontally for single-column layouts

---

## Motion & Animation

### Principles

1. **Fast & snappy**: 200-300ms for UI transitions
2. **Ease-out curves**: Natural deceleration (`ease-out`, `spring`)
3. **Transform-only animations**: `translateY`, `scale`, `opacity` — never animate `width`/`height`
4. **Use Reanimated**: All animations via `react-native-reanimated` for 60fps on UI thread

### Common Patterns

- **Button press**: Scale to 0.95, 150ms
- **Modal enter**: `translateY` from bottom, 300ms ease-out
- **Card tap**: Fade opacity to 0.6, 100ms
- **List item swipe**: `translateX` with threshold snapping

---

## Accessibility

### Touch Targets

- **Minimum**: 44px × 44px (Apple HIG, WCAG)
- **Preferred**: 48px × 48px (Material Design)

### Contrast

- **Text on background**: WCAG AA minimum (4.5:1 for body, 3:1 for large text)
- **Primary red on white**: 5.1:1 ✅
- **TextPrimary on background**: 21:1 (light), 20:1 (dark) ✅

### Screen Reader

- Label all interactive elements with `accessibilityLabel`
- Use `accessibilityRole` (`button`, `header`, `link`)
- Group related elements with `accessible={true}`

---

## Dark Mode

### Detection

```tsx
import { useColorScheme } from 'react-native';

const colorScheme = useColorScheme(); // 'light' | 'dark' | null
const isDark = colorScheme === 'dark';
```

### Implementation

- All color tokens have light/dark variants in `src/theme/tokens.ts`
- Components consume tokens via `useTheme()` or direct import
- System theme changes are handled automatically

### Testing

- Test all screens in **both** light and dark modes
- Verify borders/dividers remain visible in dark mode
- Check text contrast meets WCAG standards

---

## Platform-Specific Considerations

### iOS

- **Status bar**: Use `expo-system-ui` to set `<SystemUI style="light" />` or `"dark"`
- **Safe areas**: Always respect `useSafeAreaInsets()` for notch/home indicator
- **Navigation**: Use native stack with large titles when appropriate

### Android

- **Status bar**: Transparent status bar with scrim on light backgrounds
- **Safe areas**: Respect system bars (status + navigation)
- **Material ripple**: Use `Pressable` with `android_ripple` for native feedback

---

## Implementation Checklist

When adding a new screen or component:

- [ ] All colors use design tokens (no hardcoded hex)
- [ ] Typography uses defined text styles
- [ ] Spacing uses the 4px scale (`xs` through `3xl`)
- [ ] Touch targets meet 44px minimum
- [ ] Dark mode tested and verified
- [ ] Animations use `react-native-reanimated`
- [ ] Accessibility labels provided
- [ ] Uses `StyleSheet.create()` (not inline styles)

---

## File References

- **Design tokens**: `apps/mobile/src/theme/tokens.ts`
- **Theme hook**: `apps/mobile/src/theme/useTheme.ts`
- **Component library**: `apps/mobile/src/components/`

---

## Related Skills

When implementing designs from this document:

- Read [react-native-ui skill](/.cursor/skills/react-native-ui/SKILL.md) for screen structure
- Read [react-native-skills rule](/.cursor/rules/react-native-skills.mdc) for performance patterns
- Read [mobile-components-ui rule](/.cursor/rules/mobile-components-ui.mdc) for component conventions

---

**This document is the single source of truth for mobile design decisions. All UI work must align with these specifications.**
