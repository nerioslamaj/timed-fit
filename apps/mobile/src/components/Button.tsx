import { Pressable, StyleSheet, Text as RNText, type PressableProps } from "react-native";
import { useTheme } from "@/theme";
import { spacing, radii, componentSizes, typography } from "@/theme/tokens";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "small" | "medium" | "large";

export interface ButtonProps extends Omit<PressableProps, "style"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: string;
  disabled?: boolean;
}

/**
 * Button component — primary, secondary, and ghost variants.
 * Follows design.md specifications.
 *
 * @example
 * <Button variant="primary" onPress={handleSubmit}>
 *   Start Workout
 * </Button>
 */
export function Button({
  variant = "primary",
  size = "medium",
  children,
  disabled = false,
  onPress,
  ...pressableProps
}: ButtonProps) {
  const { colors } = useTheme();

  const getButtonStyle = () => {
    const base = [
      styles.base,
      size === "small" && styles.small,
      size === "medium" && styles.medium,
      size === "large" && styles.large,
    ];

    switch (variant) {
      case "primary":
        return [
          ...base,
          {
            backgroundColor: disabled ? colors.primaryDisabled : colors.primary,
          },
        ];
      case "secondary":
        return [
          ...base,
          styles.secondary,
          {
            borderColor: colors.borderStrong,
            backgroundColor: "transparent",
          },
        ];
      case "ghost":
        return [...base, styles.ghost, { backgroundColor: "transparent" }];
      default:
        return base;
    }
  };

  const getTextStyle = () => {
    const textColor =
      variant === "primary"
        ? colors.textInverse
        : disabled
          ? colors.textTertiary
          : variant === "ghost"
            ? colors.primary
            : colors.textPrimary;

    return [
      styles.text,
      {
        color: textColor,
        opacity: disabled ? 0.4 : 1,
      },
    ];
  };

  return (
    <Pressable
      {...pressableProps}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        getButtonStyle(),
        pressed && !disabled && styles.pressed,
      ]}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <RNText style={getTextStyle()}>{children}</RNText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    flexDirection: "row",
  },
  small: {
    height: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  medium: {
    height: componentSizes.buttonHeight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  large: {
    height: 56,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  secondary: {
    borderWidth: 2,
  },
  ghost: {
    borderWidth: 0,
  },
  pressed: {
    opacity: 0.8,
  },
  text: {
    fontSize: typography.button.fontSize,
    lineHeight: typography.button.lineHeight,
    fontWeight: typography.button.fontWeight,
  },
});
