import { useAdminAuth } from '../context/adminAuthState';
import { useAdminRoute } from '../context/adminRouteState';
import { adminNav } from '../adminNav';

export default function AdminNavbar({ onMenu, menuOpen }) {
  const { admin } = useAdminAuth();
  const { path } = useAdminRoute();
  const title = adminNav.find((item) => item.path === path)?.label || 'Admin';
  const initial = (admin?.name || '?').trim().charAt(0).toUpperCase();
  return (
    <header className="adm-topbar">
      <button type="button" className="adm-menu-btn" onClick={onMenu} aria-label="Open navigation menu" aria-controls="admin-sidebar" aria-expanded={menuOpen}>
        <svg className="adm-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>
      <h1 className="adm-topbar__title">{title}</h1>
      <div className="adm-user">
        <span className="adm-user__avatar" aria-hidden="true">{initial}</span>
        <span className="adm-user__meta"><strong>{admin?.name}</strong><small>{admin?.role?.replace('_', ' ')}</small></span>
      </div>
    </header>
  );
}
