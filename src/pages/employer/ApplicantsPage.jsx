import { useState, useEffect } from 'react';
import { Users, RefreshCw, X, Download, Globe, Phone, Mail, MapPin, Briefcase, GraduationCap, DollarSign, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { statusColor, formatDate } from '../../utils/helpers';
import { applicationsAPI } from '../../services/api';

const STATUSES = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

export default function ApplicantsPage() {
  const { addToast } = useApp();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [busy, setBusy] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    applicationsAPI.getMyApplications()
      .then(d => setApps(d.applications || []))
      .catch(() => addToast('Failed to load applications', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    setBusy(id);
    try {
      await applicationsAPI.updateStatus(id, status);
      setApps(p => p.map(a => a._id === id ? { ...a, status } : a));
      if (selected?._id === id) setSelected(p => ({ ...p, status }));
      addToast('Status updated to ' + status, 'success');
    } catch (err) { addToast(err.message, 'error'); }
    finally { setBusy(null); }
  };

  const filtered = filter === 'All' ? apps : apps.filter(a => a.status === filter);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Applicants</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{apps.length} total application{apps.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="tabs" style={{ marginBottom: '1.5rem', overflowX: 'auto' }}>
        {STATUSES.map(s => {
          const count = s === 'All' ? apps.length : apps.filter(a => a.status === s).length;
          return (
            <button key={s} className={'tab-btn ' + (filter === s ? 'active' : '')} onClick={() => setFilter(s)}>
              {s} {count > 0 && <span className="tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Users size={48} className="empty-state-icon" />
          <h3>{apps.length === 0 ? 'No applications yet' : 'No applications here'}</h3>
          <p>{apps.length === 0 ? 'Applications will appear here once candidates apply to your jobs.' : 'No applications with status "' + filter + '".'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map(app => (
            <div key={app._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <img
                src={app.candidatePhoto || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(app.candidateName || 'A') + '&background=4F46E5&color=fff&size=40'}
                alt={app.candidateName} className="avatar avatar-md"
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{app.candidateName}</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  <strong>{app.jobTitle}</strong> · {formatDate(app.appliedDate)}
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {app.yearsOfExperience != null && <span>{app.yearsOfExperience} yr exp</span>}
                  {app.availability && <span>Available: {app.availability}</span>}
                  {app.expectedSalary && <span>ETB {app.expectedSalary.toLocaleString()}/mo</span>}
                  {app.cvFileName && <span style={{ color: 'var(--primary)' }}>📎 CV attached</span>}
                </div>
              </div>
              <span className={'badge ' + statusColor(app.status)}>{app.status}</span>
              <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                <button className="btn btn-outline btn-sm" onClick={() => setSelected(app)}>View Details</button>
                <button className="btn btn-primary btn-sm" onClick={() => updateStatus(app._id, 'Shortlisted')} disabled={busy === app._id || app.status === 'Shortlisted'}>Shortlist</button>
                <button className="btn btn-outline btn-sm" onClick={() => updateStatus(app._id, 'Interview')} disabled={busy === app._id || app.status === 'Interview'}>Interview</button>
                <button className="btn btn-danger btn-sm" onClick={() => updateStatus(app._id, 'Rejected')} disabled={busy === app._id || app.status === 'Rejected'}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full-screen overlay drawer */}
      {selected && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'flex-end' }}
          onClick={() => setSelected(null)}
        >
          <div
            style={{ width: '100%', maxWidth: 520, background: 'var(--bg-card)', height: '100%', overflowY: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <img
                  src={selected.candidatePhoto || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(selected.candidateName || 'A') + '&background=4F46E5&color=fff&size=56'}
                  alt={selected.candidateName} className="avatar avatar-xl"
                />
                <div>
                  <p style={{ fontWeight: 800, fontSize: '1.125rem' }}>{selected.candidateName}</p>
                  {selected.currentRole && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>{selected.currentRole}</p>}
                  <span className={'badge ' + statusColor(selected.status)} style={{ marginTop: '0.375rem' }}>{selected.status}</span>
                </div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.25rem' }}>
                <X size={20} />
              </button>
            </div>

            {/* Quick status change */}
            <div>
              <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.625rem' }}>Update Status</p>
              <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                {['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map(s => (
                  <button
                    key={s}
                    className={'btn btn-sm ' + (selected.status === s ? 'btn-primary' : 'btn-ghost')}
                    style={{ fontSize: '0.75rem' }}
                    onClick={() => updateStatus(selected._id, s)}
                    disabled={busy === selected._id || selected.status === s}
                  >{s}</button>
                ))}
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

            {/* Contact info */}
            <Section title="Contact Information">
              <InfoRow icon={<Phone size={14} />} label="Phone" value={selected.phone} />
              <InfoRow icon={<Mail size={14} />} label="Email" value={selected.email} />
              <InfoRow icon={<MapPin size={14} />} label="Location" value={selected.location} />
              {selected.linkedin && (
                <InfoRow icon={<Globe size={14} />} label="LinkedIn" value={<a href={selected.linkedin} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>View Profile</a>} />
              )}
              {selected.portfolio && (
                <InfoRow icon={<Globe size={14} />} label="Portfolio" value={<a href={selected.portfolio} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>Visit Site</a>} />
              )}
            </Section>

            {/* Professional background */}
            <Section title="Professional Background">
              <InfoRow icon={<Briefcase size={14} />} label="Current Role" value={selected.currentRole} />
              <InfoRow icon={<Briefcase size={14} />} label="Experience" value={selected.yearsOfExperience != null ? selected.yearsOfExperience + ' year(s)' : null} />
              <InfoRow icon={<GraduationCap size={14} />} label="Education" value={selected.education} />
              {selected.skills?.length > 0 && (
                <div style={{ paddingTop: '0.5rem' }}>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Skills</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                    {selected.skills.map(s => <span key={s} className="badge badge-primary">{s}</span>)}
                  </div>
                </div>
              )}
            </Section>

            {/* Offer details */}
            <Section title="Offer Details">
              <InfoRow icon={<DollarSign size={14} />} label="Expected Salary" value={selected.expectedSalary ? 'ETB ' + selected.expectedSalary.toLocaleString() + ' / month' : null} />
              <InfoRow icon={<Clock size={14} />} label="Availability" value={selected.availability} />
            </Section>

            {/* Cover letter */}
            {selected.coverLetter && (
              <Section title="Cover Letter">
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.8, background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius)', whiteSpace: 'pre-wrap' }}>
                  {selected.coverLetter}
                </p>
              </Section>
            )}

            {/* CV */}
            {selected.cvFile && (
              <Section title="CV / Resume">
                <a
                  href={selected.cvFile}
                  download={selected.cvFileName || 'cv'}
                  className="btn btn-outline"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Download size={15} /> Download {selected.cvFileName || 'CV'}
                </a>
              </Section>
            )}

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 'auto' }}>
              Applied on {formatDate(selected.appliedDate)}
            </p>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.625rem' }}>{title}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
        {children}
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  if (!value) return null;
  return (
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
      <span style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }}>{icon}</span>
      <span style={{ color: 'var(--text-muted)', minWidth: 120, flexShrink: 0 }}>{label}</span>
      <span style={{ color: 'var(--text-primary)', fontWeight: 500, flex: 1, wordBreak: 'break-word' }}>{value}</span>
    </div>
  );
}
