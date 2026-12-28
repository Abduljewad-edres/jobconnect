import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Building2, Eye, EyeOff, Clock, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isValidEmail } from '../../utils/helpers';
import BrandLogo from '../../components/BrandLogo/BrandLogo';
import './AuthPage.css';

export default function RegisterPage() {
  const { register, addToast } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState('candidate');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [registeredName, setRegisteredName] = useState('');

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors({}); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!isValidEmail(form.email)) e.email = 'Invalid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    const result = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role });
    setLoading(false);

    if (!result.success) {
      setErrors({ general: result.error });
      return;
    }

    // Employer pending approval screen
    if (result.pendingApproval) {
      setRegisteredName(form.name.split(' ')[0]);
      setPendingApproval(true);
      return;
    }

    addToast(`Account created! Welcome, ${form.name.split(' ')[0]}!`, 'success');
    navigate(role === 'employer' ? '/employer/dashboard' : '/candidate/dashboard');
  };

  // ── Pending Approval Screen ──────────────────────────────────────────────
  if (pendingApproval) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          {/* Animated icon */}
          <div style={{
            width: 80, height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
            border: '3px solid #F59E0B',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem',
            animation: 'pulse 2s ease-in-out infinite',
          }}>
            <Clock size={36} style={{ color: '#D97706' }} />
          </div>

          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Almost there, {registeredName}! 🎉
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            Your employer account has been created successfully.<br />
            <strong style={{ color: 'var(--text-primary)' }}>An admin will review and approve your account</strong> before you can log in and start posting jobs.
          </p>

          {/* Steps */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius)',
            padding: '1.25rem',
            marginBottom: '1.75rem',
            textAlign: 'left',
          }}>
            <p style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.875rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              What happens next?
            </p>
            {[
              { icon: <CheckCircle size={16} style={{ color: '#059669' }} />, text: 'Your account is registered and saved' },
              { icon: <Clock size={16} style={{ color: '#D97706' }} />, text: 'Admin will review your registration' },
              { icon: <CheckCircle size={16} style={{ color: '#6B7280' }} />, text: 'You\'ll be able to log in once approved' },
            ].map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                {step.icon}
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{step.text}</span>
              </div>
            ))}
          </div>

          <Link to="/login" className="btn btn-primary w-full btn-lg" style={{ justifyContent: 'center' }}>
            Back to Login
          </Link>
          <p style={{ marginTop: '1rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            Questions? <Link to="/contact" style={{ color: 'var(--primary)' }}>Contact support</Link>
          </p>

          <style>{`
            @keyframes pulse {
              0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(245,158,11,0.3); }
              50% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(245,158,11,0); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  // ── Registration Form ────────────────────────────────────────────────────
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <BrandLogo size={36} />
          <span>Job<strong>Connect</strong></span>
        </Link>

        <h1>Create Your Account</h1>
        <p className="auth-subtitle">Join thousands of professionals on JobConnect</p>

        {/* Role selector */}
        <div className="role-selector">
          <button type="button" className={`role-btn ${role === 'candidate' ? 'active' : ''}`} onClick={() => setRole('candidate')}>
            <User size={20} />
            <span>Job Seeker</span>
            <small>Find great jobs</small>
          </button>
          <button type="button" className={`role-btn ${role === 'employer' ? 'active' : ''}`} onClick={() => setRole('employer')}>
            <Building2 size={20} />
            <span>Employer</span>
            <small>Post jobs &amp; hire</small>
          </button>
        </div>

        {/* Employer notice */}
        {role === 'employer' && (
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: '0.625rem',
            background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
            border: '1px solid #F59E0B', borderRadius: 'var(--radius)',
            padding: '0.875rem 1rem', marginBottom: '1rem',
          }}>
            <Clock size={16} style={{ color: '#D97706', marginTop: 2, flexShrink: 0 }} />
            <p style={{ fontSize: '0.8125rem', color: '#92400E', lineHeight: 1.5 }}>
              <strong>Approval required:</strong> Employer accounts are reviewed by an admin before activation. You'll receive access once approved.
            </p>
          </div>
        )}

        {errors.general && (
          <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your full name" autoComplete="name" />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" className="form-input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="your@email.com" autoComplete="email" />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="pw-input-wrap">
              <input
                type={showPw ? 'text' : 'password'}
                className="form-input"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw(s => !s)} aria-label="Toggle password">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input
              type={showPw ? 'text' : 'password'}
              className="form-input"
              value={form.confirm}
              onChange={e => set('confirm', e.target.value)}
              placeholder="Repeat your password"
              autoComplete="new-password"
            />
            {errors.confirm && <p className="form-error">{errors.confirm}</p>}
          </div>

          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
            {loading ? <span className="spinner spinner-sm" /> : (role === 'employer' ? 'Submit for Approval' : 'Create Account')}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
