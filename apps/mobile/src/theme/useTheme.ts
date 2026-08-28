import { useColorScheme } from "react-native";
import { lightColors, darkColors, type ColorTokens } from "./tokens";

export interface Theme {
  colors: ColorTokens;
  isDark: boolean;
}

/**
 * Returns the active theme (colors + isDark flag) based on system color scheme.
 *
 * Usage:
 * ```tsx
 * const { colors, isDark } = useTheme();
 * <View style={{ backgroundColor: colors.background }}>
 * ```
 */
export function useTheme(): Theme {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
  };
}
