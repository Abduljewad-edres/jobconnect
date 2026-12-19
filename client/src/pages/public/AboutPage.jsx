import { Users, Target, Eye, Heart, CheckCircle, Briefcase, Building2, TrendingUp } from 'lucide-react';
import settingsData from '../../data/settings.json';
import './AboutPage.css';

const team = [
  { name: 'Abreham Tadesse', role: 'CEO & Co-Founder', photo: 'https://ui-avatars.com/api/?name=Abreham+Tadesse&background=4F46E5&color=fff&size=80' },
  { name: 'Selamawit Girma', role: 'CTO', photo: 'https://ui-avatars.com/api/?name=Selamawit+Girma&background=0D9488&color=fff&size=80' },
  { name: 'Yonas Bekele', role: 'Head of Product', photo: 'https://ui-avatars.com/api/?name=Yonas+Bekele&background=7C3AED&color=fff&size=80' },
  { name: 'Hana Alemu', role: 'Head of Marketing', photo: 'https://ui-avatars.com/api/?name=Hana+Alemu&background=F59E0B&color=fff&size=80' },
];

const values = [
  { icon: <Heart size={24} />, title: 'People First', desc: 'We put job seekers and employers at the center of everything we build.' },
  { icon: <CheckCircle size={24} />, title: 'Transparency', desc: 'Honest, clear information so candidates and companies can make great decisions.' },
  { icon: <TrendingUp size={24} />, title: 'Growth', desc: 'We are committed to advancing careers and growing Ethiopia\'s workforce.' },
  { icon: <Users size={24} />, title: 'Inclusion', desc: 'Equal opportunities for every Ethiopian, regardless of background.' },
];

export default function AboutPage() {
  const { stats } = settingsData;
  return (
    <div className="about-page">
      {/* Hero */}
      <section className="about-hero">
        <div className="container">
          <span className="section-label">Our Story</span>
          <h1>Connecting Ethiopia's Talent <br />with Great Opportunities</h1>
          <p>JobConnect was founded with one mission — to make the job search process faster, fairer, and more accessible for every Ethiopian.</p>
        </div>
      </section>

      {/* Stats */}
      <section className="section-sm">
        <div className="container about-stats">
          {[
            { icon: <Briefcase size={28} />, value: stats.totalJobs.toLocaleString() + '+', label: 'Jobs Posted' },
            { icon: <Building2 size={28} />, value: stats.totalCompanies.toLocaleString() + '+', label: 'Partner Companies' },
            { icon: <Users size={28} />, value: stats.totalCandidates.toLocaleString() + '+', label: 'Registered Candidates' },
            { icon: <TrendingUp size={28} />, value: stats.successfulHires.toLocaleString() + '+', label: 'Successful Hires' },
          ].map((s, i) => (
            <div key={i} className="about-stat-card card">
              <div className="about-stat-icon">{s.icon}</div>
              <div className="about-stat-value">{s.value}</div>
              <div className="about-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container mv-grid">
          <div className="card mv-card">
            <div className="mv-icon"><Target size={32} /></div>
            <h2>Our Mission</h2>
            <p>To bridge the gap between talented job seekers and outstanding employers in Ethiopia, by providing a modern, accessible and intelligent recruitment platform that creates real economic opportunity.</p>
          </div>
          <div className="card mv-card">
            <div className="mv-icon vision"><Eye size={32} /></div>
            <h2>Our Vision</h2>
            <p>To become the leading job marketplace across East Africa — empowering millions of professionals to find meaningful work and helping businesses build exceptional teams.</p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">What We Stand For</span>
            <h2>Our Core Values</h2>
          </div>
          <div className="values-grid">
            {values.map((v, i) => (
              <div key={i} className="value-card card card-hover">
                <div className="value-icon">{v.icon}</div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-label">The People Behind JobConnect</span>
            <h2>Meet the Team</h2>
          </div>
          <div className="team-grid">
            {team.map((m, i) => (
              <div key={i} className="team-card card card-hover">
                <img src={m.photo} alt={m.name} className="avatar avatar-2xl" style={{ margin: '0 auto' }} />
                <h3>{m.name}</h3>
                <p>{m.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
