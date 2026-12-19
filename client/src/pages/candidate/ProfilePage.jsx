import { useState, useRef } from 'react';
import { Pencil, Globe, Plus, Trash2, Camera } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './ProfilePage.css';

const readFileAsBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = (e) => {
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

export default function ProfilePage() {
  const { user, addToast } = useApp();
  const [editing, setEditing] = useState(false);
  const photoKey = 'jc-profile-photo-' + (user?.id || 'guest');
  const [photo, setPhoto] = useState(() => localStorage.getItem(photoKey) || user?.photo || '');
  const photoInputRef = useRef(null);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    title: '',
    location: '',
    about: '',
    phone: '',
    email: user?.email || '',
  });

  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [newSkill, setNewSkill] = useState('');

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { addToast('Image must be under 2MB', 'warning'); return; }
    const base64 = await readFileAsBase64(file);
    setPhoto(base64);
    localStorage.setItem(photoKey, base64);
    addToast('Photo updated', 'success');
  };

  const handleSave = (e) => {
    e.preventDefault();
    setEditing(false);
    addToast('Profile updated successfully!', 'success');
  };

  const addExp = () => setExperience(p => [...p, { id: Date.now(), title: '', company: '', startDate: '', endDate: '', current: false, description: '' }]);
  const updateExp = (id, k, v) => setExperience(p => p.map(e => e.id === id ? { ...e, [k]: v } : e));
  const removeExp = (id) => setExperience(p => p.filter(e => e.id !== id));

  const addEdu = () => setEducation(p => [...p, { id: Date.now(), degree: '', institution: '', startYear: '', endYear: '', grade: '' }]);
  const updateEdu = (id, k, v) => setEducation(p => p.map(e => e.id === id ? { ...e, [k]: v } : e));
  const removeEdu = (id) => setEducation(p => p.filter(e => e.id !== id));

  const filledFields = [profile.title, profile.location, profile.about, profile.phone, skills.length, experience.length, education.length].filter(Boolean).length;
  const profileComplete = Math.min(100, Math.round((filledFields / 7) * 100));

  return (
    <div className="profile-page">
      <div className="card profile-header-card">
        <div className="profile-cover" />
        <div className="profile-header-body">
          {/* Clickable photo upload */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <img
              src={photo || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user?.name || 'U') + '&background=4F46E5&color=fff&size=128'}
              alt={user?.name} className="avatar avatar-2xl profile-photo"
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              style={{ position: 'absolute', bottom: 2, right: 2, width: 28, height: 28, borderRadius: '50%', background: 'var(--primary)', border: '2px solid var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
              title="Change photo"
            >
              <Camera size={14} />
            </button>
            <input ref={photoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />
          </div>
          <div className="profile-header-info">
            <h1>{profile.name}</h1>
            <p className="profile-title">{profile.title || 'Add your professional title'}</p>
            <p className="profile-location">{profile.location || 'Add your location'}</p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => setEditing(e => !e)}>
            <Pencil size={14} /> {editing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
        <div className="profile-complete-bar">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Profile Completeness</span>
            <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 700 }}>{profileComplete}%</span>
          </div>
          <div className="progress">
            <div className="progress-bar" style={{ width: profileComplete + '%' }} />
          </div>
        </div>
      </div>

      {editing ? (
        <form className="card" onSubmit={handleSave}>
          <h2 className="section-title">Edit Profile</h2>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Professional Title</label>
              <input className="form-input" value={profile.title} onChange={e => setProfile(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Frontend Developer" />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" value={profile.location} onChange={e => setProfile(p => ({ ...p, location: e.target.value }))} placeholder="e.g. Addis Ababa" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+251 91 000 0000" />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">About Me</label>
              <textarea className="form-textarea" rows={4} value={profile.about} onChange={e => setProfile(p => ({ ...p, about: e.target.value }))} placeholder="Write a short bio..." />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">Save Changes</button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="profile-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <h2 className="section-title">About Me</h2>
              {profile.about
                ? <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '0.9375rem' }}>{profile.about}</p>
                : <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No bio added yet. Click "Edit Profile" to add one.</p>
              }
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 className="section-title" style={{ margin: 0 }}>Work Experience</h2>
                <button className="btn btn-outline btn-sm" onClick={addExp}><Plus size={13} /> Add</button>
              </div>
              {experience.length === 0
                ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem' }}>No experience added yet.</p>
                : experience.map(exp => (
                  <div key={exp.id} className="timeline-item" style={{ marginBottom: '1rem' }}>
                    <div className="timeline-dot" />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <input className="form-input" value={exp.title} onChange={e => updateExp(exp.id, 'title', e.target.value)} placeholder="Job Title" />
                        <input className="form-input" value={exp.company} onChange={e => updateExp(exp.id, 'company', e.target.value)} placeholder="Company" />
                        <input className="form-input" value={exp.startDate} onChange={e => updateExp(exp.id, 'startDate', e.target.value)} placeholder="Start (e.g. 2022)" />
                        <input className="form-input" value={exp.endDate} onChange={e => updateExp(exp.id, 'endDate', e.target.value)} placeholder="End (or Present)" />
                      </div>
                      <textarea className="form-textarea" rows={2} value={exp.description} onChange={e => updateExp(exp.id, 'description', e.target.value)} placeholder="Description..." />
                      <button className="btn btn-danger btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => removeExp(exp.id)}><Trash2 size={12} /> Remove</button>
                    </div>
                  </div>
                ))
              }
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 className="section-title" style={{ margin: 0 }}>Education</h2>
                <button className="btn btn-outline btn-sm" onClick={addEdu}><Plus size={13} /> Add</button>
              </div>
              {education.length === 0
                ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem' }}>No education added yet.</p>
                : education.map(edu => (
                  <div key={edu.id} className="timeline-item" style={{ marginBottom: '1rem' }}>
                    <div className="timeline-dot" />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <input className="form-input" value={edu.degree} onChange={e => updateEdu(edu.id, 'degree', e.target.value)} placeholder="Degree" />
                        <input className="form-input" value={edu.institution} onChange={e => updateEdu(edu.id, 'institution', e.target.value)} placeholder="Institution" />
                        <input className="form-input" value={edu.startYear} onChange={e => updateEdu(edu.id, 'startYear', e.target.value)} placeholder="Start Year" />
                        <input className="form-input" value={edu.endYear} onChange={e => updateEdu(edu.id, 'endYear', e.target.value)} placeholder="End Year" />
                      </div>
                      <button className="btn btn-danger btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => removeEdu(edu.id)}><Trash2 size={12} /> Remove</button>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <h2 className="section-title">Skills</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {skills.length === 0
                  ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem' }}>No skills added yet.</p>
                  : skills.map(s => (
                    <span key={s} className="badge badge-primary" style={{ gap: '0.375rem' }}>
                      {s}
                      <button onClick={() => setSkills(p => p.filter(x => x !== s))} style={{ color: 'inherit', opacity: 0.7 }}>×</button>
                    </span>
                  ))
                }
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input className="form-input" value={newSkill} onChange={e => setNewSkill(e.target.value)} placeholder="Add a skill..." onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newSkill.trim() && !skills.includes(newSkill.trim())) setSkills(p => [...p, newSkill.trim()]); setNewSkill(''); } }} />
                <button className="btn btn-outline btn-sm" onClick={() => { if (newSkill.trim() && !skills.includes(newSkill.trim())) setSkills(p => [...p, newSkill.trim()]); setNewSkill(''); }}>
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="card">
              <h2 className="section-title">Languages</h2>
              {languages.length === 0
                ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem' }}>No languages added yet.</p>
                : languages.map((l, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
                    <span className="font-semibold">{l.name}</span>
                    <span className="badge badge-secondary">{l.level}</span>
                  </div>
                ))
              }
              <button className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }} onClick={() => setLanguages(p => [...p, { name: 'Language', level: 'Beginner' }])}>
                <Plus size={13} /> Add Language
              </button>
            </div>

            <div className="card">
              <h2 className="section-title">Portfolio & Links</h2>
              {portfolio.length === 0
                ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem' }}>No links added yet.</p>
                : portfolio.map((link, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <a href={link} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontSize: '0.875rem', flex: 1 }}>
                      <Globe size={14} /> {link}
                    </a>
                    <button className="btn btn-ghost btn-sm" onClick={() => setPortfolio(p => p.filter((_, j) => j !== i))}><Trash2 size={13} /></button>
                  </div>
                ))
              }
              <button className="btn btn-outline btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => { const url = prompt('Enter URL:'); if (url) setPortfolio(p => [...p, url]); }}>
                <Plus size={13} /> Add Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
