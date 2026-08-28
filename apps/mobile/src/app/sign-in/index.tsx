import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation } from "@apollo/client/react";
import { useAuth } from "@/context/AuthContext";
import { AUTH_CALLBACK_URL } from "@/lib/graphql";
import { Button, Text, TextInput } from "@/components";
import { useTheme } from "@/theme";
import { spacing } from "@/theme/tokens";
import { SEND_MAGIC_LINK, VERIFY_OTP } from "./graphql";
import type {
  SendMagicLinkMutation,
  VerifyOtpMutation,
} from "@/generated/graphql-types";

export default function SignInScreen() {
  const router = useRouter();
  const { setSession } = useAuth();
  const { colors } = useTheme();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sendMagicLink, { loading: sending }] =
    useMutation<SendMagicLinkMutation>(SEND_MAGIC_LINK, {
      onCompleted: (data) => {
        if (data?.sendMagicLink?.success) {
          setError(null);
          setSent(true);
        } else {
          setError(
            data?.sendMagicLink?.message ?? "Could not send magic link.",
          );
        }
      },
      onError: () => setError("Could not send magic link. Please try again."),
    });

  const [verifyOtp, { loading: verifying }] = useMutation<VerifyOtpMutation>(
    VERIFY_OTP,
    {
      onCompleted: async (data) => {
        const result = data?.verifyOtp;
        if (result?.success && result.accessToken && result.refreshToken) {
          await setSession({
            accessToken: result.accessToken,
            refreshToken: result.refreshToken,
          });
          router.replace("/");
        } else {
          setError(result?.message ?? "Invalid or expired code.");
        }
      },
      onError: () => setError("Could not verify code. Please try again."),
    },
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="h1" style={styles.title}>
        Timed Fit
      </Text>
      <Text variant="body" color="secondary" style={styles.subtitle}>
        Sign in with your email.
      </Text>

      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />

      {sent ? (
        <>
          <TextInput
            keyboardType="number-pad"
            placeholder="One-time code"
            value={otp}
            onChangeText={setOtp}
          />
          <Button
            variant="primary"
            disabled={verifying || !otp.trim()}
            onPress={() =>
              void verifyOtp({
                variables: {
                  email: email.trim(),
                  token: otp.trim(),
                  audience: "ATHLETE",
                },
              })
            }
          >
            {verifying ? "Verifying…" : "Verify code"}
          </Button>
        </>
      ) : (
        <Button
          variant="primary"
          disabled={sending || !email.trim()}
          onPress={() =>
            void sendMagicLink({
              variables: {
                email: email.trim(),
                audience: "ATHLETE",
                redirectTo: AUTH_CALLBACK_URL,
              },
            })
          }
        >
          {sending ? "Sending…" : "Send magic link"}
        </Button>
      )}

      {error ? (
        <Text variant="bodySmall" color="error" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  title: {
    marginBottom: spacing.sm,
  },
  subtitle: {
    marginBottom: spacing.xl,
  },
  error: {
    marginTop: spacing.lg,
  },
});
