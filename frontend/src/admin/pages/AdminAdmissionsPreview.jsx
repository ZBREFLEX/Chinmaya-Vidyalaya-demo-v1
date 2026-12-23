import { useEffect, useState } from 'react';
import Footer from '../../components/layout/Footer';
import Admissions from '../../pages/Admissions/Admissions';
import { WebsiteEditorProvider, useWebsiteEditor } from '../../content/SiteContentContext';
import { adminApi } from '../services/adminApi';
import './AdminCampusLifePreview.css';
import './AdminAdmissionsPreview.css';
import { admissionDocuments, admissionProspectus } from '../../content/admissions';

function AdmissionsPreviewSurface() {
  const editor = useWebsiteEditor();
  const [editMode, setEditMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [text, setText] = useState('');
  const [href, setHref] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingPdfId, setUploadingPdfId] = useState('');
  const documents = editor.getValue('admission_documents', admissionDocuments.map((document, index) => ({ ...document, id: `admission-form-${index + 1}`, publicId: '' })));
  const prospectus = editor.getValue('admission_prospectus', { ...admissionProspectus, id: 'admission-prospectus', publicId: '' });
  const hovered = editor.hovered?.id?.startsWith('visual.page.admissions.') ? editor.hovered : null;
  const selected = editor.selected?.id?.startsWith('visual.page.admissions.') ? editor.selected : null;

  useEffect(() => { editor.setPreviewOnly(!editMode); }, [editMode]);
  useEffect(() => {
    if (!selected) return;
    setText(typeof selected.value === 'string' ? selected.value : selected.value?.text || '');
    setHref(selected.value?.href || '');
    setImageAlt(selected.value?.alt || '');
  }, [editor.selected]);

  const save = async publish => {
    const incompleteDocument = publish && (documents.find(document => !document.title.trim() || !document.url.trim()) || (!prospectus.title.trim() || !prospectus.url.trim() ? prospectus : null));
    if (incompleteDocument) { setError(`“${incompleteDocument.title || 'New application form'}” needs a title and a PDF URL or uploaded PDF before publishing.`); setStatus(''); return; }
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      if (publish) await adminApi.websiteContent.publish();
      setStatus(publish ? 'Admissions changes saved and published.' : 'Admissions draft saved.');
    } catch (reason) { setError(reason.message || 'Could not save Admissions changes.'); }
    finally { setBusy(false); }
  };

  const saveInline = event => {
    event.preventDefault();
    if (!selected) return;
    if (selected.type === 'button' && !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) { setError('Enter a web address, email, phone number, or page link.'); return; }
    const value = selected.type === 'button' ? { text, href } : selected.type === 'image' ? { ...editor.getValue(selected.id, selected.value), alt: imageAlt } : text;
    editor.update(selected.id, value);
    editor.setSelected(null); setError(''); setStatus('Admissions content updated in the draft. Save draft or publish to finish.');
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
      setStatus('Image uploaded to the Admissions draft. Save draft or publish to finish.');
    } catch (reason) { setError(reason.message || 'Could not upload this image.'); setStatus(''); }
    finally { setUploadingImage(false); }
  };
  const updateDocument = (id, patch) => editor.update('admission_documents', documents.map(document => document.id === id ? { ...document, ...patch } : document));
  const addDocument = () => {
    if (documents.length >= 50) return;
    const id = `admission-form-${Date.now()}`;
    editor.update('admission_documents', [...documents, { id, title: 'New application form', description: '', url: '', fileName: '', publicId: '' }]);
    setStatus('Blank application form added. Add a PDF URL or choose a PDF file.'); setError('');
  };
  const deleteDocument = id => {
    const document = documents.find(item => item.id === id);
    if (!window.confirm(`Delete “${document?.title || 'this application form'}” from Admissions?`)) return;
    editor.update('admission_documents', documents.filter(item => item.id !== id));
    setStatus('Application form removed from the draft. Cloudinary cleanup runs after publishing.'); setError('');
  };
  const uploadPdf = async (id, file) => {
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) { setError('Choose a PDF file.'); return; }
    if (file.size > 25 * 1024 * 1024) { setError('PDFs must be 25 MB or smaller.'); return; }
    setUploadingPdfId(id); setError(''); setStatus('Uploading PDF…');
    try {
      const result = await adminApi.uploadAdmissionPdf(file);
      const pdf = result.pdf || result;
      updateDocument(id, { url: pdf.url, fileName: pdf.fileName || file.name, publicId: pdf.publicId || '' });
      setStatus('PDF uploaded to the draft. Save draft or publish to finish.');
    } catch (reason) { setError(reason.message || 'Could not upload this PDF.'); setStatus(''); }
    finally { setUploadingPdfId(''); }
  };
  const uploadProspectus = async file => {
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) { setError('Choose a PDF file.'); return; }
    if (file.size > 25 * 1024 * 1024) { setError('PDFs must be 25 MB or smaller.'); return; }
    setUploadingPdfId('admission-prospectus'); setError(''); setStatus('Uploading PDF…');
    try { const result = await adminApi.uploadAdmissionPdf(file); const pdf = result.pdf || result; editor.update('admission_prospectus', { ...prospectus, url: pdf.url, fileName: pdf.fileName || file.name, publicId: pdf.publicId || '' }); setStatus('Prospectus PDF uploaded to the draft. Save draft or publish to finish.'); }
    catch (reason) { setError(reason.message || 'Could not upload this PDF.'); setStatus(''); }
    finally { setUploadingPdfId(''); }
  };

  return <div className={`adm-site-preview__page website-editor${editMode ? '' : ' is-preview-only'}`}>
    <div className="campus-life-preview-toolbar" data-website-editor-control="true"><div><strong>Admissions preview</strong><span>{editMode ? 'Select a yellow outlined heading, paragraph, link or image to edit.' : 'Preview the Admissions page.'}</span></div><div className="campus-life-preview-toolbar__actions"><button type="button" className="adm-btn adm-btn--outline" onClick={() => { editor.setSelected(null); setEditMode(value => !value); setError(''); setStatus(''); }}>{editMode ? 'Preview mode' : 'Edit mode'}</button>{editMode && <><button type="button" className="adm-btn adm-btn--outline" onClick={() => save(false)} disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button><button type="button" className="adm-btn" onClick={() => save(true)} disabled={busy}>{busy ? 'Saving…' : 'Save & publish'}</button></>}</div>{(error || status) && <p className={error ? 'campus-life-preview-toolbar__message is-error' : 'campus-life-preview-toolbar__message'} role={error ? 'alert' : 'status'}>{error || status}</p>}</div>
    <Admissions documentsEditMode={editMode} onDocumentChange={updateDocument} onDocumentAdd={addDocument} onDocumentDelete={deleteDocument} onDocumentUpload={uploadPdf} uploadingPdfId={uploadingPdfId} prospectus={prospectus} onProspectusChange={patch => editor.update('admission_prospectus', { ...prospectus, ...patch })} onProspectusUpload={uploadProspectus} />
    <Footer currentPage="admissions" />
    {editMode && hovered && <div className="website-editor-floating-toolbar" style={{ top: Math.max(12, hovered.rect.top - 42), left: Math.min(window.innerWidth - 150, Math.max(8, hovered.rect.left)) }} onMouseEnter={() => editor.showHover(hovered)}><span>{hovered.type === 'button' ? 'Link' : hovered.type === 'image' ? 'Image' : 'Text'}</span><button type="button" onClick={() => editor.setSelected(hovered)}>Edit {hovered.type === 'button' ? 'link' : hovered.type === 'image' ? 'image' : 'text'}</button></div>}
    {editMode && selected && <div className="website-editor-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) editor.setSelected(null); }}><form className="website-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="admissions-inline-edit-title" onSubmit={saveInline}><header><div><p className="website-editor-kicker">Admissions {selected.type === 'button' ? 'link' : selected.type === 'image' ? 'image' : 'text'}</p><h2 id="admissions-inline-edit-title">Edit {selected.type === 'button' ? 'link' : selected.type === 'image' ? 'image' : 'text'}</h2></div><button type="button" aria-label="Close" onClick={() => editor.setSelected(null)}>×</button></header>{selected.type === 'image' ? <><div className="website-editor-image-preview"><img src={editor.getValue(selected.id, selected.value)?.src || selected.value?.src} alt={imageAlt} /></div><label className="website-editor-field">Image description<input maxLength={300} value={imageAlt} onChange={event => setImageAlt(event.target.value)} /></label><label className="website-editor-field">Replace image from your computer<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingImage} onChange={event => { const file = event.target.files?.[0]; if (file) uploadImage(file); event.target.value = ''; }} /></label></> : <label className="website-editor-field">{selected.type === 'button' ? 'Link text' : 'Text'}{selected.type === 'button' ? <input maxLength={10000} value={text} onChange={event => setText(event.target.value)} /> : <textarea rows={4} maxLength={10000} value={text} onChange={event => setText(event.target.value)} />}</label>}{selected.type === 'button' && <label className="website-editor-field">Link destination<input maxLength={1000} value={href} onChange={event => setHref(event.target.value)} /></label>}<footer><button type="button" className="adm-btn adm-btn--outline" onClick={() => editor.setSelected(null)}>Cancel</button><button type="submit" className="adm-btn" disabled={uploadingImage}>{selected.type === 'image' ? 'Save alt text' : 'Save change'}</button></footer></form></div>}
  </div>;
}

export default function AdminAdmissionsPreview() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; adminApi.websiteContent.get().then(data => { if (active) setRecord(data); }).catch(reason => { if (active) setError(reason.message || 'Could not load the Admissions preview.'); }); return () => { active = false; }; }, []);
  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!record) return <div className="adm-loading" role="status">Loading Admissions preview…</div>;
  return <WebsiteEditorProvider initialDraft={{ ...(record.published || {}), ...(record.draft || {}) }}><AdmissionsPreviewSurface /></WebsiteEditorProvider>;
}
