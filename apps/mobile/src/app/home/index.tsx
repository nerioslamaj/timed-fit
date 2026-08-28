import { StyleSheet, View } from "react-native";
import { useFocusedQuery } from "@/hooks/useFocusedQuery";
import { useAuth } from "@/context/AuthContext";
import { Button, LoadingScreen, Text } from "@/components";
import { useTheme } from "@/theme";
import { spacing } from "@/theme/tokens";
import { ME } from "@/app/graphql";
import type { MeQuery } from "@/generated/graphql-types";

export default function HomeScreen() {
  const { clearSession } = useAuth();
  const { colors } = useTheme();
  const { data, loading } = useFocusedQuery<MeQuery>(ME);

  if (loading && !data) {
    return <LoadingScreen />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="h1" style={styles.title}>
        Hello World
      </Text>
      <Text variant="body" color="secondary" style={styles.message}>
        Timed Fit is ready.{" "}
        {data?.me?.email ? `Signed in as ${data.me.email}.` : ""}
      </Text>
      <Button variant="primary" onPress={() => void clearSession()}>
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
  },
  message: {
    marginBottom: spacing.xl,
    textAlign: "center",
  },
});
