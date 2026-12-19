import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Briefcase, Building2, TrendingUp, Star } from 'lucide-react';
import SearchBar from '../../components/SearchBar/SearchBar';
import JobCard from '../../components/JobCard/JobCard';
import CompanyCard from '../../components/CompanyCard/CompanyCard';
import { jobsAPI, companiesAPI, categoriesAPI } from '../../services/api';
import categoriesData from '../../data/categories.json';
import testimonialsData from '../../data/testimonials.json';
import settingsData from '../../data/settings.json';
import heroPortrait from '../../assets/hero-portrait.jpg';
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

const HERO_SLIDES = [
  {
    headline: ['FIND YOUR', 'NEXT TOP', 'CAREER'],
    ctaText: 'EXPLORE JOBS!',
    to: '/jobs',
  },
  {
    headline: ['HIRE TOP', 'TALENT', 'WITH EASE'],
    ctaText: 'POST A JOB!',
    to: '/employer/jobs/create',
  },
  {
    headline: ['DISCOVER', 'LEADING', 'COMPANIES'],
    ctaText: 'ALL COMPANIES!',
    to: '/companies',
  },
  {
    headline: ['LAUNCH', 'YOUR SMART', 'PROFILE'],
    ctaText: 'JOIN FREE!',
    to: '/register',
  },
];

function BrandMark({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M5 20V8.5C5 6.567 6.567 5 8.5 5H11.5C12.7 5 13.816 5.616 14.455 6.633L21.545 17.867C22.184 18.884 23.3 19.5 24.5 19.5H27.5C29.433 19.5 31 17.933 31 16V8"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 12V19.5C9 21.433 10.567 23 12.5 23H15.5C16.7 23 17.816 22.384 18.455 21.367L25.545 10.133C26.184 9.116 27.3 8.5 28.5 8.5H31.5C33.433 8.5 35 10.067 35 12V20"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.78"
      />
    </svg>
  );
}

