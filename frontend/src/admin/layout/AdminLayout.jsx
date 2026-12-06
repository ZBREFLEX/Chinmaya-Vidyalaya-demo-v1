import { useCallback, useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import AdminNavbar from '../components/AdminNavbar';
import { useAdminAuth } from '../context/adminAuthState';
import { useAdminRoute } from '../context/adminRouteState';
import { LOGIN_PATH } from '../adminNav';

export default function AdminLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout } = useAdminAuth();
  const { navigate } = useAdminRoute();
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

  return (
    <div className="adm-shell">
      <AdminSidebar open={menuOpen} onClose={closeMenu} onLogout={handleLogout} />
      <div className="adm-main">
        <AdminNavbar menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} />
        <main id="admin-main" className="adm-content">{children}</main>
      </div>
    </div>
  );
}
