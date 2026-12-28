import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Moon, Sun, Bell, ChevronDown, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import BrandLogo from '../BrandLogo/BrandLogo';
import './Navbar.css';

export default function Navbar() {
  const { theme, toggleTheme, user, logout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'employer') return '/employer/dashboard';
    return '/candidate/dashboard';
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-icon" aria-hidden="true">
            <BrandLogo size={34} />
          </span>
          <span>Job<strong>Connect</strong></span>
        </Link>

        {/* Desktop Nav */}
        <ul className="navbar-links">
          <li><NavLink to="/jobs">Find Jobs</NavLink></li>
          <li><NavLink to="/companies">Companies</NavLink></li>
          <li><NavLink to="/career-resources">Resources</NavLink></li>
          <li><NavLink to="/about">About</NavLink></li>
          <li><NavLink to="/contact">Contact</NavLink></li>
        </ul>

        {/* Actions */}
        <div className="navbar-actions">
          <button className="btn-icon theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="user-menu-wrap relative">
              <button className="user-menu-btn" onClick={() => setUserMenuOpen(o => !o)}>
                <img
                  src={user.photo || `https://ui-avatars.com/api/?name=${user.name}&background=4F46E5&color=fff&size=32`}
                  alt={user.name}
                  className="avatar avatar-sm"
                />
                <span className="user-name">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} />
              </button>
              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-header">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-xs text-muted">{user.email}</p>
                  </div>
                  <hr className="divider" style={{ margin: '0.5rem 0' }} />
                  <Link to={getDashboardLink()} className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <Link to="/candidate/profile" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                    <User size={15} /> My Profile
                  </Link>
                  <Link to="/candidate/notifications" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                    <Bell size={15} /> Notifications
                  </Link>
                  <hr className="divider" style={{ margin: '0.5rem 0' }} />
                  <button className="dropdown-item text-danger" onClick={handleLogout}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-btns">
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}

          <button className="hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <NavLink to="/jobs" onClick={() => setMenuOpen(false)}>Find Jobs</NavLink>
          <NavLink to="/companies" onClick={() => setMenuOpen(false)}>Companies</NavLink>
          <NavLink to="/career-resources" onClick={() => setMenuOpen(false)}>Resources</NavLink>
          <NavLink to="/about" onClick={() => setMenuOpen(false)}>About</NavLink>
          <NavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</NavLink>
          {!user && (
            <div className="mobile-auth">
              <Link to="/login" className="btn btn-ghost w-full" onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link to="/register" className="btn btn-primary w-full" onClick={() => setMenuOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
