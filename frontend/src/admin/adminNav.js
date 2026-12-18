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
  { path: '/admin/staff', label: 'Staff Management', icon: 'M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-2a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8' },
  {
    label: 'Achievements', icon: 'M5 3h14l1 9H4zM9 21l3-9 3 9M12 12v9', isGroup: true,
    children: [
      { path: '/admin/achievements', label: 'Wall of Recognition' },
      { path: '/admin/results', label: 'Results Archive' },
    ],
  },
  {
    label: 'Campus Life', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', isGroup: true,
    children: [
      { path: '/admin/campus-stories', label: 'Campus Stories' },
      { path: '/admin/events', label: 'Event Gallery' },
    ],
  },
  { path: '/admin/settings', label: 'Settings', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2L10 21h4l.6-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2' },
];

// Flat list of all leaf routes (paths that exist as actual pages)
export const adminLeafRoutes = adminNav.flatMap(item =>
  item.isGroup ? item.children : [item]
);

export const LOGIN_PATH = '/admin';
export const DASHBOARD_PATH = '/admin/dashboard';
