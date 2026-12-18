import { Suspense, lazy } from 'react';
import Footer from '../../components/layout/Footer';

const CampusLife = lazy(() => import('../../pages/CampusLife/CampusLife'));

export default function AdminCampusLifePreview() {
  return (
    <div className="adm-site-preview__page">
      <Suspense fallback={<main className="container">Loading Campus Life…</main>}>
        <CampusLife embeddedPreview />
      </Suspense>
      <Footer currentPage="campus-life" />
    </div>
  );
}
