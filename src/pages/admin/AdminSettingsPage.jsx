import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminAPI } from '../../services/api';

const SOCIALS = ['facebook', 'twitter', 'linkedin', 'instagram'];

const DEFAULT_GENERAL = {
  siteName: 'JobConnect',
  tagline: 'Find Your Dream Job in Ethiopia',
  email: 'support@jobconnect.et',
  phone: '+251 11 000 0000',
  address: 'Addis Ababa, Ethiopia',
};

const DEFAULT_SOCIALS = {
  facebook: 'https://facebook.com/jobconnect',
  twitter: 'https://twitter.com/jobconnect',
  linkedin: 'https://linkedin.com/company/jobconnect',
  instagram: 'https://instagram.com/jobconnect',
};

export default function AdminSettingsPage() {
  const { addToast } = useApp();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [general, setGeneral] = useState(DEFAULT_GENERAL);
  const [socials, setSocials] = useState(DEFAULT_SOCIALS);

  useEffect(() => {
    adminAPI.getSettings()
      .then(d => {
        if (d.settings?.general) setGeneral({ ...DEFAULT_GENERAL, ...d.settings.general });
        if (d.settings?.socials) setSocials({ ...DEFAULT_SOCIALS, ...d.settings.socials });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminAPI.saveSettings({ general, socials });
      addToast('Settings saved successfully!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-muted)' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Platform Settings</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Manage site-wide configuration</p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '640px' }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>General Settings</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              ['siteName', 'Site Name'],
              ['tagline', 'Tagline'],
              ['email', 'Contact Email'],
              ['phone', 'Contact Phone'],
              ['address', 'Office Address'],
            ].map(([k, label]) => (
              <div key={k} className="form-group">
                <label className="form-label">{label}</label>
                <input className="form-input" value={general[k]} onChange={e => setGeneral(p => ({ ...p, [k]: e.target.value }))} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Social Media</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            {SOCIALS.map(platform => (
              <div key={platform} className="form-group">
                <label className="form-label" style={{ textTransform: 'capitalize' }}>{platform}</label>
                <input className="form-input" value={socials[platform]} onChange={e => setSocials(p => ({ ...p, [platform]: e.target.value }))} placeholder={'https://' + platform + '.com/yourpage'} />
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ alignSelf: 'flex-start' }} disabled={saving}>
          {saving ? <><span className="spinner spinner-sm" /> Saving...</> : 'Save Settings'}
        </button>
      </form>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
