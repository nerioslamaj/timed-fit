import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AuthSession } from '@/lib/graphql';

const ACCESS_TOKEN_KEY = 'admin.auth.access_token';
const REFRESH_TOKEN_KEY = 'admin.auth.refresh_token';

const GRAPHQL_URI = import.meta.env.VITE_GRAPHQL_URI ?? 'http://localhost:4000/graphql';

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

type AuthContextValue = {
  session: AuthSession | null;
  loading: boolean;
  setSession: (session: AuthSession) => Promise<void>;
  clearSession: () => Promise<void>;
  refreshSession: () => Promise<AuthSession | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function refreshSessionViaMutation(refreshToken: string): Promise<AuthSession | null> {
  try {
    const res = await fetch(GRAPHQL_URI, {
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
    if (payload?.success && payload.accessToken && payload.refreshToken) {
      return {
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshInFlightRef = useRef<Promise<AuthSession | null> | null>(null);

  const setSession = useCallback(async (s: AuthSession) => {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, s.accessToken);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, s.refreshToken);
    setSessionState(s);
  }, []);

  const clearSession = useCallback(async () => {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    setSessionState(null);
  }, []);

  const refreshSession = useCallback(async (): Promise<AuthSession | null> => {
    if (refreshInFlightRef.current) return refreshInFlightRef.current;

    refreshInFlightRef.current = (async () => {
      try {
        const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refreshToken?.trim()) {
          await clearSession();
          return null;
        }
        const next = await refreshSessionViaMutation(refreshToken);
        if (next) {
          await setSession(next);
          return next;
        }
        await clearSession();
        return null;
      } finally {
        refreshInFlightRef.current = null;
      }
    })();

    return refreshInFlightRef.current;
  }, [clearSession, setSession]);

  useEffect(() => {
    const accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (accessToken && refreshToken) {
      setSessionState({ accessToken, refreshToken });
    }
    setLoading(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ session, loading, setSession, clearSession, refreshSession }),
    [session, loading, setSession, clearSession, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
