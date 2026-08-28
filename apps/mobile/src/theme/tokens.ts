/**
 * Design tokens for Timed Fit mobile app
 * Based on design.md — Nike Training Club-inspired monochrome + red accents
 *
 * All UI code must use these tokens (no hardcoded colors/spacing).
 * See: apps/mobile/design.md
 */

export interface ColorTokens {
  // Brand
  primary: string;
  primaryHover: string;
  primaryDisabled: string;

  // Neutrals
  background: string;
  surface: string;
  surfaceHover: string;
  border: string;
  borderStrong: string;

  // Text & Icons
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  // Status
  success: string;
  warning: string;
  error: string;
  info: string;

  // Overlays
  overlay: string;
  scrim: string;
}

export const lightColors: ColorTokens = {
  // Brand
  primary: "#DC2626", // red-600
  primaryHover: "#B91C1C", // red-700
  primaryDisabled: "#FCA5A5", // red-300

  // Neutrals
  background: "#FFFFFF",
  surface: "#F5F5F5",
  surfaceHover: "#E5E5E5",
  border: "#E5E5E5",
  borderStrong: "#A3A3A3",

  // Text & Icons
  textPrimary: "#0A0A0A",
  textSecondary: "#525252",
  textTertiary: "#A3A3A3",
  textInverse: "#FFFFFF",

  // Status
  success: "#16A34A", // green-600
  warning: "#EA580C", // orange-600
  error: "#DC2626", // red-600
  info: "#0284C7", // cyan-600

  // Overlays
  overlay: "rgba(0, 0, 0, 0.5)",
  scrim: "rgba(0, 0, 0, 0.1)",
};

export const darkColors: ColorTokens = {
  // Brand
  primary: "#EF4444", // red-500
  primaryHover: "#DC2626", // red-600
  primaryDisabled: "#7F1D1D", // red-900

  // Neutrals
  background: "#0A0A0A",
  surface: "#171717",
  surfaceHover: "#262626",
  border: "#404040",
  borderStrong: "#737373",

  // Text & Icons
  textPrimary: "#FAFAFA",
  textSecondary: "#A3A3A3",
  textTertiary: "#525252",
  textInverse: "#0A0A0A",

  // Status
  success: "#22C55E", // green-500
  warning: "#F97316", // orange-500
  error: "#EF4444", // red-500
  info: "#06B6D4", // cyan-500

  // Overlays
  overlay: "rgba(0, 0, 0, 0.75)",
  scrim: "rgba(0, 0, 0, 0.3)",
};

/**
 * Spacing scale — multiples of 4px
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
} as const;

/**
 * Border radii
 */
export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

/**
 * Typography — font sizes and line heights
 */
export const typography = {
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600" as const,
  },
  bodyLarge: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: "400" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
  },
  overline: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700" as const,
    textTransform: "uppercase" as const,
  },
  button: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600" as const,
  },
} as const;

/**
 * Icon sizes
 */
export const iconSizes = {
  small: 16,
  default: 24,
  large: 32,
} as const;

/**
 * Component dimensions
 */
export const componentSizes = {
  // Touch targets
  touchTargetMin: 44,
  touchTargetPreferred: 48,

  // Buttons & inputs
  inputHeight: 48,
  buttonHeight: 48,

  // Lists
  listItemMinHeight: 56,

  // Badges
  badgeHeight: 24,
  pillHeight: 28,
} as const;

/**
 * Shadows (light mode only)
 */
export const shadows = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2, // Android
  },
  button: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
} as const;

/**
 * Animation durations (milliseconds)
 */
export const durations = {
  fast: 150,
  normal: 250,
  slow: 350,
} as const;

/**
 * Z-index layers
 */
export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  modal: 1200,
  popover: 1300,
  tooltip: 1400,
  toast: 1500,
} as const;
