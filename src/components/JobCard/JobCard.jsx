import { Link } from 'react-router-dom';
import { MapPin, Clock, Briefcase, Bookmark, BookmarkCheck, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatSalary, timeAgo } from '../../utils/helpers';
import './JobCard.css';

export default function JobCard({ job }) {
  const { isJobSaved, toggleSaveJob, addToast } = useApp();
  const jobId = job._id || job.id;
  const saved = isJobSaved(jobId);

  const handleSave = (e) => {
    e.preventDefault();
    toggleSaveJob(jobId);
    addToast(saved ? 'Job removed from saved' : 'Job saved successfully', saved ? 'info' : 'success');
  };

  return (
    <article className={`job-card card card-hover ${job.featured ? 'job-card--featured' : ''}`}>
      {job.featured && <span className="featured-tag">Featured</span>}

      <div className="job-card-header">
        <img
          src={job.companyLogo || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(job.companyName || 'C') + '&background=4F46E5&color=fff&size=80'}
          alt={job.companyName}
          className="company-logo"
        />
        <div className="job-card-meta">
          <Link to={`/jobs/${jobId}`} className="job-title">{job.title}</Link>
          <Link to={`/companies/${job.companyId}`} className="company-name">{job.companyName}</Link>
        </div>
        <button
          className={`save-btn ${saved ? 'saved' : ''}`}
          onClick={handleSave}
          aria-label={saved ? 'Unsave job' : 'Save job'}
        >
          {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        </button>
      </div>

      <div className="job-card-info">
        <span className="info-chip"><MapPin size={13} />{job.location}</span>
        <span className="info-chip"><Briefcase size={13} />{job.type}</span>
        <span className="info-chip"><Clock size={13} />{job.workMode}</span>
      </div>

      <div className="job-skills">
        {(job.skills || []).slice(0, 3).map(skill => (
          <span key={skill} className="skill-tag">{skill}</span>
        ))}
        {(job.skills || []).length > 3 && (
          <span className="skill-tag skill-more">+{job.skills.length - 3}</span>
        )}
      </div>

      <div className="job-card-footer">
        <div className="salary-badge">
          <TrendingUp size={13} />
          {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
        </div>
        <div className="job-card-actions">
          <span className="posted-date">{timeAgo(job.postedDate)}</span>
          <Link to={`/jobs/${jobId}`} className="btn btn-primary btn-sm">Apply Now</Link>
        </div>
      </div>
    </article>
  );
}
