import { useEffect, useRef, useState } from 'react';
import Home from '../../pages/Home/Home';
import { DEFAULT_HOME_ACHIEVEMENTS } from '../../components/Home/AchievementsShowcase';
import { EVENTS_SECTION_ENABLED } from '../../config/events';
import { WebsiteEditorProvider, useWebsiteEditor } from '../../content/SiteContentContext';
import { adminApi } from '../services/adminApi';

const EDITABLE_HOME_ELEMENTS = ['hero_heading', 'hero_enquiry_button', 'hero_admission_button', 'hero_image', 'kindergarten_image', 'approach_image', 'achievement_feature_image', 'campus_gallery_discover', 'campus_gallery_play', 'campus_gallery_create'];
const isHomePreviewImage = id => EDITABLE_HOME_ELEMENTS.includes(id) && id.endsWith('_image') || /^campus_gallery_(discover|play|create)$/.test(id || '') || ['about_image', 'about_principal_image'].includes(id) || /^about\.milestone\.\d+\.image$/.test(id || '') || /^about_staff_[a-zA-Z0-9_-]+_image$/.test(id || '') || /^about_uniform_[a-zA-Z0-9_-]+_image$/.test(id || '');
const isEditableHomeElement = id => EDITABLE_HOME_ELEMENTS.includes(id) || isHomePreviewImage(id) || /^event\.[a-zA-Z0-9:_-]+\.(heading|category|title|venue|date|time|description|registration)$/.test(id || '') || /^achievement\.\d+\.(title|detail|image)$/.test(id || '');
const isRemovableHomeImage = id => isHomePreviewImage(id) && id !== 'hero_image';

