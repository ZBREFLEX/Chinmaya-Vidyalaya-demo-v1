import { useState } from 'react';
import logo from '../../assets/images/chinmaya-logo.jpg';
import { AdminLink } from '../context/AdminRouteContext';
import { useAdminRoute } from '../context/adminRouteState';
import NavIcon from './NavIcon';
import { adminNav } from '../adminNav';

function GroupItem({ item, currentPath, onClose }) {
  const isActive = item.children.some(c => c.path === currentPath);
  const [expanded, setExpanded] = useState(isActive);
  return (
    <li>
      <button
        type="button"
        className={`adm-nav-link adm-nav-group-btn${isActive ? ' active' : ''}`}
        title={item.label}
        onClick={() => setExpanded(e => !e)}
        aria-expanded={expanded}
      >
        <NavIcon d={item.icon} />
        <span>{item.label}</span>
        <svg className={`adm-nav-chevron${expanded ? ' adm-nav-chevron--open' : ''}`} viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      {expanded && (
        <ul className="adm-nav-subnav">
          {item.children.map(child => (
            <li key={child.path}>
              <AdminLink
                to={child.path}
                title={child.label}
                onClick={onClose}
                className="adm-nav-link adm-nav-link--sub"
                aria-current={currentPath === child.path ? 'page' : undefined}
              >
                {child.label}
              </AdminLink>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function AdminSidebar({ open, collapsed, onClose, onLogout }) {
  const { path } = useAdminRoute();
  return (
    <>
      <div className={`adm-overlay${open ? ' is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside id="admin-sidebar" className={`adm-sidebar${open ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`} aria-label="Admin navigation">
        <div className="adm-sidebar__brand">
          <img src={logo} alt="" width="34" height="54" />
          <span className="adm-sidebar__brand-copy"><strong>Chinmaya Vidyalaya</strong><small>Admin Console</small></span>
        </div>
        <nav aria-label="Admin pages">
          <ul>
            {adminNav.map((item) => item.isGroup
              ? <GroupItem key={item.label} item={item} currentPath={path} onClose={onClose} />
              : (
                <li key={item.path}>
                  <AdminLink to={item.path} title={collapsed ? item.label : undefined} onClick={onClose} className="adm-nav-link" aria-current={path === item.path ? 'page' : undefined}>
                    <NavIcon d={item.icon} />{item.label}
                  </AdminLink>
                </li>
              )
            )}
            <li>
              <button type="button" title="Logout" className="adm-nav-link adm-nav-link--logout" onClick={onLogout}>
                <NavIcon d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />Logout
              </button>
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
}
