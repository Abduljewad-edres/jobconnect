import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Send, Mail, Phone, MapPin } from 'lucide-react';
import { adminAPI } from '../../services/api';
import BrandLogo from '../BrandLogo/BrandLogo';
import './Footer.css';

const IconFacebook = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);
const IconTwitter = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>
  </svg>
);
const IconLinkedin = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
  </svg>
);

const DEFAULTS = {
  general: {
    siteName: 'JobConnect',
    email: 'hello@jobconnect.et',
    phone: '+251 11 234 5678',
    address: 'Bole Road, Addis Ababa',
  },
  socials: {
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com',
    linkedin: 'https://linkedin.com',
  },
};

export default function Footer() {
  const [general, setGeneral] = useState(DEFAULTS.general);
  const [socials, setSocials] = useState(DEFAULTS.socials);

  useEffect(() => {
    adminAPI.getSettings()
      .then(d => {
        if (d.settings?.general) setGeneral({ ...DEFAULTS.general, ...d.settings.general });
        if (d.settings?.socials) setSocials({ ...DEFAULTS.socials, ...d.settings.socials });
      })
      .catch(() => {}); // silently fall back to defaults
  }, []);

  return (
    <footer className="footer">
      <div className="container footer-grid">
        {/* Brand */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon" aria-hidden="true">
              <BrandLogo size={32} />
            </span>
            <span>Job<strong>Connect</strong></span>
          </Link>
          <p>Ethiopia's smart job portal connecting talented candidates with great companies.</p>
          <div className="footer-social">
            {socials.facebook && <a href={socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><IconFacebook /></a>}
            {socials.twitter && <a href={socials.twitter} target="_blank" rel="noreferrer" aria-label="Twitter"><IconTwitter /></a>}
            {socials.linkedin && <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><IconLinkedin /></a>}
            {socials.instagram && <a href={socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Send size={18} /></a>}
          </div>
        </div>

        {/* For Job Seekers */}
        <div className="footer-col">
          <h4>For Job Seekers</h4>
          <ul>
            <li><Link to="/jobs">Browse Jobs</Link></li>
            <li><Link to="/companies">Top Companies</Link></li>
            <li><Link to="/candidate/resume">Resume Builder</Link></li>
            <li><Link to="/career-resources">Career Resources</Link></li>
            <li><Link to="/candidate/saved-jobs">Saved Jobs</Link></li>
          </ul>
        </div>

        {/* For Employers */}
        <div className="footer-col">
          <h4>For Employers</h4>
          <ul>
            <li><Link to="/employer/jobs/create">Post a Job</Link></li>
            <li><Link to="/employer/dashboard">Employer Dashboard</Link></li>
            <li><Link to="/employer/applicants">Manage Applicants</Link></li>
            <li><Link to="/register">Create Account</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div className="footer-col">
          <h4>Contact Us</h4>
          <ul className="footer-contact">
            {general.email && <li><Mail size={14} /><span>{general.email}</span></li>}
            {general.phone && <li><Phone size={14} /><span>{general.phone}</span></li>}
            {general.address && <li><MapPin size={14} /><span>{general.address}</span></li>}
          </ul>
          <div style={{ marginTop: '1rem' }}>
            <Link to="/about" className="footer-link-sm">About Us</Link>
            <Link to="/contact" className="footer-link-sm">Contact</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {new Date().getFullYear()} {general.siteName}. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
