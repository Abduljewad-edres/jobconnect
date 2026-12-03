import { useState, useRef } from 'react';
import { FileText, User, Briefcase, GraduationCap, Star, Plus, Trash2, Eye, Printer, Download, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './ResumeBuilderPage.css';

const SECTIONS = [
  { id: 'personal', label: 'Personal Info', icon: <User size={16} /> },
  { id: 'summary', label: 'Summary', icon: <FileText size={16} /> },
  { id: 'experience', label: 'Experience', icon: <Briefcase size={16} /> },
  { id: 'education', label: 'Education', icon: <GraduationCap size={16} /> },
  { id: 'skills', label: 'Skills', icon: <Star size={16} /> },
];

export default function ResumeBuilderPage() {
  const { user, addToast } = useApp();
  const [activeSection, setActiveSection] = useState('personal');
  const [preview, setPreview] = useState(false);
  const [cv, setCv] = useState({
    personal: { name: user?.name || '', title: '', email: user?.email || '', phone: '', location: '', website: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
  });

  const cvRef = useRef(null);

  const update = (section, value) => setCv(p => ({ ...p, [section]: value }));

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Open a new window with just the CV content and trigger print-to-PDF
    const name = cv.personal.name || 'CV';
    const content = cvRef.current?.innerHTML || '';
    const styles = `
      body { font-family: 'Georgia', serif; color: #111; margin: 0; padding: 2rem; }
      h1 { font-size: 1.75rem; margin: 0 0 0.25rem; }
      h2 { font-size: 1rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; border-bottom: 2px solid #4F46E5; color: #4F46E5; padding-bottom: 0.25rem; margin: 1.25rem 0 0.75rem; }
      .cv-title { color: #555; font-size: 1rem; margin: 0 0 0.5rem; }
      .cv-contact { display: flex; flex-wrap: wrap; gap: 1rem; font-size: 0.85rem; color: #444; margin-top: 0.5rem; }
      .cv-item { margin-bottom: 1rem; }
      .cv-item-header { display: flex; justify-content: space-between; font-size: 0.9rem; }
      .cv-date { color: #777; font-size: 0.8rem; }
      .skill-tag { display: inline-block; background: #EEF2FF; color: #4F46E5; border-radius: 4px; padding: 2px 10px; font-size: 0.8rem; margin: 2px; }
      p { margin: 0.375rem 0; font-size: 0.9rem; line-height: 1.6; color: #333; }
    `;
    const win = window.open('', '_blank');
    win.document.write(`<!DOCTYPE html><html><head><title>${name} - CV</title><style>${styles}</style></head><body>${content}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 500);
  };
  const addSkill = (skill) => { if (skill && !cv.skills.includes(skill)) update('skills', [...cv.skills, skill]); };
  const removeSkill = (s) => update('skills', cv.skills.filter(x => x !== s));

  const addExp = () => update('experience', [...cv.experience, { id: Date.now(), company: '', title: '', start: '', end: '', current: false, desc: '' }]);
  const updateExp = (id, field, val) => update('experience', cv.experience.map(e => e.id === id ? { ...e, [field]: val } : e));
  const removeExp = (id) => update('experience', cv.experience.filter(e => e.id !== id));

  const addEdu = () => update('education', [...cv.education, { id: Date.now(), institution: '', degree: '', start: '', end: '', grade: '' }]);
  const updateEdu = (id, field, val) => update('education', cv.education.map(e => e.id === id ? { ...e, [field]: val } : e));
  const removeEdu = (id) => update('education', cv.education.filter(e => e.id !== id));

  return (
    <div className="resume-builder">
      <div className="resume-builder-header">
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Resume Builder</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Build your professional CV step by step</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {preview && (
            <>
              <button className="btn btn-ghost" onClick={handlePrint}>
                <Printer size={16} /> Print
              </button>
              <button className="btn btn-outline" onClick={handleDownload}>
                <Download size={16} /> Download PDF
              </button>
            </>
          )}
          <button className="btn btn-outline" onClick={() => setPreview(p => !p)}>
            {preview ? <><ArrowLeft size={16} /> Back to Edit</> : <><Eye size={16} /> Preview CV</>}
          </button>
        </div>
      </div>

      {preview ? (
        <CvPreview cv={cv} cvRef={cvRef} />
      ) : (
        <div className="resume-layout">
          {/* Section Nav */}
          <div className="card resume-nav">
            {SECTIONS.map(s => (
              <button key={s.id} className={`resume-nav-btn ${activeSection === s.id ? 'active' : ''}`} onClick={() => setActiveSection(s.id)}>
                {s.icon} {s.label}
              </button>
            ))}
          </div>

          {/* Form area */}
          <div className="card resume-form">
            {activeSection === 'personal' && (
              <div>
                <h2 className="section-title">Personal Information</h2>
                <div className="form-grid-2">
                  {[['name','Full Name'],['title','Professional Title'],['email','Email'],['phone','Phone'],['location','Location'],['website','Website/Portfolio']].map(([k, label]) => (
                    <div key={k} className="form-group">
                      <label className="form-label">{label}</label>
                      <input className="form-input" value={cv.personal[k]} onChange={e => update('personal', { ...cv.personal, [k]: e.target.value })} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'summary' && (
              <div>
                <h2 className="section-title">Professional Summary</h2>
                <div className="form-group">
                  <label className="form-label">Write a compelling 2–4 sentence summary</label>
                  <textarea className="form-textarea" rows={6} value={cv.summary} onChange={e => update('summary', e.target.value)} />
                </div>
              </div>
            )}

            {activeSection === 'experience' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h2 className="section-title" style={{ margin: 0 }}>Work Experience</h2>
                  <button className="btn btn-outline btn-sm" onClick={addExp}><Plus size={14} /> Add Experience</button>
                </div>
                {cv.experience.map(exp => (
                  <div key={exp.id} className="resume-entry">
                    <div className="form-grid-2">
                      <div className="form-group"><label className="form-label">Job Title</label><input className="form-input" value={exp.title} onChange={e => updateExp(exp.id, 'title', e.target.value)} /></div>
                      <div className="form-group"><label className="form-label">Company</label><input className="form-input" value={exp.company} onChange={e => updateExp(exp.id, 'company', e.target.value)} /></div>
                      <div className="form-group"><label className="form-label">Start Date</label><input type="month" className="form-input" value={exp.start} onChange={e => updateExp(exp.id, 'start', e.target.value)} /></div>
                      <div className="form-group"><label className="form-label">End Date</label><input type="month" className="form-input" value={exp.end} onChange={e => updateExp(exp.id, 'end', e.target.value)} disabled={exp.current} /></div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <textarea className="form-textarea" rows={3} value={exp.desc} onChange={e => updateExp(exp.id, 'desc', e.target.value)} />
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => removeExp(exp.id)}><Trash2 size={13} /> Remove</button>
                  </div>
                ))}
              </div>
            )}

            {activeSection === 'education' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h2 className="section-title" style={{ margin: 0 }}>Education</h2>
                  <button className="btn btn-outline btn-sm" onClick={addEdu}><Plus size={14} /> Add Education</button>
                </div>
                {cv.education.map(edu => (
                  <div key={edu.id} className="resume-entry">
                    <div className="form-grid-2">
                      <div className="form-group"><label className="form-label">Institution</label><input className="form-input" value={edu.institution} onChange={e => updateEdu(edu.id, 'institution', e.target.value)} /></div>
                      <div className="form-group"><label className="form-label">Degree</label><input className="form-input" value={edu.degree} onChange={e => updateEdu(edu.id, 'degree', e.target.value)} /></div>
                      <div className="form-group"><label className="form-label">Start Year</label><input className="form-input" value={edu.start} onChange={e => updateEdu(edu.id, 'start', e.target.value)} /></div>
                      <div className="form-group"><label className="form-label">End Year</label><input className="form-input" value={edu.end} onChange={e => updateEdu(edu.id, 'end', e.target.value)} /></div>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => removeEdu(edu.id)}><Trash2 size={13} /> Remove</button>
                  </div>
                ))}
              </div>
            )}

            {activeSection === 'skills' && (
              <div>
                <h2 className="section-title">Skills</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  {cv.skills.map(s => (
                    <span key={s} className="badge badge-primary" style={{ gap: '0.375rem' }}>
                      {s}
                      <button onClick={() => removeSkill(s)} style={{ color: 'inherit', opacity: 0.7, fontSize: '0.85em' }}>×</button>
                    </span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <input className="form-input" placeholder="Add a skill..." id="skill-input" onKeyDown={e => { if (e.key === 'Enter') { addSkill(e.target.value.trim()); e.target.value = ''; e.preventDefault(); } }} />
                  <button className="btn btn-outline" onClick={() => { const el = document.getElementById('skill-input'); addSkill(el.value.trim()); el.value = ''; }}>
                    <Plus size={16} /> Add
                  </button>
                </div>
              </div>
            )}

            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-primary" onClick={() => { addToast('CV saved successfully!', 'success'); }}>Save CV</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CvPreview({ cv, cvRef }) {
  return (
    <>
      <style>{`
        @media print {
          body > * { display: none !important; }
          .cv-print-root { display: block !important; position: fixed; top: 0; left: 0; width: 100%; }
          .resume-builder-header { display: none !important; }
        }
      `}</style>
      <div className="cv-preview card cv-print-root" ref={cvRef}>
        <div className="cv-header">
          <h1>{cv.personal.name}</h1>
          <p className="cv-title">{cv.personal.title}</p>
          <div className="cv-contact">
            {cv.personal.email && <span>{cv.personal.email}</span>}
            {cv.personal.phone && <span>{cv.personal.phone}</span>}
            {cv.personal.location && <span>{cv.personal.location}</span>}
            {cv.personal.website && <span>{cv.personal.website}</span>}
          </div>
        </div>
        {cv.summary && (
          <div className="cv-section">
            <h2>Professional Summary</h2>
            <p>{cv.summary}</p>
          </div>
        )}
        {cv.experience.length > 0 && (
          <div className="cv-section">
            <h2>Work Experience</h2>
            {cv.experience.map(exp => (
              <div key={exp.id} className="cv-item">
                <div className="cv-item-header">
                  <div><strong>{exp.title}</strong> — {exp.company}</div>
                  <span className="cv-date">{exp.start} – {exp.current ? 'Present' : exp.end}</span>
                </div>
                <p>{exp.desc}</p>
              </div>
            ))}
          </div>
        )}
        {cv.education.length > 0 && (
          <div className="cv-section">
            <h2>Education</h2>
            {cv.education.map(edu => (
              <div key={edu.id} className="cv-item">
                <div className="cv-item-header">
                  <div><strong>{edu.degree}</strong> — {edu.institution}</div>
                  <span className="cv-date">{edu.start} – {edu.end}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        {cv.skills.length > 0 && (
          <div className="cv-section">
            <h2>Skills</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {cv.skills.map(s => <span key={s} className="skill-tag badge badge-primary">{s}</span>)}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
