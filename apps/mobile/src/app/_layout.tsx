import "../global.css";

import { useMemo, useRef } from "react";
import { Slot } from "expo-router";
import { ApolloProvider } from "@apollo/client/react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { LoadingScreen } from "@/components/LoadingScreen";
import { createApolloClient } from "@/lib/graphql";

function ApolloWrapper({ children }: { children: React.ReactNode }) {
  const { session, refreshSession } = useAuth();
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const client = useMemo(
    () =>
      createApolloClient(
        () => sessionRef.current?.accessToken ?? null,
        refreshSession,
      ),
    [refreshSession],
  );
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}

function AuthLoadingGate({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth();
  if (loading) {
    return <LoadingScreen message="Authenticating…" />;
  }
  return children;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <ApolloWrapper>
            <AuthLoadingGate>
              <Slot />
            </AuthLoadingGate>
          </ApolloWrapper>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
