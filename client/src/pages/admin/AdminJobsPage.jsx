import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Trash2, RefreshCw, ToggleLeft, ToggleRight, Building2, X, ExternalLink, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminAPI, jobsAPI, categoriesAPI } from '../../services/api';

const FALLBACK_CATEGORIES = [
  'Information Technology', 'Engineering', 'Finance', 'Healthcare',
  'Education', 'Marketing', 'Sales', 'Agriculture', 'Hospitality', 'Administration',
];
const TYPES = ['Full Time', 'Part Time', 'Contract', 'Internship', 'Freelance', 'Remote'];
const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];
const EXPERIENCES = ['Entry Level', 'Junior', 'Mid Level', 'Senior', 'Executive'];
const LOCATIONS = ['Addis Ababa', 'Dire Dawa', 'Hawassa', 'Bahir Dar', 'Mekelle', 'Adama', 'Remote'];

const EMPTY_FORM = {
  title: '',
  companyId: '',
  category: '',
  location: '',
  type: '',
  workMode: 'On-site',
  experience: 'Mid Level',
  salaryMin: '',
  salaryMax: '',
  deadline: '',
  skills: '',
  description: '',
  responsibilities: '',
  requirements: '',
  benefits: '',
  featured: false,
};

export default function AdminJobsPage() {
  const { addToast } = useApp();
  const addToastRef = useRef(addToast);
  useEffect(() => { addToastRef.current = addToast; }, [addToast]);
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const [assignModal, setAssignModal] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [jobsData, companiesData, catData] = await Promise.all([
        adminAPI.getAllJobs(),
        adminAPI.getAllCompanies(),
        categoriesAPI.getAll().catch(() => ({})),
      ]);
      setJobs(jobsData.jobs || []);
      setCompanies(companiesData.companies || []);
      if (catData.categories?.length) {
        setCategories(catData.categories.map(c => c.name));
      }
    } catch {
      addToastRef.current('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    await loadData();
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      adminAPI.getAllJobs(),
      adminAPI.getAllCompanies(),
      categoriesAPI.getAll().catch(() => ({})),
    ])
      .then(([jobsData, companiesData, catData]) => {
        if (cancelled) return;
        setJobs(jobsData.jobs || []);
        setCompanies(companiesData.companies || []);
        if (catData.categories?.length) {
          setCategories(catData.categories.map(c => c.name));
        }
      })
      .catch(() => { if (!cancelled) addToastRef.current('Failed to load data', 'error'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const setField = (k, v) => {
    setForm(prev => ({ ...prev, [k]: v }));
    setFormErrors(prev => ({ ...prev, [k]: undefined }));
  };

  const handleSelectCreateCompany = (companyId) => {
    const matched = companies.find(c => c._id === companyId);
    setForm(prev => ({
      ...prev,
      companyId,
      location: prev.location || (matched?.location && LOCATIONS.includes(matched.location) ? matched.location : prev.location),
    }));
  };

  const validateCreate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Job title is required';
    if (!form.category) e.category = 'Category is required';
    if (!form.location) e.location = 'Location is required';
    if (!form.type) e.type = 'Employment type is required';
    if (!form.deadline) e.deadline = 'Deadline is required';
    if (!form.description.trim()) e.description = 'Description is required';
    return e;
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    const errs = validateCreate();
    if (Object.keys(errs).length) {
      setFormErrors(errs);
      return;
    }
    setCreating(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        companyId: form.companyId || undefined,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
      };
      const data = await jobsAPI.create(payload);
      setJobs(prev => [data.job, ...prev]);
      const assignedName = data.job?.companyName;
      addToast(
        assignedName ? `Job created and assigned to ${assignedName}` : 'Job created successfully!',
        'success'
      );
      setCreateOpen(false);
      setForm(EMPTY_FORM);
      setFormErrors({});
    } catch (err) {
      addToast(err.message || 'Failed to create job', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setActionLoading(id + '_delete');
    try {
      await adminAPI.deleteJob(id);
      setJobs(prev => prev.filter(j => j._id !== id));
      addToast(`"${title}" deleted`, 'info');
    } catch { addToast('Failed to delete job', 'error'); }
    finally { setActionLoading(null); }
  };

  const handleToggleActive = async (id, title, active) => {
    setActionLoading(id + '_toggle');
    try {
      await adminAPI.updateJob(id, { active: !active });
      setJobs(prev => prev.map(j => j._id === id ? { ...j, active: !active } : j));
      addToast(`"${title}" ${!active ? 'activated' : 'deactivated'}`, 'success');
    } catch { addToast('Failed to update job', 'error'); }
    finally { setActionLoading(null); }
  };

  const handleAssignCompany = async (companyIdToAssign = selectedCompany) => {
    setActionLoading(assignModal._id + '_assign');
    try {
      const data = await adminAPI.assignJobToCompany(assignModal._id, companyIdToAssign || null);
      setJobs(prev => prev.map(j => j._id === assignModal._id ? data.job : j));
      addToast(companyIdToAssign ? 'Job assigned to company' : 'Company unassigned from job', 'success');
      setAssignModal(null);
      setSelectedCompany('');
    } catch (err) { addToast(err.message, 'error'); }
    finally { setActionLoading(null); }
  };

  const filtered = jobs.filter(j =>
    j.title?.toLowerCase().includes(search.toLowerCase()) ||
    j.companyName?.toLowerCase().includes(search.toLowerCase())
  );

  const selectedCreateCompany = companies.find(c => c._id === form.companyId);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Job Management</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{jobs.length} total jobs</p>
        </div>
        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => { setForm(EMPTY_FORM); setFormErrors({}); setCreateOpen(true); }}
          >
            <Plus size={15} /> Create Job
          </button>
          <button className="btn btn-ghost btn-sm" onClick={fetchAll} disabled={loading}>
            <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '1.25rem', maxWidth: '360px', position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input className="form-input" style={{ paddingLeft: '2.25rem' }} placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : (
        <div className="card table-scroll" style={{ padding: 0 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                {['Job Title', 'Company', 'Type', 'Location', 'Status', 'Posted', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(j => (
                <tr key={j._id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.875rem 1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      {j.companyLogo && <img src={j.companyLogo} alt="" className="avatar avatar-sm" style={{ borderRadius: 'var(--radius-sm)' }} />}
                      <div>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{j.title}</span>
                        <Link to={`/jobs/${j._id}`} target="_blank" style={{ display: 'block', fontSize: '0.75rem', color: 'var(--primary)', marginTop: '0.125rem' }}>
                          <ExternalLink size={11} style={{ marginRight: '0.25rem' }} />View public
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem' }}>
                    {j.companyName ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{j.companyName}</span>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '0.125rem 0.375rem', fontSize: '0.75rem' }}
                          onClick={() => { setAssignModal(j); setSelectedCompany(j.companyId || ''); }}
                          title="Reassign company"
                        >
                          <Building2 size={12} />
                        </button>
                      </div>
                    ) : (
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ fontSize: '0.75rem' }}
                        onClick={() => { setAssignModal(j); setSelectedCompany(''); }}
                      >
                        <Building2 size={12} /> Assign Company
                      </button>
                    )}
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem' }}>
                    <span className="badge badge-primary">{j.type}</span>
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{j.location}</td>
                  <td style={{ padding: '0.875rem 1.25rem' }}>
                    <span className={`badge ${j.active ? 'badge-success' : 'badge-secondary'}`}>{j.active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {j.postedDate ? new Date(j.postedDate).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem' }}>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <button
                        className={`btn btn-sm ${j.active ? 'btn-outline' : 'btn-secondary'}`}
                        onClick={() => handleToggleActive(j._id, j.title, j.active)}
                        disabled={!!actionLoading}
                        title={j.active ? 'Deactivate' : 'Activate'}
                      >
                        {j.active ? <ToggleLeft size={14} /> : <ToggleRight size={14} />}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(j._id, j.title)}
                        disabled={!!actionLoading}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No jobs found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Job Modal */}
      {createOpen && (
        <div className="modal-overlay" onClick={() => !creating && setCreateOpen(false)}>
          <div
            className="modal"
            style={{ maxWidth: '720px' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 className="modal-title">Create New Job</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
                  Publish a job and optionally assign it to an existing company
                </p>
              </div>
              <button type="button" className="modal-close" onClick={() => !creating && setCreateOpen(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateJob} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <div className="form-group">
                <label className="form-label">Assign to Existing Company (Optional)</label>
                <select
                  className="form-select"
                  value={form.companyId}
                  onChange={e => handleSelectCreateCompany(e.target.value)}
                >
                  <option value="">— No company (unassigned) —</option>
                  {companies.map(c => (
                    <option key={c._id} value={c._id}>
                      {c.name} — {c.industry}{!c.approved ? ' (Pending)' : ''}
                    </option>
                  ))}
                </select>
                {selectedCreateCompany && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', marginTop: '0.5rem', border: '1px solid var(--border)' }}>
                    <img
                      src={selectedCreateCompany.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedCreateCompany.name)}&background=4F46E5&color=fff&size=80`}
                      alt={selectedCreateCompany.name}
                      className="avatar avatar-sm"
                      style={{ borderRadius: 'var(--radius-sm)' }}
                    />
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedCreateCompany.name}</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {selectedCreateCompany.industry} · {selectedCreateCompany.location}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="responsive-grid-2">
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input
                    className="form-input"
                    value={form.title}
                    onChange={e => setField('title', e.target.value)}
                    placeholder="e.g. Frontend React Developer"
                  />
                  {formErrors.title && <p className="form-error">{formErrors.title}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-select" value={form.category} onChange={e => setField('category', e.target.value)}>
                    <option value="">Select category...</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {formErrors.category && <p className="form-error">{formErrors.category}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <select className="form-select" value={form.location} onChange={e => setField('location', e.target.value)}>
                    <option value="">Select location...</option>
                    {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  {formErrors.location && <p className="form-error">{formErrors.location}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Employment Type *</label>
                  <select className="form-select" value={form.type} onChange={e => setField('type', e.target.value)}>
                    <option value="">Select type...</option>
                    {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {formErrors.type && <p className="form-error">{formErrors.type}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Work Mode</label>
                  <select className="form-select" value={form.workMode} onChange={e => setField('workMode', e.target.value)}>
                    {WORK_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Experience Level</label>
                  <select className="form-select" value={form.experience} onChange={e => setField('experience', e.target.value)}>
                    {EXPERIENCES.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </div>
              </div>

              <div className="responsive-grid-3">
                <div className="form-group">
                  <label className="form-label">Min Salary (ETB)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.salaryMin}
                    onChange={e => setField('salaryMin', e.target.value)}
                    placeholder="e.g. 20000"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Salary (ETB)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.salaryMax}
                    onChange={e => setField('salaryMax', e.target.value)}
                    placeholder="e.g. 40000"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Application Deadline *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.deadline}
                    onChange={e => setField('deadline', e.target.value)}
                  />
                  {formErrors.deadline && <p className="form-error">{formErrors.deadline}</p>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Required Skills (comma separated)</label>
                <input
                  className="form-input"
                  value={form.skills}
                  onChange={e => setField('skills', e.target.value)}
                  placeholder="e.g. React, TypeScript, Node.js"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Job Description *</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={form.description}
                  onChange={e => setField('description', e.target.value)}
                  placeholder="Describe the role, team, and key expectations..."
                />
                {formErrors.description && <p className="form-error">{formErrors.description}</p>}
              </div>

              <div className="responsive-grid-2">
                <div className="form-group">
                  <label className="form-label">Responsibilities (one per line)</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={form.responsibilities}
                    onChange={e => setField('responsibilities', e.target.value)}
                    placeholder="Build user interfaces&#10;Collaborate with backend team"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Requirements (one per line)</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={form.requirements}
                    onChange={e => setField('requirements', e.target.value)}
                    placeholder="2+ years React experience&#10;BSc in Computer Science"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Benefits (comma separated)</label>
                <input
                  className="form-input"
                  value={form.benefits}
                  onChange={e => setField('benefits', e.target.value)}
                  placeholder="e.g. Health Insurance, Remote Work, Annual Bonus"
                />
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={e => setField('featured', e.target.checked)}
                />
                Mark as Featured Job
              </label>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setCreateOpen(false)} disabled={creating}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? <span className="spinner spinner-sm" /> : <><Plus size={15} /> Create Job</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Company Modal */}
      {assignModal && (
        <div className="modal-overlay" onClick={() => { setAssignModal(null); setSelectedCompany(''); }}>
          <div
            className="modal"
            style={{ maxWidth: '480px' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 className="modal-title">Assign Company</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  Assigning company for: <strong>{assignModal.title}</strong>
                </p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => { setAssignModal(null); setSelectedCompany(''); }}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Select Company</label>
              <select className="form-select" value={selectedCompany} onChange={e => setSelectedCompany(e.target.value)}>
                <option value="">Choose a company...</option>
                {companies.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.name} — {c.industry}{!c.approved ? ' (Pending)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedCompany && (() => {
              const c = companies.find(x => x._id === selectedCompany);
              return c ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', marginTop: '0.75rem', border: '1px solid var(--border)' }}>
                  <img src={c.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=4F46E5&color=fff&size=80`} alt={c.name} className="avatar avatar-sm" style={{ borderRadius: 'var(--radius-sm)' }} />
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{c.name}</p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{c.industry} · {c.location}</p>
                  </div>
                </div>
              ) : null;
            })()}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: '1.5rem' }}>
              {assignModal.companyId && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ marginRight: 'auto' }}
                  onClick={() => handleAssignCompany('')}
                  disabled={!!actionLoading}
                >
                  Unassign
                </button>
              )}
              <button type="button" className="btn btn-ghost" onClick={() => { setAssignModal(null); setSelectedCompany(''); }}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={() => handleAssignCompany()} disabled={!selectedCompany || !!actionLoading}>
                {actionLoading ? <span className="spinner spinner-sm" /> : 'Assign Company'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
