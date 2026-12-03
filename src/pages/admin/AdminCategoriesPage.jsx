import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, RefreshCw, FolderOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminAPI } from '../../services/api';

export default function AdminCategoriesPage() {
  const { addToast } = useApp();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    adminAPI.getCategories()
      .then(d => setCategories(d.categories || []))
      .catch(() => addToast('Failed to load categories', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        const d = await adminAPI.updateCategory(editing, form);
        setCategories(p => p.map(c => c._id === editing ? d.category : c));
        addToast('Category updated', 'success');
        setEditing(null);
      } else {
        const d = await adminAPI.createCategory(form);
        setCategories(p => [...p, d.category]);
        addToast('Category added', 'success');
      }
      setForm({ name: '', description: '' });
    } catch (err) { addToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  const startEdit = (cat) => { setEditing(cat._id); setForm({ name: cat.name, description: cat.description || '' }); };
  const cancel = () => { setEditing(null); setForm({ name: '', description: '' }); };

  const remove = async (id, name) => {
    if (!window.confirm('Delete "' + name + '"?')) return;
    try {
      await adminAPI.deleteCategory(id);
      setCategories(p => p.filter(c => c._id !== id));
      addToast('Category deleted', 'info');
    } catch { addToast('Failed to delete', 'error'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Job Categories</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{categories.length} categories</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
          <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem', alignItems: 'start' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
          </div>
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <FolderOpen size={48} className="empty-state-icon" />
            <h3>No categories yet</h3>
            <p>Add your first job category using the form.</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                  {['Category', 'Description', 'Jobs', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.875rem 1.25rem', fontWeight: 600, fontSize: '0.9rem' }}>{cat.name}</td>
                    <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{cat.description || '—'}</td>
                    <td style={{ padding: '0.875rem 1.25rem' }}><span className="badge badge-primary">{cat.jobCount || 0}</span></td>
                    <td style={{ padding: '0.875rem 1.25rem' }}>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => startEdit(cat)}><Pencil size={14} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(cat._id, cat.name)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>{editing ? 'Edit Category' : 'Add New Category'}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div className="form-group">
              <label className="form-label">Category Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Information Technology" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Short description..." />
            </div>
            <div style={{ display: 'flex', gap: '0.625rem' }}>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.name.trim()}>
                {saving ? <span className="spinner spinner-sm" /> : editing ? 'Update' : <><Plus size={15} /> Add</>}
              </button>
              {editing && <button className="btn btn-ghost" onClick={cancel}>Cancel</button>}
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
