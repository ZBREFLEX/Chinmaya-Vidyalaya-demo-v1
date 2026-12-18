import { Suspense, lazy } from 'react';
import Footer from '../../components/layout/Footer';

const Achievements = lazy(() => import('../../pages/Achievements/Achievements'));

export default function AdminAchievementsPreview() {
  return (
    <div className="adm-site-preview__page">
      <Suspense fallback={<main className="container">Loading Achievements…</main>}>
        <Achievements embeddedPreview />
      </Suspense>
      <Footer currentPage="achievements" />
    </div>
  );
}
