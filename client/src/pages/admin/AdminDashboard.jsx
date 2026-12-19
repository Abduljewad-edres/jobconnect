import { useState, useEffect } from 'react';
import { Users, Briefcase, Building2, FileText, ClipboardCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/StatCard/StatCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { adminAPI } from '../../services/api';
import { statusColor } from '../../utils/helpers';

const COLORS = ['#4F46E5','#0D9488','#F59E0B','#EF4444','#16A34A','#7C3AED','#0EA5E9','#F97316'];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalJobs: 0, totalCompanies: 0, totalApplications: 0, pendingEmployers: 0 });
  const [pendingEmployers, setPendingEmployers] = useState([]);
  const [recentApps, setRecentApps] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.getStats(),
      adminAPI.getPendingEmployers(),
      adminAPI.getApplications(),
      adminAPI.getAllJobs(),
    ]).then(([statsData, empData, appsData, jobsData]) => {
      setStats(statsData.stats || {});
      setPendingEmployers(empData.employers || []);
      const apps = appsData.applications || [];
      setRecentApps(apps.slice(0, 4));
      const jobs = jobsData.jobs || [];
      setRecentJobs(jobs.slice(0, 4));
      const counts = {};
      jobs.forEach(j => { if (j.category) counts[j.category] = (counts[j.category] || 0) + 1; });
      setCategoryData(Object.entries(counts).map(([name, value]) => ({ name: name.split(' ')[0], value })));
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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
          <h1>Admin Dashboard</h1>
          <p>Platform overview — JobConnect</p>
        </div>
      </div>

      {/* Stats */}
      <div className="dash-stats-grid">
        <StatCard icon={<Users size={20} />}           value={stats.totalUsers?.toLocaleString()}        label="Total Users"       color="primary" />
        <StatCard icon={<Briefcase size={20} />}       value={stats.totalJobs?.toLocaleString()}         label="Active Jobs"       color="teal" />
        <StatCard icon={<Building2 size={20} />}       value={stats.totalCompanies?.toLocaleString()}    label="Companies"         color="warning" />
        <StatCard icon={<FileText size={20} />}        value={stats.totalApplications?.toLocaleString()} label="Applications"      color="success" />
        <StatCard icon={<ClipboardCheck size={20} />}  value={String(stats.pendingEmployers || 0)}       label="Pending Approvals" color="danger" />
      </div>

      {/* Pending employers alert */}
      {pendingEmployers.length > 0 && (
        <div className="status-banner status-banner-warning">
          <ClipboardCheck size={22} className="status-banner-icon" style={{ color: 'var(--warning)' }} />
          <div style={{ flex: 1 }}>
            <p className="status-banner-title">
              {pendingEmployers.length} employer{pendingEmployers.length > 1 ? 's' : ''} waiting for approval
            </p>
            <p className="status-banner-desc">{pendingEmployers.map(e => e.name).join(', ')}</p>
          </div>
          <Link to="/admin/approvals" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
            Review Now
          </Link>
        </div>
      )}

      {/* Charts */}
      <div className="dash-grid-2">
        <div className="card">
          <h3 className="dash-section-header" style={{ display: 'block', fontWeight: 700, marginBottom: '1.25rem', fontSize: '1rem', letterSpacing: '-0.02em' }}>
            Jobs by Category
          </h3>
          {categoryData.length === 0 ? (
            <p className="text-muted text-center" style={{ padding: '2rem' }}>No jobs posted yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} barSize={24}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem' }}
                  cursor={{ fill: 'var(--primary-light)' }}
                />
                <Bar dataKey="value" fill="url(#barGrad)" radius={[6, 6, 0, 0]} name="Jobs">
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" />
                      <stop offset="100%" stopColor="#7C3AED" />
                    </linearGradient>
                  </defs>
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', fontSize: '1rem', letterSpacing: '-0.02em' }}>
            Jobs Distribution
          </h3>
          {categoryData.length === 0 ? (
            <p className="text-muted text-center" style={{ padding: '2rem' }}>No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={48} outerRadius={80} dataKey="value" nameKey="name" paddingAngle={3}>
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem' }} />
                <Legend iconSize={9} iconType="circle" wrapperStyle={{ fontSize: '0.8rem' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent lists */}
      <div className="dash-grid-2">
        {/* Recent Applications */}
        <div className="card">
          <div className="dash-section-header">
            <h2>Recent Applications</h2>
            <Link to="/admin/applications" className="dash-section-link">
              View all <span aria-hidden="true">→</span>
            </Link>
          </div>
          {recentApps.length === 0 ? (
            <p className="text-muted text-sm">No applications yet.</p>
          ) : recentApps.map(a => (
            <div key={a._id} className="dash-list-item">
              <img
                src={a.candidatePhoto || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(a.candidateName || 'A') + '&background=4F46E5&color=fff&size=40'}
                alt={a.candidateName}
                className="avatar avatar-sm"
              />
              <div className="item-info">
                <p className="item-title">{a.candidateName}</p>
                <p className="item-sub">{a.jobTitle} · {a.companyName}</p>
              </div>
              <span className={'badge ' + statusColor(a.status)}>{a.status}</span>
            </div>
          ))}
        </div>

        {/* Latest Jobs */}
        <div className="card">
          <div className="dash-section-header">
            <h2>Latest Jobs Posted</h2>
            <Link to="/admin/jobs" className="dash-section-link">
              View all <span aria-hidden="true">→</span>
            </Link>
          </div>
          {recentJobs.length === 0 ? (
            <p className="text-muted text-sm">No jobs posted yet.</p>
          ) : recentJobs.map(j => (
            <div key={j._id} className="dash-list-item">
              <img
                src={j.companyLogo || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(j.companyName || 'C') + '&background=0D9488&color=fff&size=40'}
                alt={j.companyName}
                className="avatar avatar-sm"
                style={{ borderRadius: 'var(--radius-sm)' }}
              />
              <div className="item-info">
                <p className="item-title">{j.title}</p>
                <p className="item-sub">{j.companyName || 'No company'} · {j.location}</p>
              </div>
              <span className={'badge ' + (j.active ? 'badge-success' : 'badge-secondary')}>
                {j.active ? 'Active' : 'Inactive'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
