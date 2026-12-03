import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Bookmark, User, FileText, Bell, Calendar } from 'lucide-react';
import Navbar from '../components/Navbar/Navbar';
import { useApp } from '../context/AppContext';
import './DashLayout.css';

const navItems = [
  { to: '/candidate/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/candidate/applications', icon: <Briefcase size={18} />, label: 'Applications' },
  { to: '/candidate/saved-jobs', icon: <Bookmark size={18} />, label: 'Saved Jobs' },
  { to: '/candidate/resume', icon: <FileText size={18} />, label: 'Resume Builder' },
  { to: '/candidate/profile', icon: <User size={18} />, label: 'My Profile' },
  { to: '/candidate/notifications', icon: <Bell size={18} />, label: 'Notifications' },
];

export default function CandidateLayout() {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <Navbar />
      <div className="dash-layout">
        <aside className="dash-sidebar">
          <div className="sidebar-user">
            <img
              src={user.photo || `https://ui-avatars.com/api/?name=${user.name}&background=4F46E5&color=fff`}
              alt={user.name}
              className="avatar avatar-md"
            />
            <div>
              <p className="font-semibold text-sm">{user.name}</p>
              <p className="text-xs text-muted">{user.title || 'Job Seeker'}</p>
            </div>
          </div>
          <nav className="sidebar-nav">
            {navItems.map(item => (
              <NavLink key={item.to} to={item.to} className="sidebar-link">
                {item.icon}
                <span>{item.label}</span>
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
