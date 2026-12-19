import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, Calendar, TrendingUp, PlusCircle, ArrowRight } from 'lucide-react';
import StatCard from '../../components/StatCard/StatCard';
import { useApp } from '../../context/AppContext';
import { statusColor, timeAgo } from '../../utils/helpers';
import { jobsAPI, applicationsAPI, interviewsAPI } from '../../services/api';

export default function EmployerDashboard() {
  const { user } = useApp();
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      jobsAPI.getAll(),
      applicationsAPI.getMyApplications(),
      interviewsAPI.getAll(),
    ]).then(([jData, aData, iData]) => {
      const allJobs = jData.jobs || [];
      setJobs(allJobs.filter(j => j.employerId === user?.id));
      setApps(aData.applications || []);
      setInterviews(iData.interviews || []);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const shortlisted = apps.filter(a => a.status === 'Shortlisted').length;

  if (loading) return (
    <div className="loading-page">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="flex-col gap-6">
      {/* Page header */}
      <div className="dash-page-header">
        <div>
          <h1>Employer Dashboard</h1>
          <p>Welcome back, {user?.name?.split(' ')[0]} 👋</p>
        </div>
        <Link to="/employer/jobs/create" className="btn btn-primary">
          <PlusCircle size={16} /> Post a Job
        </Link>
      </div>

      {/* Stats */}
      <div className="dash-stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <StatCard icon={<Briefcase size={20} />} value={jobs.length}        label="Active Jobs"      color="primary" />
        <StatCard icon={<Users size={20} />}     value={apps.length}        label="Total Applicants" color="teal" />
        <StatCard icon={<TrendingUp size={20} />} value={shortlisted}       label="Shortlisted"      color="warning" />
        <StatCard icon={<Calendar size={20} />}  value={interviews.length}  label="Interviews"       color="success" />
      </div>

      {/* Content grid */}
      <div className="dash-grid-2">
        {/* Active Jobs */}
        <div className="card">
          <div className="dash-section-header">
            <h2>Active Jobs</h2>
            <Link to="/employer/jobs" className="dash-section-link">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {jobs.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <Briefcase size={32} className="empty-state-icon" />
              <p>No jobs posted yet.</p>
              <Link to="/employer/jobs/create" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
                Post a Job
              </Link>
            </div>
          ) : (
            <div>
              {jobs.slice(0, 4).map(job => (
                <div key={job._id} className="dash-list-item">
                  <div className="item-info">
                    <p className="item-title">{job.title}</p>
                    <p className="item-sub">{job.type} · {job.location}</p>
                  </div>
                  <span className={'badge ' + (job.active ? 'badge-success' : 'badge-secondary')}>
                    {job.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="card">
          <div className="dash-section-header">
            <h2>Recent Applications</h2>
            <Link to="/employer/applicants" className="dash-section-link">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {apps.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <Users size={32} className="empty-state-icon" />
              <p>No applications yet.</p>
            </div>
          ) : (
            <div>
              {apps.slice(0, 4).map(app => (
                <div key={app._id} className="dash-list-item">
                  <img
                    src={app.candidatePhoto || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(app.candidateName || 'A') + '&background=4F46E5&color=fff&size=40'}
                    alt={app.candidateName}
                    className="avatar avatar-sm"
                  />
                  <div className="item-info">
                    <p className="item-title">{app.candidateName}</p>
                    <p className="item-sub">{app.jobTitle} · {timeAgo(app.appliedDate)}</p>
                  </div>
                  <span className={'badge ' + statusColor(app.status)}>{app.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
