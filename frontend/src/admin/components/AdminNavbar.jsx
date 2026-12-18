import { useAdminAuth } from '../context/adminAuthState';
import { useAdminRoute } from '../context/adminRouteState';
import { adminNav } from '../adminNav';

export default function AdminNavbar({ onMenu, menuOpen, collapsed }) {
  const { admin } = useAdminAuth();
  const { path } = useAdminRoute();
  const title = adminNav.find((item) => item.path === path)?.label || 'Admin';
  const initial = (admin?.name || '?').trim().charAt(0).toUpperCase();
  return (
    <header className="adm-topbar">
      <button type="button" className="adm-menu-btn" onClick={onMenu} aria-label={menuOpen ? 'Close navigation menu' : collapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'} aria-controls="admin-sidebar" aria-expanded={menuOpen || !collapsed}>
        <svg className="adm-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={menuOpen ? 'M6 6l12 12M18 6 6 18' : collapsed ? 'M4 6h16M4 12h16M4 18h16' : 'M15 18l-6-6 6-6M20 18l-6-6 6-6'} /></svg>
      </button>
      <h1 className="adm-topbar__title">{title}</h1>
      <div className="adm-user">
        <span className="adm-user__avatar" aria-hidden="true">{initial}</span>
        <span className="adm-user__meta"><strong>{admin?.name}</strong><small>{admin?.role?.replace('_', ' ')}</small></span>
      </div>
    </header>
  );
}
