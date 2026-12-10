/**
 * CampusStoriesAdmin.jsx — Campus Stories management
 */
import { useEffect, useState } from 'react';
import { adminApi } from '../services/adminApi';
import ImageUploader from '../components/ImageUploader';

const CATEGORIES = ['Service to Society', 'Celebrations', 'Observations', 'Competitions', 'Co-Scholastic', 'Houses & Clubs', 'Scouts & Guides', 'Cubs & Bulbuls', 'Event Gallery'];
const EMPTY = { title: '', description: '', content: '', category: '', dateText: '', storyDate: '', excerpt: '', images: [], displayOrder: 0, isPublished: true, gallery: false };

function StoryForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || EMPTY);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <form className="adm-form" onSubmit={e => { e.preventDefault(); onSave(form); }}>
      <label className="adm-label">Title *<input className="adm-input" required value={form.title} onChange={e => set('title', e.target.value)} /></label>
      <div className="adm-form-row">
        <label className="adm-label">Category
          <select className="adm-select" value={form.category} onChange={e => set('category', e.target.value)}>
            <option value="">— None —</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="adm-label">Date Text<input className="adm-input" value={form.dateText} onChange={e => set('dateText', e.target.value)} placeholder="22nd August 2019" /></label>
      </div>
      <label className="adm-label">Story Date<input className="adm-input" type="date" value={form.storyDate ? form.storyDate.substring(0, 10) : ''} onChange={e => set('storyDate', e.target.value)} /></label>
      <label className="adm-label">Description / Excerpt<textarea className="adm-textarea" rows={2} value={form.description} onChange={e => set('description', e.target.value)} /></label>
      <label className="adm-label">Full Content (supports plain text)<textarea className="adm-textarea" rows={6} value={form.content} onChange={e => set('content', e.target.value)} placeholder="Full story text…" /></label>
      <div className="adm-form-row">
        <label className="adm-label">Display Order<input className="adm-input" type="number" value={form.displayOrder} onChange={e => set('displayOrder', Number(e.target.value))} /></label>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <label className="adm-label adm-label--check"><input type="checkbox" checked={form.isPublished} onChange={e => set('isPublished', e.target.checked)} />Published</label>
          <label className="adm-label adm-label--check"><input type="checkbox" checked={form.gallery} onChange={e => set('gallery', e.target.checked)} />Show in Event Gallery</label>
        </div>
      </div>
      <div className="adm-form-section">
        <h3 className="adm-form-section-title">Images</h3>
        <ImageUploader images={form.images} onChange={imgs => set('images', imgs)} module="campus-stories" />
      </div>
      <div className="adm-form-actions">
        <button className="adm-btn" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <button className="adm-btn adm-btn--outline" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function CampusStoriesAdmin() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const LIMIT = 15;

  const [reloadToken, setReloadToken] = useState(0);
  const reload = () => setReloadToken(t => t + 1);

  useEffect(() => {
    let active = true;
    const fetchItems = async () => {
      setLoading(true); setError('');
      try {
        const params = { page, limit: LIMIT };
        if (q) params.q = q;
        if (category) params.category = category;
        const res = await adminApi.campusStories.list(params);
        if (active) { setItems(res.data); setTotal(res.total); }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchItems();
    return () => { active = false; };
  }, [q, category, page, reloadToken]);

  const handleSave = async (form) => {
    setSaving(true); setError('');
    try {
      if (editing === 'new') await adminApi.campusStories.create(form);
      else await adminApi.campusStories.update(editing._id, form);
      setEditing(null); reload();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await adminApi.campusStories.remove(id); setDeleteConfirm(null); reload(); }
    catch (err) { setError(err.message); }
  };

  const togglePublished = async (item) => {
    try { await adminApi.campusStories.update(item._id, { isPublished: !item.isPublished }); reload(); }
    catch (err) { setError(err.message); }
  };

  if (editing) return (
    <div className="adm-page">
      <div className="adm-page-header"><h1 className="adm-page-title">{editing === 'new' ? 'Add Campus Story' : `Edit — ${editing.title}`}</h1></div>
      {error && <p className="adm-form-error">{error}</p>}
      <div className="adm-card"><StoryForm initial={editing === 'new' ? EMPTY : editing} onSave={handleSave} onCancel={() => setEditing(null)} saving={saving} /></div>
    </div>
  );

  return (
    <div className="adm-page">
      <div className="adm-page-header">
        <h1 className="adm-page-title">Campus Stories</h1>
        <button className="adm-btn" onClick={() => setEditing('new')}>+ Add Story</button>
      </div>
      <div className="adm-filters">
        <input className="adm-input adm-filters__search" placeholder="Search stories…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        <select className="adm-select" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>
      {error && <p className="adm-form-error">{error}</p>}
      {loading ? <p className="adm-loading">Loading…</p> : (
        <>
          <p className="adm-results-bar">{total} stor{total !== 1 ? 'ies' : 'y'}</p>
          <div className="adm-cards-grid">
            {items.map(item => (
              <div key={item._id} className="adm-content-card">
                {item.images[0] && <img src={item.images[0].url} alt={item.images[0].altText || item.title} className="adm-content-card__img" loading="lazy" />}
                <div className="adm-content-card__body">
                  <div className="adm-content-card__badges">
                    {item.category && <span className="adm-badge adm-badge--blue">{item.category}</span>}
                    {item.gallery && <span className="adm-badge adm-badge--orange">Gallery</span>}
                    <span className={`adm-badge adm-badge--${item.isPublished ? 'green' : 'grey'}`}>{item.isPublished ? 'Published' : 'Draft'}</span>
                  </div>
                  <h3 className="adm-content-card__title">{item.title}</h3>
                  {item.dateText && <p className="adm-content-card__date">{item.dateText}</p>}
                  <p className="adm-content-card__meta">{item.images.length} image{item.images.length !== 1 ? 's' : ''}</p>
                </div>
                <div className="adm-content-card__actions">
                  <button className="adm-btn adm-btn--sm" onClick={() => setEditing(item)}>Edit</button>
                  <button className="adm-btn adm-btn--sm adm-btn--outline" onClick={() => togglePublished(item)}>{item.isPublished ? 'Unpublish' : 'Publish'}</button>
                  <button className="adm-btn adm-btn--sm adm-btn--danger" onClick={() => setDeleteConfirm(item)}>Delete</button>
                </div>
              </div>
            ))}
            {!items.length && <p className="adm-empty">No campus stories found.</p>}
          </div>
          <div className="adm-pagination">
            <button className="adm-btn adm-btn--sm adm-btn--outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span>Page {page} of {Math.max(1, Math.ceil(total / LIMIT))}</span>
            <button className="adm-btn adm-btn--sm adm-btn--outline" disabled={page * LIMIT >= total} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        </>
      )}
      {deleteConfirm && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-modal">
            <h2 className="adm-modal-title">Delete Story</h2>
            <p>Delete <strong>{deleteConfirm.title}</strong>? All Cloudinary images will also be removed.</p>
            <div className="adm-modal-actions">
              <button className="adm-btn adm-btn--danger" onClick={() => handleDelete(deleteConfirm._id)}>Delete</button>
              <button className="adm-btn adm-btn--outline" onClick={() => setDeleteConfirm(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
