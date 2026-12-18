import Footer from '../../components/layout/Footer';
import CombinedCbseDisclosure from '../../pages/CBSE/CombinedCbseDisclosure';

export default function AdminCbsePreview() {
  return (
    <div className="adm-site-preview__page">
      <CombinedCbseDisclosure />
      <Footer currentPage="cbse-disclosure" />
    </div>
  );
}
