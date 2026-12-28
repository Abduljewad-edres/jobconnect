import { useState, useEffect } from 'react';
import { RefreshCw, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminAPI } from '../../services/api';
import settingsData from '../../data/settings.json';

const SOCIALS = ['facebook', 'twitter', 'linkedin', 'instagram'];

const DEFAULT_GENERAL = {
  siteName: settingsData.siteName || 'JobConnect',
  tagline: 'Find Your Dream Job in Ethiopia',
  email: settingsData.email || 'hello@jobconnect.et',
  phone: settingsData.phone || '+251 11 234 5678',
  address: settingsData.address || 'Bole Road, Addis Ababa, Ethiopia',
};

const DEFAULT_CONTACT = {
  heroTitle: 'Contact JobConnect',
  heroSubtitle: "Have a question or need help? We're here for you.",
  hours: '',
  faq: settingsData.faq || [],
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
  const [contact, setContact] = useState(DEFAULT_CONTACT);
  const [socials, setSocials] = useState(DEFAULT_SOCIALS);

  useEffect(() => {
    adminAPI.getSettings()
      .then(d => {
        if (d.settings?.general) setGeneral({ ...DEFAULT_GENERAL, ...d.settings.general });
        if (d.settings?.contact) {
          setContact({
            ...DEFAULT_CONTACT,
            ...d.settings.contact,
            faq: Array.isArray(d.settings.contact.faq) && d.settings.contact.faq.length
              ? d.settings.contact.faq
              : DEFAULT_CONTACT.faq,
          });
        }
        if (d.settings?.socials) setSocials({ ...DEFAULT_SOCIALS, ...d.settings.socials });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateFaq = (index, field, value) => {
    setContact(prev => ({
      ...prev,
      faq: prev.faq.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
  };

  const addFaq = () => {
    setContact(prev => ({
      ...prev,
      faq: [...prev.faq, { q: '', a: '' }],
    }));
  };

  const removeFaq = (index) => {
    setContact(prev => ({
      ...prev,
      faq: prev.faq.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedFaq = contact.faq.filter(item => item.q.trim() && item.a.trim());
      await adminAPI.saveSettings({
        general,
        contact: {
          ...contact,
          email: general.email,
          phone: general.phone,
          address: general.address,
          faq: cleanedFaq,
        },
        socials,
      });
      setContact(prev => ({ ...prev, faq: cleanedFaq }));
      addToast('Settings & Contact information saved successfully!', 'success');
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
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Manage site-wide details, Contact page information, FAQs, and social links
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '720px' }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '0.35rem' }}>General &amp; Contact Details</h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Email, phone, and address appear on both the public Contact page and the footer.
          </p>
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
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Contact Page Content &amp; FAQs</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="responsive-grid-2">
              <div className="form-group">
                <label className="form-label">Page Heading</label>
                <input
                  className="form-input"
                  value={contact.heroTitle}
                  onChange={e => setContact(p => ({ ...p, heroTitle: e.target.value }))}
                  placeholder="Contact JobConnect"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Office Hours (optional)</label>
                <input
                  className="form-input"
                  value={contact.hours}
                  onChange={e => setContact(p => ({ ...p, hours: e.target.value }))}
                  placeholder="e.g. Mon–Fri, 8:30 AM – 5:30 PM"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Page Subtitle</label>
              <input
                className="form-input"
                value={contact.heroSubtitle}
                onChange={e => setContact(p => ({ ...p, heroSubtitle: e.target.value }))}
                placeholder="Have a question or need help? We're here for you."
              />
            </div>

            <div style={{ marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <label className="form-label" style={{ margin: 0 }}>Frequently Asked Questions</label>
                <button type="button" className="btn btn-outline btn-sm" onClick={addFaq}>
                  <Plus size={14} /> Add FAQ
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {contact.faq.map((item, idx) => (
                  <div key={idx} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '0.875rem', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        className="form-input"
                        value={item.q}
                        onChange={e => updateFaq(idx, 'q', e.target.value)}
                        placeholder={`Question #${idx + 1}`}
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeFaq(idx)}
                        title="Remove FAQ"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <textarea
                      className="form-textarea"
                      rows={2}
                      style={{ minHeight: '72px' }}
                      value={item.a}
                      onChange={e => updateFaq(idx, 'a', e.target.value)}
                      placeholder="Answer..."
                    />
                  </div>
                ))}
              </div>
            </div>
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
