import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, savedJobsAPI } from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('jc-theme') || 'light');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jc-user')); } catch { return null; }
  });
  const [savedJobs, setSavedJobs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jc-saved')) || []; } catch { return []; }
  });
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('jc-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('jc-saved', JSON.stringify(savedJobs));
  }, [savedJobs]);

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  // ── Auth via API ──
  const register = async ({ name, email, password, role }) => {
    try {
      const data = await authAPI.register({ name, email, password, role });
      // Employers are pending approval — no token issued yet
      if (data.pendingApproval) {
        return { success: true, pendingApproval: true, message: data.message };
      }
      localStorage.setItem('jc-token', data.token);
      localStorage.setItem('jc-user', JSON.stringify(data.user));
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const loginWithCredentials = async ({ email, password }) => {
    try {
      const data = await authAPI.login({ email, password });
      localStorage.setItem('jc-token', data.token);
      localStorage.setItem('jc-user', JSON.stringify(data.user));
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('jc-user');
    localStorage.removeItem('jc-token');
    setSavedJobs([]);
  };

  // ── Saved Jobs — toggle via API when logged in, fallback to local ──
  const toggleSaveJob = async (jobId) => {
    if (user) {
      try {
        const data = await savedJobsAPI.toggle(jobId);
        setSavedJobs(prev =>
          data.saved ? [...prev, jobId] : prev.filter(id => id !== jobId)
        );
      } catch {
        setSavedJobs(prev =>
          prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
        );
      }
    } else {
      setSavedJobs(prev =>
        prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
      );
    }
  };

  const isJobSaved = (jobId) => savedJobs.includes(jobId);

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  return (
    <AppContext.Provider value={{
      theme, toggleTheme,
      user, logout,
      register, loginWithCredentials,
      savedJobs, toggleSaveJob, isJobSaved,
      toasts, addToast,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
