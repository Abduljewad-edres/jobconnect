import { useState, useEffect } from 'react';
import { Calendar, Clock, Video, Phone, MapPin, RefreshCw } from 'lucide-react';
import { statusColor } from '../../utils/helpers';
import { interviewsAPI } from '../../services/api';
import { useApp } from '../../context/AppContext';

const typeIcon = { Online: <Video size={14} />, Phone: <Phone size={14} />, 'In-person': <MapPin size={14} /> };

export default function InterviewsPage() {
  const { addToast } = useApp();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    interviewsAPI.getAll()
      .then(d => setInterviews(d.interviews || []))
      .catch(() => addToast('Failed to load interviews', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Interviews</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{interviews.length} scheduled interview{interviews.length !== 1 ? 's' : ''}</p>
      </div>

      {interviews.length === 0 ? (
        <div className="empty-state">
          <Calendar size={48} className="empty-state-icon" />
          <h3>No interviews scheduled</h3>
          <p>Shortlist candidates and invite them for interviews.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {interviews.map(iv => (
            <div key={iv._id} className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: 'var(--radius)', padding: '1rem', textAlign: 'center', minWidth: '64px' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1 }}>{new Date(iv.date).getDate()}</div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>{new Date(iv.date).toLocaleString('default', { month: 'short' })}</div>
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>{iv.candidateName}</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>For: {iv.jobTitle}</p>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={13} />{iv.time}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>{typeIcon[iv.type]}{iv.type}</span>
                  {iv.platform && <span>{iv.platform}</span>}
                </div>
                {iv.notes && <p style={{ marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>{iv.notes}</p>}
              </div>
              <span className={'badge ' + statusColor(iv.status)}>{iv.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
