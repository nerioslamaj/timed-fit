import { useMemo, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client/react';
import { useQuery } from '@apollo/client/react';
import { PageLoading } from '@/components/PageLoading';
import { WrongAudienceScreen } from '@/components/WrongAudienceScreen';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { createApolloClient } from '@/lib/graphql';
import { hasAdminRole } from '@/lib/roles';
import type { MeQuery } from '@/generated/graphql-types';
import { ME } from '@/routes/dashboard/graphql';
import { SignInPage } from '@/routes/sign-in/SignInPage';
import { DashboardPage } from '@/routes/dashboard/DashboardPage';

function ApolloWrapper({ children }: { children: React.ReactNode }) {
  const { session, refreshSession } = useAuth();
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const client = useMemo(
    () =>
      createApolloClient(() => sessionRef.current?.accessToken ?? null, refreshSession),
    [refreshSession],
  );
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}

function ProtectedRoutes() {
  const { session, loading, clearSession } = useAuth();
  const { data, loading: meLoading, error } = useQuery<MeQuery>(ME, { skip: !session });

  if (loading || (session && meLoading)) {
    return <PageLoading />;
  }

  if (!session) {
    return <Navigate to="/sign-in" replace />;
  }

  if (error) {
    void clearSession();
    return <Navigate to="/sign-in" replace />;
  }

  if (data?.me && !hasAdminRole(data.me.roles)) {
    return <WrongAudienceScreen onSignOut={() => void clearSession()} />;
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function SignInRoute() {
  const { session, loading } = useAuth();
  if (loading) {
    return <PageLoading />;
  }
  if (session) {
    return <Navigate to="/" replace />;
  }
  return <SignInPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <ApolloWrapper>
        <BrowserRouter>
          <Routes>
            <Route path="/sign-in" element={<SignInRoute />} />
            <Route path="/*" element={<ProtectedRoutes />} />
          </Routes>
        </BrowserRouter>
      </ApolloWrapper>
    </AuthProvider>
  );
}
