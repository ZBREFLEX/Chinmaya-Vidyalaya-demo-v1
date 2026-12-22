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
  const [focusCombinationId, setFocusCombinationId] = useState('');
  const [focusResourceId, setFocusResourceId] = useState('');
  const [focusResultId, setFocusResultId] = useState('');
  const rows = editor.getValue('academic_combinations', academicContent.combinations);
  const resources = editor.getValue('academic_resources', academicContent.resources).map(({ source, ...resource }) => resource);
  const results = editor.getValue('academic_results', academicContent.results).map(({ source, sourceYear, ...result }) => result);

  const save = async publish => {
    const incomplete = rows.find(row => !row.subjects.length || row.subjects.some(subject => !subject.trim()));
    if (incomplete) { setError(`Combination ${incomplete.number} needs at least one subject.`); setStatus(''); return; }
    const incompleteResource = publish && resources.find(resource => !resource.title.trim() || !/^https?:\/\//i.test(resource.url));
    if (incompleteResource) { setError(`“${incompleteResource.title || 'Untitled resource'}” needs a title and a valid HTTP or HTTPS URL before publishing.`); setStatus(''); return; }
    const incompleteResult = publish && results.find(result => !result.name.trim() || !result.year.trim() || !result.percentage || !/^\d{1,3}(\.\d{1,2})?$/.test(result.percentage) || Number(result.percentage) > 100);
    if (incompleteResult) { setError(`“${incompleteResult.name || 'Untitled student record'}” needs a name, academic year and percentage from 0 to 100 before publishing.`); setStatus(''); return; }
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      if (publish) await adminApi.websiteContent.publish();
      setStatus(publish ? 'Subject combinations saved and published.' : 'Draft saved.');
    } catch (reason) {
      setError(reason.message || 'Could not save the subject combinations.');
    } finally { setBusy(false); }
  };
  const addResource = async () => {
    if (busy || resources.length >= 100) return;
    const id = `resource-${Date.now()}-${resources.length}`;
    const next = [...resources, { id, class: '6', stream: '', year: '', title: '', kind: 'document', url: '', unavailable: false }];
    const nextDraft = { ...editor.draft, academic_resources: next };
    setFocusResourceId(id);
    editor.update('academic_resources', next);
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(nextDraft);
      editor.setDraft(nextDraft);
      setStatus('Resource added to the draft.');
    } catch (reason) {
      setError(reason.message || 'Could not add the resource to the draft.');
    } finally { setBusy(false); }
  };
  const addResult = async () => {
    if (busy || results.length >= 500) return;
    const id = `result-${Date.now()}-${results.length}`;
    const next = [...results, { id, category: 'class-x', year: '', name: '', percentage: '' }];
    const nextDraft = { ...editor.draft, academic_results: next };
    setFocusResultId(id);
    editor.update('academic_results', next);
    setBusy(true); setError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(nextDraft);
      editor.setDraft(nextDraft);
      setStatus('Result row added to the draft.');
    } catch (reason) {
      setError(reason.message || 'Could not add the result row to the draft.');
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
    const id = `combination-${Date.now()}-${rows.length}`;
    next.push({ id, stream: 'Science', number: counts.Science, subjects: ['English'] });
    const nextDraft = { ...editor.draft, academic_combinations: next };
    setFocusCombinationId(id);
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
    <Academics embeddedPreview combinationsEditMode={editMode} resourcesEditMode={editMode} resultsEditMode={editMode} combinationFocusId={focusCombinationId} resourceFocusId={focusResourceId} resultFocusId={focusResultId} onAddCombination={addCombination} onAddResource={addResource} onAddResult={addResult} />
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
