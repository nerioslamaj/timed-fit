import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@apollo/client/react';
import { useAuth } from '@/context/AuthContext';
import { AUTH_CALLBACK_URL } from '@/lib/graphql';
import { SEND_MAGIC_LINK, VERIFY_OTP } from './graphql';
import type { SendMagicLinkMutation, VerifyOtpMutation } from '@/generated/graphql-types';

export default function SignInScreen() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sendMagicLink, { loading: sending }] = useMutation<SendMagicLinkMutation>(SEND_MAGIC_LINK, {
    onCompleted: (data) => {
      if (data?.sendMagicLink?.success) {
        setError(null);
        setSent(true);
      } else {
        setError(data?.sendMagicLink?.message ?? 'Could not send magic link.');
      }
    },
    onError: () => setError('Could not send magic link. Please try again.'),
  });

  const [verifyOtp, { loading: verifying }] = useMutation<VerifyOtpMutation>(VERIFY_OTP, {
    onCompleted: async (data) => {
      const result = data?.verifyOtp;
      if (result?.success && result.accessToken && result.refreshToken) {
        await setSession({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        });
        router.replace('/');
      } else {
        setError(result?.message ?? 'Invalid or expired code.');
      }
    },
    onError: () => setError('Could not verify code. Please try again.'),
  });

  return (
    <View className="flex-1 justify-center bg-white px-6">
      <Text className="mb-2 text-3xl font-semibold">Timed Fit</Text>
      <Text className="mb-8 text-base text-neutral-600">Sign in with your email.</Text>

      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        className="mb-3 rounded-lg border border-neutral-300 px-4 py-3"
      />

      {sent ? (
        <>
          <TextInput
            keyboardType="number-pad"
            placeholder="One-time code"
            value={otp}
            onChangeText={setOtp}
            className="mb-3 rounded-lg border border-neutral-300 px-4 py-3"
          />
          <Pressable
            disabled={verifying || !otp.trim()}
            onPress={() =>
              void verifyOtp({
                variables: { email: email.trim(), token: otp.trim(), audience: 'ATHLETE' },
              })
            }
            className="rounded-lg bg-neutral-900 px-4 py-3"
          >
            <Text className="text-center font-medium text-white">
              {verifying ? 'Verifying…' : 'Verify code'}
            </Text>
          </Pressable>
        </>
      ) : (
        <Pressable
          disabled={sending || !email.trim()}
          onPress={() =>
            void sendMagicLink({
              variables: {
                email: email.trim(),
                audience: 'ATHLETE',
                redirectTo: AUTH_CALLBACK_URL,
              },
            })
          }
          className="rounded-lg bg-neutral-900 px-4 py-3"
        >
          <Text className="text-center font-medium text-white">
            {sending ? 'Sending…' : 'Send magic link'}
          </Text>
        </Pressable>
      )}

      {error ? <Text className="mt-4 text-sm text-red-600">{error}</Text> : null}
    </View>
  );
}
