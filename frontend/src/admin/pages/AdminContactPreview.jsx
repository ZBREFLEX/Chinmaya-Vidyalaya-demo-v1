import { useEffect, useState } from 'react';
import Contact from '../../pages/Contact/Contact';
import Footer from '../../components/layout/Footer';
import { WebsiteEditorProvider, useWebsiteEditor } from '../../content/SiteContentContext';
import { adminApi } from '../services/adminApi';
import { schoolEmail, schoolPhone, whatsappNumber } from '../../config/contact';
import './AdminCampusLifePreview.css';

function ContactPreviewSurface() {
  const editor = useWebsiteEditor();
  const [editMode, setEditMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [text, setText] = useState('');
  const [href, setHref] = useState('');
  const [alt, setAlt] = useState('');
  const hovered = editor.hovered?.id?.startsWith('visual.page.contact.') ? editor.hovered : null;
  const selected = editor.selected?.id?.startsWith('visual.page.contact.') ? editor.selected : null;

  useEffect(() => { editor.setPreviewOnly(!editMode); }, [editMode]);
  useEffect(() => {
    if (!selected) return;
    setText(typeof selected.value === 'string' ? selected.value : selected.value?.text || '');
    setHref(selected.value?.href || '');
    setAlt(selected.value?.alt || '');
  }, [editor.selected]);

  const save = async publish => {
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      if (publish) await adminApi.websiteContent.publish();
      setStatus(publish ? 'Contact Us changes saved and published.' : 'Contact Us draft saved.');
    } catch (reason) { setError(reason.message || 'Could not save Contact Us changes.'); }
    finally { setBusy(false); }
  };
  const saveInline = event => {
    event.preventDefault();
    if (!selected) return;
    if (selected.type === 'button' && !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) { setError('Enter a web address, email, phone number, or page link.'); return; }
    let value = selected.type === 'button' ? { text, href } : selected.type === 'image' ? { ...editor.getValue(selected.id, selected.value), alt } : text;
    const sharedField = { 'visual.page.contact.button.11': 'email', 'visual.page.contact.button.15': 'whatsappNumber', 'visual.page.contact.button.19': 'schoolPhone', 'visual.page.contact.button.23': 'whatsappNumber' }[selected.id];
    if (sharedField) {
      const isEmail = sharedField === 'email';
      const isValid = isEmail ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim()) : /^\+?[0-9\s().-]{7,25}$/.test(text.trim());
      if (!isValid) { setError(isEmail ? 'Enter a valid email address.' : 'Enter a valid phone number with 7 to 25 characters.'); return; }
      const shared = editor.getValue('site_contact_details', { email: schoolEmail, whatsappNumber, schoolPhone });
      const next = { ...shared, [sharedField]: text.trim() };
      editor.update('site_contact_details', next);
      const cleanNumber = text.replace(/[^+\d]/g, '');
      const nextHref = sharedField === 'email' ? `mailto:${next.email}` : selected.id === 'visual.page.contact.button.15' ? href.replace(/(wa\.me\/)[^/?]+/i, `$1${cleanNumber.replace(/\D/g, '')}`) : `tel:${cleanNumber}`;
      value = { text, href: nextHref };
      if (sharedField === 'whatsappNumber') {
        const waId = 'visual.page.contact.button.15';
        const mobileId = 'visual.page.contact.button.23';
        const waExisting = editor.getValue(waId, { text, href: `https://wa.me/${cleanNumber.replace(/\D/g, '')}` });
        const waHref = /wa\.me\//i.test(waExisting.href) ? waExisting.href.replace(/(wa\.me\/)[^/?]+/i, `$1${cleanNumber.replace(/\D/g, '')}`) : `https://wa.me/${cleanNumber.replace(/\D/g, '')}`;
        editor.update(waId, { ...waExisting, text: text.trim(), href: waHref });
        const mobileExisting = editor.getValue(mobileId, { text, href: `tel:${cleanNumber}` });
        editor.update(mobileId, { ...mobileExisting, text: text.trim(), href: `tel:${cleanNumber}` });
      }
    }
    editor.update(selected.id, value); editor.setSelected(null); setError(''); setStatus(sharedField ? 'Shared contact detail updated. It will update across the site when you publish.' : 'Contact Us content updated in the draft. Save draft or publish to finish.');
  };
  const uploadImage = async file => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('Choose a JPG, PNG, or WEBP image.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Images must be 5 MB or smaller.'); return; }
    setUploading(true); setError(''); setStatus('Uploading image…');
    try { const result = await adminApi.uploadWebsiteMedia(file); const media = result.media || result.image || result; editor.update(selected.id, { src: media.url, alt: alt || file.name.replace(/\.[^.]+$/, '').slice(0, 300) }); setStatus('Image uploaded to the Contact Us draft. Save draft or publish to finish.'); }
    catch (reason) { setError(reason.message || 'Could not upload this image.'); setStatus(''); }
    finally { setUploading(false); }
  };

  return <div className={`adm-site-preview__page website-editor${editMode ? '' : ' is-preview-only'}`}>
    <div className="campus-life-preview-toolbar" data-website-editor-control="true"><div><strong>Contact Us preview</strong><span>{editMode ? 'Select a yellow outlined heading, paragraph, link or image to edit.' : 'Preview the Contact Us page.'}</span></div><div className="campus-life-preview-toolbar__actions"><button type="button" className="adm-btn adm-btn--outline" onClick={() => { editor.setSelected(null); setEditMode(value => !value); setError(''); setStatus(''); }}>{editMode ? 'Preview mode' : 'Edit mode'}</button>{editMode && <><button type="button" className="adm-btn adm-btn--outline" onClick={() => save(false)} disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button><button type="button" className="adm-btn" onClick={() => save(true)} disabled={busy}>{busy ? 'Saving…' : 'Save & publish'}</button></>}</div>{(error || status) && <p className={error ? 'campus-life-preview-toolbar__message is-error' : 'campus-life-preview-toolbar__message'} role={error ? 'alert' : 'status'}>{error || status}</p>}</div>
    <Contact /><Footer currentPage="contact" />
    {editMode && hovered && <div className="website-editor-floating-toolbar" style={{ top: Math.max(12, hovered.rect.top - 42), left: Math.min(window.innerWidth - 150, Math.max(8, hovered.rect.left)) }} onMouseEnter={() => editor.showHover(hovered)}><span>{hovered.type === 'button' ? 'Link' : hovered.type === 'image' ? 'Image' : 'Text'}</span><button type="button" onClick={() => editor.setSelected(hovered)}>Edit {hovered.type === 'button' ? 'link' : hovered.type === 'image' ? 'image' : 'text'}</button></div>}
    {editMode && selected && <div className="website-editor-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) editor.setSelected(null); }}><form className="website-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-inline-edit-title" onSubmit={saveInline}><header><div><p className="website-editor-kicker">Contact Us {selected.type === 'button' ? 'link' : selected.type === 'image' ? 'image' : 'text'}</p><h2 id="contact-inline-edit-title">Edit {selected.type === 'button' ? 'link' : selected.type === 'image' ? 'image' : 'text'}</h2></div><button type="button" aria-label="Close" onClick={() => editor.setSelected(null)}>×</button></header>{selected.type === 'image' ? <><div className="website-editor-image-preview"><img src={editor.getValue(selected.id, selected.value)?.src || selected.value?.src} alt={alt} /></div><label className="website-editor-field">Image description<input maxLength={300} value={alt} onChange={event => setAlt(event.target.value)} /></label><label className="website-editor-field">Replace image from your computer<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={event => { const file = event.target.files?.[0]; if (file) uploadImage(file); event.target.value = ''; }} /></label></> : <label className="website-editor-field">{selected.type === 'button' ? 'Link text' : 'Text'}{selected.type === 'button' ? <input maxLength={10000} value={text} onChange={event => setText(event.target.value)} /> : <textarea rows={4} maxLength={10000} value={text} onChange={event => setText(event.target.value)} />}</label>}{selected.type === 'button' && <label className="website-editor-field">Link destination<input maxLength={1000} value={href} onChange={event => setHref(event.target.value)} /></label>}<footer><button type="button" className="adm-btn adm-btn--outline" onClick={() => editor.setSelected(null)}>Cancel</button><button type="submit" className="adm-btn" disabled={uploading}>{selected.type === 'image' ? 'Save image details' : 'Save change'}</button></footer></form></div>}
  </div>;
}

export default function AdminContactPreview() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; adminApi.websiteContent.get().then(data => { if (active) setRecord(data); }).catch(reason => { if (active) setError(reason.message || 'Could not load the Contact Us preview.'); }); return () => { active = false; }; }, []);
  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!record) return <div className="adm-loading" role="status">Loading Contact Us preview…</div>;
  return <WebsiteEditorProvider initialDraft={{ ...(record.published || {}), ...(record.draft || {}) }}><ContactPreviewSurface /></WebsiteEditorProvider>;
}
