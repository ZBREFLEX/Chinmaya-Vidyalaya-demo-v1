import { useEffect } from 'react';
import { useAdminAuth } from '../context/adminAuthState';
import { useAdminRoute } from '../context/adminRouteState';
import { LOGIN_PATH } from '../adminNav';

/** Renders children only for a verified session; otherwise redirects to /admin. */
export default function ProtectedAdminRoute({ children }) {
  const { status } = useAdminAuth();
  const { navigate } = useAdminRoute();

  useEffect(() => {
    if (status === 'unauthenticated') navigate(LOGIN_PATH, { replace: true });
  }, [status, navigate]);

  if (status === 'loading') {
    return <div className="adm-splash" role="status"><span className="adm-spinner" aria-hidden="true" />Verifying your session…</div>;
  }
  return status === 'authenticated' ? children : null;
}
