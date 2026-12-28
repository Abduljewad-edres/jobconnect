import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isValidEmail } from '../../utils/helpers';
import { adminAPI } from '../../services/api';
import settingsData from '../../data/settings.json';
import './ContactPage.css';

const DEFAULT_CONTACT = {
  heroTitle: 'Contact JobConnect',
  heroSubtitle: "Have a question or need help? We're here for you.",
  email: settingsData.email,
  phone: settingsData.phone,
  address: settingsData.address,
  hours: '',
  faq: settingsData.faq || [],
};

export default function ContactPage() {
  const { addToast } = useApp();
  const [contactInfo, setContactInfo] = useState(DEFAULT_CONTACT);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    adminAPI.getSettings()
      .then(d => {
        const g = d.settings?.general || {};
        const c = d.settings?.contact || {};
        setContactInfo({
          heroTitle: c.heroTitle || DEFAULT_CONTACT.heroTitle,
          heroSubtitle: c.heroSubtitle || DEFAULT_CONTACT.heroSubtitle,
          email: c.email || g.email || DEFAULT_CONTACT.email,
          phone: c.phone || g.phone || DEFAULT_CONTACT.phone,
          address: c.address || g.address || DEFAULT_CONTACT.address,
          hours: c.hours || '',
          faq: Array.isArray(c.faq) && c.faq.length ? c.faq : DEFAULT_CONTACT.faq,
        });
      })
      .catch(() => {});
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!isValidEmail(form.email)) e.email = 'Invalid email';
    if (!form.subject.trim()) e.subject = 'Subject is required';
    if (!form.message.trim()) e.message = 'Message is required';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSent(true);
    addToast('Message sent successfully!', 'success');
  };

  return (
    <div className="contact-page">
      {/* Header */}
      <section className="contact-hero">
        <div className="container">
          <span className="section-label">Get in Touch</span>
          <h1>{contactInfo.heroTitle}</h1>
          <p>{contactInfo.heroSubtitle}</p>
        </div>
      </section>

      <div className="container contact-body">
        {/* Info cards */}
        <div className="contact-info-grid">
          {[
            { icon: <Mail size={22} />, label: 'Email Us', value: contactInfo.email, href: `mailto:${contactInfo.email}` },
            { icon: <Phone size={22} />, label: 'Call Us', value: contactInfo.phone, href: `tel:${contactInfo.phone}` },
            {
              icon: <MapPin size={22} />,
              label: 'Visit Us',
              value: contactInfo.hours ? `${contactInfo.address} · ${contactInfo.hours}` : contactInfo.address,
              href: '#',
            },
          ].map((item, i) => (
            <a key={i} href={item.href} className="contact-info-card card card-hover">
              <div className="contact-info-icon">{item.icon}</div>
              <div>
                <p className="font-semibold">{item.label}</p>
                <p className="text-sm text-secondary">{item.value}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="contact-grid">
          {/* Form */}
          <div className="card">
            <h2>Send a Message</h2>
            {sent ? (
              <div className="alert alert-success" style={{ marginTop: '1rem' }}>
                <Send size={18} />
                <div>
                  <strong>Message sent!</strong>
                  <p className="text-sm">We&apos;ll get back to you within 24 hours.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form" noValidate>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Your name" />
                    {errors.name && <p className="form-error">{errors.name}</p>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input type="email" className="form-input" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="your@email.com" />
                    {errors.email && <p className="form-error">{errors.email}</p>}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject *</label>
                  <input className="form-input" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} placeholder="How can we help?" />
                  {errors.subject && <p className="form-error">{errors.subject}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea className="form-textarea" rows={5} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Tell us more..." />
                  {errors.message && <p className="form-error">{errors.message}</p>}
                </div>
                <button type="submit" className="btn btn-primary btn-lg w-full" style={{ justifyContent: 'center' }}>
                  <Send size={16} /> Send Message
                </button>
              </form>
            )}
          </div>

          {/* FAQ */}
          <div>
            <h2 style={{ marginBottom: '1.25rem' }}>Frequently Asked Questions</h2>
            <div className="faq-list">
              {contactInfo.faq.map((item, i) => (
                <div key={i} className={`faq-item card ${openFaq === i ? 'open' : ''}`}>
                  <button className="faq-question" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                    <span>{item.q}</span>
                    {openFaq === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {openFaq === i && <p className="faq-answer">{item.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
