import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Trash2, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatSalary } from '../../utils/helpers';
import { jobsAPI } from '../../services/api';

export default function SavedJobsPage() {
  const { savedJobs, toggleSaveJob, addToast } = useApp();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (savedJobs.length === 0) { setLoading(false); return; }
    jobsAPI.getAll()
      .then(d => {
        const all = d.jobs || [];
        setJobs(all.filter(j => savedJobs.includes(j._id)));
      })
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, [savedJobs]);

  const handleRemove = (jobId) => {
    toggleSaveJob(jobId);
    addToast('Job removed from saved', 'info');
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Saved Jobs</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{jobs.length} saved job{jobs.length !== 1 ? 's' : ''}</p>
      </div>

      {jobs.length === 0 ? (
        <div className="empty-state">
          <Bookmark size={48} className="empty-state-icon" />
          <h3>No saved jobs yet</h3>
          <p>Browse jobs and click the bookmark icon to save them here.</p>
          <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {jobs.map(job => (
            <div key={job._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              {job.companyLogo
                ? <img src={job.companyLogo} alt={job.companyName} className="avatar avatar-md" style={{ borderRadius: 'var(--radius)' }} />
                : <div className="avatar avatar-md" style={{ borderRadius: 'var(--radius)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bookmark size={18} /></div>
              }
              <div style={{ flex: 1, minWidth: 0 }}>
                <Link to={'/jobs/' + job._id} style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                  {job.title}
                </Link>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                  {job.companyName} <MapPin size={12} /> {job.location}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontWeight: 700, color: 'var(--success)', fontSize: '0.875rem' }}>
                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                </p>
                <span className="badge badge-primary" style={{ marginTop: '0.25rem' }}>{job.type}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to={'/jobs/' + job._id} className="btn btn-primary btn-sm">Apply Now</Link>
                <button className="btn btn-ghost btn-sm" onClick={() => handleRemove(job._id)} aria-label="Remove">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
