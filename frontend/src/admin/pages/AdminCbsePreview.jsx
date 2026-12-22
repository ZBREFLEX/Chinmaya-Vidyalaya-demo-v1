import { useEffect, useState } from 'react';
import CombinedCbseDisclosure from '../../pages/CBSE/CombinedCbseDisclosure';
import Footer from '../../components/layout/Footer';
import { defaultCbseDocuments } from '../../content/cbseModel';
import { WebsiteEditorProvider, useWebsiteEditor } from '../../content/SiteContentContext';
import { adminApi } from '../services/adminApi';
import './AdminCbsePreview.css';

function CbsePreviewSurface() {
  const editor = useWebsiteEditor();
  const [editMode, setEditMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [uploadingDocumentId, setUploadingDocumentId] = useState('');
  const documents = editor.getValue('cbse_documents', defaultCbseDocuments);

  const save = async publish => {
    if (publish) {
      const incomplete = documents.find(document => !document.title?.trim() || !document.fileUrl?.trim());
      if (incomplete) { setError(`“${incomplete.title || 'Untitled document'}” needs a title and PDF URL before publishing.`); setStatus(''); return; }
    }
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      if (publish) {
        const result = await adminApi.websiteContent.publish();
        setStatus(result.cloudinaryCleanupPending ? `Published. Cloudinary could not remove ${result.cloudinaryCleanupPending} PDF file(s); try publishing again.` : `CBSE documents saved and published.${result.cbsePdfsDeleted ? ` ${result.cbsePdfsDeleted} removed PDF file(s) deleted from Cloudinary.` : ''}`);
      } else setStatus('Draft saved. Cloudinary PDFs are deleted when the changes are published.');
    } catch (reason) {
      setError(reason.message || 'Could not save the CBSE documents.');
    } finally { setBusy(false); }
  };

  const addDocument = async section => {
    if (busy || documents.length >= 200) return;
    const next = [...documents, { id: `cbse-${Date.now()}-${documents.length}`, section, number: documents.filter(document => document.section === section).length + 1, title: '', category: '', fileName: '', fileUrl: '', downloadName: '', fileSize: 'PDF', description: '' }];
    const nextDraft = { ...editor.draft, cbse_documents: next };
    editor.update('cbse_documents', next);
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(nextDraft);
      editor.setDraft(nextDraft);
      setStatus('Document added to the draft.');
    } catch (reason) {
      setError(reason.message || 'Could not add the document to the draft.');
    } finally { setBusy(false); }
  };

  const deleteDocument = async (section, id) => {
    if (busy) return;
    const target = documents.find(document => document.id === id && document.section === section);
    const next = documents.filter(document => document.id !== id || document.section !== section);
    setBusy(true); setError(''); setStatus('');
    try {
      const result = await adminApi.websiteContent.deleteCbseDocument({ section, id, publicId: target?.publicId || '', documents: next });
      editor.setDraft({ ...editor.draft, cbse_documents: result.draft.cbse_documents });
      setStatus(result.cloudinaryCleanupPending ? 'Document removed. Cloudinary could not delete its PDF yet; publishing will retry cleanup.' : `Document removed from the CBSE preview.${result.cloudinaryDeleted ? ' Its PDF was also deleted from Cloudinary.' : ''}`);
    } catch (reason) {
      setError(reason.message || 'Could not delete the CBSE document.');
    } finally { setBusy(false); }
  };

  const uploadDocument = async (section, id, file) => {
    if (busy || file.size > 25 * 1024 * 1024) {
      if (file.size > 25 * 1024 * 1024) setError('Choose a PDF smaller than 25 MB.');
      return;
    }
    setBusy(true); setUploadingDocumentId(id); setError(''); setStatus('');
    try {
      const { pdf } = await adminApi.uploadCbsePdf(file);
      const size = file.size >= 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
      const next = documents.map(document => document.id === id && document.section === section ? { ...document, fileUrl: pdf.url, fileName: file.name, downloadName: file.name, fileSize: size, publicId: pdf.publicId } : document);
      editor.update('cbse_documents', next);
      setStatus(`${file.name} uploaded. Save the draft or publish to apply it.`);
    } catch (reason) {
      setError(reason.message || 'Could not upload the PDF.');
    } finally { setBusy(false); setUploadingDocumentId(''); }
  };

  return <div className="adm-site-preview__page">
    <div className="cbse-preview-toolbar" data-website-editor-control="true">
      <div><strong>CBSE preview</strong><span>{editMode ? 'Edit document details inside each section below.' : 'Preview the CBSE disclosure page.'}</span></div>
      <div className="cbse-preview-toolbar__actions">
        <button type="button" className="adm-btn adm-btn--outline" onClick={() => { setEditMode(value => !value); setError(''); setStatus(''); }}>{editMode ? 'Preview mode' : 'Edit mode'}</button>
        {editMode && <><button type="button" className="adm-btn adm-btn--outline" onClick={() => save(false)} disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button><button type="button" className="adm-btn" onClick={() => save(true)} disabled={busy}>{busy ? 'Saving…' : 'Save & publish'}</button></>}
      </div>
      {(error || status) && <p className={error ? 'cbse-preview-toolbar__message is-error' : 'cbse-preview-toolbar__message'} role={error ? 'alert' : 'status'}>{error || status}</p>}
    </div>
    <CombinedCbseDisclosure editMode={editMode} onDocumentsChange={next => editor.update('cbse_documents', next)} onAddDocument={addDocument} onUploadDocument={uploadDocument} onDeleteDocument={deleteDocument} uploadingDocumentId={uploadingDocumentId} />
    <Footer currentPage="cbse-disclosure" />
  </div>;
}

export default function AdminCbsePreview() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    adminApi.websiteContent.get().then(data => { if (active) setRecord(data); }).catch(reason => { if (active) setError(reason.message || 'Could not load the CBSE preview.'); });
    return () => { active = false; };
  }, []);

  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!record) return <div className="adm-loading" role="status">Loading CBSE preview…</div>;
  return <WebsiteEditorProvider initialDraft={{ ...(record.published || {}), ...(record.draft || {}) }}><CbsePreviewSurface /></WebsiteEditorProvider>;
}
