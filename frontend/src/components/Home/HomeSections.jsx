import EnquiryButton from '../enquiry/EnquiryButton';
import { useEffect, useState } from 'react';
import reference from '../../assets/images/hero/design-reference.png';
import campus from '../../assets/images/hero/campus.jpeg';
import kindergarten from '../../assets/images/kindergarten.jpeg';
import soccer from '../../assets/images/soccer.jpg';
import studentTrophy from '../../assets/images/student-trophy.jpg';
import bharatanatyam from '../../assets/images/bharatanatyam.jpeg';
import About from '../../pages/About/About';
import { schoolEmail, whatsappNumber, schoolPhone } from '../../config/contact';
import { SiteEditable, useWebsiteValue } from '../../content/SiteContentContext';
import './HomeSections.css';

const features = ['Play-based learning', 'Caring and experienced teachers', 'Safe and secure environment', 'Focus on overall development'];
const EMPTY_HOME_IMAGE = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 800 1000%22%3E%3Crect width=%22800%22 height=%221000%22 fill=%22%23eff9fc%22/%3E%3C/svg%3E';
const highlights = [
  { title: <>Our students<br />make us <em>proud.</em></>, text: 'From academic excellence to sports, arts and cultural achievements, we celebrate the curiosity, dedication and talents of our students.', image: studentTrophy, label: 'Smiling student holding a gold trophy while classmates applaud' },
  { title: <>Learning teamwork.<br />Growing in <em>confidence.</em></>, text: 'On the playing field, children discover the joy of participation, build resilience and learn to support one another.', image: soccer, label: 'Schoolboys playing football together on a green field' },
  { title: <>Creative expression.<br />A world of <em>possibilities.</em></>, text: 'Arts and cultural activities give every child opportunities to express themselves and connect with our rich traditions.', image: bharatanatyam, label: 'Students performing Bharatanatyam at Chinmaya Vidyalaya' },
];

function Photo({ crop: [x, y, width, height] = [0, 0, 1, 1], image, label, className = '', id }) {
  const photo = useWebsiteValue(id, image ? { src: image, alt: label } : null);
  if (photo) return <SiteEditable id={id} type="image" value={photo}><img src={photo.src || EMPTY_HOME_IMAGE} alt={photo.alt || `${label}. Select to add a photo.`} className={className} loading="lazy" /></SiteEditable>;
  return <div className={`reference-photo ${className}`} role="img" aria-label={label} style={{ '--photo-ratio': `${width} / ${height}` }}>
    <div className="reference-photo__frame"><img src={reference} alt="" aria-hidden="true" loading="lazy" style={{ width: `${726 / width * 100}%`, left: `${-x / width * 100}%`, top: `${-y / height * 100}%` }} /></div>
  </div>;
}

function FeatureIcon({ index }) {
  const paths = ['M5 12h14M12 5v14M5 5h4v4H5zM15 15h4v4h-4z', 'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-3a6 6 0 0 1 12 0v3M17 5a4 4 0 0 1 0 8M18 16a5 5 0 0 1 4 5', 'm12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Zm-4 10 3 3 5-6', 'm12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z'];
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[index]} /></svg>;
}

