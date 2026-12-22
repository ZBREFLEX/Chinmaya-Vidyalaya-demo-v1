// Single source of truth for admin navigation and routes.
// Groups: top-level items and nested sub-items.

export const adminNav = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: 'M3 12 12 3l9 9M5 10v10h5v-6h4v6h5V10' },
  { path: '/admin/website-preview', label: 'Home Webpreview', icon: 'M3 5h18v14H3zM3 9h18' },
  { path: '/admin/academics-preview', label: 'Academics Preview', icon: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5' },
  { path: '/admin/cbse-preview', label: 'CBSE Preview', icon: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5' },
  { path: '/admin/campus-life-preview', label: 'Campus Life Preview', icon: 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6' },
  { path: '/admin/incampus-preview', label: 'Incampus Preview', icon: 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6' },
  { path: '/admin/achievements-preview', label: 'Achievements Preview', icon: 'M5 3h14l1 9H4zM9 21l3-9 3 9M12 12v9' },
  { path: '/admin/admissions-preview', label: 'Admissions Preview', icon: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5' },
  { path: '/admin/contact-preview', label: 'Contact Us Preview', icon: 'M3 5h18v14H3zM3 6l9 7 9-7' },
  { path: '/admin/settings', label: 'Settings', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2L10 21h4l.6-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2' },
];

// Flat list of all leaf routes (paths that exist as actual pages)
export const adminLeafRoutes = adminNav.flatMap(item =>
  item.isGroup ? item.children : [item]
);

export const LOGIN_PATH = '/admin';
export const DASHBOARD_PATH = '/admin/dashboard';
