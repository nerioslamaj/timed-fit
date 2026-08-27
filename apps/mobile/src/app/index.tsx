import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { useAuth } from '@/context/AuthContext';
import { LoadingScreen } from '@/components/LoadingScreen';
import { WrongAudienceScreen } from '@/components/WrongAudienceScreen';
import { hasAthleteRole } from '@/lib/roles';
import { isAuthSessionError } from '@/lib/graphqlErrors';
import { ME } from '@/app/graphql';
import type { MeQuery } from '@/generated/graphql-types';

export default function Index() {
  const { session, loading, clearSession, invalidateSession } = useAuth();
  const { data: meData, loading: meLoading, error: meError } = useQuery<MeQuery>(ME, {
    skip: !session,
  });

  useEffect(() => {
    if (meError && isAuthSessionError(meError)) {
      invalidateSession();
    }
  }, [meError, invalidateSession]);

  if (loading) {
    return <LoadingScreen message="Authenticating…" />;
  }
  if (!session) {
    return <Redirect href="/sign-in" />;
  }
  if (meLoading) {
    return <LoadingScreen message="Loading profile…" />;
  }
  if (meError) {
    return <LoadingScreen message="Reconnecting…" />;
  }
  if (!meData) {
    return <LoadingScreen message="Loading profile…" />;
  }
  if (!hasAthleteRole(meData.me?.roles)) {
    return (
      <WrongAudienceScreen
        title="Athlete app only"
        message="This app is for athletes. Sign in with an athlete account or use the admin portal if you are an administrator."
        onSignOut={() => {
          void clearSession();
        }}
      />
    );
  }
  return <Redirect href="/home" />;
}
