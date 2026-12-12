import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from '@pooc/api-client';
import { api } from '../api';
import { AuthContext, type AuthValue, type Result } from './AuthContext';
import { setLoggedOutHandler, tokenStore } from './tokenStore';

/** Turns an API error body into one readable sentence. */
const messageFrom = (error: unknown, fallback: string): string => {
  const body = error as { message?: unknown; details?: unknown } | undefined;
  if (Array.isArray(body?.details) && body.details.length > 0) {
    return body.details.map(String).join('. ');
  }
  return typeof body?.message === 'string' ? body.message : fallback;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => tokenStore.getTokens() !== null);

  // Restore the session when the page opens.
  useEffect(() => {
    setLoggedOutHandler(() => setUser(null));
    if (!tokenStore.getTokens()) {
      return () => setLoggedOutHandler(undefined);
    }
    let cancelled = false;
    void api.GET('/api/v1/me').then(
      ({ data }) => {
        if (cancelled) return;
        // an admin screen is only for admins
        setUser(data && data.role === 'admin' ? data : null);
        setLoading(false);
      },
      () => {
        if (!cancelled) setLoading(false);
      },
    );
    return () => {
      cancelled = true;
      setLoggedOutHandler(undefined);
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<Result> => {
      try {
        const { data, error } = await api.POST('/api/v1/auth/login', {
          body: { email, password, client: 'admin' },
        });
        if (!data) {
          return { ok: false, message: messageFrom(error, 'Could not log in.') };
        }
        tokenStore.setTokens({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
        });
        setUser(data.user);
        return { ok: true };
      } catch {
        return { ok: false, message: 'Cannot reach the server. Please try again.' };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    const tokens = tokenStore.getTokens();
    tokenStore.setTokens(null);
    setUser(null);
    if (!tokens) return;
    try {
      await api.POST('/api/v1/auth/logout', {
        body: { refresh_token: tokens.refresh_token },
      });
    } catch {
      // the refresh token expires by itself
    }
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
