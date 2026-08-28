import { StyleSheet, View } from "react-native";
import { useTheme } from "@/theme";
import { spacing } from "@/theme/tokens";
import { Button } from "./Button";
import { Text } from "./Text";

export function WrongAudienceScreen({
  title,
  message,
  onSignOut,
}: {
  title: string;
  message: string;
  onSignOut: () => void;
}) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="h3" style={styles.title}>
        {title}
      </Text>
      <Text variant="body" color="secondary" style={styles.message}>
        {message}
      </Text>
      <Button variant="primary" onPress={onSignOut}>
        Sign out
      </Button>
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
  title: {
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  message: {
    marginBottom: spacing.xl,
    textAlign: "center",
  },
});
