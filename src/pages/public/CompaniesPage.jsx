import { useState, useEffect } from 'react';
import { Search, Building2 } from 'lucide-react';
import CompanyCard from '../../components/CompanyCard/CompanyCard';
import { companiesAPI } from '../../services/api';
import './CompaniesPage.css';

const INDUSTRIES = ['All', 'Information Technology', 'Finance', 'Healthcare', 'Agriculture', 'Education', 'Administration', 'Engineering', 'Marketing', 'Hospitality', 'Logistics'];

export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    companiesAPI.getAll({ search: search || undefined, industry: industry !== 'All' ? industry : undefined })
      .then(d => setCompanies(d.companies || []))
      .catch(() => setCompanies([]))
      .finally(() => setLoading(false));
  }, [search, industry]);

  return (
    <div className="companies-page">
      <div className="companies-header">
        <div className="container">
          <h1>Top Companies Hiring Now</h1>
          <p>Discover companies across Ethiopia</p>
          <div className="companies-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search companies by name or industry..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="container companies-body">
        <div className="industry-tabs">
          {INDUSTRIES.map(ind => (
            <button
              key={ind}
              className={`tab-chip ${industry === ind ? 'active' : ''}`}
              onClick={() => setIndustry(ind)}
            >
              {ind}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty-state"><p>Loading companies...</p></div>
        ) : companies.length === 0 ? (
          <div className="empty-state">
            <Building2 size={48} className="empty-state-icon" />
            <h3>No companies found</h3>
            <p>Try a different search term or industry filter.</p>
          </div>
        ) : (
          <>
            <p className="results-count" style={{ marginBottom: '1.25rem' }}>
              Showing <strong>{companies.length}</strong> companies
            </p>
            <div className="companies-grid-page">
              {companies.map(c => <CompanyCard key={c._id} company={c} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