export default function HomePage() {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [topCompanies, setTopCompanies] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [categoryCards, setCategoryCards] = useState(
    categoriesData.map(cat => ({ name: cat.name, jobCount: cat.jobCount, icon: NAME_ICON_MAP[cat.name] || '💼' }))
  );
  const { stats } = settingsData;

  useEffect(() => {
    jobsAPI.getAll({ featured: 'true', limit: 6 }).then(d => setFeaturedJobs(d.jobs || [])).catch(() => {});
    companiesAPI.getAll().then(d => setTopCompanies((d.companies || []).slice(0, 6))).catch(() => {});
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
      .catch(() => {});
  }, []);

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-ambient" aria-hidden="true">
          <div className="hero-glow hero-glow--blue" />
          <div className="hero-glow hero-glow--magenta" />
          <div className="hero-glow hero-glow--violet" />
          <div className="hero-grid-overlay" />
        </div>

        <div className="container hero-stage">
          {/* Left Architectural Stat Frame */}
          <aside className="hero-left-frame">
            <div className="hero-frame-top">
              <BrandMark className="hero-emblem" />
              <span className="hero-micro-tag">ETHIOPIA&apos;S #1 PORTAL</span>
              <h2 className="hero-frame-title">
                HIRE TOP
                <br />
                TALENT
                <br />
                WITH EASE
              </h2>
            </div>

            <div className="hero-frame-divider" />

            <div className="hero-frame-metric">
              <div className="hero-metric-number">{stats.totalJobs.toLocaleString()}+</div>
              <p className="hero-metric-sub">
                ACTIVE JOBS
                <br />
                UPDATED DAILY
              </p>
            </div>

            <div className="hero-frame-divider" />

            <div className="hero-frame-trust">
              <div className="hero-avatar-stack">
                {testimonialsData.slice(0, 4).map(t => (
                  <img key={t.id} src={t.photo} alt={t.name} className="hero-stack-avatar" />
                ))}
              </div>
              <p className="hero-trust-title">{stats.totalCandidates.toLocaleString()}+ SEEKERS</p>
              <p className="hero-trust-sub">ACROSS ETHIOPIA</p>
              <p className="hero-trust-caption">CONNECTING WITH {stats.totalCompanies}+ COMPANIES</p>
              <div className="hero-rating-row">
                <Star size={14} fill="#FBBF24" color="#FBBF24" />
                <span className="hero-rating-score">4.9</span>
                <span className="hero-rating-label">RATING</span>
              </div>
            </div>
          </aside>

          {/* Center Focal Stage */}
          <div className="hero-center-stage">
            <div className="hero-brand-lockup">
              <div className="hero-brand-wordmark">
                <span>JOB</span>
                <BrandMark className="hero-wordmark-icon" />
                <span>CONNECT</span>
              </div>
              <span className="hero-brand-domain">JOBCONNECT.ET</span>
            </div>

            <div className="hero-portrait-wrap">
              <img
                src={heroPortrait}
                alt="Ethiopian career talent portrait"
                className="hero-portrait-img"
              />
              <div className="hero-portrait-fade" aria-hidden="true" />
            </div>

            <div className="hero-swatches" aria-hidden="true">
              <span className="swatch swatch-dark" />
              <span className="swatch swatch-violet" />
              <span className="swatch swatch-magenta" />
              <span className="swatch swatch-blue" />
            </div>

            <h1 className="hero-center-headline">
              FIND YOUR DREAM JOB IN <span className="hero-highlight">ETHIOPIA</span>
            </h1>

            <p className="hero-center-subtitle">
              OPTIMIZING RECRUITMENT &amp; CAREER DISCOVERY ACROSS TOP COMPANIES
            </p>

            <div className="hero-search-wrap">
              <SearchBar />
              <div className="hero-tags">
                <span>Popular:</span>
                {['React Developer', 'Accountant', 'Nurse', 'Teacher', 'Sales Rep'].map(tag => (
                  <Link key={tag} to={`/jobs?search=${tag}`} className="hero-tag">{tag}</Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Story Showcase Card */}
          <aside className="hero-right-column">
            <div className="hero-meta-row">
              <span>CAREER</span>
              <span>JOBCONNECT</span>
            </div>

            <div className="hero-story-card">
              <div className="hero-story-bars" role="tablist" aria-label="Featured career highlights">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.ctaText}
                    type="button"
                    role="tab"
                    aria-selected={activeSlide === idx}
                    aria-label={slide.headline.join(' ')}
                    className={`hero-story-bar ${activeSlide === idx ? 'is-active' : ''}`}
                    onClick={() => setActiveSlide(idx)}
                  />
                ))}
              </div>

              <div className="hero-story-silhouette" aria-hidden="true">
                <svg viewBox="0 0 260 360" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M210 360C210 360 228 292 212 246C201 215 173 206 169 182C167 170 183 158 188 140C196 112 190 74 166 54C144 36 105 38 86 64C71 84 74 111 66 126C60 137 51 143 53 150C55 156 64 159 64 164C64 170 59 173 61 178C63 182 67 183 67 188C67 195 66 204 75 208C86 213 102 211 107 222C112 234 94 252 72 269C42 292 28 360 28 360H210Z"
                    fill="#040511"
                    fillOpacity="0.92"
                  />
                </svg>
              </div>

              <div className="hero-story-body">
                <BrandMark className="hero-story-emblem" />

                <div className="hero-story-copy">
                  <h3>
                    {currentSlide.headline.map(line => (
                      <span key={line} className="hero-story-line">{line}</span>
                    ))}
                  </h3>
                </div>

                <div className="hero-story-actions">
                  <Link to={currentSlide.to} className="hero-story-link">
                    {currentSlide.ctaText}
                  </Link>
                  <Link
                    to={currentSlide.to}
                    className="hero-story-circle-btn"
                    aria-label={currentSlide.ctaText}
                  >
                    <ArrowRight size={20} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="hero-meta-row hero-meta-row--bottom">
              <span>2026</span>
              <span>JOBCONNECT</span>
            </div>
          </aside>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container stats-grid">
          {[
            { icon: <Briefcase size={22} />, value: stats.totalJobs.toLocaleString() + '+', label: 'Active Jobs' },
            { icon: <Building2 size={22} />, value: stats.totalCompanies.toLocaleString() + '+', label: 'Companies' },
            { icon: <Users size={22} />, value: stats.totalCandidates.toLocaleString() + '+', label: 'Job Seekers' },
            { icon: <TrendingUp size={22} />, value: stats.successfulHires.toLocaleString() + '+', label: 'Successful Hires' },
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
      <section className="section home-section home-section--deep">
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
      <section className="section home-section home-section--elevated">
        <div className="container">
          <div className="section-header-flex">
            <div>
              <span className="section-label">Hand-picked for you</span>
              <h2>Featured Jobs</h2>
            </div>
            <Link to="/jobs" className="btn btn-outline btn-sm home-outline-btn">
              View All Jobs <ArrowRight size={14} />
            </Link>
          </div>
          <div className="jobs-grid">
            {featuredJobs.map(job => <JobCard key={job._id || job.id} job={job} />)}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section home-section home-section--deep">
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
      <section className="section home-section home-section--elevated">
        <div className="container">
          <div className="section-header-flex">
            <div>
              <span className="section-label">Hiring Now</span>
              <h2>Top Companies</h2>
            </div>
            <Link to="/companies" className="btn btn-outline btn-sm home-outline-btn">
              All Companies <ArrowRight size={14} />
            </Link>
          </div>
          <div className="companies-grid">
            {topCompanies.map(c => <CompanyCard key={c._id || c.id} company={c} />)}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section home-section home-section--deep">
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
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="testimonial-author">
                  <img src={t.photo} alt={t.name} className="avatar avatar-sm" />
                  <div>
                    <p className="font-semibold text-sm testimonial-name">{t.name}</p>
                    <p className="text-xs testimonial-role">{t.title} · {t.company}</p>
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
          <div className="cta-copy">
            <span className="section-label">Start Today</span>
            <h2>Ready to Take the Next Step?</h2>
            <p>Join thousands of Ethiopians who found their perfect job through JobConnect.</p>
          </div>
          <div className="cta-actions">
            <Link to="/register" className="btn btn-lg cta-primary-btn">Get Started Free</Link>
            <Link to="/employer/jobs/create" className="btn btn-outline btn-lg cta-secondary-btn">Post a Job</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
