import { useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '@/services/endpoints/auth.service';
import { TOKEN_KEY, USER_KEY } from '@/utils/constants';
import { AuthContext } from './auth-context';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const saveUser = useCallback((u) => {
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  const persist = useCallback(
    ({ user: u, token }) => {
      if (!u) {
        throw new Error('User information was not received from the server.');
      }
      if (token) localStorage.setItem(TOKEN_KEY, token);
      saveUser(u);
    },
    [saveUser]
  );

  const login = useCallback(
    async (email, password) => persist(await authService.login(email, password)),
    [persist]
  );

  const register = useCallback(
    async (name, email, password) => persist(await authService.register(name, email, password)),
    [persist]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  /** Re-fetch the profile from the backend (GET /users/me). */
  const refreshUser = useCallback(async () => {
    const fresh = await authService.me();
    if (fresh) setUser((prev) => {
      const merged = { ...prev, ...fresh };
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      return merged;
    });
    return fresh;
  }, []);

  /** Save profile changes to the backend, then update local state. */
  const updateProfile = useCallback(async (changes) => {
    const { user: updated, token } = await authService.updateProfile(changes);
    if (token) localStorage.setItem(TOKEN_KEY, token);
    setUser((prev) => {
      const merged = { ...prev, ...(updated || { name: changes.name, email: changes.email }) };
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      return merged;
    });
  }, []);

  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, register, logout, refreshUser, updateProfile }),
    [user, login, register, logout, refreshUser, updateProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}