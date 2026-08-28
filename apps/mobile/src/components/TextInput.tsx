import { useState } from "react";
import { View, TextInput as RNTextInput, StyleSheet, type TextInputProps as RNTextInputProps } from "react-native";
import { useTheme } from "@/theme";
import { spacing, radii, componentSizes, typography } from "@/theme/tokens";
import { Text } from "./Text";

export interface TextInputProps extends Omit<RNTextInputProps, "style"> {
  label?: string;
  error?: string;
}

/**
 * TextInput component with optional label and error message.
 * Follows design.md specifications.
 *
 * @example
 * <TextInput
 *   label="Email"
 *   placeholder="you@example.com"
 *   value={email}
 *   onChangeText={setEmail}
 *   error={emailError}
 * />
 */
export function TextInput({
  label,
  error,
  ...inputProps
}: TextInputProps) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label && (
        <Text variant="bodySmall" color="secondary" style={styles.label}>
          {label}
        </Text>
      )}
      <RNTextInput
        {...inputProps}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: error
              ? colors.error
              : isFocused
                ? colors.primary
                : colors.border,
            color: colors.textPrimary,
          },
          error && styles.inputError,
          isFocused && styles.inputFocused,
        ]}
        placeholderTextColor={colors.textTertiary}
        onFocus={(e) => {
          setIsFocused(true);
          inputProps.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          inputProps.onBlur?.(e);
        }}
      />
      {error && (
        <Text variant="bodySmall" color="error" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  label: {
    marginBottom: spacing.sm,
  },
  input: {
    height: componentSizes.inputHeight,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  inputFocused: {
    borderWidth: 2,
  },
  inputError: {
    borderWidth: 2,
  },
  error: {
    marginTop: spacing.sm,
  },
});
