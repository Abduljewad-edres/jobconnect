import { useState, useEffect } from 'react';
import { Bell, CheckCheck, Briefcase, Calendar, Info, RefreshCw } from 'lucide-react';
import { formatDate } from '../../utils/helpers';
import { notificationsAPI } from '../../services/api';

const iconMap = {
  application_update: <Briefcase size={18} />,
  interview_invite: <Calendar size={18} />,
  application_rejected: <Info size={18} />,
};

const colorMap = {
  application_update: 'var(--primary)',
  interview_invite: 'var(--success)',
  application_rejected: 'var(--danger)',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsAPI.getAll()
      .then(d => setNotifications(d.notifications || []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications(p => p.map(n => ({ ...n, read: true })));
    } catch {}
  };

  const unread = notifications.filter(n => !n.read).length;

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Notifications</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{unread} unread notification{unread !== 1 ? 's' : ''}</p>
        </div>
        {unread > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={markAllRead}><CheckCheck size={15} /> Mark all as read</button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <Bell size={48} className="empty-state-icon" />
          <h3>No notifications</h3>
          <p>You're all caught up! New notifications will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {notifications.map(n => (
            <div key={n._id} className="card" style={{
              display: 'flex', gap: '1rem', alignItems: 'flex-start',
              borderLeft: '4px solid ' + (colorMap[n.type] || 'var(--border)'),
              background: n.read ? 'var(--bg-primary)' : 'var(--primary-light)',
              opacity: n.read ? 0.8 : 1,
            }}>
              <div style={{ color: colorMap[n.type] || 'var(--text-muted)', marginTop: '2px', flexShrink: 0 }}>
                {iconMap[n.type] || <Bell size={18} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <p style={{ fontWeight: n.read ? 500 : 700, fontSize: '0.9375rem' }}>{n.title}</p>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{formatDate(n.date)}</span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem', lineHeight: 1.6 }}>{n.message}</p>
              </div>
              {!n.read && (
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', flexShrink: 0, marginTop: 6 }} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
