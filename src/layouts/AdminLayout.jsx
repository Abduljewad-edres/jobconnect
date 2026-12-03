import { useState, useEffect } from 'react';
import { Outlet, NavLink, Navigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Briefcase, Building2,
  FolderOpen, FileText, BarChart3, Settings, ClipboardCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar/Navbar';
import { useApp } from '../context/AppContext';
import { adminAPI } from '../services/api';
import './DashLayout.css';

export default function AdminLayout() {
  const { user } = useApp();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (user?.role === 'admin') {
      adminAPI.getPendingEmployers()
        .then(data => setPendingCount((data.employers || []).length))
        .catch(() => {});
      // Poll every 60 seconds
      const interval = setInterval(() => {
        adminAPI.getPendingEmployers()
          .then(data => setPendingCount((data.employers || []).length))
          .catch(() => {});
      }, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />;

  const navItems = [
    { to: '/admin/dashboard',  icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/admin/approvals',  icon: <ClipboardCheck size={18} />, label: 'Approvals', badge: pendingCount },
    { to: '/admin/users',      icon: <Users size={18} />,          label: 'Users' },
    { to: '/admin/jobs',       icon: <Briefcase size={18} />,      label: 'Jobs' },
    { to: '/admin/companies',  icon: <Building2 size={18} />,      label: 'Companies' },
    { to: '/admin/categories', icon: <FolderOpen size={18} />,     label: 'Categories' },
    { to: '/admin/applications',icon: <FileText size={18} />,      label: 'Applications' },
    { to: '/admin/reports',    icon: <BarChart3 size={18} />,      label: 'Reports' },
    { to: '/admin/settings',   icon: <Settings size={18} />,       label: 'Settings' },
  ];

  return (
    <>
      <Navbar />
      <div className="dash-layout">
        <aside className="dash-sidebar">
          <div className="sidebar-user">
            <img
              src={user.photo || `https://ui-avatars.com/api/?name=${user.name}&background=7C3AED&color=fff`}
              alt={user.name}
              className="avatar avatar-md"
            />
            <div>
              <p className="font-semibold text-sm">{user.name}</p>
              <p className="text-xs text-muted">Administrator</p>
            </div>
          </div>
          <nav className="sidebar-nav">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin/dashboard'}
                className="sidebar-link"
                style={{ position: 'relative' }}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className="badge badge-danger"
                    style={{
                      marginLeft: 'auto',
                      fontSize: '0.65rem',
                      padding: '0.2rem 0.5rem',
                      minWidth: 20,
                      justifyContent: 'center',
                      letterSpacing: 0,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="dash-content">
          <Outlet />
        </div>
      </div>
    </>
  );
}
