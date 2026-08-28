import { View, StyleSheet, type ViewProps } from "react-native";
import { useTheme } from "@/theme";
import { spacing, radii, shadows } from "@/theme/tokens";

export type CardVariant = "default" | "elevated";
export type CardPadding = "none" | "md" | "lg" | "xl";

export interface CardProps extends Omit<ViewProps, "style"> {
  variant?: CardVariant;
  padding?: CardPadding;
  children: React.ReactNode;
}

/**
 * Card component — elevated surface with optional shadow.
 * Follows design.md specifications.
 *
 * @example
 * <Card variant="elevated" padding="lg">
 *   <Text variant="h4">Card Title</Text>
 *   <Text>Card content here</Text>
 * </Card>
 */
export function Card({
  variant = "default",
  padding = "lg",
  children,
  ...viewProps
}: CardProps) {
  const { colors, isDark } = useTheme();

  const getPaddingStyle = () => {
    switch (padding) {
      case "none":
        return undefined;
      case "md":
        return styles.paddingMd;
      case "lg":
        return styles.paddingLg;
      case "xl":
        return styles.paddingXl;
      default:
        return styles.paddingLg;
    }
  };

  return (
    <View
      {...viewProps}
      style={[
        styles.base,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        isDark && styles.darkBorder,
        !isDark && variant === "elevated" && shadows.card,
        getPaddingStyle(),
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    overflow: "hidden",
  },
  darkBorder: {
    borderWidth: 1,
  },
  paddingMd: {
    padding: spacing.md,
  },
  paddingLg: {
    padding: spacing.lg,
  },
  paddingXl: {
    padding: spacing.xl,
  },
});
