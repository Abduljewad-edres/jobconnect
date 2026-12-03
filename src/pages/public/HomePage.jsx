import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Users, Briefcase, Building2, TrendingUp, Star, ChevronRight } from 'lucide-react';
import SearchBar from '../../components/SearchBar/SearchBar';
import JobCard from '../../components/JobCard/JobCard';
import CompanyCard from '../../components/CompanyCard/CompanyCard';
import { jobsAPI, companiesAPI, categoriesAPI } from '../../services/api';
import categoriesData from '../../data/categories.json';
import testimonialsData from '../../data/testimonials.json';
import settingsData from '../../data/settings.json';
import './HomePage.css';

// Icon mapping: icon name → emoji (used for the category cards on the homepage)
const CATEGORY_ICONS = {
  Monitor: '💻', Settings: '⚙️', DollarSign: '💰', Heart: '🏥',
  BookOpen: '📚', TrendingUp: '📈', ShoppingBag: '🛍️', Leaf: '🌿',
  Coffee: '☕', Briefcase: '💼',
};

// Build a name→emoji map from the static JSON so we can reuse icons for DB categories
const NAME_ICON_MAP = {};
categoriesData.forEach(c => { NAME_ICON_MAP[c.name] = CATEGORY_ICONS[c.icon] || '💼'; });

export default function HomePage() {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [topCompanies, setTopCompanies] = useState([]);
  const [categoryCards, setCategoryCards] = useState(
    // Start with the static JSON so the page renders instantly
    categoriesData.map(cat => ({ name: cat.name, jobCount: cat.jobCount, icon: NAME_ICON_MAP[cat.name] || '💼' }))
  );
  const { stats } = settingsData;

  useEffect(() => {
    jobsAPI.getAll({ featured: 'true', limit: 6 }).then(d => setFeaturedJobs(d.jobs || [])).catch(() => {});
    companiesAPI.getAll().then(d => setTopCompanies((d.companies || []).slice(0, 6))).catch(() => {});
    // Fetch live categories from the server (includes admin-created ones)
    categoriesAPI.getAll()
      .then(d => {
        if (d.categories?.length) {
          setCategoryCards(d.categories.map(cat => ({
            name: cat.name,
            jobCount: cat.jobCount || 0,
            icon: NAME_ICON_MAP[cat.name] || '💼',
          })));
        }
      })
      .catch(() => {}); // keep static fallback
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <span className="hero-label">🇪🇹 Ethiopia's #1 Job Portal</span>
            <h1>Find Your Dream Job <br />in <span className="hero-highlight">Ethiopia</span></h1>
            <p>Connect with top companies, discover thousands of opportunities, and take the next step in your career — all in one place.</p>
            <SearchBar />
            <div className="hero-tags">
              <span>Popular:</span>
              {['React Developer', 'Accountant', 'Nurse', 'Teacher', 'Sales Rep'].map(tag => (
                <Link key={tag} to={`/jobs?search=${tag}`} className="hero-tag">{tag}</Link>
              ))}
            </div>
          </div>
        </div>
        <div className="hero-bg-shapes">
          <div className="shape shape-1" />
          <div className="shape shape-2" />
          <div className="shape shape-3" />
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container stats-grid">
          {[
            { icon: <Briefcase size={24} />, value: stats.totalJobs.toLocaleString() + '+', label: 'Active Jobs' },
            { icon: <Building2 size={24} />, value: stats.totalCompanies.toLocaleString() + '+', label: 'Companies' },
            { icon: <Users size={24} />, value: stats.totalCandidates.toLocaleString() + '+', label: 'Job Seekers' },
            { icon: <TrendingUp size={24} />, value: stats.successfulHires.toLocaleString() + '+', label: 'Successful Hires' },
          ].map((s, i) => (
            <div key={i} className="stat-item">
              <div className="stat-item-icon">{s.icon}</div>
              <div className="stat-item-value">{s.value}</div>
              <div className="stat-item-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Explore by Field</span>
            <h2>Popular Job Categories</h2>
            <p>Find roles across all major industries in Ethiopia</p>
          </div>
          <div className="categories-grid">
            {categoryCards.map((cat, i) => (
              <Link key={cat.name + i} to={`/jobs?category=${encodeURIComponent(cat.name)}`} className="category-card">
                <div className="category-icon">{cat.icon}</div>
                <h3>{cat.name}</h3>
                <span>{cat.jobCount} jobs</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header-flex">
            <div>
              <span className="section-label">Hand-picked for you</span>
              <h2>Featured Jobs</h2>
            </div>
            <Link to="/jobs" className="btn btn-outline btn-sm">View All Jobs <ArrowRight size={14} /></Link>
          </div>
          <div className="jobs-grid">
            {featuredJobs.map(job => <JobCard key={job._id || job.id} job={job} />)}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Simple Steps</span>
            <h2>How JobConnect Works</h2>
            <p>Get hired in 3 simple steps</p>
          </div>
          <div className="how-grid">
            {[
              { step: '01', title: 'Create Your Profile', desc: 'Sign up and build your professional profile with your experience, skills and resume.' },
              { step: '02', title: 'Discover Opportunities', desc: 'Search and filter thousands of jobs that match your skills, location and salary expectations.' },
              { step: '03', title: 'Apply & Get Hired', desc: 'Submit tailored applications and track your progress from one central dashboard.' },
            ].map(s => (
              <div key={s.step} className="how-card">
                <div className="how-step">{s.step}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Companies */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header-flex">
            <div>
              <span className="section-label">Hiring Now</span>
              <h2>Top Companies</h2>
            </div>
            <Link to="/companies" className="btn btn-outline btn-sm">All Companies <ArrowRight size={14} /></Link>
          </div>
          <div className="companies-grid">
            {topCompanies.map(c => <CompanyCard key={c._id || c.id} company={c} />)}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Success Stories</span>
            <h2>What Our Users Say</h2>
          </div>
          <div className="testimonials-grid">
            {testimonialsData.map(t => (
              <div key={t.id} className="testimonial-card card">
                <div className="stars">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} size={14} className={i < t.rating ? 'star-filled' : 'star-empty'} fill={i < t.rating ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <p className="testimonial-quote">"{t.quote}"</p>
                <div className="testimonial-author">
                  <img src={t.photo} alt={t.name} className="avatar avatar-sm" />
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted">{t.title} · {t.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container cta-inner">
          <div>
            <h2>Ready to Take the Next Step?</h2>
            <p>Join thousands of Ethiopians who found their perfect job through JobConnect.</p>
          </div>
          <div className="cta-actions">
            <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
            <Link to="/employer/jobs/create" className="btn btn-outline btn-lg" style={{ borderColor: 'white', color: 'white' }}>Post a Job</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
