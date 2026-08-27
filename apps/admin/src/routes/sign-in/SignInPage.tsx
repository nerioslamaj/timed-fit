import { useState, type ChangeEvent } from 'react';
import { useMutation } from '@apollo/client/react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Callout, Flex, Heading, Text, TextField } from '@radix-ui/themes';
import { useAuth } from '@/context/AuthContext';
import type { SendMagicLinkMutation, VerifyOtpMutation } from '@/generated/graphql-types';
import { SEND_MAGIC_LINK, VERIFY_OTP } from '@/routes/sign-in/graphql';

export function SignInPage() {
  const navigate = useNavigate();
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
        navigate('/', { replace: true });
      } else {
        setError(result?.message ?? 'Invalid or expired code.');
      }
    },
    onError: () => setError('Could not verify code. Please try again.'),
  });

  return (
    <Flex align="center" justify="center" className="min-h-screen">
      <Box style={{ width: 400 }}>
        <Text size="1" color="gray" mb="2">
          Administrator access
        </Text>
        <Heading size="6" mb="1">
          Timed Fit Admin
        </Heading>
        <Text size="2" color="gray" mb="5">
          Sign in with your administrator email.
        </Text>

        <TextField.Root
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
          mb="3"
        />

        {sent ? (
          <>
            <TextField.Root
              placeholder="One-time code"
              value={otp}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setOtp(e.target.value)}
              mb="3"
            />
            <Button
              disabled={verifying || !otp.trim()}
              onClick={() =>
                void verifyOtp({
                  variables: { email: email.trim(), token: otp.trim(), audience: 'ADMIN' },
                })
              }
            >
              {verifying ? 'Verifying…' : 'Verify code'}
            </Button>
          </>
        ) : (
          <Button
            disabled={sending || !email.trim()}
            onClick={() =>
              void sendMagicLink({
                variables: { email: email.trim(), audience: 'ADMIN' },
              })
            }
          >
            {sending ? 'Sending…' : 'Send magic link'}
          </Button>
        )}

        {error ? (
          <Callout.Root color="red" mt="4">
            <Callout.Text>{error}</Callout.Text>
          </Callout.Root>
        ) : null}
      </Box>
    </Flex>
  );
}
