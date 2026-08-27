import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import type { AuthSession } from '../lib/graphql';
import { getGraphqlUri } from '../lib/graphql';
import { isAccessTokenExpired } from '../lib/jwt';

const ACCESS_TOKEN_KEY = 'auth.access_token';
const REFRESH_TOKEN_KEY = 'auth.refresh_token';

const isWeb = Platform.OS === 'web';

async function getStoredToken(key: string): Promise<string | null> {
  if (isWeb) {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function setStoredToken(key: string, value: string): Promise<void> {
  if (isWeb) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteStoredToken(key: string): Promise<void> {
  if (isWeb) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

const REFRESH_SESSION_MUTATION = `
  mutation RefreshSession($refreshToken: String!) {
    refreshSession(refreshToken: $refreshToken) {
      success
      message
      accessToken
      refreshToken
    }
  }
`;

export type { AuthSession };

type AuthContextValue = {
  session: AuthSession | null;
  loading: boolean;
  setSession: (session: AuthSession) => Promise<void>;
  clearSession: () => Promise<void>;
  invalidateSession: () => void;
  refreshSession: () => Promise<AuthSession | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type RefreshMutationResult =
  | { kind: 'success'; session: AuthSession }
  | { kind: 'invalid' }
  | { kind: 'transient' };

async function refreshSessionViaMutation(refreshToken: string): Promise<RefreshMutationResult> {
  try {
    const res = await fetch(getGraphqlUri(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: REFRESH_SESSION_MUTATION,
        variables: { refreshToken: refreshToken.trim() },
      }),
    });
    const json = (await res.json()) as {
      data?: {
        refreshSession?: {
          success: boolean;
          accessToken?: string | null;
          refreshToken?: string | null;
        };
      };
    };
    const payload = json?.data?.refreshSession;
    if (payload?.success && payload.accessToken) {
      return {
        kind: 'success',
        session: {
          accessToken: payload.accessToken,
          refreshToken: payload.refreshToken ?? refreshToken,
        },
      };
    }
    if (payload && payload.success === false) {
      return { kind: 'invalid' };
    }
    return { kind: 'transient' };
  } catch {
    return { kind: 'transient' };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshInFlightRef = useRef<Promise<AuthSession | null> | null>(null);

  const setSession = useCallback(async (s: AuthSession) => {
    await setStoredToken(ACCESS_TOKEN_KEY, s.accessToken);
    await setStoredToken(REFRESH_TOKEN_KEY, s.refreshToken);
    setSessionState(s);
  }, []);

  const clearSession = useCallback(async () => {
    await deleteStoredToken(ACCESS_TOKEN_KEY);
    await deleteStoredToken(REFRESH_TOKEN_KEY);
    setSessionState(null);
  }, []);

  const invalidateSession = useCallback(() => {
    setSessionState(null);
  }, []);

  const refreshSession = useCallback(async (): Promise<AuthSession | null> => {
    if (refreshInFlightRef.current) return refreshInFlightRef.current;

    refreshInFlightRef.current = (async () => {
      try {
        const refreshToken = await getStoredToken(REFRESH_TOKEN_KEY);
        if (!refreshToken?.trim()) {
          return null;
        }

        const outcome = await refreshSessionViaMutation(refreshToken);
        if (outcome.kind === 'success') {
          await setSession(outcome.session);
          return outcome.session;
        }
        return null;
      } finally {
        refreshInFlightRef.current = null;
      }
    })();

    return refreshInFlightRef.current;
  }, [setSession]);

  useEffect(() => {
    (async () => {
      try {
        const accessToken = await getStoredToken(ACCESS_TOKEN_KEY);
        const refreshToken = await getStoredToken(REFRESH_TOKEN_KEY);
        if (accessToken && refreshToken) {
          if (isAccessTokenExpired(accessToken)) {
            await refreshSession();
          } else {
            setSessionState({ accessToken, refreshToken });
          }
        } else {
          const initialUrl = await Linking.getInitialURL();
          if (initialUrl) {
            const parsed = parseAuthCallbackUrl(initialUrl);
            if (parsed) {
              await setSession({
                accessToken: parsed.access_token,
                refreshToken: parsed.refresh_token ?? '',
              });
            }
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [setSession, refreshSession]);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      const parsed = parseAuthCallbackUrl(url);
      if (parsed) {
        void setSession({
          accessToken: parsed.access_token,
          refreshToken: parsed.refresh_token ?? '',
        });
      }
    });
    return () => subscription.remove();
  }, [setSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading,
      setSession,
      clearSession,
      invalidateSession,
      refreshSession,
    }),
    [session, loading, setSession, clearSession, invalidateSession, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

function parseAuthCallbackUrl(
  url: string,
): { access_token: string; refresh_token?: string } | null {
  try {
    const hashPart = url.includes('#') ? url.split('#')[1] : '';
    const queryPart = url.includes('?') ? (url.split('?')[1]?.split('#')[0] ?? '') : '';
    const params = new URLSearchParams(hashPart || queryPart);
    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');
    if (access_token) {
      return { access_token, refresh_token: refresh_token ?? undefined };
    }
    return null;
  } catch {
    return null;
  }
}
