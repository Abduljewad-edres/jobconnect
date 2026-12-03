import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { RefreshCw } from 'lucide-react';
import { adminAPI } from '../../services/api';

const COLORS = ['#4F46E5','#0D9488','#EF4444','#F59E0B','#16A34A','#7C3AED','#0EA5E9','#F97316'];

export default function AdminReportsPage() {
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.getStats(),
      adminAPI.getAllJobs(),
      adminAPI.getApplications(),
    ]).then(([sData, jData, aData]) => {
      setStats(sData.stats);
      setJobs(jData.jobs || []);
      setApps(aData.applications || []);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Category breakdown from real jobs
  const categoryCounts = {};
  jobs.forEach(j => { if (j.category) categoryCounts[j.category] = (categoryCounts[j.category] || 0) + 1; });
  const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({ name: name.split(' ')[0], value }));

  // Location breakdown
  const locationCounts = {};
  jobs.forEach(j => { if (j.location) locationCounts[j.location] = (locationCounts[j.location] || 0) + 1; });
  const locationData = Object.entries(locationCounts).map(([name, jobs]) => ({ name, jobs })).sort((a, b) => b.jobs - a.jobs).slice(0, 6);

  // Application status breakdown
  const statusCounts = {};
  apps.forEach(a => { statusCounts[a.status] = (statusCounts[a.status] || 0) + 1; });
  const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Job type breakdown
  const typeCounts = {};
  jobs.forEach(j => { if (j.type) typeCounts[j.type] = (typeCounts[j.type] || 0) + 1; });
  const typeData = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const Empty = () => <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No data yet.</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Reports & Analytics</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Platform performance overview</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1rem' }}>
        {[
          { label: 'Total Users', value: stats?.totalUsers || 0 },
          { label: 'Active Jobs', value: stats?.totalJobs || 0 },
          { label: 'Companies', value: stats?.totalCompanies || 0 },
          { label: 'Applications', value: stats?.totalApplications || 0 },
        ].map(m => (
          <div key={m.label} className="card" style={{ textAlign: 'center', padding: '1.25rem' }}>
            <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)' }}>{m.value.toLocaleString()}</p>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{m.label}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Jobs by Category</h3>
          {categoryData.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#4F46E5" radius={[4,4,0,0]} name="Jobs" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Jobs by Location</h3>
          {locationData.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={locationData} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
                <Tooltip />
                <Bar dataKey="jobs" fill="#0D9488" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Application Status Breakdown</h3>
          {statusData.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" nameKey="name" label={({ name, percent }) => name + ' ' + (percent * 100).toFixed(0) + '%'}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Job Types</h3>
          {typeData.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" outerRadius={90} dataKey="value" nameKey="name">
                  {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
