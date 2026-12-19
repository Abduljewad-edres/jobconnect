import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Globe, Phone, Mail, Users, Star, Briefcase, ArrowLeft } from 'lucide-react';
import JobCard from '../../components/JobCard/JobCard';
import { companiesAPI, jobsAPI } from '../../services/api';
import { getStars, formatDate } from '../../utils/helpers';
import './CompanyDetailPage.css';

export default function CompanyDetailPage() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      companiesAPI.getById(id),
      jobsAPI.getAll(),
    ]).then(([cData, jData]) => {
      setCompany(cData.company);
      const allJobs = jData.jobs || [];
      setJobs(allJobs.filter(j => String(j.companyId) === String(cData.company._id) && j.active));
    }).catch(() => setCompany(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}><p>Loading...</p></div>;

  if (!company) return (
    <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
      <h2>Company not found</h2>
      <Link to="/companies" className="btn btn-primary" style={{ marginTop: '1rem' }}>Back to Companies</Link>
    </div>
  );

  return (
    <div className="company-detail-page">
      {/* Cover */}
      <div className="company-cover" style={{ backgroundImage: `url(${company.cover})` }}>
        <div className="company-cover-overlay" />
      </div>

      <div className="container company-detail-body">
        <Link to="/companies" className="btn btn-ghost btn-sm back-btn"><ArrowLeft size={16} /> All Companies</Link>

        <div className="company-detail-layout">
          {/* Main */}
          <div className="company-main">
            {/* Header Card */}
            <div className="card company-detail-header">
              <div className="company-header-top">
                <img src={company.logo || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(company.name) + '&background=4F46E5&color=fff&size=80'} alt={company.name} className="company-detail-logo" />
                <div>
                  <h1>{company.name}</h1>
                  <span className="badge badge-secondary">{company.industry}</span>
                </div>
                <div className="company-rating-box">
                  <Star size={18} fill="var(--accent)" color="var(--accent)" />
                  <span className="rating-val">{company.rating}</span>
                  <span className="text-muted text-sm">({company.reviewCount} reviews)</span>
                </div>
              </div>

              <div className="company-meta">
                <span><MapPin size={14} />{company.location}</span>
                <span><Users size={14} />{company.size}</span>
                <span><Globe size={14} /><a href={company.website} target="_blank" rel="noreferrer">{company.website}</a></span>
                <span><Mail size={14} />{company.email}</span>
                <span><Phone size={14} />{company.phone}</span>
              </div>
            </div>

            {/* About */}
            <div className="card">
              <h2>About {company.name}</h2>
              <p>{company.about}</p>
              <p style={{ marginTop: '0.75rem' }}>{company.description}</p>

              <h3>Benefits</h3>
              <div className="benefits-list">
                {(company.benefits || []).map(b => <span key={b} className="badge badge-success">{b}</span>)}
              </div>

              {company.culture && (
                <>
                  <h3>Company Culture</h3>
                  <p>{company.culture}</p>
                </>
              )}
            </div>

            {/* Open Positions */}
            <div>
              <h2 className="section-subtitle">Open Positions ({jobs.length})</h2>
              {jobs.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <Briefcase size={36} className="empty-state-icon" />
                  <p>No open positions at the moment.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {jobs.map(j => <JobCard key={j._id} job={j} />)}
                </div>
              )}
            </div>

            {/* Reviews */}
            <div>
              <h2 className="section-subtitle">Employee Reviews</h2>
              <p className="text-muted">Reviews coming soon.</p>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="company-sidebar">
            <div className="card">
              <h3>Quick Facts</h3>
              <dl className="company-facts">
                <div><dt>Industry</dt><dd>{company.industry}</dd></div>
                <div><dt>Company Size</dt><dd>{company.size}</dd></div>
                <div><dt>Location</dt><dd>{company.location}</dd></div>
                <div><dt>Open Jobs</dt><dd>{company.openJobs}</dd></div>
                <div><dt>Rating</dt><dd>⭐ {company.rating}/5</dd></div>
              </dl>
            </div>
            <Link to={`/jobs?company=${company.name}`} className="btn btn-primary w-full" style={{ justifyContent: 'center' }}>
              View All {company.openJobs || jobs.length} Jobs
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
