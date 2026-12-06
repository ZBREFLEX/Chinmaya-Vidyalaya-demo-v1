import { useCallback, useEffect, useMemo, useState } from 'react';
import { RouteContext, useAdminRoute } from './adminRouteState';

const normalize = (path) => (path.length > 1 ? path.replace(/\/+$/, '') : path) || '/';

export function AdminRouteProvider({ children }) {
  const [path, setPath] = useState(() => normalize(window.location.pathname));

  useEffect(() => {
    const sync = () => setPath(normalize(window.location.pathname));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    if (normalize(to) === normalize(window.location.pathname)) return;
    window.history[replace ? 'replaceState' : 'pushState'](null, '', to);
    setPath(normalize(to));
    window.scrollTo({ top: 0 });
  }, []);

  const value = useMemo(() => ({ path, navigate }), [path, navigate]);
  return <RouteContext.Provider value={value}>{children}</RouteContext.Provider>;
}

/** Client-side link that keeps normal anchor semantics (new tab, copy link). */
export function AdminLink({ to, onClick, children, ...rest }) {
  const { navigate } = useAdminRoute();
  const handle = (event) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handle} {...rest}>{children}</a>;
}
