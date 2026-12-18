import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import EnquiryProvider from '../../components/enquiry/EnquiryProvider';
import Footer from '../../components/layout/Footer';
import Navbar from '../../components/layout/Navbar';
import Home from '../../pages/Home/Home';
import About from '../../pages/About/About';
import Academics from '../../pages/Academics/Academics';
import Admissions from '../../pages/Admissions/Admissions';
import Contact from '../../pages/Contact/Contact';
import Incampus from '../../pages/Incampus/Incampus';
import MandatoryDisclosure from '../../pages/CBSE/MandatoryDisclosure';
const Achievements = lazy(() => import('../../pages/Achievements/Achievements'));
const CampusLife = lazy(() => import('../../pages/CampusLife/CampusLife'));
import { WebsiteEditorProvider, useWebsiteEditor } from '../../content/SiteContentContext';
import { adminApi, getToken } from '../services/adminApi';
import { HOME_EVENTS } from '../../config/events';

const editorPages = [
  { id: 'home', label: 'Home' }, { id: 'about', label: 'About' },
];

// Opt-in hook for legacy page content. Add `data-visual-editable` to the
// specific DOM node that should be editable; everything else stays interactive.
// Optional values: text, button, image. Keeping this selector in one place makes
// the editor's allowlist easy to review and extend when approved exclusions arrive.
const VISUAL_EDITABLE_ALLOWLIST = '[data-visual-editable]';

function renderEditorPage(page) {
  switch (page) {
    case 'about': return <About />;
    case 'admissions': return <Admissions />;
    case 'academics': return <Academics />;
    case 'contact': return <Contact />;
    case 'incampus': return <Incampus />;
    case 'achievements': return <Suspense fallback={<main className="container">Loading…</main>}><Achievements /></Suspense>;
    case 'campus-life': return <Suspense fallback={<main className="container">Loading…</main>}><CampusLife /></Suspense>;
    case 'cbse-disclosure': return <MandatoryDisclosure />;
    case 'cbse-text-books': return <MandatoryDisclosure section="text-books" />;
    case 'cbse-declarations': return <MandatoryDisclosure section="declarations" />;
    case 'cbse-accreditation': return <MandatoryDisclosure section="accreditation" />;
    case 'cbse-affiliation': return <MandatoryDisclosure section="affiliation" />;
    case 'cbse-transfer-certificate': return <MandatoryDisclosure section="transfer-certificate" />;
    default: return <Home />;
  }
}

