import { useState, useEffect } from 'react';
import { Search, Trash2, RefreshCw, ToggleLeft, ToggleRight, Building2, X, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminAPI } from '../../services/api';

export default function AdminJobsPage() {
  const { addToast } = useApp();
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [assignModal, setAssignModal] = useState(null); // job being assigned
  const [selectedCompany, setSelectedCompany] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [jobsData, companiesData] = await Promise.all([
        adminAPI.getAllJobs(),
        adminAPI.getAllCompanies(),
      ]);
      setJobs(jobsData.jobs || []);
      setCompanies((companiesData.companies || []).filter(c => c.approved));
    } catch { addToast('Failed to load data', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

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

  const handleAssignCompany = async () => {
    if (!selectedCompany) return;
    setActionLoading(assignModal._id + '_assign');
    try {
      const data = await adminAPI.assignJobToCompany(assignModal._id, selectedCompany);
      setJobs(prev => prev.map(j => j._id === assignModal._id ? data.job : j));
      addToast(`Job assigned to company`, 'success');
      setAssignModal(null);
      setSelectedCompany('');
    } catch (err) { addToast(err.message, 'error'); }
    finally { setActionLoading(null); }
  };

  const filtered = jobs.filter(j =>
    j.title?.toLowerCase().includes(search.toLowerCase()) ||
    j.companyName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Job Management</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{jobs.length} total jobs</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={fetchAll} disabled={loading}>
          <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
        </button>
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
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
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

      {/* Assign Company Modal */}
      {assignModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '480px', padding: '2rem', position: 'relative' }}>
            <button onClick={() => { setAssignModal(null); setSelectedCompany(''); }} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.375rem' }}>Assign Company</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              Assigning company for: <strong>{assignModal.title}</strong>
            </p>

            <div className="form-group">
              <label className="form-label">Select Company *</label>
              <select className="form-select" value={selectedCompany} onChange={e => setSelectedCompany(e.target.value)}>
                <option value="">Choose a company...</option>
                {companies.map(c => (
                  <option key={c._id} value={c._id}>{c.name} — {c.industry}</option>
                ))}
              </select>
            </div>

            {selectedCompany && (
              (() => {
                const c = companies.find(x => x._id === selectedCompany);
                return c ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', marginTop: '0.75rem' }}>
                    <img src={c.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=4F46E5&color=fff&size=80`} alt={c.name} className="avatar avatar-sm" style={{ borderRadius: 'var(--radius-sm)' }} />
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{c.name}</p>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{c.industry} · {c.location}</p>
                    </div>
                  </div>
                ) : null;
              })()
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button className="btn btn-ghost" onClick={() => { setAssignModal(null); setSelectedCompany(''); }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAssignCompany} disabled={!selectedCompany || !!actionLoading}>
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
