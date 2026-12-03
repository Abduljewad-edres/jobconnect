import { useState, useEffect, useRef } from 'react';
import { Building2, MapPin, Globe, Mail, Phone, Pencil, RefreshCw, Camera } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { companiesAPI } from '../../services/api';

const INDUSTRIES = ['Information Technology','Finance','Healthcare','Agriculture','Education','Administration','Engineering','Marketing','Hospitality','Logistics'];
const SIZES = ['1-10 employees','10-50 employees','50-200 employees','200-500 employees','500-2000 employees','2000+ employees'];

const EMPTY = { name:'', industry:'', size:'', location:'', website:'', email:'', phone:'', description:'', about:'', logo:'' };

const readFileAsBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    // Resize to max 200x200 to keep base64 small enough for DB storage
    const img = new Image();
    img.onload = () => {
      const MAX = 200;
      const scale = Math.min(MAX / img.width, MAX / img.height, 1);
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = reject;
    img.src = e.target.result;
  };
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

export default function EmployerProfilePage() {
  const { user, addToast } = useApp();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const logoKey = 'jc-company-logo-' + (user?.id || 'guest');
  const logoInputRef = useRef(null);

  const handleLogoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { addToast('Image must be under 2MB', 'warning'); return; }
    const base64 = await readFileAsBase64(file);
    setForm(p => ({ ...p, logo: base64 }));
    localStorage.setItem(logoKey, base64);
  };

  useEffect(() => {
    companiesAPI.getMine()
      .then(d => {
        const mine = d.company;
        if (mine) {
          setCompany(mine);
          // Prefer DB logo, fallback to locally cached one
          const cachedLogo = localStorage.getItem(logoKey);
          const logo = mine.logo || cachedLogo || '';
          setForm({ name: mine.name||'', industry: mine.industry||'', size: mine.size||'', location: mine.location||'', website: mine.website||'', email: mine.email||'', phone: mine.phone||'', description: mine.description||'', about: mine.about||'', logo });
          setCompany({ ...mine, logo });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (company) {
        const d = await companiesAPI.update(company._id, form);
        setCompany(d.company);
        if (form.logo) localStorage.setItem(logoKey, form.logo);
      } else {
        const d = await companiesAPI.create(form);
        setCompany(d.company);
        if (form.logo) localStorage.setItem(logoKey, form.logo);
      }
      setEditing(false);
      addToast('Company profile saved!', 'success');
    } catch (err) { addToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Company Profile</h1>
        <button className="btn btn-outline btn-sm" onClick={() => setEditing(e => !e)}>
          <Pencil size={14} /> {editing ? 'Cancel' : (company ? 'Edit Profile' : 'Set Up Profile')}
        </button>
      </div>

      {!company && !editing && (
        <div className="empty-state">
          <Building2 size={48} className="empty-state-icon" />
          <h3>No company profile yet</h3>
          <p>Set up your company profile so candidates can learn about you.</p>
          <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => setEditing(true)}>Set Up Profile</button>
        </div>
      )}

      {editing && (
        <form className="card" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Company Information</h2>

          {/* Logo upload */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
            <div style={{ position: 'relative', width: 80, height: 80, flexShrink: 0 }}>
              <img
                src={form.logo || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(form.name || 'C') + '&background=4F46E5&color=fff&size=80'}
                alt="Company logo"
                style={{ width: 80, height: 80, borderRadius: 'var(--radius)', objectFit: 'cover', border: '2px solid var(--border)' }}
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                style={{ position: 'absolute', bottom: -6, right: -6, width: 26, height: 26, borderRadius: '50%', background: 'var(--primary)', border: '2px solid var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
                title="Upload logo"
              >
                <Camera size={13} />
              </button>
              <input ref={logoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoChange} />
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>Company Logo</p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>JPG, PNG or GIF · max 2MB</p>
              <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: '0.375rem', padding: '0.25rem 0.625rem' }} onClick={() => logoInputRef.current?.click()}>
                Upload Photo
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Your company name" required />
            </div>
            <div className="form-group">
              <label className="form-label">Industry</label>
              <select className="form-select" value={form.industry} onChange={e => setForm(p => ({ ...p, industry: e.target.value }))}>
                <option value="">Select industry...</option>
                {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Company Size</label>
              <select className="form-select" value={form.size} onChange={e => setForm(p => ({ ...p, size: e.target.value }))}>
                <option value="">Select size...</option>
                {SIZES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="e.g. Addis Ababa" />
            </div>
            <div className="form-group">
              <label className="form-label">Website</label>
              <input className="form-input" value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} placeholder="https://company.et" />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-input" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="hr@company.et" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+251 91 000 0000" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Short Description</label>
            <textarea className="form-textarea" rows={2} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Brief company description..." />
          </div>
          <div className="form-group">
            <label className="form-label">About (detailed)</label>
            <textarea className="form-textarea" rows={4} value={form.about} onChange={e => setForm(p => ({ ...p, about: e.target.value }))} placeholder="Tell candidates more about your company..." />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner spinner-sm" /> : 'Save Changes'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      )}

      {company && !editing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {!company.approved && (
            <div style={{ background: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', border: '2px solid #F59E0B', borderRadius: 'var(--radius)', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.25rem' }}>⏳</span>
              <div>
                <p style={{ fontWeight: 700, color: '#92400E', fontSize: '0.9375rem' }}>Pending Admin Approval</p>
                <p style={{ fontSize: '0.8125rem', color: '#B45309', marginTop: '0.125rem' }}>Your company profile is not yet visible on the public page. An admin will review and approve it shortly.</p>
              </div>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.25rem', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.25rem' }}>
                <img
                  src={company.logo || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(company.name) + '&background=4F46E5&color=fff&size=80'}
                  alt={company.name} className="avatar avatar-xl" style={{ borderRadius: 'var(--radius-md)' }}
                />
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{company.name}</h2>
                  <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{company.industry}</p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{company.size}</p>
                  {!company.approved && (
                    <span className="badge badge-warning" style={{ marginTop: '0.375rem' }}>Pending Admin Approval</span>
                  )}
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{company.description || 'No description added yet.'}</p>
            </div>
            {company.about && (
              <div className="card">
                <h3 style={{ fontWeight: 700, marginBottom: '0.875rem' }}>About</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{company.about}</p>
              </div>
            )}
          </div>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>Contact Info</h3>
            {[
              [<MapPin size={15} />, company.location],
              [<Globe size={15} />, company.website],
              [<Mail size={15} />, company.email],
              [<Phone size={15} />, company.phone],
            ].filter(([, v]) => v).map(([icon, val], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <span style={{ color: 'var(--primary)' }}>{icon}</span>{val}
              </div>
            ))}
          </div>
        </div>
        </div>
      )}

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
