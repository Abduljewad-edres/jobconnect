import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, Building2, RefreshCw } from 'lucide-react';
import { statusColor, formatDate } from '../../utils/helpers';
import { applicationsAPI } from '../../services/api';
import './ApplicationsPage.css';

const TABS = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

export default function ApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    applicationsAPI.getMyApplications()
      .then(d => setApps(d.applications || []))
      .catch(() => setApps([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = activeTab === 'All' ? apps : apps.filter(a => a.status === activeTab);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div className="dash-welcome" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>My Applications</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{apps.length} total application{apps.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="tabs" style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
        {TABS.map(tab => {
          const count = tab === 'All' ? apps.length : apps.filter(a => a.status === tab).length;
          return (
            <button key={tab} className={'tab-btn ' + (activeTab === tab ? 'active' : '')} onClick={() => setActiveTab(tab)}>
              {tab} {count > 0 && <span className="tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={48} className="empty-state-icon" />
          <h3>{apps.length === 0 ? 'No applications yet' : 'No applications here'}</h3>
          <p>{apps.length === 0 ? 'Start applying to jobs and track your progress here.' : `No applications with status "${activeTab}".`}</p>
          {apps.length === 0 && <Link to="/jobs" className="btn btn-primary">Find Jobs</Link>}
        </div>
      ) : (
        <div className="apps-grid">
          {filtered.map(app => (
            <div key={app._id} className="app-card card card-hover">
              <div className="app-card-header">
                {app.companyLogo
                  ? <img src={app.companyLogo} alt={app.companyName} className="avatar avatar-md" style={{ borderRadius: 'var(--radius)' }} />
                  : <div className="avatar avatar-md" style={{ borderRadius: 'var(--radius)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Building2 size={20} /></div>
                }
                <div className="app-card-info">
                  <h3>{app.jobTitle}</h3>
                  <p><Building2 size={13} /> {app.companyName || 'Company'}</p>
                </div>
                <span className={'badge ' + statusColor(app.status)}>{app.status}</span>
              </div>
              <div className="app-card-meta">
                <span><Calendar size={13} /> Applied {formatDate(app.appliedDate)}</span>
                <span>Updated {formatDate(app.lastUpdate)}</span>
              </div>
              <div className="app-progress-track">
                {['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected'].map((s, i) => {
                  const steps = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected'];
                  const current = steps.indexOf(app.status);
                  return (
                    <div key={s} className={'progress-step ' + (i <= current ? 'done' : '') + (app.status === 'Rejected' ? ' rejected' : '')}>
                      <div className="progress-dot" />
                      <span>{s}</span>
                    </div>
                  );
                })}
              </div>
              <div className="app-card-footer">
                {app.jobId
                  ? <Link to={'/jobs/' + app.jobId} className="btn btn-ghost btn-sm">View Job</Link>
                  : <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Job no longer available</span>
                }
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
