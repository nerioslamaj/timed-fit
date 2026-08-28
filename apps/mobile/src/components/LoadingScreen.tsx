import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useTheme } from "@/theme";
import { spacing } from "@/theme/tokens";
import { Text } from "./Text";

export function LoadingScreen({ message = "Loading…" }: { message?: string }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text variant="body" color="secondary" style={styles.message}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  message: {
    marginTop: spacing.lg,
  },
});
