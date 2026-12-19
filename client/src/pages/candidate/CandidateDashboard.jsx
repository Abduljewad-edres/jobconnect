import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Bookmark, Calendar, Bell, TrendingUp, Clock, CheckCircle, ArrowRight, RefreshCw } from 'lucide-react';
import StatCard from '../../components/StatCard/StatCard';
import { useApp } from '../../context/AppContext';
import { statusColor, timeAgo } from '../../utils/helpers';
import { applicationsAPI, interviewsAPI, jobsAPI } from '../../services/api';
import './CandidateDashboard.css';

export default function CandidateDashboard() {
  const { user, savedJobs } = useApp();
  const [apps, setApps] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      applicationsAPI.getMyApplications(),
      interviewsAPI.getAll(),
      jobsAPI.getAll({ limit: 3 }),
    ]).then(([aData, iData, jData]) => {
      setApps(aData.applications || []);
      setInterviews(iData.interviews || []);
      setRecommended(jData.jobs || []);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusCounts = apps.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div className="candidate-dashboard">
      {/* Welcome */}
      <div className="dash-welcome">
        <div>
          <h1>Welcome{apps.length === 0 ? '' : ' back'}, {user?.name?.split(' ')[0]} 👋</h1>
          <p>{apps.length === 0 ? "Your job search journey starts here. Explore open positions below." : "Here's what's happening with your job search."}</p>
        </div>
        <Link to="/jobs" className="btn btn-primary"><TrendingUp size={16} /> Explore Jobs</Link>
      </div>

      {/* Stats */}
      <div className="dash-stats">
        <StatCard icon={<Briefcase size={22} />} value={apps.length} label="Total Applications" color="primary" />
        <StatCard icon={<Clock size={22} />} value={statusCounts['Under Review'] || 0} label="Under Review" color="warning" />
        <StatCard icon={<CheckCircle size={22} />} value={statusCounts['Shortlisted'] || 0} label="Shortlisted" color="teal" />
        <StatCard icon={<Calendar size={22} />} value={interviews.length} label="Interviews" color="success" />
        <StatCard icon={<Bookmark size={22} />} value={savedJobs.length} label="Saved Jobs" color="danger" />
      </div>

      <div className="dash-grid">
        {/* Recent Applications */}
        <div className="card">
          <div className="card-header-row">
            <h2>Recent Applications</h2>
            {apps.length > 0 && <Link to="/candidate/applications" className="see-all">View all <ArrowRight size={14} /></Link>}
          </div>
          {apps.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <Briefcase size={32} className="empty-state-icon" />
              <p>No applications yet.</p>
              <Link to="/jobs" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>Browse Jobs</Link>
            </div>
          ) : (
            <div className="app-list">
              {apps.slice(0, 4).map(app => (
                <div key={app._id} className="app-item">
                  {app.companyLogo
                    ? <img src={app.companyLogo} alt={app.companyName} className="avatar avatar-sm" style={{ borderRadius: 'var(--radius-sm)' }} />
                    : <div className="avatar avatar-sm" style={{ borderRadius: 'var(--radius-sm)', background: 'var(--bg-secondary)', display:'flex', alignItems:'center', justifyContent:'center' }}><Briefcase size={14} /></div>
                  }
                  <div className="app-item-info">
                    <p className="font-semibold text-sm">{app.jobTitle}</p>
                    <p className="text-xs text-muted">{app.companyName} · {timeAgo(app.appliedDate)}</p>
                  </div>
                  <span className={'badge ' + statusColor(app.status)}>{app.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Interviews */}
        <div className="card">
          <div className="card-header-row">
            <h2>Upcoming Interviews</h2>
          </div>
          {interviews.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <Calendar size={32} className="empty-state-icon" />
              <p>No interviews scheduled yet.</p>
            </div>
          ) : (
            <div className="interview-list">
              {interviews.map(iv => (
                <div key={iv._id} className="interview-item">
                  <div className="interview-date">
                    <span className="iv-day">{new Date(iv.date).getDate()}</span>
                    <span className="iv-month">{new Date(iv.date).toLocaleString('default', { month: 'short' })}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{iv.jobTitle}</p>
                    <p className="text-xs text-muted">{iv.companyName} · {iv.time} · {iv.type}</p>
                  </div>
                  <span className={'badge ' + statusColor(iv.status)}>{iv.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Jobs */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header-row">
            <h2>Recommended Jobs</h2>
            <Link to="/jobs" className="see-all">View all <ArrowRight size={14} /></Link>
          </div>
          {recommended.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <Briefcase size={32} className="empty-state-icon" />
              <p>No jobs available right now. Check back soon.</p>
            </div>
          ) : (
            <div className="recommended-grid">
              {recommended.map(job => (
                <Link key={job._id} to={'/jobs/' + job._id} className="recommended-card">
                  {job.companyLogo
                    ? <img src={job.companyLogo} alt={job.companyName} className="avatar avatar-sm" style={{ borderRadius: 'var(--radius-sm)' }} />
                    : <div className="avatar avatar-sm" style={{ borderRadius: 'var(--radius-sm)', background: 'var(--bg-secondary)', display:'flex', alignItems:'center', justifyContent:'center' }}><Briefcase size={14} /></div>
                  }
                  <div>
                    <p className="font-semibold text-sm">{job.title}</p>
                    <p className="text-xs text-muted">{job.companyName} · {job.location}</p>
                  </div>
                  <span className="badge badge-primary">{job.type}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
