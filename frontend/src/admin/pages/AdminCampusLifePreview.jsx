import { Suspense, lazy, useEffect, useState } from 'react';
import Footer from '../../components/layout/Footer';
import { WebsiteEditorProvider, useWebsiteEditor } from '../../content/SiteContentContext';
import { defaultCampusLifeStories } from '../../content/campusLifeModel';
import { defaultCampusLifePageContent } from '../../content/campusLifePageContent';
import { adminApi } from '../services/adminApi';
import './AdminCampusLifePreview.css';

const CampusLife = lazy(() => import('../../pages/CampusLife/CampusLife'));

function CampusLifePreviewSurface() {
  const editor = useWebsiteEditor();
  const [editMode, setEditMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [text, setText] = useState('');
  const [href, setHref] = useState('');
  const stories = editor.getValue('campus_life_stories', defaultCampusLifeStories);
  const hovered = editor.hovered?.id?.startsWith('campus.life.') ? editor.hovered : null;
  const selected = editor.selected?.id?.startsWith('campus.life.') ? editor.selected : null;
  useEffect(() => {
    editor.setPreviewOnly(!editMode);
  }, [editMode]);
  useEffect(() => {
    if (!selected) return;
    setText(selected.type === 'button' ? selected.value?.text || '' : selected.value || '');
    setHref(selected.value?.href || '');
  }, [editor.selected]);

  const save = async publish => {
    const invalidVideoStory = stories.find(story => (story.videos || []).some(video => !video.title?.trim() || !video.url?.trim()));
    if (invalidVideoStory) { setError(`“${invalidVideoStory.title || 'Untitled album'}” has a video that needs a title and URL, or an uploaded video file.`); setStatus(''); return; }
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      if (publish) await adminApi.websiteContent.publish();
      setStatus(publish ? 'Campus Life page and stories saved and published.' : 'Draft saved.');
    } catch (reason) { setError(reason.message || 'Could not save Campus Life stories.'); }
    finally { setBusy(false); }
  };

  const updateStory = (id, patch) => editor.update('campus_life_stories', stories.map(story => story.id === id ? { ...story, ...patch } : story));
  const addStory = () => {
    const id = `campus-${Date.now()}`;
    editor.update('campus_life_stories', [...stories, { id, slug: id, title: '', originalTitle: '', category: 'Celebrations', categories: ['Celebrations'], body: '', dateText: '', years: [], themes: [], aliases: [], excerpt: '', images: [], gallery: false, videos: [] }]);
    setStatus('Blank story added. Fill in the placeholders and save the draft.');
  };
  const addGalleryStory = () => {
    const id = `gallery-${Date.now()}`;
    editor.update('campus_life_stories', [...editor.getValue('campus_life_stories', defaultCampusLifeStories), { id, slug: id, title: '', originalTitle: '', category: 'Event Gallery', categories: ['Event Gallery'], body: '', dateText: '', years: [], themes: [], aliases: [], excerpt: '', images: [], gallery: true, videos: [] }]);
    setStatus('New gallery album added to the draft. Add its details and media below.');
  };
  const deleteStory = id => {
    const story = stories.find(item => item.id === id);
    if (window.confirm(`Delete “${story?.title || 'this story'}”?`)) editor.update('campus_life_stories', stories.filter(item => item.id !== id));
  };
  const uploadImage = async (id, file, replaceIndex = null) => {
    setBusy(true); setError(''); setStatus('Uploading photo…');
    try {
      const uploaded = await adminApi.uploadWebsiteMedia(file, 'campus-gallery');
      const media = uploaded.media || uploaded.image || uploaded;
      const current = editor.getValue('campus_life_stories', defaultCampusLifeStories);
      const existing = replaceIndex === null ? null : current.find(story => story.id === id)?.images?.[replaceIndex];
      const image = { id: existing?.id || `photo-${Date.now()}`, url: media.url, publicId: media.publicId || '', storageType: 'cloudinary', altText: existing?.altText || existing?.alt || file.name.replace(/\.[^.]+$/, '').slice(0, 250), caption: existing?.caption || '' };
      const replacedIdentity = existing && (existing.url || existing.src || existing.preview || existing.id);
      editor.update('campus_life_stories', current.map(story => {
        if (replaceIndex === null) return story.id === id ? { ...story, images: [...(story.images || []), image] } : story;
        return { ...story, images: story.images.map(item => (item.url || item.src || item.preview || item.id) === replacedIdentity ? { ...item, ...image } : item) };
      }));
      setStatus(replaceIndex === null ? 'Photo uploaded. Save draft to keep the change.' : 'Photo replaced. Save draft to keep the change.');
    } catch (reason) { setError(reason.message || 'Could not upload this photo.'); setStatus(''); }
    finally { setBusy(false); }
  };
  const deleteImage = (id, index, uses = []) => {
    const current = editor.getValue('campus_life_stories', defaultCampusLifeStories);
    const selectedImage = current.find(story => story.id === id)?.images?.[index];
    const identity = selectedImage?.url || selectedImage?.src || selectedImage?.preview || selectedImage?.id;
    const shared = uses.length > 1 ? ` It is used in ${uses.join(', ')}; all those uses will be removed.` : '';
    if (!window.confirm(`Delete this photo from Campus Life?${shared} Cloudinary cleanup runs on publish and keeps the file if another published story or gallery event still uses it.`)) return;
    editor.update('campus_life_stories', current.map(story => ({ ...story, images: story.images.filter(image => (image.url || image.src || image.preview || image.id) !== identity) })));
    setStatus('Photo deletion saved in the draft. Cloudinary cleanup will run after publishing and keep files still used by published stories or gallery events.');
  };
  const updateImage = (id, index, patch) => {
    const current = editor.getValue('campus_life_stories', defaultCampusLifeStories);
    editor.update('campus_life_stories', current.map(story => story.id === id ? { ...story, images: story.images.map((image, i) => i === index ? { ...image, ...patch } : image) } : story));
  };
  const uploadVideo = async (id, index, file) => {
    if (!['video/mp4', 'video/webm'].includes(file.type)) { setError('Choose an MP4 or WEBM video file.'); return; }
    if (file.size > 100 * 1024 * 1024) { setError('Video files must be 100 MB or smaller.'); return; }
    setBusy(true); setError(''); setStatus('Uploading video…');
    try {
      const uploaded = await adminApi.uploadWebsiteMedia(file, 'campus-gallery');
      const media = uploaded.media || uploaded;
      const current = editor.getValue('campus_life_stories', defaultCampusLifeStories);
      editor.update('campus_life_stories', current.map(story => story.id === id ? { ...story, videos: (story.videos || []).map((video, videoIndex) => videoIndex === index ? { id: `video-${Date.now()}`, title: video.title || file.name.replace(/\.[^.]+$/, ''), url: media.url, type: 'file', storageType: 'cloudinary', publicId: media.publicId || '' } : video) } : story));
      setStatus('Video uploaded to the gallery draft. Publish the page to show it.');
    } catch (reason) { setError(reason.message || 'Could not upload this video.'); setStatus(''); }
    finally { setBusy(false); }
  };
  const saveDatabaseEvent = async (id, patch) => {
    const response = await adminApi.events.update(id, patch);
    setStatus(response.cloudinaryCleanupPending ? `Event Gallery event saved. Cloudinary still has ${response.cloudinaryCleanupPending} photo deletion(s) pending; they will retry on the next save.` : 'Event Gallery event saved. Database events publish directly when saved.');
    return response.data || response;
  };
  const deleteDatabaseEvent = async id => {
    await adminApi.events.remove(id);
    setStatus('Event Gallery album and its Cloudinary photos were deleted.');
  };
  const uploadDatabaseEventImage = async file => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPG, PNG, or WEBP image.');
    if (file.size > 5 * 1024 * 1024) throw new Error('Images must be 5 MB or smaller.');
    const response = await adminApi.uploadImage(file, 'events');
    return response.image || response;
  };

  const saveInline = event => {
    event.preventDefault();
    if (!selected) return;
    if (selected.type === 'button' && !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) { setError('Enter a web address, email, phone number, or page link.'); return; }
    setError('');
    editor.update(selected.id, selected.type === 'button' ? { text, href } : text);
    editor.setSelected(null);
    setStatus('Page text saved to the draft. Use Save draft or Save & publish to finish.');
  };

  return <div className={`adm-site-preview__page website-editor${editMode ? '' : ' is-preview-only'}`}>
    <div className="campus-life-preview-toolbar" data-website-editor-control="true"><div><strong>Campus Life preview</strong><span>{editMode ? 'Select a yellow outlined item, then choose Edit.' : 'Preview the Campus Life page.'}</span></div><div className="campus-life-preview-toolbar__actions"><button type="button" className="adm-btn adm-btn--outline" onClick={() => { editor.setSelected(null); setEditMode(value => !value); setError(''); setStatus(''); }}>{editMode ? 'Preview mode' : 'Edit mode'}</button>{editMode && <><button type="button" className="adm-btn adm-btn--outline" onClick={addStory} disabled={busy}>Add story</button><button type="button" className="adm-btn adm-btn--outline" onClick={() => save(false)} disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button><button type="button" className="adm-btn" onClick={() => save(true)} disabled={busy}>{busy ? 'Saving…' : 'Save & publish'}</button></>}</div>{(error || status) && <p className={error ? 'campus-life-preview-toolbar__message is-error' : 'campus-life-preview-toolbar__message'} role={error ? 'alert' : 'status'}>{error || status}</p>}</div>
    <Suspense fallback={<main className="container">Loading Campus Life…</main>}><CampusLife embeddedPreview storiesEditMode={editMode} onStoryChange={updateStory} onStoryDelete={deleteStory} onStoryImageUpload={uploadImage} onStoryImageDelete={deleteImage} onStoryImageChange={updateImage} onStoryVideoUpload={uploadVideo} onAddGalleryStory={addGalleryStory} onDatabaseEventSave={saveDatabaseEvent} onDatabaseEventDelete={deleteDatabaseEvent} onDatabaseEventImageUpload={uploadDatabaseEventImage} /></Suspense>
    <Footer currentPage="campus-life" />
    {editMode && hovered && <div className="website-editor-floating-toolbar" style={{ top: Math.max(12, hovered.rect.top - 42), left: Math.min(window.innerWidth - 150, Math.max(8, hovered.rect.left)) }} onMouseEnter={() => editor.showHover(hovered)}><span>{hovered.type === 'button' ? 'Button' : 'Text'}</span><button type="button" onClick={() => editor.setSelected(hovered)}>Edit {hovered.type === 'button' ? 'Button' : 'Text'}</button></div>}
    {editMode && selected && <div className="website-editor-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) editor.setSelected(null); }}><form className="website-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="campus-inline-edit-title" onSubmit={saveInline}><header><div><p className="website-editor-kicker">Campus Life {selected.type === 'button' ? 'button' : 'text'}</p><h2 id="campus-inline-edit-title">Edit {selected.type === 'button' ? 'button' : 'text'}</h2></div><button type="button" aria-label="Close" onClick={() => editor.setSelected(null)}>×</button></header><label className="website-editor-field">{selected.type === 'button' ? 'Button text' : 'Text'}{selected.type === 'button' ? <input maxLength={1000} value={text} onChange={event => setText(event.target.value)} /> : <textarea rows={4} maxLength={10000} value={text} onChange={event => setText(event.target.value)} />}</label>{selected.type === 'button' && <label className="website-editor-field">Button link<input maxLength={1000} value={href} onChange={event => setHref(event.target.value)} /></label>}<footer><button type="button" className="adm-btn adm-btn--outline" onClick={() => editor.setSelected(null)}>Cancel</button><button type="submit" className="adm-btn">Save change</button></footer></form></div>}
  </div>;
}

export default function AdminCampusLifePreview() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; adminApi.websiteContent.get().then(data => { if (active) setRecord(data); }).catch(reason => { if (active) setError(reason.message || 'Could not load the Campus Life preview.'); }); return () => { active = false; }; }, []);
  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!record) return <div className="adm-loading" role="status">Loading Campus Life preview…</div>;
  return <WebsiteEditorProvider initialDraft={{ campus_life_stories: defaultCampusLifeStories, campus_life_page: defaultCampusLifePageContent, ...(record.published || {}), ...(record.draft || {}) }}><CampusLifePreviewSurface /></WebsiteEditorProvider>;
}
