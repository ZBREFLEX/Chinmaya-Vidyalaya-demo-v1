import Footer from '../../components/layout/Footer';
import Admissions from '../../pages/Admissions/Admissions';

export default function AdminAdmissionsPreview() {
  return (
    <div className="adm-site-preview__page">
      <Admissions />
      <Footer currentPage="admissions" />
    </div>
  );
}
