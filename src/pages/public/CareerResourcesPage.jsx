import { Link } from 'react-router-dom';
import { BookOpen, Clock, ArrowRight, FileText, MessageSquare, Lightbulb } from 'lucide-react';
import articlesData from '../../data/articles.json';
import './CareerResourcesPage.css';

const RESOURCES = [
  { icon: <FileText size={28} />, title: 'CV Templates', desc: 'Professional CV templates tailored for the Ethiopian job market', color: 'primary' },
  { icon: <MessageSquare size={28} />, title: 'Cover Letter Templates', desc: 'Compelling cover letter examples for every industry', color: 'teal' },
  { icon: <Lightbulb size={28} />, title: 'Interview Tips', desc: 'Expert advice to help you ace your next job interview', color: 'warning' },
  { icon: <BookOpen size={28} />, title: 'Career Guides', desc: 'In-depth guides to help you plan and grow your career', color: 'success' },
];

const CATEGORY_COLORS = {
  'Career Tips': 'badge-primary',
  'Interview Tips': 'badge-teal',
  'Tech Careers': 'badge-warning',
  'Job Search': 'badge-success',
};

export default function CareerResourcesPage() {
  return (
    <div className="career-resources-page">
      {/* Header */}
      <section className="resources-hero">
        <div className="container">
          <span className="section-label">Level Up Your Career</span>
          <h1>Career Resources</h1>
          <p>Expert advice, templates, and guides to help you land your dream job in Ethiopia.</p>
        </div>
      </section>

      {/* Resource cards */}
      <section className="section-sm">
        <div className="container">
          <div className="resources-grid">
            {RESOURCES.map((r, i) => (
              <div key={i} className={`resource-card card card-hover resource-${r.color}`}>
                <div className="resource-icon">{r.icon}</div>
                <h3>{r.title}</h3>
                <p>{r.desc}</p>
                <span className="resource-link">Explore <ArrowRight size={14} /></span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Articles */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-label">Read & Learn</span>
            <h2>Career Articles</h2>
            <p>Practical tips and insights from career experts</p>
          </div>
          <div className="articles-grid">
            {articlesData.map(article => (
              <article key={article.id} className="article-card card card-hover">
                <img src={article.cover} alt={article.title} className="article-img" />
                <div className="article-body">
                  <div className="article-meta">
                    <span className={`badge ${CATEGORY_COLORS[article.category] || 'badge-secondary'}`}>{article.category}</span>
                    <span className="article-read-time"><Clock size={12} /> {article.readTime}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.excerpt}</p>
                  <div className="article-footer">
                    <span className="text-muted text-sm">{article.date}</span>
                    <Link to={`/articles/${article.slug}`} className="article-read-link">
                      Read More <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="resources-cta">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Ready to Build Your Resume?</h2>
          <p>Use our free Resume Builder to create a professional CV in minutes.</p>
          <Link to="/candidate/resume" className="btn btn-primary btn-xl" style={{ marginTop: '1.5rem' }}>
            <FileText size={18} /> Start Building Your CV
          </Link>
        </div>
      </section>
    </div>
  );
}
