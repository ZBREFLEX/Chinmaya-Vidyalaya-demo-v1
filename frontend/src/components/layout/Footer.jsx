import { SiteEditable, useWebsiteValue } from '../../content/SiteContentContext';
import { campusSectionHref } from '../../content/campusNavigation';
import { schoolEmail } from '../../config/contact';
import logo from '../../assets/images/chinmaya-logo.jpg';
import '../Home/HomeSections.css';

const currentYear = new Date().getFullYear();
const linkKey = label => label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export default function Footer({ currentPage = 'home' }) {
  const homeLink = hash => currentPage !== 'home' && hash !== '#contact' ? `/${hash}` : hash;
  const schoolName = useWebsiteValue('footer_school_name', 'Chinmaya Vidyalaya');
  const schoolAddressLine = useWebsiteValue('footer_school_subtitle', 'Chinmaya Gardens, Kolazhy, Thrissur');
  const footerDescription = useWebsiteValue('footer_description', 'Nurturing young minds with values, knowledge and a spirit of service for a brighter tomorrow.');
  const contactDetails = useWebsiteValue('site_contact_details', { email: schoolEmail, whatsappNumber: '', schoolPhone: '' });
  const address = useWebsiteValue('footer_address', 'Chinmaya Gardens,\nKolazhy, Thrissur, Kerala');
  const email = { text: contactDetails.email, href: `mailto:${contactDetails.email}` };
  const links = [['Home', homeLink('#home')], ['About', homeLink('#about')], ['Kindergarten', homeLink('#kindergarten')], ['Academics', '/academics'], ['Campus Life', '/campus-life'], ['Achievements', '/achievements'], ['Incampus', '/incampus'], ['Infrastructure', campusSectionHref('infrastructure', currentPage)], ['Verdant View', campusSectionHref('verdant-view', currentPage)], ['Facilities', campusSectionHref('facilities', currentPage)], ['Admissions', '/admissions'], ['Contact', '/contact']];
  return (
    <footer className="site-footer" id="contact">
      <div className="section-shell footer-grid">
        <div className="footer-brand">
          <a className="school-brand" href={homeLink('#home')} aria-label="Chinmaya Vidyalaya home">
            <span className="school-brand__mark"><SiteEditable id="footer_logo" type="image" value={{ src: logo, alt: 'Chinmaya Vidyalaya logo' }}><img src={logo} alt="" loading="lazy" /></SiteEditable></span>
            <span><SiteEditable id="footer_school_name" value={schoolName}><strong>{schoolName}</strong></SiteEditable><SiteEditable id="footer_school_subtitle" value={schoolAddressLine}><small>{schoolAddressLine}</small></SiteEditable></span>
          </a>
          <SiteEditable id="footer_description" value={footerDescription}><p>{footerDescription}</p></SiteEditable>
        </div>
        <div><h3>Quick Links</h3><ul className="footer-links">{links.map(([label, href]) => <li key={label}><SiteEditable id={`footer.link.${linkKey(label)}`} type="button" value={{ text: label, href }}><a href={href}>{label}</a></SiteEditable></li>)}</ul></div>
        <div><h3>Contact Us</h3><address><SiteEditable id="footer_address" value={address}><p style={{ whiteSpace: 'pre-line' }}>{address}</p></SiteEditable><a href={email.href}>{email.text}</a></address></div>
        <div><h3>Location</h3><iframe className="footer-location" title="Chinmaya Vidyalaya location on Google Maps" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4652.426201624954!2d76.2153059839775!3d10.568750236108754!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba7eed9472780cd%3A0xf6af93af2cef023!2sChinmaya%20Vidyalaya!5e1!3m2!1sen!2sin!4v1791574256488!5m2!1sen!2sin" width="600" height="450" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></div>
      </div>
      <div className="footer-bottom"><div className="section-shell"><span>© {currentYear} Chinmaya Vidyalaya. All rights reserved.</span><span>Designed with care for brighter tomorrows.</span></div></div>
    </footer>
  );
}
