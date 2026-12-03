import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Trash2, Eye, RefreshCw, ToggleLeft, ToggleRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../utils/helpers';
import { jobsAPI } from '../../services/api';

export default function EmployerJobsPage() {
  const { user, addToast } = useApp();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  const load = () => {
    setLoading(true);
    jobsAPI.getAll()
      .then(d => setJobs((d.jobs || []).filter(j => j.employerId === user?.id)))
      .catch(() => addToast('Failed to load jobs', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [user]);

  const toggleActive = async (job) => {
    setBusy(job._id + '_t');
    try {
      await jobsAPI.update(job._id, { active: !job.active });
      setJobs(p => p.map(j => j._id === job._id ? { ...j, active: !job.active } : j));
      addToast('Job status updated', 'success');
    } catch { addToast('Failed to update job', 'error'); }
    finally { setBusy(null); }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job? This cannot be undone.')) return;
    setBusy(id + '_d');
    try {
      await jobsAPI.delete(id);
      setJobs(p => p.filter(j => j._id !== id));
      addToast('Job deleted', 'info');
    } catch { addToast('Failed to delete job', 'error'); }
    finally { setBusy(null); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>My Jobs</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{jobs.length} job posting{jobs.length !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
            <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
          <Link to="/employer/jobs/create" className="btn btn-primary"><PlusCircle size={16} /> Post a Job</Link>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
        </div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <PlusCircle size={48} className="empty-state-icon" />
          <h3>No jobs posted yet</h3>
          <p>Post your first job to start receiving applications.</p>
          <Link to="/employer/jobs/create" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>Post a Job</Link>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                {['Job Title', 'Category', 'Type', 'Posted', 'Deadline', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jobs.map(job => (
                <tr key={job._id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{job.title}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{job.location}</p>
                  </td>
                  <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{job.category}</td>
                  <td style={{ padding: '1rem 1.25rem' }}><span className="badge badge-secondary">{job.type}</span></td>
                  <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{formatDate(job.postedDate)}</td>
                  <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{formatDate(job.deadline)}</td>
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <span className={'badge ' + (job.active ? 'badge-success' : 'badge-secondary')}>{job.active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <Link to={'/jobs/' + job._id} className="btn btn-ghost btn-sm" title="View public"><Eye size={14} /></Link>
                      <button
                        className={'btn btn-sm ' + (job.active ? 'btn-outline' : 'btn-secondary')}
                        onClick={() => toggleActive(job)}
                        disabled={!!busy}
                        title={job.active ? 'Deactivate' : 'Activate'}
                      >
                        {job.active ? <ToggleLeft size={14} /> : <ToggleRight size={14} />}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteJob(job._id)} disabled={!!busy} title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
