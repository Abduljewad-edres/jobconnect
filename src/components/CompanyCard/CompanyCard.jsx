import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Star } from 'lucide-react';
import './CompanyCard.css';

export default function CompanyCard({ company }) {
  const logoSrc = company.logo ||
    'https://ui-avatars.com/api/?name=' + encodeURIComponent(company.name || 'C') + '&background=4F46E5&color=fff&size=80';

  return (
    <Link to={`/companies/${company._id || company.id}`} className="company-card card card-hover">
      <div className="company-card-header">
        <img src={logoSrc} alt={company.name} className="company-card-logo" />
        <div>
          <h3 className="company-card-name">{company.name}</h3>
          <span className="badge badge-secondary">{company.industry}</span>
        </div>
      </div>
      <div className="company-card-info">
        <span><MapPin size={13} />{company.location}</span>
        {company.size && <span><Briefcase size={13} />{company.size}</span>}
      </div>
      <div className="company-card-footer">
        <div className="company-rating">
          <Star size={14} className="star-filled" />
          <span>{company.rating || '—'}</span>
          <span className="text-muted">({company.reviewCount || 0} reviews)</span>
        </div>
        <span className="open-jobs">{company.openJobs || 0} open jobs</span>
      </div>
    </Link>
  );
}
