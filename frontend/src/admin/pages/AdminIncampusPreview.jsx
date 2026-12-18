import Footer from '../../components/layout/Footer';
import Incampus from '../../pages/Incampus/Incampus';

export default function AdminIncampusPreview() {
  return (
    <div className="adm-site-preview__page">
      <Incampus embeddedPreview />
      <Footer currentPage="incampus" />
    </div>
  );
}
