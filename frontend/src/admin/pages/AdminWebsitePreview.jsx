import { useState } from 'react';
import EnquiryProvider from '../../components/enquiry/EnquiryProvider';
import Footer from '../../components/layout/Footer';
import About from '../../pages/About/About';
import { SiteContentProvider } from '../../content/SiteContentContext';
import HomeHeadingTextEditor from './HomeHeadingTextEditor';

export default function AdminWebsitePreview() {
  const [page, setPage] = useState('home');

  return (
    <SiteContentProvider>
      <EnquiryProvider>
        <div className="adm-site-preview">
          <div className="adm-site-preview__selector" role="group" aria-label="Choose website page">
            <button type="button" aria-pressed={page === 'home'} onClick={() => setPage('home')}>Home</button>
            <button type="button" aria-pressed={page === 'about'} onClick={() => setPage('about')}>About</button>
          </div>
          <div className="adm-site-preview__page" key={page}>
            {page === 'home' ? <HomeHeadingTextEditor /> : <About />}
            <Footer currentPage={page} />
          </div>
        </div>
      </EnquiryProvider>
    </SiteContentProvider>
  );
}
