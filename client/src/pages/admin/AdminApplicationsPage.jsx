import { useState, useEffect } from 'react';
import { Search, RefreshCw, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { statusColor, formatDate } from '../../utils/helpers';
import { adminAPI } from '../../services/api';

const TABS = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

export default function AdminApplicationsPage() {
  const { addToast } = useApp();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('All');

  const load = () => {
    setLoading(true);
    adminAPI.getApplications()
      .then(d => setApps(d.applications || []))
      .catch(() => addToast('Failed to load applications', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = apps.filter(a => {
    const matchTab = tab === 'All' || a.status === tab;
    const q = search.toLowerCase();
    const matchSearch = !q || a.candidateName?.toLowerCase().includes(q) || a.jobTitle?.toLowerCase().includes(q) || a.companyName?.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>All Applications</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{apps.length} total applications on platform</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
          <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: '2.25rem' }} placeholder="Search candidate, job, company..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: '1.25rem', overflowX: 'auto' }}>
        {TABS.map(t => {
          const count = t === 'All' ? apps.length : apps.filter(a => a.status === t).length;
          return (
            <button key={t} className={'tab-btn ' + (tab === t ? 'active' : '')} onClick={() => setTab(t)}>
              {t} {count > 0 && <span className="tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <FileText size={48} className="empty-state-icon" />
          <h3>{apps.length === 0 ? 'No applications yet' : 'No results'}</h3>
          <p>{apps.length === 0 ? 'Applications will appear here once candidates apply.' : 'Try a different filter or search.'}</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                {['Candidate','Job','Company','Applied','Status'].map(h => (
                  <th key={h} style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a._id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.875rem 1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <img
                        src={a.candidatePhoto || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(a.candidateName || 'A') + '&background=4F46E5&color=fff&size=40'}
                        alt={a.candidateName} className="avatar avatar-sm"
                      />
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.candidateName}</span>
                    </div>
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem' }}>{a.jobTitle}</td>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{a.companyName || '—'}</td>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{formatDate(a.appliedDate)}</td>
                  <td style={{ padding: '0.875rem 1.25rem' }}><span className={'badge ' + statusColor(a.status)}>{a.status}</span></td>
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
