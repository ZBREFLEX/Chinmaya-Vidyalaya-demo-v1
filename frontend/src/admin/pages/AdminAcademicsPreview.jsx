import { useEffect, useState } from 'react';
import Academics from '../../pages/Academics/Academics';
import Footer from '../../components/layout/Footer';
import { content as academicContent } from '../../content/academicsModel';
import { WebsiteEditorProvider, useWebsiteEditor } from '../../content/SiteContentContext';
import { adminApi } from '../services/adminApi';
import './AdminAcademicsPreview.css';

function AcademicsPreviewSurface() {
  const editor = useWebsiteEditor();
  const [editMode, setEditMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const rows = editor.getValue('academic_combinations', academicContent.combinations);

  const save = async publish => {
    const incomplete = rows.find(row => !row.subjects.length || row.subjects.some(subject => !subject.trim()));
    if (incomplete) { setError(`Combination ${incomplete.number} needs at least one subject.`); setStatus(''); return; }
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      if (publish) await adminApi.websiteContent.publish();
      setStatus(publish ? 'Subject combinations saved and published.' : 'Draft saved.');
    } catch (reason) {
      setError(reason.message || 'Could not save the subject combinations.');
    } finally { setBusy(false); }
  };
  const addCombination = async () => {
    if (busy || rows.length >= 100) return;
    const incomplete = rows.find(row => !row.subjects.length || row.subjects.some(subject => !subject.trim()));
    if (incomplete) { setError(`Add at least one subject to combination ${incomplete.number} before adding another.`); setStatus(''); return; }
    const counts = {};
    const next = rows.map(row => {
      counts[row.stream] = (counts[row.stream] || 0) + 1;
      return { ...row, number: counts[row.stream] };
    });
    counts.Science = (counts.Science || 0) + 1;
    next.push({ id: `combination-${Date.now()}-${rows.length}`, stream: 'Science', number: counts.Science, subjects: ['English'] });
    const nextDraft = { ...editor.draft, academic_combinations: next };
    editor.update('academic_combinations', next);
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(nextDraft);
      editor.setDraft(nextDraft);
      setStatus('Combination added to the draft.');
    } catch (reason) {
      setError(reason.message || 'Could not add the combination to the draft.');
    } finally { setBusy(false); }
  };

  return <div className="adm-site-preview__page">
    <div className="academics-preview-toolbar" data-website-editor-control="true">
      <div><strong>Academics preview</strong><span>{editMode ? 'Edit combinations in their section below.' : 'Preview the Academics page.'}</span></div>
      <div className="academics-preview-toolbar__actions">
        <button type="button" className="adm-btn adm-btn--outline" onClick={() => { setEditMode(value => !value); setError(''); setStatus(''); }}>{editMode ? 'Preview mode' : 'Edit mode'}</button>
        {editMode && <><button type="button" className="adm-btn adm-btn--outline" onClick={() => save(false)} disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button><button type="button" className="adm-btn" onClick={() => save(true)} disabled={busy}>{busy ? 'Saving…' : 'Save & publish'}</button></>}
      </div>
      {(error || status) && <p className={error ? 'academics-preview-toolbar__message is-error' : 'academics-preview-toolbar__message'} role={error ? 'alert' : 'status'}>{error || status}</p>}
    </div>
    <Academics embeddedPreview combinationsEditMode={editMode} onAddCombination={addCombination} />
    <Footer currentPage="academics" />
  </div>;
}

export default function AdminAcademicsPreview() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    adminApi.websiteContent.get().then(data => { if (active) setRecord(data); }).catch(reason => { if (active) setError(reason.message || 'Could not load the Academics preview.'); });
    return () => { active = false; };
  }, []);

  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!record) return <div className="adm-loading" role="status">Loading Academics preview…</div>;
  return <WebsiteEditorProvider initialDraft={{ ...(record.published || {}), ...(record.draft || {}) }}><AcademicsPreviewSurface /></WebsiteEditorProvider>;
}
