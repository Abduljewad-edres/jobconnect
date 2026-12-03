import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import SearchBar from '../../components/SearchBar/SearchBar';
import FilterSidebar from '../../components/FilterSidebar/FilterSidebar';
import JobCard from '../../components/JobCard/JobCard';
import { useJobs } from '../../hooks/useJobs';
import './JobsPage.css';

export default function JobsPage() {
  const [searchParams] = useSearchParams();
  const { jobs, filters, updateFilter, resetFilters, total } = useJobs();

  useEffect(() => {
    const s = searchParams.get('search');
    const l = searchParams.get('location');
    const c = searchParams.get('category');
    if (s) updateFilter('search', s);
    if (l) updateFilter('location', l);
    if (c) updateFilter('category', c);
  }, []);

  return (
    <div className="jobs-page">
      {/* Header */}
      <div className="jobs-page-header">
        <div className="container">
          <h1>Find Your Next Job</h1>
          <p>Discover {total.toLocaleString()} opportunities across Ethiopia</p>
          <SearchBar
            initialKeyword={filters.search}
            initialLocation={filters.location}
            onSearch={({ keyword, location }) => {
              updateFilter('search', keyword);
              updateFilter('location', location);
            }}
            variant="page"
          />
        </div>
      </div>

      <div className="container jobs-page-body">
        <div className="sidebar-layout">
          {/* Filters */}
          <FilterSidebar filters={filters} onFilterChange={updateFilter} onReset={resetFilters} />

          {/* Results */}
          <div className="jobs-results">
            <div className="jobs-results-header">
              <p className="results-count">
                <strong>{total}</strong> job{total !== 1 ? 's' : ''} found
              </p>
              <select
                className="form-select"
                style={{ width: 'auto', fontSize: '0.875rem' }}
                onChange={e => {/* sort later */}}
              >
                <option>Most Recent</option>
                <option>Highest Salary</option>
                <option>Most Relevant</option>
              </select>
            </div>

            {total === 0 ? (
              <div className="empty-state">
                <Search size={48} className="empty-state-icon" />
                <h3>No jobs found</h3>
                <p>Try adjusting your search or clearing some filters to see more results.</p>
                <button className="btn btn-primary" onClick={resetFilters}>Clear Filters</button>
              </div>
            ) : (
              <div className="jobs-list">
                {jobs.map(job => <JobCard key={job._id || job.id} job={job} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