function VisualPageEditor({ rootRef, page }) {
  const editor = useWebsiteEditor();
  useEffect(() => {
    const root = rootRef.current;
    if (!root || editor.previewOnly) return;
    const cleanups = [];
    const attach = (element, id, type, fallback) => {
      const value = editor.getValue(id, fallback);
      element.dataset.websiteEditable = id;
      element.dataset.websiteSelected = editor.selected?.id === id ? 'true' : 'false';
      element.classList.add('website-editable-target');
      if (type === 'image') {
        if (value?.src && element.getAttribute('src') !== value.src) element.setAttribute('src', value.src);
        element.alt = value?.alt ?? fallback.alt;
      } else if (type === 'button') {
        if (typeof value?.text === 'string' && element.textContent !== value.text) element.textContent = value.text;
        if (element.tagName === 'A' && value?.href && element.getAttribute('href') !== value.href) element.setAttribute('href', value.href);
      } else if (typeof value === 'string' && element.textContent !== value) element.textContent = value;
      const onEnter = event => {
        const bounds = element.getBoundingClientRect();
        const frameRect = event.currentTarget.ownerDocument.defaultView?.frameElement?.getBoundingClientRect();
        const rect = frameRect ? { top: bounds.top + frameRect.top, right: bounds.right + frameRect.left, bottom: bounds.bottom + frameRect.top, left: bounds.left + frameRect.left, width: bounds.width, height: bounds.height } : bounds;
        editor.showHover({ id, type, rect, value });
      };
      const onLeave = event => { if (!event.relatedTarget?.closest?.('.website-editor-floating-toolbar')) editor.clearHover(); };
      const onClick = event => { event.preventDefault(); event.stopPropagation(); };
      const onDoubleClick = event => { onClick(event); const bounds = element.getBoundingClientRect(); const frameRect = event.currentTarget.ownerDocument.defaultView?.frameElement?.getBoundingClientRect(); const rect = frameRect ? { top: bounds.top + frameRect.top, right: bounds.right + frameRect.left, bottom: bounds.bottom + frameRect.top, left: bounds.left + frameRect.left, width: bounds.width, height: bounds.height } : bounds; const selected = { id, type, rect, value }; editor.showHover(selected); editor.setSelected(selected); };
      element.addEventListener('mouseenter', onEnter);
      element.addEventListener('mouseleave', onLeave);
      element.addEventListener('focus', onEnter);
      element.addEventListener('click', onClick, true);
      element.addEventListener('dblclick', onDoubleClick, true);
      cleanups.push(() => { element.removeEventListener('mouseenter', onEnter); element.removeEventListener('mouseleave', onLeave); element.removeEventListener('focus', onEnter); element.removeEventListener('click', onClick, true); element.removeEventListener('dblclick', onDoubleClick, true); element.classList.remove('website-editable-target'); delete element.dataset.websiteEditable; delete element.dataset.websiteSelected; });
    };
    const scan = () => {
      root.querySelectorAll(VISUAL_EDITABLE_ALLOWLIST).forEach((element, index) => {
        if (element.closest('.navbar,.enquiry-dialog,.skip-link,#events,.website-editor-media-controls,[data-website-editor-control],[data-website-content-id]') || element.closest('[aria-hidden="true"]')) return;
        const declaredType = element.dataset.visualEditable;
        const type = declaredType || (element.tagName === 'IMG' ? 'image' : element.matches('a,button') ? 'button' : 'text');
        if (!['text', 'button', 'image'].includes(type)) return;
        const id = element.dataset.visualEditableId || `visual.page.${page}.${type}.${index + 1}`;
        if (type === 'image') {
          if (!element.getAttribute('src')) return;
          const fallback = { src: element.dataset.visualFallbackSrc ?? element.getAttribute('src'), alt: element.dataset.visualFallbackAlt ?? element.alt ?? '' };
          element.dataset.visualFallbackSrc = fallback.src;
          element.dataset.visualFallbackAlt = fallback.alt;
          attach(element, id, type, fallback);
        } else if (type === 'button') {
          const fallback = { text: element.dataset.visualFallback ?? element.textContent.trim(), href: element.tagName === 'A' ? element.dataset.visualFallbackHref ?? element.getAttribute('href') ?? '' : '' };
          element.dataset.visualFallback = fallback.text;
          element.dataset.visualFallbackHref = fallback.href;
          attach(element, id, type, fallback);
        } else {
          if (element.children.length || !element.textContent.trim()) return;
          const fallback = element.dataset.visualFallback ?? element.textContent.trim();
          element.dataset.visualFallback = fallback;
          attach(element, id, type, fallback);
        }
      });
    };
    scan();
    const observer = new MutationObserver(() => { cleanups.splice(0).forEach(cleanup => cleanup()); scan(); });
    observer.observe(root, { childList: true, subtree: true });
    return () => { observer.disconnect(); cleanups.forEach(cleanup => cleanup()); };
  }, [rootRef, page, editor.draft, editor.previewOnly, editor.selected]);
  return null;
}

