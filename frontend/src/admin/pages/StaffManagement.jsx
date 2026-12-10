/**
 * StaffManagement.jsx — Admin page for TEACHING and NON_TEACHING staff.
 */
import { useEffect, useState } from 'react';
import { adminApi } from '../services/adminApi';

const EMPTY_FORM = {
  name: '', designation: '', department: '', category: 'TEACHING',
  qualifications: '', description: '', displayOrder: 0, isActive: true,
};

function StaffForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const submit = (e) => { e.preventDefault(); onSave(form); };
  return (
    <form className="adm-form" onSubmit={submit}>
      <div className="adm-form-row">
        <label className="adm-label">Name *<input className="adm-input" required value={form.name} onChange={e => set('name', e.target.value)} /></label>
        <label className="adm-label">Designation *<input className="adm-input" required value={form.designation} onChange={e => set('designation', e.target.value)} /></label>
      </div>
      <div className="adm-form-row">
        <label className="adm-label">Department<input className="adm-input" value={form.department} onChange={e => set('department', e.target.value)} /></label>
        <label className="adm-label">Category *
          <select className="adm-select" required value={form.category} onChange={e => set('category', e.target.value)}>
            <option value="TEACHING">Teaching</option>
            <option value="NON_TEACHING">Non-Teaching</option>
          </select>
        </label>
      </div>
      <label className="adm-label">Qualifications<input className="adm-input" value={form.qualifications} onChange={e => set('qualifications', e.target.value)} /></label>
      <label className="adm-label">Description / Notes<textarea className="adm-textarea" rows={2} value={form.description} onChange={e => set('description', e.target.value)} /></label>
      <div className="adm-form-row">
        <label className="adm-label">Display Order<input className="adm-input" type="number" value={form.displayOrder} onChange={e => set('displayOrder', Number(e.target.value))} /></label>
        <label className="adm-label adm-label--check">
          <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} />
          Active
        </label>
      </div>
      <div className="adm-form-actions">
        <button className="adm-btn" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <button className="adm-btn adm-btn--outline" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function StaffManagement() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState(null); // null=list, 'new'=new form, {record}=edit
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const LIMIT = 30;

  const [reloadToken, setReloadToken] = useState(0);
  const reload = () => setReloadToken(t => t + 1);

  useEffect(() => {
    let active = true;
    const fetchItems = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { page, limit: LIMIT };
        if (q) params.q = q;
        if (category) params.category = category;
        const res = await adminApi.staff.list(params);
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
      if (editing === 'new') {
        await adminApi.staff.create(form);
      } else {
        await adminApi.staff.update(editing._id, form);
      }
      setEditing(null); reload();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await adminApi.staff.remove(id); setDeleteConfirm(null); reload(); }
    catch (err) { setError(err.message); }
  };

  const toggleActive = async (item) => {
    try { await adminApi.staff.update(item._id, { isActive: !item.isActive }); reload(); }
    catch (err) { setError(err.message); }
  };

  if (editing) return (
    <div className="adm-page">
      <div className="adm-page-header">
        <h1 className="adm-page-title">{editing === 'new' ? 'Add Staff Member' : `Edit — ${editing.name}`}</h1>
      </div>
      {error && <p className="adm-form-error">{error}</p>}
      <div className="adm-card"><StaffForm initial={editing === 'new' ? EMPTY_FORM : editing} onSave={handleSave} onCancel={() => setEditing(null)} saving={saving} /></div>
    </div>
  );

  return (
    <div className="adm-page">
      <div className="adm-page-header">
        <h1 className="adm-page-title">Staff Management</h1>
        <button className="adm-btn" onClick={() => setEditing('new')}>+ Add Staff</button>
      </div>
      <div className="adm-filters">
        <input className="adm-input adm-filters__search" placeholder="Search name, designation…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        <select className="adm-select" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All categories</option>
          <option value="TEACHING">Teaching</option>
          <option value="NON_TEACHING">Non-Teaching</option>
        </select>
      </div>
      {error && <p className="adm-form-error">{error}</p>}
      {loading ? <p className="adm-loading">Loading…</p> : (
        <>
          <p className="adm-results-bar">{total} staff member{total !== 1 ? 's' : ''} · Page {page}</p>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Name</th><th>Designation</th><th>Department</th><th>Category</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map(item => (
                  <tr key={item._id} className={item.isActive ? '' : 'adm-table-row--inactive'}>
                    <td>{item.name}</td>
                    <td>{item.designation}</td>
                    <td>{item.department || '—'}</td>
                    <td><span className={`adm-badge adm-badge--${item.category === 'TEACHING' ? 'blue' : 'green'}`}>{item.category === 'TEACHING' ? 'Teaching' : 'Non-Teaching'}</span></td>
                    <td>{item.displayOrder}</td>
                    <td><span className={`adm-badge adm-badge--${item.isActive ? 'green' : 'grey'}`}>{item.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td className="adm-table-actions">
                      <button className="adm-btn adm-btn--sm" onClick={() => setEditing(item)}>Edit</button>
                      <button className="adm-btn adm-btn--sm adm-btn--outline" onClick={() => toggleActive(item)}>{item.isActive ? 'Deactivate' : 'Activate'}</button>
                      <button className="adm-btn adm-btn--sm adm-btn--danger" onClick={() => setDeleteConfirm(item)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!items.length && <tr><td colSpan={7} className="adm-table-empty">No staff members found.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="adm-pagination">
            <button className="adm-btn adm-btn--sm adm-btn--outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span>Page {page} of {Math.max(1, Math.ceil(total / LIMIT))}</span>
            <button className="adm-btn adm-btn--sm adm-btn--outline" disabled={page * LIMIT >= total} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        </>
      )}
      {deleteConfirm && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Confirm deletion">
          <div className="adm-modal">
            <h2 className="adm-modal-title">Delete Staff Member</h2>
            <p>Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This action cannot be undone.</p>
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