export default function HomeSections() {
  const [active, setActive] = useState(0);
  const contactDetails = useWebsiteValue('site_contact_details', { email: schoolEmail, whatsappNumber, schoolPhone });
  const kindergartenHeading = useWebsiteValue('kindergarten_heading', 'Little steps.\nBig beginnings.');
  const kindergartenDescription = useWebsiteValue('kindergarten_description', 'Our Kindergarten (LKG & UKG) provides a warm, nurturing and joyful environment where children discover, explore and grow with confidence.');
  const kindergartenImage = useWebsiteValue('kindergarten_image', { src: kindergarten, alt: 'Kindergarten student with a backpack standing at the school entrance' });
  const approachHeading = useWebsiteValue('approach_heading', 'Education\nwith values\nfor life.');
  const approachDescription = useWebsiteValue('approach_description', 'We combine academic excellence with strong value-based education, helping every child grow into a responsible and compassionate individual.');
  const approachImage = useWebsiteValue('approach_image', { src: campus, alt: 'Chinmaya Vidyalaya courtyard surrounded by school buildings and trees' });
  const campusHeading = useWebsiteValue('campus_heading', 'A vibrant campus\nfor a well-rounded\nchild.');
  const campusDescription = useWebsiteValue('campus_description', 'From academics to sports to life skills, our campus provides the right environment for every child to discover their potential.');
  const admissionsHeading = useWebsiteValue('admissions_heading', 'Be a part of the\nChinmaya Vidyalaya family.');
  const admissionsDescription = useWebsiteValue('admissions_description', 'Explore admissions for Kindergarten (LKG & UKG) to Class 10.\nGet in touch with us today.');

  useEffect(() => {

    const timer = window.setTimeout(() => {
      setActive(current => (current + 1) % highlights.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [active]);

  const slide = highlights[active];
  const achievementHeading = useWebsiteValue('achievement_feature_heading', 'Our students\nmake us proud.');
  const achievementDescription = useWebsiteValue('achievement_feature_description', slide.text);
  return <>
    <section className="home-section kindergarten" id="kindergarten" aria-labelledby="kindergarten-title">
      <div className="section-shell kindergarten__grid">
        <SiteEditable id="kindergarten_image" type="image" value={kindergartenImage}><img src={kindergartenImage.src || EMPTY_HOME_IMAGE} alt={kindergartenImage.alt || 'Select to add a Kindergarten photo.'} className="kindergarten__photo" width="853" height="1280" loading="lazy" /></SiteEditable>
        <div className="section-copy"><p className="eyebrow">Kindergarten</p><SiteEditable id="kindergarten_heading" value={kindergartenHeading} renderValue={false}><h2 id="kindergarten-title">{kindergartenHeading.split('\n').map((line, index) => <span key={index}>{index === 1 ? <em>{line}</em> : line}{index < kindergartenHeading.split('\n').length - 1 && <br />}</span>)}</h2></SiteEditable><SiteEditable id="kindergarten_description" value={kindergartenDescription}><p>{kindergartenDescription}</p></SiteEditable><a className="button button--primary" href={`mailto:${contactDetails.email}?subject=Kindergarten%20enquiry`}>Explore Kindergarten <span aria-hidden="true">→</span></a></div>
        <ul className="kindergarten__features">{features.map((feature, index) => <li key={feature}><span className="feature-icon"><FeatureIcon index={index} /></span><span>{feature}</span></li>)}</ul>
      </div>
    </section>

    <section className="home-section approach" id="our-approach" aria-labelledby="approach-title">
      <div className="section-shell approach__grid"><div className="section-copy"><p className="eyebrow">Our approach</p><SiteEditable id="approach_heading" value={approachHeading} renderValue={false}><h2 id="approach-title">{approachHeading.split('\n').map((line, index) => <span key={index}>{index === 1 ? <>with <em>{line.replace(/^with\s*/, '')}</em></> : line}{index < approachHeading.split('\n').length - 1 && <br />}</span>)}</h2></SiteEditable><SiteEditable id="approach_description" value={approachDescription}><p>{approachDescription}</p></SiteEditable><SiteEditable id="approach_button" type="button" value={{ text: "About Chinmaya Vidyalaya", href: "#about" }}><a className="button button--outline" href="#about">About Chinmaya Vidyalaya <span aria-hidden="true">→</span></a></SiteEditable></div><div className="approach__visual"><SiteEditable id="approach_image" type="image" value={approachImage}><img src={approachImage.src || EMPTY_HOME_IMAGE} alt={approachImage.alt || 'Select to add an approach photo.'} loading="lazy" /></SiteEditable><div className="approach__note" id="our-values">A positive environment<br />to learn, grow and belong.<span /></div></div></div>
    </section>

    <section className="home-section achievements" id="achievements" aria-labelledby="achievement-title">
      <div className="section-shell achievements__grid"><Photo id="achievement_feature_image" crop={slide.crop} image={slide.image} label={slide.label} className="achievements__photo" /><div className="section-copy"><p className="eyebrow">Achievements</p><div className="achievements__slide" aria-live="off" aria-atomic="true"><SiteEditable id="achievement_feature_heading" value={achievementHeading}><h2 id="achievement-title" style={{ whiteSpace: 'pre-line' }}>{achievementHeading}</h2></SiteEditable><SiteEditable id="achievement_feature_description" value={achievementDescription}><p>{achievementDescription}</p></SiteEditable></div><SiteEditable id="achievement_feature_button" type="button" value={{ text: 'Discover Our Achievements', href: '/achievements' }}><a className="button button--outline" href="/achievements">Discover Our Achievements <span aria-hidden="true">→</span></a></SiteEditable><div className="carousel-controls"><button type="button" aria-label="Previous highlight" onClick={() => setActive(current => (current - 1 + highlights.length) % highlights.length)}>←</button><span><strong>{String(active + 1).padStart(2, '0')}</strong> / 03</span><button type="button" aria-label="Next highlight" onClick={() => setActive(current => (current + 1) % highlights.length)}>→</button></div></div></div>
    </section>

    <section className="home-section campus-life" id="campus-life" aria-labelledby="campus-life-title"><div className="section-shell campus-life__grid"><div className="section-copy"><p className="eyebrow">Campus life</p><SiteEditable id="campus_heading" value={campusHeading}><h2 id="campus-life-title" style={{ whiteSpace: "pre-line" }}>{campusHeading}</h2></SiteEditable><SiteEditable id="campus_description" value={campusDescription}><p>{campusDescription}</p></SiteEditable><SiteEditable id="campus_button" type="button" value={{ text: "Explore Campus Life", href: "/campus-life" }}><a className="button button--primary" href="/campus-life">Explore Campus Life <span aria-hidden="true">→</span></a></SiteEditable></div><div className="campus-life__photos"><figure><Photo id="campus_gallery_discover" image={kindergarten} label="Students learning through play" className="campus-life__photo" /><figcaption>Discover</figcaption></figure><figure><Photo id="campus_gallery_play" image={soccer} label="Students playing football" className="campus-life__photo" /><figcaption>Play</figcaption></figure><figure><Photo id="campus_gallery_create" image={bharatanatyam} label="Students performing Bharatanatyam" className="campus-life__photo" /><figcaption>Create</figcaption></figure></div></div></section>

    <About />

    <section className="admissions section-shell" id="admissions" aria-labelledby="admissions-title"><div className="section-copy"><p className="eyebrow">Admissions</p><SiteEditable id="admissions_heading" value={admissionsHeading}><h2 id="admissions-title" style={{ whiteSpace: "pre-line" }}>{admissionsHeading}</h2></SiteEditable><SiteEditable id="admissions_description" value={admissionsDescription}><p style={{ whiteSpace: "pre-line" }}>{admissionsDescription}</p></SiteEditable></div><div className="admissions__right"><div className="admissions__doodle" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="15" /><path d="M40 4v12m0 48v12M4 40h12m48 0h12M14 14l9 9m34 34 9 9M14 66l9-9m34-34 9-9" /></svg><span>Learning.<br />Growing.<br />Together.</span></div><div className="admissions__actions"><SiteEditable id="admission_enquiry_button" type="button" value={{ text: "Enquire Now", href: "#enquiry" }}><EnquiryButton href="#enquiry" className="button button--primary">Enquire Now <span aria-hidden="true">→</span></EnquiryButton></SiteEditable><SiteEditable id="admission_view_button" type="button" value={{ text: "View Admissions", href: "/admissions" }}><a className="button button--outline" href="/admissions">View Admissions <span aria-hidden="true">→</span></a></SiteEditable></div></div></section>


  </>;
}
