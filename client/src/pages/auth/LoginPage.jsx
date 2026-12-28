import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isValidEmail } from '../../utils/helpers';
import BrandLogo from '../../components/BrandLogo/BrandLogo';
import './AuthPage.css';

export default function LoginPage() {
  const { loginWithCredentials, addToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectParam = new URLSearchParams(location.search).get('redirect');
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!isValidEmail(form.email)) e.email = 'Invalid email address';
    if (!form.password) e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    const result = await loginWithCredentials({ email: form.email, password: form.password });
    setLoading(false);

    if (!result.success) {
      setErrors({ general: result.error });
      return;
    }

    addToast(`Welcome back, ${result.user.name.split(' ')[0]}!`, 'success');
    // If there's a redirect param (e.g. came from a job page), use it
    if (redirectParam) { navigate(redirectParam); return; }
    const redirect =
      result.user.role === 'admin' ? '/admin/dashboard' :
      result.user.role === 'employer' ? '/employer/dashboard' :
      '/candidate/dashboard';
    navigate(redirect);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <BrandLogo size={36} />
          <span>Job<strong>Connect</strong></span>
        </Link>

        <h1>Welcome Back</h1>
        <p className="auth-subtitle">Sign in to your JobConnect account</p>

        {errors.general && (
          <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={e => { setForm(p => ({ ...p, email: e.target.value })); setErrors({}); }}
              placeholder="your@email.com"
              autoComplete="email"
            />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="pw-input-wrap">
              <input
                type={showPw ? 'text' : 'password'}
                className="form-input"
                value={form.password}
                onChange={e => { setForm(p => ({ ...p, password: e.target.value })); setErrors({}); }}
                placeholder="Your password"
                autoComplete="current-password"
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw(s => !s)} aria-label="Toggle password">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>

          <div className="auth-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={e => setForm(p => ({ ...p, remember: e.target.checked }))}
              />
              Remember me
            </label>
            <span className="text-sm text-muted" style={{ cursor: 'default' }}>Forgot password?</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full btn-lg"
            disabled={loading}
            style={{ justifyContent: 'center', marginTop: '0.5rem' }}
          >
            {loading ? <span className="spinner spinner-sm" /> : <><LogIn size={16} /> Sign In</>}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create one free</Link>
        </p>
      </div>
    </div>
  );
}
