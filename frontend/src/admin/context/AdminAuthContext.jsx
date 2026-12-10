import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi, clearToken, getToken, setToken } from '../services/adminApi';
import { AuthContext } from './adminAuthState';

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  // 'loading' while the stored token is verified against /auth/admin/me
  const [status, setStatus] = useState(() => (getToken() ? 'loading' : 'unauthenticated'));

  useEffect(() => {
    if (!getToken()) return undefined;
    let active = true;
    adminApi.me()
      .then(({ admin: current }) => { if (active) { setAdmin(current); setStatus('authenticated'); } })
      .catch((error) => {
        if (!active) return;
        // Only discard the token when the server rejected it; keep it on network failures.
        if (error.status === 401 || error.status === 403) clearToken();
        setAdmin(null);
        setStatus('unauthenticated');
      });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, admin: current } = await adminApi.login(email, password);
    setToken(token);
    setAdmin(current);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    try { await adminApi.logout(); } catch { /* stateless JWT: client-side clearing is what ends the session */ }
    clearToken();
    setAdmin(null);
    setStatus('unauthenticated');
  }, []);

  const value = useMemo(() => ({ admin, status, login, logout }), [admin, status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
