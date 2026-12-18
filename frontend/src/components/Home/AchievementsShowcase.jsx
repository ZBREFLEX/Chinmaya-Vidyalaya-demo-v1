import { useEffect, useState } from 'react';
import { useWebsiteEditor, useWebsiteValue } from '../../content/SiteContentContext';
import './AchievementsShowcase.css';

export const DEFAULT_HOME_ACHIEVEMENTS = [
  { image: 'Slide77.JPG.jpeg', title: 'Under-14 Boys Soccer Champions', detail: 'SSC Soccer War · Season 3', shape: 'portrait' },
  { image: 'Slide48.JPG.jpeg', title: 'Under-12 Boys Kho-Kho Team', detail: 'Second runner-up · 4th Mini Kho-Kho Championship', shape: 'landscape' },
  { image: 'Slide51.JPG.jpeg', title: 'Second Prize in Patriotic Song', detail: 'Vandemataram 2026 · All Kerala Inter-School Competition', shape: 'landscape' },
  { image: 'Slide63.JPG.jpeg', title: 'First Prizes at Sahodaya Kalotsav', detail: 'Student achievements in arts and cultural events · 2026', shape: 'landscape' },
  { image: 'Slide64.JPG.jpeg', title: 'Second Prizes at Sahodaya Kalotsav', detail: 'Individual and group performances · 2026', shape: 'landscape' },
  { image: 'Slide68.JPG.jpeg', title: 'Third Prizes at Sahodaya Kalotsav', detail: 'Music, dance and performance arts · 2026', shape: 'landscape' },
  { image: 'Slide66.JPG.jpeg', title: 'Third Prizes at Sahodaya Kalotsav', detail: 'Cultural performances and student recognition · 2026', shape: 'landscape' },
];

export default function AchievementsShowcase({ achievementImageUploader, onAchievementMediaRemoved }) {
  const savedAchievements = useWebsiteValue('home_achievements', null);
  const editor = useWebsiteEditor();
  const sourceSlides = savedAchievements === null ? DEFAULT_HOME_ACHIEVEMENTS.map(item => ({ src: `/images/achievements/2026/${item.image}`, alt: `${item.title}. ${item.detail}.`, title: item.title, detail: item.detail })) : savedAchievements;
  const slides = sourceSlides.length ? sourceSlides : [{ src: '', alt: '', title: '', detail: '' }];
  const adminEditing = Boolean(editor && !editor.previewOnly);
  const [active, setActive] = useState(0);
  const [manageOpen, setManageOpen] = useState(false);
  const [uploadError, setUploadError] = useState('');
  useEffect(() => {
    setActive(index => index % slides.length);
    if (adminEditing) return undefined;
    const timer = window.setInterval(() => setActive(index => (index + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, [slides.length, adminEditing]);
  const slide = slides[active] || slides[0];
  const saveSlides = next => editor?.update('home_achievements', next);
  const addAchievement = () => {
    if (!editor) return;
    const next = [...sourceSlides, { src: '', alt: '', title: '', detail: '' }];
    saveSlides(next);
    setActive(next.length - 1);
    setManageOpen(true);
  };
  const updateActive = patch => {
    const next = [...sourceSlides];
    next[active] = { ...next[active], ...patch };
    saveSlides(next);
  };
  const deleteAchievement = () => {
    if (!editor || sourceSlides.length < 1) return;
    if (sourceSlides[active]?.src) onAchievementMediaRemoved?.(sourceSlides[active].src);
    const next = sourceSlides.filter((_, index) => index !== active);
    saveSlides(next);
    setActive(Math.max(0, Math.min(active, next.length - 1)));
    if (!next.length) setManageOpen(false);
  };

  return <section className={`home-achievements${adminEditing ? ' home-achievements--admin-editor' : ''}`} aria-labelledby="home-achievements-title">
    <div className="home-achievements__shell">
      <header className="home-achievements__header">
        {editor && !editor.previewOnly && <button className="home-achievements__edit-add" type="button" disabled={sourceSlides.length >= 20} onClick={addAchievement}>Add achievement</button>}
        <p className="eyebrow">Proud moments · 2026</p>
        <h2 id="home-achievements-title">Achievements</h2>
        <p>Celebrating the dedication, talent and teamwork of our students.</p>
      </header>
      {manageOpen && editor && !editor.previewOnly && <div className="home-achievements__manager" aria-label="Edit selected achievement">
        <div className="home-achievements__manager-heading"><div><span>EDITING SLIDE {String(active + 1).padStart(2, '0')}</span><strong>Achievement details</strong></div><button type="button" onClick={() => setManageOpen(false)} aria-label="Close achievement editor">×</button></div>
        <label>Title<input value={slide.title || ''} placeholder="Achievement title" onChange={event => updateActive({ title: event.target.value })} /></label>
        <label>Description<input value={slide.detail || ''} placeholder="Competition, award, or year" onChange={event => updateActive({ detail: event.target.value })} /></label>
        <label className="home-achievements__upload">{slide.src ? 'Replace image' : 'Add image'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async event => { const file = event.target.files?.[0]; event.target.value = ''; if (!file || !achievementImageUploader) return; setUploadError(''); try { await achievementImageUploader(active, file); } catch (error) { setUploadError(error.message || 'Could not upload the image.'); } }} /></label>
        <p className="home-achievements__manager-note">Removed or replaced uploads are deleted from Cloudinary when you save and publish the website changes.</p>
        {uploadError && <p className="home-achievements__upload-error" role="alert">{uploadError}</p>}
        <button className="home-achievements__manager-delete" type="button" onClick={deleteAchievement}>Delete this slide</button>
      </div>}
      <div className="home-achievements__stage" aria-roledescription="carousel" aria-label="Student achievements">
        <article className="home-achievement" key={`${slide.src}-${active}`} aria-live="polite">
          <div className="home-achievement__visual">{slide.src ? <img src={slide.src} alt={slide.alt || `${slide.title}. ${slide.detail}.`} /> : <div className="home-achievement__placeholder">Image placeholder<span>Use Add image above</span></div>}</div>
          <div className="home-achievement__caption"><p className="home-achievement__kicker">STUDENT SPOTLIGHT <span>✦</span> 2026</p><p className="home-achievement__number">{String(active + 1).padStart(2, '0')}<span> / {String(slides.length).padStart(2, '0')}</span></p><h3>{slide.title || 'Achievement title placeholder'}</h3><p className="home-achievement__detail">{slide.detail || 'Add a short description, competition, or award.'}</p></div>
        </article>
        <button className="home-achievements__arrow home-achievements__arrow--prev" type="button" aria-label="Previous achievement" onClick={() => setActive(index => (index - 1 + slides.length) % slides.length)}>‹</button>
        <button className="home-achievements__arrow home-achievements__arrow--next" type="button" aria-label="Next achievement" onClick={() => setActive(index => (index + 1) % slides.length)}>›</button>
      </div>
      <div className="home-achievements__pagination" aria-label="Choose an achievement">
        {slides.map((item, index) => <button type="button" key={`${item.src}-${index}`} className={index === active ? 'is-active' : ''} aria-label={`Show achievement ${index + 1}: ${item.title || 'Untitled'}`} aria-current={index === active ? 'true' : undefined} onClick={() => setActive(index)} />)}
        <span>{String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
      </div>
      <a className="home-achievements__link" href="/achievements">Explore all achievements <span aria-hidden="true">→</span></a>
    </div>
  </section>;
}
