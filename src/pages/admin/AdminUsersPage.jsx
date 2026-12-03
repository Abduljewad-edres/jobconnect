import { useState, useEffect } from 'react';
import { Search, UserX, UserCheck, Trash2, RefreshCw, ShieldOff, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminAPI } from '../../services/api';

export default function AdminUsersPage() {
  const { addToast } = useApp();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getUsers();
      setUsers(data.users || []);
    } catch {
      addToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSuspend = async (id, name) => {
    setActionLoading(id + '_suspend');
    try {
      await adminAPI.suspendUser(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, status: 'suspended' } : u));
      addToast(`${name} has been suspended`, 'info');
    } catch { addToast('Failed to suspend user', 'error'); }
    finally { setActionLoading(null); }
  };

  const handleActivate = async (id, name) => {
    setActionLoading(id + '_activate');
    try {
      await adminAPI.activateUser(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, status: 'active' } : u));
      addToast(`${name} is now active`, 'success');
    } catch { addToast('Failed to activate user', 'error'); }
    finally { setActionLoading(null); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    setActionLoading(id + '_delete');
    try {
      await adminAPI.deleteUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
      addToast(`${name} deleted`, 'info');
    } catch { addToast('Failed to delete user', 'error'); }
    finally { setActionLoading(null); }
  };

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const statusBadge = (status) => {
    if (status === 'active') return <span className="badge badge-success">Active</span>;
    if (status === 'pending') return <span className="badge badge-warning">Pending</span>;
    if (status === 'suspended') return <span className="badge badge-danger">Suspended</span>;
    return <span className="badge badge-secondary">{status}</span>;
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>User Management</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{users.length} registered users</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={fetchUsers} disabled={loading}>
          <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: '2.25rem' }} placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {['All', 'candidate', 'employer', 'admin'].map(r => (
          <button key={r} className={`btn btn-sm ${roleFilter === r ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setRoleFilter(r)}>
            {r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.875rem 1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <img src={u.photo} alt={u.name} className="avatar avatar-sm" />
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ padding: '0.875rem 1.25rem' }}>
                    <span className={`badge ${u.role === 'admin' ? 'badge-warning' : u.role === 'employer' ? 'badge-teal' : 'badge-primary'}`}>{u.role}</span>
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem' }}>{statusBadge(u.status)}</td>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem' }}>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      {u.role !== 'admin' && (
                        u.status === 'suspended'
                          ? <button className="btn btn-sm btn-secondary" onClick={() => handleActivate(u._id, u.name)} disabled={!!actionLoading} title="Activate"><Shield size={14} /></button>
                          : <button className="btn btn-sm btn-outline" onClick={() => handleSuspend(u._id, u.name)} disabled={!!actionLoading} title="Suspend"><ShieldOff size={14} /></button>
                      )}
                      {u.role !== 'admin' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id, u.name)} disabled={!!actionLoading} title="Delete"><Trash2 size={14} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
