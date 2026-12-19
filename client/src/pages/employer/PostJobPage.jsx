import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { jobsAPI, categoriesAPI } from '../../services/api';

// Fallback only — real categories are fetched from the server
const FALLBACK_CATEGORIES = ['Information Technology','Engineering','Finance','Healthcare','Education','Marketing','Sales','Agriculture','Hospitality','Administration'];
const TYPES = ['Full Time','Part Time','Contract','Internship','Freelance','Remote'];
const WORK_MODES = ['On-site','Remote','Hybrid'];
const EXPERIENCES = ['Entry Level','Junior','Mid Level','Senior','Executive'];
const LOCATIONS = ['Addis Ababa','Dire Dawa','Hawassa','Bahir Dar','Mekelle','Adama','Remote'];

export default function PostJobPage() {
  const { addToast } = useApp();
  const navigate = useNavigate();
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [form, setForm] = useState({
    title: '', category: '', location: '', type: '', workMode: '', experience: '',
    salaryMin: '', salaryMax: '', description: '', responsibilities: '', requirements: '',
    qualifications: '', benefits: '', skills: '', deadline: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    categoriesAPI.getAll()
      .then(d => {
        if (d.categories?.length) setCategories(d.categories.map(c => c.name));
      })
      .catch(() => {});
  }, []);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Job title is required';
    if (!form.category) e.category = 'Category is required';
    if (!form.location) e.location = 'Location is required';
    if (!form.type) e.type = 'Employment type is required';
    if (!form.description.trim()) e.description = 'Job description is required';
    if (!form.deadline) e.deadline = 'Application deadline is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await jobsAPI.create({
        ...form,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
      });
      addToast('Job published successfully!', 'success');
      navigate('/employer/jobs');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, required, error, children }) => (
    <div className="form-group">
      <label className="form-label">{label}{required && ' *'}</label>
      {children}
      {error && <p className="form-error">{error}</p>}
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Post a New Job</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Fill in the details below to publish your job listing</p>
      </div>

      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Basic Information</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Field label="Job Title" required error={errors.title}>
              <input className="form-input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Frontend React Developer" />
            </Field>
            <Field label="Category" required error={errors.category}>
              <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">Select category...</option>
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Location" required error={errors.location}>
              <select className="form-select" value={form.location} onChange={e => set('location', e.target.value)}>
                <option value="">Select location...</option>
                {LOCATIONS.map(l => <option key={l}>{l}</option>)}
              </select>
            </Field>
            <Field label="Employment Type" required error={errors.type}>
              <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="">Select type...</option>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Work Mode">
              <select className="form-select" value={form.workMode} onChange={e => set('workMode', e.target.value)}>
                <option value="">Select mode...</option>
                {WORK_MODES.map(m => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Experience Level">
              <select className="form-select" value={form.experience} onChange={e => set('experience', e.target.value)}>
                <option value="">Select level...</option>
                {EXPERIENCES.map(x => <option key={x}>{x}</option>)}
              </select>
            </Field>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Compensation</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <Field label="Min Salary (ETB)">
              <input type="number" className="form-input" value={form.salaryMin} onChange={e => set('salaryMin', e.target.value)} placeholder="e.g. 20000" />
            </Field>
            <Field label="Max Salary (ETB)">
              <input type="number" className="form-input" value={form.salaryMax} onChange={e => set('salaryMax', e.target.value)} placeholder="e.g. 40000" />
            </Field>
            <Field label="Application Deadline" required error={errors.deadline}>
              <input type="date" className="form-input" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
            </Field>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Job Description</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Field label="Job Description" required error={errors.description}>
              <textarea className="form-textarea" rows={5} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the role..." />
            </Field>
            <Field label="Responsibilities (one per line)">
              <textarea className="form-textarea" rows={4} value={form.responsibilities} onChange={e => set('responsibilities', e.target.value)} placeholder="- Develop and maintain React applications..." />
            </Field>
            <Field label="Requirements (one per line)">
              <textarea className="form-textarea" rows={4} value={form.requirements} onChange={e => set('requirements', e.target.value)} placeholder="- 2+ years React experience..." />
            </Field>
            <Field label="Required Skills (comma separated)">
              <input className="form-input" value={form.skills} onChange={e => set('skills', e.target.value)} placeholder="React, JavaScript, CSS, Git" />
            </Field>
            <Field label="Benefits (comma separated)">
              <input className="form-input" value={form.benefits} onChange={e => set('benefits', e.target.value)} placeholder="Health Insurance, Remote Work, Annual Bonus" />
            </Field>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <span className="spinner spinner-sm" /> : <><Send size={16} /> Publish Job</>}
          </button>
          <button type="button" className="btn btn-ghost btn-lg" onClick={() => navigate('/employer/jobs')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
