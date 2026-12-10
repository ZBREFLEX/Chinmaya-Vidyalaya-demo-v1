import { useEffect, useState } from 'react';
import { useAdminAuth } from '../context/adminAuthState';
import { AdminLink } from '../context/AdminRouteContext';
import NavIcon from '../components/NavIcon';
import { adminNav } from '../adminNav';
import { adminApi } from '../services/adminApi';

export default function AdminDashboard() {
  const { admin } = useAdminAuth();
  const [counts, setCounts] = useState({ staff: null, achievements: null, results: null, events: null });
  const [now] = useState(() => new Date());
  const today = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    Promise.allSettled([
      adminApi.staff.list({ limit: 1 }),
      adminApi.achievements.list({ limit: 1 }),
      adminApi.results.list({ limit: 1 }),
      adminApi.events.list({ limit: 1 }),
    ]).then(([s, a, r, e]) => {
      setCounts({
        staff: s.status === 'fulfilled' ? s.value.total : null,
        achievements: a.status === 'fulfilled' ? a.value.total : null,
        results: r.status === 'fulfilled' ? r.value.total : null,
        events: e.status === 'fulfilled' ? e.value.total : null,
      });
    });
  }, []);

  const summary = [
    { label: 'Total Staff', path: '/admin/staff', count: counts.staff },
    { label: 'Wall of Recognition', path: '/admin/achievements', count: counts.achievements },
    { label: 'Results Archive', path: '/admin/results', count: counts.results },
    { label: 'Event Gallery', path: '/admin/events', count: counts.events },
  ];

  return (
    <>
      <section className="adm-welcome">
        <div>
          <h2>Welcome, {admin?.name}</h2>
          <p>Manage the Chinmaya Vidyalaya Kolazhy website from here.</p>
        </div>
        <time className="adm-date" dateTime={now.toISOString()}>{today}</time>
      </section>

      <section aria-label="Summary" className="adm-stats">
        {summary.map(({ label, path, count }) => (
          <AdminLink key={label} to={path} className="adm-card adm-stat">
            <span className="adm-stat__label">{label}</span>
            <strong className="adm-stat__value" aria-label={count !== null ? String(count) : 'Loading'}>
              {count !== null ? count : '—'}
            </strong>
            <small>{count !== null ? 'Live from database' : 'Loading count…'}</small>
          </AdminLink>
        ))}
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
