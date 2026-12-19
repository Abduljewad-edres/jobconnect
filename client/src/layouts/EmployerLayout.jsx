import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Users, Calendar, Building2, PlusCircle, Clock, AlertTriangle } from 'lucide-react';
import Navbar from '../components/Navbar/Navbar';
import { useApp } from '../context/AppContext';
import './DashLayout.css';

const navItems = [
  { to: '/employer/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/employer/jobs',      icon: <Briefcase size={18} />,       label: 'My Jobs' },
  { to: '/employer/jobs/create', icon: <PlusCircle size={18} />,    label: 'Post a Job' },
  { to: '/employer/applicants',  icon: <Users size={18} />,         label: 'Applicants' },
  { to: '/employer/interviews',  icon: <Calendar size={18} />,      label: 'Interviews' },
  { to: '/employer/profile',     icon: <Building2 size={18} />,     label: 'Company Profile' },
];

export default function EmployerLayout() {
  const { user } = useApp();
  if (!user || user.role !== 'employer') return <Navigate to="/login" replace />;

  const isPending = user.status === 'pending';
  const isSuspended = user.status === 'suspended';

  return (
    <>
      <Navbar />
      <div className="dash-layout">
        <aside className="dash-sidebar">
          <div className="sidebar-user">
            <img
              src={user.photo || `https://ui-avatars.com/api/?name=${user.name}&background=0D9488&color=fff`}
              alt={user.name}
              className="avatar avatar-md"
            />
            <div>
              <p className="font-semibold text-sm">{user.name}</p>
              <p className="text-xs text-muted">
                {isPending ? '⏳ Pending Approval' : isSuspended ? '🚫 Suspended' : 'Employer'}
              </p>
            </div>
          </div>
          <nav className="sidebar-nav">
            {navItems.map(item => (
              <NavLink key={item.to} to={item.to} end={item.to === '/employer/dashboard'} className="sidebar-link">
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="dash-content">
          {/* Pending approval banner */}
          {isPending && (
            <div className="status-banner status-banner-warning">
              <Clock size={22} className="status-banner-icon" style={{ color: 'var(--warning)' }} />
              <div>
                <p className="status-banner-title">Your account is pending admin approval</p>
                <p className="status-banner-desc">
                  You can explore the dashboard, but you won't be able to post jobs or access features until an admin approves your account.
                </p>
              </div>
            </div>
          )}

          {/* Suspended banner */}
          {isSuspended && (
            <div className="status-banner status-banner-danger">
              <AlertTriangle size={22} className="status-banner-icon" style={{ color: 'var(--danger)' }} />
              <div>
                <p className="status-banner-title">Your account has been suspended</p>
                <p className="status-banner-desc">Please contact support for assistance.</p>
              </div>
            </div>
          )}

          <Outlet />
        </div>
      </div>
    </>
  );
}