function HomeHeadingEditorSurface() {
  const editor = useWebsiteEditor();
  const [text, setText] = useState('');
  const [href, setHref] = useState('');
  const [alt, setAlt] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [pendingMediaDeletions, setPendingMediaDeletions] = useState([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const imageInput = useRef(null);
  const hovered = isEditableHomeElement(editor.hovered?.id) ? editor.hovered : null;
  const toolbar = editor.selected || hovered;
  const eventsEnabled = editor.getValue('events_enabled', EVENTS_SECTION_ENABLED);

  useEffect(() => {
    if (!editor.selected) return;
    setText(typeof editor.selected.value === 'string' ? editor.selected.value : editor.selected.value?.text || '');
    setHref(editor.selected.value?.href || '');
    setAlt(editor.selected.value?.alt || '');
    setImagePreview(editor.selected.value?.src || '');
    setImageFile(null);
  }, [editor.selected]);

  useEffect(() => () => { if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview); }, [imagePreview]);

  useEffect(() => {
    const onKeyDown = event => {
      if (event.key === 'Escape') editor.setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editor]);

  const saveText = async event => {
    event.preventDefault();
    const selectedId = editor.selected?.id;
    const selectedType = editor.selected?.type;
    if (!isEditableHomeElement(selectedId)) return;
    setSaving(true);
    setError('');
    setStatus('');
    try {
      let nextValue;
      if (selectedId === 'hero_heading') nextValue = text;
      else if (/^achievement\.\d+\.(title|detail)$/.test(selectedId)) nextValue = text;
      else if (editor.selected.type === 'image') {
        let src = editor.selected.value?.src || '';
        if (imageFile) {
          const result = await adminApi.uploadWebsiteMedia(imageFile);
          if (src && src !== result.media.url) setPendingMediaDeletions(current => [...new Set([...current, src])]);
          src = result.media.url;
        }
        if (!src) throw new Error('Choose an image to use.');
        nextValue = { src, alt };
      } else nextValue = { ...(editor.draft[selectedId] || editor.selected.value || {}), text, href };
      const achievementMatch = selectedId.match(/^achievement\.(\d+)\.(title|detail|image)$/);
      let nextDraft = { ...editor.draft };
      if (achievementMatch) {
        const index = Number(achievementMatch[1]);
        const field = achievementMatch[2];
        const items = [...(editor.draft.home_achievements || DEFAULT_HOME_ACHIEVEMENTS.map(item => ({ src: `/images/achievements/2026/${item.image}`, alt: `${item.title}. ${item.detail}.`, title: item.title, detail: item.detail })))];
        items[index] = field === 'image'
          ? { ...items[index], src: nextValue.src, alt: nextValue.alt }
          : { ...items[index], [field]: nextValue };
        nextDraft.home_achievements = items;
      } else nextDraft[selectedId] = nextValue;
      await adminApi.websiteContent.saveDraft(nextDraft);
      editor.setDraft(nextDraft);
      editor.setSelected(null);
      editor.setHovered(null);
      setStatus(selectedId === 'hero_heading' ? 'Text saved as a website draft.' : selectedType === 'image' ? 'Image saved as a website draft.' : achievementMatch ? 'Achievement text saved as a website draft.' : 'Button saved as a website draft.');
    } catch (reason) {
      setError(reason.message || 'Could not save the text.');
    } finally {
      setSaving(false);
    }
  };

  const removeSelectedHomeImage = async () => {
    const selectedId = editor.selected?.id;
    if (!isRemovableHomeImage(selectedId)) return;
    const oldSrc = editor.selected?.value?.src;
    setSaving(true);
    setError('');
    try {
      const nextDraft = { ...editor.draft, [selectedId]: { src: '', alt: '' } };
      await adminApi.websiteContent.saveDraft(nextDraft);
      editor.setDraft(nextDraft);
      if (oldSrc) setPendingMediaDeletions(current => [...new Set([...current, oldSrc])]);
      editor.setSelected(null);
      editor.setHovered(null);
      setStatus('Photo removed from the draft. Save Draft & Update Site to publish and delete its Cloudinary file.');
    } catch (reason) {
      setError(reason.message || 'Could not remove the photo.');
    } finally {
      setSaving(false);
    }
  };

  const saveDraft = async () => {
    setSavingDraft(true);
    setError('');
    setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      await adminApi.websiteContent.publish();
      const containsUrl = (value, url) => value === url || (Array.isArray(value) && value.some(item => containsUrl(item, url))) || (value && typeof value === 'object' && Object.values(value).some(item => containsUrl(item, url)));
      const safeToDelete = [...new Set(pendingMediaDeletions)].filter(url => !Object.values(editor.draft).some(value => containsUrl(value, url)));
      if (safeToDelete.length) {
        const result = await adminApi.deleteWebsiteMedia(safeToDelete);
        const failed = result.results?.filter(item => !item.deleted && !item.skipped && item.result !== 'not found') || [];
        if (failed.length) throw new Error('The website was updated, but Cloudinary did not confirm deletion of some removed media.');
        setPendingMediaDeletions(current => current.filter(url => !safeToDelete.includes(url)));
      }
      setStatus('Draft saved and website updated.');
    } catch (reason) {
      setError(reason.message || 'Could not save and update the website.');
    } finally {
      setSavingDraft(false);
    }
  };

  const saveEventMedia = async ({ event, file, slot, media, poster, action, mediaIndex = -1, activeMediaIndex = -1 }) => {
    const mediaId = `event.${event.id}.media`;
    const imageId = `event.${event.id}.image`;
    const nextMedia = [...media];
    const nextContent = { [mediaId]: nextMedia };
    let activeIndex = -1;
    const mediaUrlsToDelete = [];

    if (action === 'delete') {
      if (slot === 'poster') {
        const imageIndex = nextMedia.findIndex(entry => entry.type === 'image');
        if (imageIndex >= 0) mediaUrlsToDelete.push(nextMedia.splice(imageIndex, 1)[0].src);
        if (poster?.src) mediaUrlsToDelete.push(poster.src);
        nextContent[imageId] = { src: '', alt: '' };
        activeIndex = nextMedia.findIndex(entry => entry.type === 'video');
      } else if (slot === 'main-video') {
        const videoIndex = nextMedia.findIndex(entry => entry.type === 'video');
        if (videoIndex >= 0) mediaUrlsToDelete.push(nextMedia.splice(videoIndex, 1)[0].src);
        activeIndex = -1;
      } else {
        if (mediaIndex >= 0 && mediaIndex < nextMedia.length) mediaUrlsToDelete.push(nextMedia.splice(mediaIndex, 1)[0].src);
        activeIndex = activeMediaIndex === mediaIndex ? -1 : activeMediaIndex > mediaIndex ? activeMediaIndex - 1 : activeMediaIndex;
      }
      const nextDraft = { ...editor.draft, ...nextContent };
      await adminApi.websiteContent.saveDraft(nextDraft);
      editor.setDraft(nextDraft);
      setPendingMediaDeletions(current => [...new Set([...current, ...mediaUrlsToDelete])]);
      setStatus('Media removed from the draft. Save Draft to update the website and delete Cloudinary files.');
      return activeIndex;
    }

    const isVideo = slot === 'main-video' || slot === 'additional-video';
    const allowedTypes = isVideo ? ['video/mp4', 'video/webm'] : ['image/jpeg', 'image/png', 'image/webp'];
    const sizeLimit = (isVideo ? 100 : 5) * 1024 * 1024;
    if (!allowedTypes.includes(file.type)) throw new Error(isVideo ? 'Choose an MP4 or WEBM video.' : 'Choose a JPG, PNG or WEBP image.');
    if (file.size > sizeLimit) throw new Error(`File must be ${isVideo ? '100' : '5'} MB or smaller.`);
    if (media.length >= 30 && (slot === 'additional-image' || slot === 'additional-video' || (slot === 'poster' && !media.some(entry => entry.type === 'image')) || (slot === 'main-video' && !media.some(entry => entry.type === 'video')))) throw new Error('An event can have up to 30 media items.');

    const uploaded = await adminApi.uploadWebsiteMedia(file);
    const item = isVideo
      ? { type: 'video', src: uploaded.media.url, alt: '' }
      : { type: 'image', src: uploaded.media.url, alt: file.name.replace(/\.[^.]+$/, '') || `${event.title} event photo` };
    if (slot === 'poster') {
      const imageIndex = nextMedia.findIndex(entry => entry.type === 'image');
      activeIndex = nextMedia.findIndex(entry => entry.type === 'video');
      if (imageIndex >= 0) nextMedia[imageIndex] = item;
      else nextMedia.unshift(item);
      nextContent[imageId] = { src: item.src, alt: item.alt };
    } else if (slot === 'main-video') {
      const videoIndex = nextMedia.findIndex(entry => entry.type === 'video');
      activeIndex = videoIndex >= 0 ? videoIndex : nextMedia.length;
      if (videoIndex >= 0) nextMedia[videoIndex] = item;
      else nextMedia.push(item);
    } else {
      activeIndex = nextMedia.length;
      nextMedia.push(item);
    }

    const nextDraft = { ...editor.draft, ...nextContent };
    await adminApi.websiteContent.saveDraft(nextDraft);
    editor.setDraft(nextDraft);
    setStatus('Event media saved as a website draft.');
    return activeIndex;
  };

  const uploadAchievementImage = async (index, file) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPG, PNG, or WEBP image.');
    if (file.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.');
    const result = await adminApi.uploadWebsiteMedia(file);
    const items = [...editor.getValue('home_achievements', DEFAULT_HOME_ACHIEVEMENTS.map(item => ({ src: `/images/achievements/2026/${item.image}`, alt: `${item.title}. ${item.detail}.`, title: item.title, detail: item.detail })))];
    if (items[index]?.src && items[index].src !== result.media.url) setPendingMediaDeletions(current => [...new Set([...current, items[index].src])]);
    items[index] = { ...items[index], src: result.media.url, alt: file.name.replace(/\.[^.]+$/, '') };
    editor.update('home_achievements', items);
    setStatus('Achievement image added to the draft. Save Draft & Update Site to publish.');
  };

  const trackAchievementMediaDeletion = src => {
    if (src) setPendingMediaDeletions(current => [...new Set([...current, src])]);
  };

  const chooseImage = event => {
    const next = event.target.files?.[0];
    if (!next) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type)) { setImageFile(null); setImagePreview(editor.selected?.value?.src || ''); setError('Choose a JPG, PNG or WEBP image.'); return; }
    if (next.size > 5 * 1024 * 1024) { setImageFile(null); setImagePreview(editor.selected?.value?.src || ''); setError('Image must be 5 MB or smaller.'); return; }
    setError('');
    setImageFile(next);
    setImagePreview(URL.createObjectURL(next));
  };

  return (
    <div className="website-editor adm-home-heading-editor">
      <div className="adm-home-heading-editor__toolbar" data-website-editor-control="true">
        <strong>Home preview</strong>
        <div>
          <button type="button" className="adm-btn adm-btn--outline" aria-pressed={eventsEnabled} onClick={() => editor.update('events_enabled', !eventsEnabled)}>
            Events section: {eventsEnabled ? 'On' : 'Off'}
          </button>
          <button type="button" className="adm-btn adm-btn--outline" onClick={() => { editor.setSelected(null); editor.setHovered(null); editor.setPreviewOnly(value => !value); }}>
            {editor.previewOnly ? 'Edit page' : 'Preview'}
          </button>
          <button type="button" className="adm-btn" onClick={saveDraft} disabled={savingDraft || saving}>
            {savingDraft ? 'Saving…' : 'Save Draft & Update Site'}
          </button>
        </div>
      </div>
      <Home eventMediaEditor={editor.previewOnly ? undefined : saveEventMedia} achievementImageUploader={editor.previewOnly ? undefined : uploadAchievementImage} onAchievementMediaRemoved={editor.previewOnly ? undefined : trackAchievementMediaDeletion} />
      {(error || status) && <p className={error ? 'website-editor-status is-error' : 'website-editor-status'} role={error ? 'alert' : 'status'}>{error || status}</p>}
      {toolbar && !editor.previewOnly && (
        <div
          className="website-editor-floating-toolbar"
          style={{ top: Math.max(12, toolbar.rect.top - 42), left: Math.min(window.innerWidth - 150, Math.max(8, toolbar.rect.left)) }}
          onMouseEnter={() => editor.showHover(toolbar)}
        >
          <span>{toolbar.type === 'button' ? 'Button' : toolbar.type === 'image' ? 'Image' : 'Text'}</span>
          <button type="button" onClick={() => editor.setSelected(toolbar)}>Edit {toolbar.type === 'button' ? 'Button' : toolbar.type === 'image' ? 'Image' : 'Text'}</button>
        </div>
      )}
      {isEditableHomeElement(editor.selected?.id) && (
        <div className="website-editor-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) editor.setSelected(null); }}>
          <form className="website-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="home-element-edit-title" onSubmit={saveText}>
            <header>
              <div><p className="website-editor-kicker">Home page {editor.selected.type === 'button' ? 'button' : editor.selected.type === 'image' ? 'image' : 'text'}</p><h2 id="home-element-edit-title">{editor.selected.type === 'image' ? 'Replace image' : `Edit ${editor.selected.type === 'button' ? 'button' : 'heading'}`}</h2></div>
              <button type="button" aria-label="Close" onClick={() => editor.setSelected(null)}>×</button>
            </header>
            {editor.selected.type === 'image' ? <>
              {imagePreview && <img className="website-editor-image-preview" src={imagePreview} alt={alt || 'Home hero image preview'} />}
              <label className="website-editor-field">Replacement image<input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} /></label>
              <label className="website-editor-field">Image description<input maxLength={300} value={alt} onChange={event => setAlt(event.target.value)} /></label>
            </> : <>
              <label className="website-editor-field">{editor.selected.type === 'button' ? 'Button text' : 'Text'}{editor.selected.type === 'button' ? <input maxLength={10000} value={text} onChange={event => setText(event.target.value)} /> : <textarea rows={4} maxLength={10000} value={text} onChange={event => setText(event.target.value)} />}</label>
              {(editor.selected.id === 'hero_admission_button' || editor.selected.id.endsWith('.registration')) && <label className="website-editor-field">Registration form URL<input type="url" required value={href} onChange={event => setHref(event.target.value)} placeholder="https://…" /></label>}
              {editor.selected.id === 'hero_heading' && <small>Use a new line to control the heading line breaks.</small>}
            </>}
            {error && <p className="website-editor-error" role="alert">{error}</p>}
            <footer>
              {editor.selected.type === 'image' && isRemovableHomeImage(editor.selected.id) && editor.selected.value?.src && <button type="button" className="adm-btn adm-btn--outline" onClick={removeSelectedHomeImage} disabled={saving}>Remove photo</button>}
              <button type="button" className="adm-btn adm-btn--outline" onClick={() => editor.setSelected(null)} disabled={saving}>Cancel</button>
              <button type="submit" className="adm-btn" disabled={saving}>{saving ? 'Saving…' : editor.selected.type === 'image' ? 'Save image' : editor.selected.type === 'button' ? 'Save button' : 'Save text'}</button>
            </footer>
          </form>
        </div>
      )}
      {status && <span className="adm-visually-hidden" role="status">{status}</span>}
    </div>
  );
}

export default function HomeHeadingTextEditor() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminApi.websiteContent.get()
      .then(data => { if (active) setRecord(data); })
      .catch(reason => { if (active) setError(reason.message || 'Could not load saved website text.'); });
    return () => { active = false; };
  }, []);

  if (error) return <div className="adm-alert" role="alert">Could not load the Home heading editor: {error}</div>;
  if (!record) return <div className="adm-loading" role="status">Loading Home preview…</div>;

  return (
    <WebsiteEditorProvider initialDraft={{ ...(record.published || {}), ...(record.draft || {}) }} editableIds={[...EDITABLE_HOME_ELEMENTS, 'event.*', 'achievement.*', 'home-images.*']}>
      <HomeHeadingEditorSurface />
    </WebsiteEditorProvider>
  );
}
