import { Text as RNText, StyleSheet, type TextProps as RNTextProps } from "react-native";
import { useTheme } from "@/theme";
import { typography } from "@/theme/tokens";

export type TextVariant =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "bodyLarge"
  | "body"
  | "bodySmall"
  | "caption"
  | "overline"
  | "button";

export type TextColor = "primary" | "secondary" | "tertiary" | "inverse" | "error" | "success";

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: TextColor;
  children: React.ReactNode;
}

/**
 * Themed Text component with typography variants.
 * Follows design.md type scale.
 *
 * @example
 * <Text variant="h1">Screen Title</Text>
 * <Text variant="body" color="secondary">Description text</Text>
 */
export function Text({
  variant = "body",
  color = "primary",
  style,
  children,
  ...textProps
}: TextProps) {
  const { colors } = useTheme();

  const getTextColor = () => {
    switch (color) {
      case "primary":
        return colors.textPrimary;
      case "secondary":
        return colors.textSecondary;
      case "tertiary":
        return colors.textTertiary;
      case "inverse":
        return colors.textInverse;
      case "error":
        return colors.error;
      case "success":
        return colors.success;
      default:
        return colors.textPrimary;
    }
  };

  const variantStyle = styles[variant];

  return (
    <RNText
      {...textProps}
      style={[
        variantStyle,
        { color: getTextColor() },
        variant === "overline" && styles.uppercase,
        style,
      ]}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  h1: {
    fontSize: typography.h1.fontSize,
    lineHeight: typography.h1.lineHeight,
    fontWeight: typography.h1.fontWeight,
  },
  h2: {
    fontSize: typography.h2.fontSize,
    lineHeight: typography.h2.lineHeight,
    fontWeight: typography.h2.fontWeight,
  },
  h3: {
    fontSize: typography.h3.fontSize,
    lineHeight: typography.h3.lineHeight,
    fontWeight: typography.h3.fontWeight,
  },
  h4: {
    fontSize: typography.h4.fontSize,
    lineHeight: typography.h4.lineHeight,
    fontWeight: typography.h4.fontWeight,
  },
  bodyLarge: {
    fontSize: typography.bodyLarge.fontSize,
    lineHeight: typography.bodyLarge.lineHeight,
    fontWeight: typography.bodyLarge.fontWeight,
  },
  body: {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    fontWeight: typography.body.fontWeight,
  },
  bodySmall: {
    fontSize: typography.bodySmall.fontSize,
    lineHeight: typography.bodySmall.lineHeight,
    fontWeight: typography.bodySmall.fontWeight,
  },
  caption: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    fontWeight: typography.caption.fontWeight,
  },
  overline: {
    fontSize: typography.overline.fontSize,
    lineHeight: typography.overline.lineHeight,
    fontWeight: typography.overline.fontWeight,
  },
  button: {
    fontSize: typography.button.fontSize,
    lineHeight: typography.button.lineHeight,
    fontWeight: typography.button.fontWeight,
  },
  uppercase: {
    textTransform: "uppercase",
  },
});
