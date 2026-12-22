import Contact from '../../pages/Contact/Contact';
import Footer from '../../components/layout/Footer';

export default function AdminContactPreview() {
  return <div className="adm-site-preview__page">
    <Contact />
    <Footer currentPage="contact" />
  </div>;
}
