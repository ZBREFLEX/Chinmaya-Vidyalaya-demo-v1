import EnquiryButton from '../enquiry/EnquiryButton';
import campus from "../../assets/images/hero/campus.jpeg";
import { SiteEditable, useWebsiteValue } from '../../content/SiteContentContext';
import { schoolEmail, whatsappNumber, schoolPhone } from '../../config/contact';
import "./Hero.css";
export default function Hero() {
  const contactDetails = useWebsiteValue('site_contact_details', { email: schoolEmail, whatsappNumber, schoolPhone });
  const heading = useWebsiteValue('hero_heading', 'A brighter\nbeginning\nfor every child.');
  const description = useWebsiteValue('hero_description', 'At Chinmaya Vidyalaya, Kolazhy, we nurture young minds through value-based and holistic education, inspiring intellectual growth, compassion and a strong sense of Indian culture.');
  const eyebrow = useWebsiteValue('hero_eyebrow', 'Values | Learning | Brighter tomorrows');
  const welcome = useWebsiteValue('hero_supporting', 'Rooted in values.\nGrowing towards brighter tomorrows.');
  const image = useWebsiteValue('hero_image', { src: campus, alt: 'Chinmaya Vidyalaya campus buildings and tree-lined courtyard' });
  const enquiryButton = useWebsiteValue('hero_enquiry_button', { text: 'Enquiry', href: '#enquiry' });
  const savedTourButton = useWebsiteValue('hero_tour_button', { text: 'Take a Campus Tour', href: '' });
  const tourButton = { ...savedTourButton, href: `mailto:${contactDetails.email}?subject=Campus%20tour%20enquiry` };
  const admissionButton = useWebsiteValue('hero_admission_button', { text: 'Registration Form for Admission', href: 'https://docs.google.com/forms/d/e/1FAIpQLScu9shhq1DoX-A0VIMD3wjw_0_7Z7n8GES8q85Xjm92yZhuNg/viewform' });
  const titleLines = heading.split('\n');
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <SiteEditable id="hero_image" type="image" value={image} className="website-editable-target--hero"><div
        className="hero__visual"
        role="img"
        aria-label={image.alt}
      >
        <svg
          className="hero__campus-desktop"
          viewBox="0 0 1536 630"
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="campus-curve">
              <path d="M600 0 C530 95 511 178 570 290 C620 390 729 469 623 630 C830 642 991 540 1150 548 C1300 540 1410 585 1536 630 L1536 0Z" />
            </clipPath>
          </defs>
          <image
            href={image.src}
            x="530"
            y="0"
            width="1006"
            height="630"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#campus-curve)"
          />
        </svg>
        <svg
          className="hero__campus-mobile"
          viewBox="0 0 1280 963"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <image href={image.src} width="1280" height="963" />
        </svg>
      </div></SiteEditable>
      <div className="hero__copy">
        <SiteEditable id="hero_eyebrow" value={eyebrow}><p className="eyebrow">{eyebrow}</p></SiteEditable>
        <SiteEditable id="hero_heading" value={heading} renderValue={false}><h1 id="hero-title">{titleLines.map((line, index) => <span className={index === 1 ? 'hero-title-accent' : undefined} key={index}>{line}{index < titleLines.length - 1 && <br />}</span>)}</h1></SiteEditable>
        <SiteEditable id="hero_description" value={description}><p className="hero__description">{description}</p></SiteEditable>
        <div className="hero__actions">
          <SiteEditable id="hero_enquiry_button" type="button" value={enquiryButton}><EnquiryButton
            href={enquiryButton.href}
            className="button button--primary">
            {enquiryButton.text} <span aria-hidden="true">⟶</span>
          </EnquiryButton></SiteEditable>
          <SiteEditable id="hero_tour_button" type="button" value={tourButton}><a className="button button--outline" href={tourButton.href}>
            {tourButton.text}{" "}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="m10 8 6 4-6 4Z" />
            </svg>
          </a></SiteEditable>
          <SiteEditable id="hero_admission_button" type="button" value={admissionButton}><a
            className="button button--primary"
            href={admissionButton.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {admissionButton.text} <span aria-hidden="true">⟶</span>
          </a></SiteEditable>
        </div>
        <SiteEditable id="hero_supporting" value={welcome}><p className="hero__welcome" style={{ whiteSpace: 'pre-line' }}>{welcome}</p></SiteEditable>
      </div>
    </section>
  );
}