function EditDialog() {
  const editor = useWebsiteEditor();
  const current = editor?.selected;
  const [text, setText] = useState('');
  const [href, setHref] = useState('');
  const [alt, setAlt] = useState('');
  const [file, setFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!current) return;
    const value = current.value;
    setText(typeof value === 'string' ? value : Array.isArray(value) ? value.join('\n') : value?.text || '');
    setHref(value?.href || '');
    setAlt(value?.alt || '');
    setImagePreview(value?.src || '');
    setFile(null);
    setError('');
  }, [current]);

  useEffect(() => () => { if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview); }, [imagePreview]);

  if (!current) return null;

  const acceptImage = event => {
    const next = event.target.files?.[0];
    if (!next) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type)) { setFile(null); setImagePreview(current.value?.src || ''); setError('Choose a JPG, PNG or WEBP image.'); return; }
    if (next.size > 5 * 1024 * 1024) { setFile(null); setImagePreview(current.value?.src || ''); setError('Image must be 5 MB or smaller.'); return; }
    setError('');
    setFile(next);
    setImagePreview(URL.createObjectURL(next));
  };

  const apply = async event => {
    event.preventDefault();
    setSaving(true); setError('');
    try {
      if (current.type === 'image') {
        let src = current.value?.src || '';
        if (file) {
          const result = await adminApi.uploadImage(file, 'website');
          src = result.image.url;
        }
        editor.update(current.id, { src, alt });
      } else if (current.type === 'button') {
        if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) throw new Error('Use a website, email, phone or page link.');
        editor.update(current.id, { text, href });
      } else if (current.type === 'list') {
        const options = text.split(/\r?\n/).map(option => option.trim()).filter(Boolean);
        if (!options.length) throw new Error('Add at least one class option.');
        if (new Set(options).size !== options.length) throw new Error('Each class option must be unique.');
        editor.update(current.id, options);
      } else editor.update(current.id, text);
      editor.setSelected(null);
    } catch (reason) {
      setError(reason.message || 'Could not apply this change.');
    } finally { setSaving(false); }
  };

  return <div className="website-editor-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) editor.setSelected(null); }}>
    <form className="website-editor-dialog" onSubmit={apply} aria-labelledby="website-editor-dialog-title">
      <header><div><p className="website-editor-kicker">EDIT WEBSITE ELEMENT</p><h2 id="website-editor-dialog-title">{current.type === 'image' ? 'Replace image' : current.type === 'button' ? 'Edit button' : 'Edit text'}</h2></div><button type="button" aria-label="Close editor" onClick={() => editor.setSelected(null)}>×</button></header>
      {current.type === 'image' ? <>
        {imagePreview && <img className="website-editor-image-preview" src={imagePreview} alt={alt || 'Selected image preview'} />}
        <label className="website-editor-field">Replacement image<input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={acceptImage} /></label>
        <label className="website-editor-field">Image description<input value={alt} maxLength={300} onChange={event => setAlt(event.target.value)} /></label>
      </> : <>
        <label className="website-editor-field">{current.type === 'button' ? 'Button text' : current.type === 'list' ? 'Class options' : 'Text'}{current.type === 'list' || current.id === 'hero_heading' || text.length > 120 ? <textarea rows={current.type === 'list' ? 8 : current.id === 'hero_heading' ? 4 : 5} maxLength={10000} value={text} onChange={event => setText(event.target.value)} /> : <input maxLength={10000} value={text} onChange={event => setText(event.target.value)} />}{current.id === 'hero_heading' && <small>Use a new line for each line of the heading.</small>}{current.type === 'list' && <small>Enter one class option per line.</small>}</label>
        {current.type === 'button' && <label className="website-editor-field">Destination URL<input type="text" maxLength={1000} value={href} onChange={event => setHref(event.target.value)} /></label>}
      </>}
      {error && <p className="website-editor-error" role="alert">{error}</p>}
      <footer><button type="button" className="adm-btn adm-btn--outline" onClick={() => editor.setSelected(null)} disabled={saving}>Cancel</button><button type="submit" className="adm-btn" disabled={saving}>{saving ? 'Applying…' : 'Apply to preview'}</button></footer>
    </form>
  </div>;
}

function EventMediaDropdown() {
  const editor = useWebsiteEditor();
  const [eventId, setEventId] = useState(HOME_EVENTS[0]?.id || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const imageInput = useRef(null);
  const videoInput = useRef(null);

  const addMedia = async (event, type) => {
    const files = [...(event.target.files || [])];
    event.target.value = '';
    if (!files.length || !eventId) return;
    setBusy(true);
    setError('');
    try {
      const id = `event.${eventId}.media`;
      const selectedEvent = HOME_EVENTS.find(item => item.id === eventId);
      const poster = editor.getValue(`event.${eventId}.image`, { src: selectedEvent?.posterUrl || '', alt: `${selectedEvent?.title || 'Event'} event poster` });
      const defaults = [poster.src && { type: 'image', src: poster.src, alt: poster.alt }, selectedEvent?.videoUrl && { type: 'video', src: selectedEvent.videoUrl, alt: '' }].filter(Boolean);
      const currentMedia = editor.getValue(id, defaults);
      if (currentMedia.length + files.length > 30) throw new Error('An event can have up to 30 media items.');
      const uploaded = [];
      for (const file of files) {
        const maxSize = type === 'image' ? 5 : 100;
        if (file.size > maxSize * 1024 * 1024) throw new Error(`${file.name} exceeds the ${maxSize} MB size limit.`);
        const result = await adminApi.uploadWebsiteMedia(file);
        uploaded.push({ type, src: result.media.url, alt: type === 'image' ? file.name.replace(/\.[^.]+$/, '') : '' });
      }
      editor.update(id, [...currentMedia, ...uploaded]);
    } catch (reason) {
      setError(reason.message || 'Could not upload event media.');
    } finally {
      setBusy(false);
    }
  };

  if (!HOME_EVENTS.length) return null;
  return <details className="website-editor-event-media" data-website-editor-control="true">
    <summary>Event media</summary>
    <div className="website-editor-event-media__menu">
      <label>Event<select value={eventId} onChange={event => setEventId(event.target.value)}>{HOME_EVENTS.map(event => <option key={event.id} value={event.id}>{event.title}</option>)}</select></label>
      <div className="website-editor-event-media__actions">
        <button type="button" className="adm-btn adm-btn--outline" disabled={busy} onClick={() => imageInput.current?.click()}>{busy ? 'Uploading…' : 'Add images'}</button>
        <button type="button" className="adm-btn adm-btn--outline" disabled={busy} onClick={() => videoInput.current?.click()}>Add video</button>
      </div>
      <input ref={imageInput} hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => addMedia(event, 'image')} />
      <input ref={videoInput} hidden type="file" accept="video/mp4,video/webm" multiple onChange={event => addMedia(event, 'video')} />
      {error && <p role="alert">{error}</p>}
    </div>
  </details>;
}

