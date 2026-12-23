import { whatsappNumber, schoolPhone, schoolEmail, schoolAddress, directionsUrl, mapEmbedUrl } from '../../config/contact';
import campus from '../../assets/images/hero/campus.jpeg';
import EnquiryButton from '../../components/enquiry/EnquiryButton';
import { SiteEditable, useWebsiteValue } from '../../content/SiteContentContext';
import './Contact.css';

function Text({ id, value, as: Tag = 'span', ...props }) {
  return <SiteEditable id={`visual.page.contact.text.${id}`} type="text" value={value}><Tag {...props}>{value}</Tag></SiteEditable>;
}

function Link({ id, text, href, ...props }) {
  return <SiteEditable id={`visual.page.contact.button.${id}`} type="button" value={{ text, href }}><a href={href} {...props}>{text}</a></SiteEditable>;
}

function ContactIcon({ type }) {
  const paths = {
    email: 'M3 5h18v14H3V5Zm0 0 9 8 9-8',
    phone: 'm7 3 3 5-3 3c2 3 3 4 6 6l3-3 5 3c0 3-2 5-5 4C8 19 5 16 3 8 2 5 4 3 7 3Z',
    chat: 'M21 11a9 9 0 0 1-9 9H7l-5 2 2-6a9 9 0 1 1 17-5ZM7 10h10M7 14h6',
    pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[type]} /></svg>;
}

export default function Contact() {
  const contactDetails = useWebsiteValue('site_contact_details', { email: schoolEmail, whatsappNumber, schoolPhone });
  const whatsappUrl = `https://wa.me/${contactDetails.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent('Hello, I would like to know more about Chinmaya Vidyalaya Kolazhy.')}`;
  const contacts = [
    { icon: 'email', title: 'Send us an email', value: contactDetails.email, text: 'For questions, information and school enquiries.', href: `mailto:${contactDetails.email}`, action: 'Write to us' },
    { icon: 'chat', title: 'Chat on WhatsApp', value: contactDetails.whatsappNumber, text: 'Connect with us about admissions and school life.', href: whatsappUrl, action: 'Start a conversation', external: true },
    { icon: 'phone', title: 'Call the school office', value: contactDetails.schoolPhone, text: 'Speak with our team for information and assistance.', href: `tel:${contactDetails.schoolPhone.replace(/\s/g, '')}`, action: 'Call the office' },
    { icon: 'phone', title: 'Call our mobile', value: contactDetails.whatsappNumber, text: 'You can also reach us on our mobile number.', href: `tel:${contactDetails.whatsappNumber.replace(/\s/g, '')}`, action: 'Call our mobile' },
  ];
  return <main id="main" className="contact-page">
    <section className="contact-hero" aria-labelledby="contact-title"><div className="section-shell contact-hero__grid">
      <div><a className="contact-breadcrumb" href="/#home">Home <span aria-hidden="true"> / </span><span>Contact Us</span></a><Text id="1" as="p" className="eyebrow" value="We’re here to help" /><h1 id="contact-title"><Text id="2" value="Let’s start a" /><br /><em><Text id="3" value="conversation." /></em></h1><Text id="4" as="p" value="Every brighter beginning starts with a connection. Whether you’re exploring admissions or have a question about our school, we’d love to hear from you." /><EnquiryButton className="button button--primary">Enquire about admissions <span aria-hidden="true">➜</span></EnquiryButton></div>
      <div className="contact-hero__photo"><SiteEditable id="visual.page.contact.image.1" type="image" value={{ src: campus, alt: 'Tree-lined courtyard at Chinmaya Vidyalaya Kolazhy' }}><img src={campus} alt="Tree-lined courtyard at Chinmaya Vidyalaya Kolazhy" width="1280" height="963" /></SiteEditable><Text id="5" as="span" value="Rooted in values. Connected with care." /></div>
    </div></section>
    <section className="section-shell contact-options" aria-labelledby="contact-options-title"><div className="contact-section-heading"><Text id="6" as="p" className="eyebrow" value="Get in touch" /><h2 id="contact-options-title"><Text id="7" value="A little closer." /><br /><em><Text id="8" value="However you connect." /></em></h2><Text id="9" as="p" value="Choose the way that works best for you." /></div><div className="contact-options__grid">{contacts.map((contact, index) => { const base = 10 + index * 4; return <article className="contact-card" key={contact.title}><span className={`contact-card__icon ${contact.icon === 'chat' ? 'contact-card__icon--whatsapp' : ''}`}><ContactIcon type={contact.icon} /></span><Text id={String(base)} as="h3" value={contact.title} /><Link id={String(base + 1)} className="contact-card__value" text={contact.value} href={contact.href} {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} /><Text id={String(base + 2)} as="p" value={contact.text} /><Link id={String(base + 3)} className="contact-card__action" text={contact.action} href={contact.href} {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} /></article>; })}</div></section>
    <section className="section-shell contact-visit" aria-labelledby="visit-title"><div className="contact-visit__copy"><Text id="26" as="p" className="eyebrow" value="Find your way here" /><h2 id="visit-title"><Text id="27" value="Come discover" /><br /><em><Text id="28" value="our campus." /></em></h2><Text id="29" as="p" value="A welcoming place to learn, grow and belong. Get in touch with our team to arrange your visit." /><address><ContactIcon type="pin" /><span><strong>Chinmaya Vidyalaya</strong>{schoolAddress}</span></address><Link id="30" className="button button--primary" text="Get Directions →" href={directionsUrl} target="_blank" rel="noopener noreferrer" /></div><iframe title="Chinmaya Vidyalaya Kolazhy campus location" src={mapEmbedUrl} width="800" height="500" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></section>
    <section className="section-shell contact-invitation"><div><Text id="31" as="p" className="eyebrow" value="Your child’s next chapter" /><h2><Text id="32" value="A brighter beginning" /><br /><Text id="33" value="starts here." /></h2><Text id="34" as="p" value="Talk to us about becoming part of the Chinmaya Vidyalaya family." /></div><EnquiryButton className="button button--primary">Enquire Now <span aria-hidden="true">➜</span></EnquiryButton></section>
  </main>;
}
