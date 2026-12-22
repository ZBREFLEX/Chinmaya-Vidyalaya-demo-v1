import { useState } from 'react';
import { useAdminAuth } from '../context/adminAuthState';
import { AdminLink } from '../context/AdminRouteContext';
import NavIcon from '../components/NavIcon';
import { adminNav } from '../adminNav';

export default function AdminDashboard() {
  const { admin } = useAdminAuth();
  const [now] = useState(() => new Date());
  const today = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <>
      <section className="adm-welcome">
        <div>
          <h2>Welcome, {admin?.name}</h2>
          <p>Manage the Chinmaya Vidyalaya Kolazhy website from here.</p>
        </div>
        <time className="adm-date" dateTime={now.toISOString()}>{today}</time>
      </section>

      <div className="adm-grid">
        <section className="adm-card">
          <h3>Recent activity</h3>
          <div className="adm-empty">
            <NavIcon d="M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0" />
            <p>No recent activity yet. Updates made through the admin modules will appear here.</p>
          </div>
        </section>
        <section className="adm-card">
          <h3>Quick navigation</h3>
          <ul className="adm-quick">
            {adminNav.flatMap(item => item.isGroup ? item.children.map(c => ({ ...c, icon: item.icon })) : [item])
              .filter(item => item.path !== '/admin/dashboard')
              .map(({ path, label, icon }) => (
                <li key={path}><AdminLink to={path}><NavIcon d={icon} />{label}</AdminLink></li>
              ))}
          </ul>
        </section>
      </div>
    </>
  );
}
