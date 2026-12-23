import { useEffect } from 'react';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { AdminRouteProvider } from './context/AdminRouteContext';
import { useAdminRoute } from './context/adminRouteState';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import AdminLayout from './layout/AdminLayout';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminWebsitePreview from './pages/AdminWebsitePreview';
import AdminAcademicsPreview from './pages/AdminAcademicsPreview';
import AdminCbsePreview from './pages/AdminCbsePreview';
import AdminCampusLifePreview from './pages/AdminCampusLifePreview';
import AdminIncampusPreview from './pages/AdminIncampusPreview';
import AdminContactPreview from './pages/AdminContactPreview';
import AdminAchievementsPreview from './pages/AdminAchievementsPreview';
import AdminAdmissionsPreview from './pages/AdminAdmissionsPreview';
import AdminSettings from './pages/AdminSettings';
import PlaceholderPage from './pages/PlaceholderPage';
import { LOGIN_PATH, adminLeafRoutes } from './adminNav';
import './admin.css';

const PAGE_MAP = {
  '/admin/dashboard': AdminDashboard,
  '/admin/website-preview': AdminWebsitePreview,
  '/admin/academics-preview': AdminAcademicsPreview,
  '/admin/cbse-preview': AdminCbsePreview,
  '/admin/campus-life-preview': AdminCampusLifePreview,
  '/admin/incampus-preview': AdminIncampusPreview,
  '/admin/contact-preview': AdminContactPreview,
  '/admin/achievements-preview': AdminAchievementsPreview,
  '/admin/admissions-preview': AdminAdmissionsPreview,
  '/admin/settings': AdminSettings,
};

const DefaultPlaceholder = ({ path }) => (
  <PlaceholderPage title={adminLeafRoutes.find(r => r.path === path)?.label || path} />
);

function AdminRoutes() {
  const { path, navigate } = useAdminRoute();
  const isLeaf = adminLeafRoutes.some(r => r.path === path);

  useEffect(() => {
    document.title = 'Admin | Chinmaya Vidyalaya Kolazhy';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  const unknown = path !== LOGIN_PATH && !isLeaf;
  useEffect(() => { if (unknown) navigate(LOGIN_PATH, { replace: true }); }, [unknown, navigate]);

  if (path === LOGIN_PATH) return <AdminLogin />;
  if (!isLeaf) return null;

  const PageComponent = PAGE_MAP[path];

  return (
    <ProtectedAdminRoute>
      <AdminLayout>
        {PageComponent ? <PageComponent /> : <DefaultPlaceholder path={path} />}
      </AdminLayout>
    </ProtectedAdminRoute>
  );
}

export default function AdminApp() {
  return (
    <AdminRouteProvider>
      <AdminAuthProvider>
        <AdminRoutes />
      </AdminAuthProvider>
    </AdminRouteProvider>
  );
}