function EditorSurface({ record }) {
  const editor = useWebsiteEditor();
  const [device, setDevice] = useState('desktop');
  const [page, setPage] = useState('home');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');
  const toolbarRef = useRef(null);
  const frameRef = useRef(null);
  const styleObserverRef = useRef(null);
  const siteRef = useRef(null);
  const [frameBody, setFrameBody] = useState(null);
  const toolbar = editor.hovered;

  const prepareFrame = () => {
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!doc) return;
    if (doc.getElementById('website-editor-frame-root')?.dataset.stylesReady === 'true') return;
    const root = doc.getElementById('website-editor-frame-root');
    if (!root) return;
    for (const node of document.head.querySelectorAll('link[rel="stylesheet"], style')) doc.head.appendChild(node.cloneNode(true));
    const previewStyle = doc.createElement('style');
    previewStyle.textContent = '.website-editor{width:100%;}.website-editor-viewport{min-height:0;background:#fff;padding:0;overflow:visible;}.website-editor-site{width:100%;max-width:none;min-height:100vh;margin:0;overflow:clip;box-shadow:none;}';
    doc.head.appendChild(previewStyle);
    doc.body.style.margin = '0';
    doc.body.style.minWidth = '0';
    root.dataset.stylesReady = 'true';
    setFrameBody(root);
    styleObserverRef.current?.disconnect();
    styleObserverRef.current = new MutationObserver(records => records.flatMap(record => [...record.addedNodes]).forEach(node => {
      if (node.nodeType === 1 && (node.matches('link[rel="stylesheet"], style') || node.querySelector?.('link[rel="stylesheet"], style'))) {
        const styles = node.matches('link[rel="stylesheet"], style') ? [node] : [...node.querySelectorAll('link[rel="stylesheet"], style')];
        styles.forEach(styleNode => { const duplicate = styleNode.tagName === 'LINK' ? [...doc.head.querySelectorAll('link[rel="stylesheet"]')].some(link => link.href === styleNode.href) : false; if (!duplicate) doc.head.appendChild(styleNode.cloneNode(true)); });
      }
    }));
    styleObserverRef.current.observe(document.head, { childList: true, subtree: true });
  };

  useEffect(() => {
    const close = event => { if (event.key === 'Escape') { editor.setSelected(null); editor.setHovered(null); } };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [editor]);
  useEffect(() => {
    const frameWindow = frameRef.current?.contentWindow;
    if (!frameWindow) return;
    if (page === 'about') {
      const about = siteRef.current?.querySelector('#about');
      if (about) about.scrollIntoView({ block: 'start' });
    } else frameWindow.scrollTo({ top: 0, behavior: 'instant' });
  }, [page, frameBody]);
  useEffect(() => () => styleObserverRef.current?.disconnect(), []);

  const saveDraft = async () => {
    setBusy(true); setSaveError(''); setStatus('');
    try { await adminApi.websiteContent.saveDraft(editor.draft); setStatus('Draft saved'); }
    catch (error) { setSaveError(error.message); }
    finally { setBusy(false); }
  };

  const publish = async () => {
    const confirmPublish = window.confirm('Publish the saved website draft? This will make those changes visible to everyone.');
    if (!confirmPublish) return;
    setBusy(true); setSaveError(''); setStatus('');
    try {
      await adminApi.websiteContent.saveDraft(editor.draft);
      await adminApi.websiteContent.publish();
      setStatus('Website changes published');
    } catch (error) { setSaveError(error.message); }
    finally { setBusy(false); }
  };

  const editAction = () => editor.setSelected(toolbar);
  const pos = toolbar?.rect;
  const deviceWidth = device === 'mobile' ? '390px' : device === 'tablet' ? '768px' : '100%';

  return <div className={`website-editor${editor.previewOnly ? ' is-preview-only' : ''}`}>
    <div className="website-editor-toolbar">
      <div className="website-editor-toolbar__title"><strong>Website Editor</strong><span>Edit your website content visually</span></div>
      <div className="website-editor-toolbar__actions">
        <label className="website-editor-page-select">Page <select value={page} onChange={event => { setPage(event.target.value); editor.setSelected(null); editor.setHovered(null); }} aria-label="Choose website page">{editorPages.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        {page === 'home' && !editor.previewOnly && <EventMediaDropdown />}
        <div className="website-editor-device" role="group" aria-label="Preview size">
          {['desktop', 'tablet', 'mobile'].map(size => <button key={size} type="button" className={device === size ? 'is-active' : ''} aria-pressed={device === size} onClick={() => setDevice(size)}>{size[0].toUpperCase() + size.slice(1)}</button>)}
        </div>
        <button type="button" className="adm-btn adm-btn--outline" onClick={() => editor.setPreviewOnly(value => !value)}>{editor.previewOnly ? 'Edit website' : 'Preview'}</button>
        <button type="button" className="adm-btn adm-btn--outline" disabled={busy} onClick={saveDraft}>{busy ? 'Saving…' : 'Save Draft'}</button>
        <button type="button" className="adm-btn website-editor-publish" disabled={busy} onClick={publish}>Publish</button>
      </div>
      {(status || saveError) && <p className={saveError ? 'website-editor-status is-error' : 'website-editor-status'} role="status">{saveError || status}</p>}
    </div>

    <div className={`website-editor-viewport website-editor-viewport--${device}`}>
      <iframe ref={frameRef} title={`${device} website preview`} className="website-editor-frame" style={{ width: deviceWidth }} srcDoc="<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width, initial-scale=1'></head><body><div id='website-editor-frame-root'></div></body></html>" onLoad={prepareFrame} />
      {frameBody && createPortal(<div className={`website-editor${editor.previewOnly ? ' is-preview-only' : ''}`}><div className={`website-editor-viewport website-editor-viewport--${device}`}><div ref={siteRef} className={`website-editor-site website-editor-site--${device}`} onClickCapture={event => { if (!editor.previewOnly && event.target?.closest?.('.navbar a[href]')) { event.preventDefault(); event.stopPropagation(); } }} onSubmitCapture={event => { if (!editor.previewOnly) event.preventDefault(); }}><EnquiryProvider><Navbar currentPage={page} /><Home /><Footer currentPage={page} /><VisualPageEditor key={page} rootRef={siteRef} page="home" /></EnquiryProvider></div></div></div>, frameBody)}
    </div>

    {!editor.previewOnly && toolbar && pos && <div ref={toolbarRef} className="website-editor-floating-toolbar" style={{ top: Math.max(12, pos.top - 42), left: Math.min(window.innerWidth - 150, Math.max(8, pos.left)) }} onMouseEnter={() => editor.showHover(toolbar)}>
      <span>{toolbar.type === 'image' ? 'Image' : toolbar.type === 'button' ? 'Button' : 'Text'}</span>
      <button type="button" onClick={editAction}>Edit {toolbar.type === 'image' ? 'Image' : toolbar.type === 'button' ? 'Button' : 'Text'}</button>
    </div>}
    {!editor.previewOnly && <EditDialog />}
    <span className="website-editor-record-hint">{record?.publishedAt ? `Last published ${new Date(record.publishedAt).toLocaleString('en-IN')}` : 'No website draft has been published yet'}</span>
  </div>;
}

export default function HomeEditor() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    adminApi.websiteContent.get().then(data => { if (active) setRecord(data); }).catch(reason => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, []);

  if (!getToken()) return <div className="adm-alert">Your admin session has ended. Sign in again to open the website editor.</div>;
  if (error) return <div className="adm-alert" role="alert">Could not load the website draft: {error}</div>;
  if (!record) return <div className="adm-loading" role="status">Loading website editor…</div>;
  return <WebsiteEditorProvider initialDraft={{ ...(record.published || {}), ...(record.draft || {}) }}><EditorSurface record={record} /></WebsiteEditorProvider>;
}
