import { useState, useEffect } from 'react';
import { Search, Eye, Trash2, CheckCircle, XCircle, Plus, RefreshCw, X, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminAPI } from '../../services/api';

const INDUSTRIES = ['Information Technology','Finance','Healthcare','Agriculture','Education','Administration','Engineering','Marketing','Hospitality','Logistics'];
const SIZES = ['1-10 employees','10-50 employees','50-200 employees','200-500 employees','500-2000 employees','2000+ employees'];
const LOCATIONS = ['Addis Ababa','Dire Dawa','Hawassa','Bahir Dar','Mekelle','Adama','Jimma','Remote'];
const EMPTY = { name:'',industry:'',location:'',size:'',website:'',email:'',phone:'',description:'',about:'',culture:'',benefits:'',logo:'',cover:'' };

export default function AdminCompaniesPage() {
  const { addToast } = useApp();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);

  const load = async () => {
    setLoading(true);
    try { const d = await adminAPI.getAllCompanies(); setCompanies(d.companies || []); }
    catch { addToast('Failed to load companies', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setErrors({}); setOpen(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name||'', industry: c.industry||'', location: c.location||'', size: c.size||'',
      website: c.website||'', email: c.email||'', phone: c.phone||'',
      description: c.description||'', about: c.about||'', culture: c.culture||'',
      benefits: Array.isArray(c.benefits) ? c.benefits.join(', ') : (c.benefits||''),
      logo: c.logo||'', cover: c.cover||'',
    });
    setErrors({});
    setOpen(true);
  };

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.industry) e.industry = 'Required';
    if (!form.location) e.location = 'Required';
    return e;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      if (editing) {
        const d = await adminAPI.updateCompany(editing._id, form);
        setCompanies(p => p.map(c => c._id === editing._id ? d.company : c));
        addToast(d.company.name + ' updated', 'success');
      } else {
        const d = await adminAPI.createCompany(form);
        setCompanies(p => [d.company, ...p]);
        addToast(d.company.name + ' added', 'success');
      }
      setOpen(false);
    } catch (err) { addToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  const handleToggle = async (c) => {
    setBusy(c._id + '_t');
    try {
      const d = await adminAPI.toggleCompanyApproval(c._id);
      setCompanies(p => p.map(x => x._id === c._id ? d.company : x));
      addToast(c.name + ' ' + (d.company.approved ? 'approved' : 'suspended'), 'success');
    } catch { addToast('Action failed', 'error'); }
    finally { setBusy(null); }
  };

  const handleDelete = async (c) => {
    if (!window.confirm('Delete "' + c.name + '"? This cannot be undone.')) return;
    setBusy(c._id + '_d');
    try {
      await adminAPI.deleteCompany(c._id);
      setCompanies(p => p.filter(x => x._id !== c._id));
      addToast(c.name + ' deleted', 'info');
    } catch { addToast('Failed to delete', 'error'); }
    finally { setBusy(null); }
  };

  const filtered = companies.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.industry?.toLowerCase().includes(search.toLowerCase())
  );

  const F = ({ label, req, err, children }) => (
    <div className="form-group">
      <label className="form-label">{label}{req && ' *'}</label>
      {children}
      {err && <p className="form-error">{err}</p>}
    </div>
  );

  const sec = (t) => (
    <p style={{ fontWeight:700, fontSize:'0.8125rem', marginBottom:'0.75rem', color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{t}</p>
  );

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
        <div>
          <h1 style={{ fontSize:'1.375rem', fontWeight:800 }}>Company Management</h1>
          <p style={{ color:'var(--text-secondary)', marginTop:'0.25rem' }}>{companies.length} registered companies</p>
        </div>
        <div style={{ display:'flex', gap:'0.5rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
            <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <Plus size={15} /> Add Company
          </button>
        </div>
      </div>

      <div style={{ marginBottom:'1.25rem', maxWidth:'360px', position:'relative' }}>
        <Search size={16} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
        <input className="form-input" style={{ paddingLeft:'2.25rem' }} placeholder="Search companies..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}>
          <RefreshCw size={24} style={{ animation:'spin 1s linear infinite', color:'var(--text-muted)' }} />
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'1rem' }}>
          {filtered.map(c => (
            <div key={c._id} className="card" style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
              <div style={{ display:'flex', gap:'0.875rem', alignItems:'center' }}>
                <img
                  src={c.logo || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(c.name) + '&background=4F46E5&color=fff&size=80'}
                  alt={c.name} className="avatar avatar-md" style={{ borderRadius:'var(--radius)' }}
                />
                <div style={{ flex:1 }}>
                  <p style={{ fontWeight:700, fontSize:'0.9375rem' }}>{c.name}</p>
                  <p style={{ fontSize:'0.8125rem', color:'var(--text-secondary)' }}>{c.industry} · {c.location}</p>
                </div>
                <span className={'badge ' + (c.approved ? 'badge-success' : 'badge-warning')}>{c.approved ? 'Approved' : 'Pending'}</span>
              </div>
              <p style={{ fontSize:'0.8125rem', color:'var(--text-muted)' }}>{c.size} · {c.openJobs || 0} open jobs</p>
              <div style={{ display:'flex', gap:'0.5rem', paddingTop:'0.5rem', borderTop:'1px solid var(--border)', flexWrap:'wrap' }}>
                <Link to={'/companies/' + c._id} className="btn btn-ghost btn-sm"><Eye size={13} /> View</Link>
                <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)} disabled={!!busy}>Edit</button>
                <button className={'btn btn-sm ' + (c.approved ? 'btn-outline' : 'btn-primary')} onClick={() => handleToggle(c)} disabled={!!busy}>
                  {c.approved ? <><XCircle size={13} /> Suspend</> : <><CheckCircle size={13} /> Approve</>}
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)} disabled={!!busy}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn:'1/-1', textAlign:'center', padding:'3rem', color:'var(--text-muted)' }}>
              <Building2 size={40} style={{ marginBottom:'0.75rem', opacity:0.4 }} />
              <p>No companies found</p>
            </div>
          )}
        </div>
      )}

      {open && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
          <div style={{ background:'var(--bg-card)', borderRadius:'var(--radius-lg)', width:'100%', maxWidth:'720px', maxHeight:'90vh', overflowY:'auto', padding:'2rem', position:'relative' }}>
            <button onClick={() => setOpen(false)} style={{ position:'absolute', top:'1rem', right:'1rem', background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)' }}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize:'1.125rem', fontWeight:700, marginBottom:'1.5rem' }}>
              {editing ? 'Edit ' + editing.name : 'Add New Company'}
            </h2>

            <form onSubmit={handleSave} noValidate style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
              <div>
                {sec('Basic Information')}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
                  <F label="Company Name" req err={errors.name}>
                    <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. ABC Technology" />
                  </F>
                  <F label="Industry" req err={errors.industry}>
                    <select className="form-select" value={form.industry} onChange={e => set('industry', e.target.value)}>
                      <option value="">Select industry...</option>
                      {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                    </select>
                  </F>
                  <F label="Location" req err={errors.location}>
                    <select className="form-select" value={form.location} onChange={e => set('location', e.target.value)}>
                      <option value="">Select location...</option>
                      {LOCATIONS.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </F>
                  <F label="Company Size">
                    <select className="form-select" value={form.size} onChange={e => set('size', e.target.value)}>
                      <option value="">Select size...</option>
                      {SIZES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </F>
                </div>
              </div>

              <div>
                {sec('Contact & Links')}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
                  <F label="Website"><input className="form-input" value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://company.et" /></F>
                  <F label="Email"><input type="email" className="form-input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="hr@company.et" /></F>
                  <F label="Phone"><input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+251 91 234 5678" /></F>
                </div>
              </div>

              <div>
                {sec('Media')}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
                  <F label="Logo URL"><input className="form-input" value={form.logo} onChange={e => set('logo', e.target.value)} placeholder="https://..." /></F>
                  <F label="Cover Image URL"><input className="form-input" value={form.cover} onChange={e => set('cover', e.target.value)} placeholder="https://..." /></F>
                </div>
              </div>

              <div>
                {sec('About')}
                <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
                  <F label="Short Description">
                    <textarea className="form-textarea" rows={2} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief company description..." />
                  </F>
                  <F label="About (full)">
                    <textarea className="form-textarea" rows={3} value={form.about} onChange={e => set('about', e.target.value)} placeholder="Detailed about section..." />
                  </F>
                  <F label="Company Culture">
                    <textarea className="form-textarea" rows={2} value={form.culture} onChange={e => set('culture', e.target.value)} placeholder="Describe the work culture..." />
                  </F>
                  <F label="Benefits (comma separated)">
                    <input className="form-input" value={form.benefits} onChange={e => set('benefits', e.target.value)} placeholder="Health Insurance, Remote Work, Annual Bonus" />
                  </F>
                </div>
              </div>

              <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end', paddingTop:'0.5rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner spinner-sm" /> : editing ? 'Save Changes' : 'Add Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
