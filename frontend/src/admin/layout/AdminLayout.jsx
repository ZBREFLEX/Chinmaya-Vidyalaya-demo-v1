import { useCallback, useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import AdminNavbar from '../components/AdminNavbar';
import { useAdminAuth } from '../context/adminAuthState';
import { useAdminRoute } from '../context/adminRouteState';
import { LOGIN_PATH } from '../adminNav';

export default function AdminLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const { logout } = useAdminAuth();
  const { path, navigate } = useAdminRoute();
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') closeMenu(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen, closeMenu]);

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate(LOGIN_PATH, { replace: true });
  };

  const toggleSidebar = () => {
    if (window.matchMedia('(max-width: 900px)').matches) {
      setMenuOpen((open) => !open);
      return;
    }
    setSidebarCollapsed((collapsed) => !collapsed);
  };

  return (
    <div className={`adm-shell${sidebarCollapsed ? ' adm-shell--collapsed' : ''}`}>
      <AdminSidebar open={menuOpen} collapsed={sidebarCollapsed} onClose={closeMenu} onLogout={handleLogout} />
      <div className="adm-main">
        <AdminNavbar menuOpen={menuOpen} collapsed={sidebarCollapsed} onMenu={toggleSidebar} />
        <main id="admin-main" className={`adm-content${['/admin/website-preview', '/admin/academics-preview', '/admin/cbse-preview', '/admin/campus-life-preview', '/admin/incampus-preview', '/admin/achievements-preview', '/admin/admissions-preview', '/admin/contact-preview'].includes(path) ? ' adm-content--site-preview' : ''}`}>{children}</main>
      </div>
    </div>
  );
}
