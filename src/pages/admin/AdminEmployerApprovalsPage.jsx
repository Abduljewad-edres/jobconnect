import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, User, Mail, Calendar, RefreshCw } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { useApp } from '../../context/AppContext';

export default function AdminEmployerApprovalsPage() {
  const { addToast } = useApp();
  const [employers, setEmployers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchPending = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getPendingEmployers();
      setEmployers(data.employers || []);
    } catch (err) {
      addToast('Failed to load pending employers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPending(); }, []);

  const handleApprove = async (id, name) => {
    setActionLoading(id + '_approve');
    try {
      await adminAPI.approveEmployer(id);
      setEmployers(prev => prev.filter(e => e._id !== id));
      addToast(`✅ ${name} has been approved! They can now log in and post jobs.`, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to approve employer', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id, name) => {
    if (!window.confirm(`Reject ${name}'s account? They will be able to re-register.`)) return;
    setActionLoading(id + '_reject');
    try {
      await adminAPI.rejectEmployer(id);
      setEmployers(prev => prev.filter(e => e._id !== id));
      addToast(`${name}'s account has been rejected. They may re-register.`, 'info');
    } catch (err) {
      addToast(err.message || 'Failed to reject employer', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Employer Approvals</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Review and approve new employer registrations
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={fetchPending} disabled={loading}>
          <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {/* Pending count banner */}
      {!loading && employers.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
          border: '1px solid #F59E0B',
          borderRadius: 'var(--radius)',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}>
          <Clock size={20} style={{ color: '#D97706' }} />
          <p style={{ fontWeight: 600, color: '#92400E', fontSize: '0.9375rem' }}>
            {employers.length} employer{employers.length > 1 ? 's' : ''} waiting for your approval
          </p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      )}

      {/* Empty state */}
      {!loading && employers.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #D1FAE5, #A7F3D0)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.25rem',
          }}>
            <CheckCircle size={36} style={{ color: '#059669' }} />
          </div>
          <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>All caught up!</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            No pending employer registrations at this time.
          </p>
        </div>
      )}

      {/* Employer cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {employers.map(emp => (
          <div key={emp._id} className="card" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
            padding: '1.25rem 1.5rem',
            border: '2px solid var(--border)',
            transition: 'border-color 0.2s',
          }}>
            {/* Avatar */}
            <img
              src={emp.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=4F46E5&color=fff`}
              alt={emp.name}
              className="avatar avatar-lg"
              style={{ flexShrink: 0 }}
            />

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.375rem' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>{emp.name}</span>
                <span className="badge badge-warning" style={{ fontSize: '0.6875rem' }}>
                  <Clock size={10} style={{ marginRight: 3, display: 'inline' }} />
                  Pending
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Mail size={13} /> {emp.email}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <User size={13} /> Employer
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Calendar size={13} />
                  Registered {new Date(emp.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '0.625rem', flexShrink: 0 }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => handleApprove(emp._id, emp.name)}
                disabled={actionLoading !== null}
                style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
              >
                {actionLoading === emp._id + '_approve'
                  ? <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  : <CheckCircle size={14} />}
                Approve
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleReject(emp._id, emp.name)}
                disabled={actionLoading !== null}
                style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
              >
                {actionLoading === emp._id + '_reject'
                  ? <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  : <XCircle size={14} />}
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
