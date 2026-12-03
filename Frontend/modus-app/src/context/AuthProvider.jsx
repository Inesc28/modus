import { useCallback, useEffect, useMemo, useState } from 'react';
import { authApi, TOKEN_KEY } from '../services/api';
import { AuthContext } from './auth';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    window.addEventListener('modus:unauthorized', clearSession);
    return () => window.removeEventListener('modus:unauthorized', clearSession);
  }, [clearSession]);

  useEffect(() => {
    if (!token || user) return undefined;

    let active = true;

    authApi
      .me()
      .then(({ data }) => {
        if (active) setUser(data);
      })
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, user, clearSession]);

  const startSession = useCallback(({ access_token, user: sessionUser }) => {
    localStorage.setItem(TOKEN_KEY, access_token);
    setToken(access_token);
    setUser(sessionUser);
    setLoading(false);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await authApi.login(credentials);
      startSession(data);
      return data;
    },
    [startSession],
  );

  const register = useCallback(
    async (credentials) => {
      const { data } = await authApi.register(credentials);
      startSession(data);
      return data;
    },
    [startSession],
  );

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout: clearSession }),
    [user, token, loading, login, register, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
