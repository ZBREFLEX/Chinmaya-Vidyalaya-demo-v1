import { Suspense, lazy, useEffect, useState } from 'react';
import Footer from '../../components/layout/Footer';
import { WebsiteEditorProvider, useWebsiteEditor } from '../../content/SiteContentContext';
import { adminApi } from '../services/adminApi';
import './AdminCampusLifePreview.css';

const Incampus = lazy(() => import('../../pages/Incampus/Incampus'));

function IncampusPreviewSurface() {
  const editor = useWebsiteEditor();
  const [editMode, setEditMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [text, setText] = useState('');
  const [href, setHref] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const hovered = editor.hovered?.id?.startsWith('visual.page.incampus.') ? editor.hovered : null;
  const selected = editor.selected?.id?.startsWith('visual.page.incampus.') ? editor.selected : null;

  useEffect(() => { editor.setPreviewOnly(!editMode); }, [editMode]);
  useEffect(() => {
    if (!selected) return;
    setText(selected.type === 'button' ? selected.value?.text || '' : selected.value || '');
    setHref(selected.value?.href || '');
    setImageAlt(selected.value?.alt || '');
  }, [editor.selected]);

  const save = async publish => {
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      if (publish) await adminApi.websiteContent.publish();
      setStatus(publish ? 'Incampus changes saved and published.' : 'Draft saved.');
    } catch (reason) { setError(reason.message || 'Could not save Incampus changes.'); }
    finally { setBusy(false); }
  };
  const saveInline = event => {
    event.preventDefault();
    if (!selected) return;
    if (selected.type === 'button' && !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) { setError('Enter a web address, email, phone number, or page link.'); return; }
    editor.update(selected.id, selected.type === 'button' ? { text, href } : selected.type === 'image' ? { ...editor.getValue(selected.id, selected.value), alt: imageAlt } : text);
    editor.setSelected(null); setError(''); setStatus('Incampus content updated in the draft. Use Save draft or Save & publish to finish.');
  };
  const uploadImage = async file => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('Choose a JPG, PNG, or WEBP image.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Images must be 5 MB or smaller.'); return; }
    setUploadingImage(true); setError(''); setStatus('Uploading image…');
    try {
      const result = await adminApi.uploadWebsiteMedia(file);
      const media = result.media || result.image || result;
      editor.update(selected.id, { src: media.url, alt: imageAlt || file.name.replace(/\.[^.]+$/, '').slice(0, 300) });
      setImageAlt(imageAlt || file.name.replace(/\.[^.]+$/, '').slice(0, 300));
      setStatus('Image uploaded to the draft. Save draft or publish to finish.');
    } catch (reason) { setError(reason.message || 'Could not upload this image.'); setStatus(''); }
    finally { setUploadingImage(false); }
  };
  const deleteImage = async target => {
    const current = editor.getValue(target.id, target.value);
    if (!window.confirm('Delete this image from the Incampus page? The original photo can be restored from its yellow placeholder. Cloudinary cleanup runs after publishing.')) return;
    const nextDraft = { ...editor.draft, [target.id]: { deleted: true, alt: current?.alt || '' } };
    editor.setDraft(nextDraft);
    editor.setSelected(null); editor.setHovered(null); setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(nextDraft);
      setStatus('Image deletion saved to the draft. Publish the changes to remove it from the live page and clean up its Cloudinary file.');
    } catch (reason) { setError(reason.message || 'Could not save this image deletion.'); }
    finally { setBusy(false); }
  };

  return <div className={`adm-site-preview__page website-editor${editMode ? '' : ' is-preview-only'}`}>
    <div className="campus-life-preview-toolbar" data-website-editor-control="true"><div><strong>Incampus preview</strong><span>{editMode ? 'Select an outlined heading, paragraph, section link or photo to edit it.' : 'Preview the Incampus page.'}</span></div><div className="campus-life-preview-toolbar__actions"><button type="button" className="adm-btn adm-btn--outline" onClick={() => { editor.setSelected(null); setEditMode(value => !value); setError(''); setStatus(''); }}>{editMode ? 'Preview mode' : 'Edit mode'}</button>{editMode && <><button type="button" className="adm-btn adm-btn--outline" onClick={() => save(false)} disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button><button type="button" className="adm-btn" onClick={() => save(true)} disabled={busy}>{busy ? 'Saving…' : 'Save & publish'}</button></>}</div>{(error || status) && <p className={error ? 'campus-life-preview-toolbar__message is-error' : 'campus-life-preview-toolbar__message'} role={error ? 'alert' : 'status'}>{error || status}</p>}</div>
    <Suspense fallback={<main className="container">Loading Incampus…</main>}><Incampus embeddedPreview /></Suspense>
    <Footer currentPage="incampus" />
    {editMode && hovered && <div className="website-editor-floating-toolbar" style={{ top: Math.max(12, hovered.rect.top - 42), left: Math.min(window.innerWidth - 280, Math.max(8, hovered.rect.left)) }} onMouseEnter={() => editor.showHover(hovered)}><span>{hovered.type === 'button' ? 'Section link' : hovered.type === 'image' ? 'Image' : 'Text'}</span><button type="button" onClick={() => editor.setSelected(hovered)}>Edit {hovered.type === 'button' ? 'link' : hovered.type === 'image' ? 'image' : 'text'}</button>{hovered.type === 'image' && <button type="button" className="website-editor-floating-toolbar__delete" disabled={busy} onClick={() => deleteImage(hovered)}>Delete image</button>}</div>}
    {editMode && selected && <div className="website-editor-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) editor.setSelected(null); }}><form className="website-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="incampus-inline-edit-title" onSubmit={saveInline}><header><div><p className="website-editor-kicker">Incampus {selected.type === 'button' ? 'section link' : selected.type === 'image' ? 'image' : 'text'}</p><h2 id="incampus-inline-edit-title">Edit {selected.type === 'button' ? 'section link' : selected.type === 'image' ? 'image' : 'text'}</h2></div><button type="button" aria-label="Close" onClick={() => editor.setSelected(null)}>×</button></header>{selected.type === 'image' ? <><div className="website-editor-image-preview"><img src={editor.getValue(selected.id, selected.value)?.src || selected.value?.src} alt={imageAlt} /></div><label className="website-editor-field">Alt text<input maxLength={300} value={imageAlt} onChange={event => setImageAlt(event.target.value)} /></label><label className="website-editor-field">Replace image from your computer<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingImage} onChange={event => { const file = event.target.files?.[0]; if (file) uploadImage(file); event.target.value = ''; }} /></label></> : <label className="website-editor-field">{selected.type === 'button' ? 'Link text' : 'Text'}{selected.type === 'button' ? <input maxLength={1000} value={text} onChange={event => setText(event.target.value)} /> : <textarea rows={4} maxLength={10000} value={text} onChange={event => setText(event.target.value)} />}</label>}{selected.type === 'button' && <label className="website-editor-field">Section link<input maxLength={1000} value={href} onChange={event => setHref(event.target.value)} /></label>}<footer><button type="button" className="adm-btn adm-btn--outline" onClick={() => editor.setSelected(null)}>Cancel</button><button type="submit" className="adm-btn" disabled={uploadingImage}>{selected.type === 'image' ? 'Save alt text' : 'Save change'}</button></footer></form></div>}
  </div>;
}

export default function AdminIncampusPreview() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; adminApi.websiteContent.get().then(data => { if (active) setRecord(data); }).catch(reason => { if (active) setError(reason.message || 'Could not load the Incampus preview.'); }); return () => { active = false; }; }, []);
  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!record) return <div className="adm-loading" role="status">Loading Incampus preview…</div>;
  return <WebsiteEditorProvider initialDraft={{ ...(record.published || {}), ...(record.draft || {}) }}><IncampusPreviewSurface /></WebsiteEditorProvider>;
}
