import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin, Briefcase, Clock, DollarSign, Calendar,
  Bookmark, BookmarkCheck, Share2, Building2, CheckCircle, ArrowLeft, Upload, X
} from 'lucide-react';
import Modal from '../../components/Modal/Modal';
import { useApp } from '../../context/AppContext';
import { formatSalary, timeAgo, formatDate } from '../../utils/helpers';
import { jobsAPI, applicationsAPI } from '../../services/api';
import './JobDetailPage.css';

export default function JobDetailPage() {
  const { id } = useParams();
  const { isJobSaved, toggleSaveJob, addToast, user } = useApp();
  const navigate = useNavigate();
  const [applyOpen, setApplyOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    // Personal
    phone: '', email: user?.email || '', location: '', linkedin: '', portfolio: '',
    // Professional
    currentRole: '', yearsOfExperience: '', education: '', skills: '',
    // Offer
    expectedSalary: '', availability: '',
    // Application
    coverLetter: '',
    // CV
    cvFile: '', cvFileName: '',
  });
  const [errors, setErrors] = useState({});
  const cvInputRef = useRef(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    jobsAPI.getById(id)
      .then(d => setJob(d.job))
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}><p>Loading...</p></div>;
  if (!job) return (
    <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
      <h2>Job not found</h2>
      <Link to="/jobs" className="btn btn-primary" style={{ marginTop: '1rem' }}>Back to Jobs</Link>
    </div>
  );

  const saved = isJobSaved(job._id);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleCvChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { addToast('CV must be under 5MB', 'warning'); return; }
    const reader = new FileReader();
    reader.onload = () => setForm(p => ({ ...p, cvFile: reader.result, cvFileName: file.name }));
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const e = {};
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    if (!form.coverLetter.trim()) e.coverLetter = 'Cover letter is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await applicationsAPI.apply({
        jobId: job._id,
        phone: form.phone,
        email: form.email,
        location: form.location,
        linkedin: form.linkedin,
        portfolio: form.portfolio,
        currentRole: form.currentRole,
        yearsOfExperience: form.yearsOfExperience ? Number(form.yearsOfExperience) : undefined,
        education: form.education,
        skills: form.skills ? form.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        expectedSalary: form.expectedSalary ? Number(form.expectedSalary) : undefined,
        availability: form.availability,
        coverLetter: form.coverLetter,
        cvFile: form.cvFile,
        cvFileName: form.cvFileName,
      });
      setSubmitted(true);
      addToast('Application submitted successfully!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    addToast('Link copied to clipboard', 'info');
  };

  return (
    <div className="job-detail-page">
      <div className="container">
        <button className="btn btn-ghost btn-sm back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back to Jobs
        </button>

        <div className="job-detail-layout">
          {/* Main */}
          <article className="job-detail-main">
            {/* Header */}
            <div className="job-detail-header card">
              <div className="job-detail-top">
                <img src={job.companyLogo || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(job.companyName || 'C') + '&background=4F46E5&color=fff&size=80'} alt={job.companyName} className="avatar avatar-xl" style={{ borderRadius: 'var(--radius)' }} />
                <div className="job-detail-title-area">
                  <h1>{job.title}</h1>
                  <Link to={`/companies/${job.companyId}`} className="job-detail-company">
                    <Building2 size={15} /> {job.companyName}
                  </Link>
                  <div className="job-detail-chips">
                    <span className="info-chip"><MapPin size={13} />{job.location}</span>
                    <span className="info-chip"><Briefcase size={13} />{job.type}</span>
                    <span className="info-chip"><Clock size={13} />{job.workMode}</span>
                    <span className="badge badge-primary">{job.experience}</span>
                  </div>
                </div>
              </div>

              <div className="job-detail-salary">
                <DollarSign size={20} className="salary-icon" />
                <span>{formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}</span>
                <span className="salary-period">/{job.salaryPeriod}</span>
              </div>

              <div className="job-detail-actions">
                <button className="btn btn-primary btn-lg" onClick={() => {
                  if (!user) { navigate('/login?redirect=/jobs/' + job._id); return; }
                  if (user.role !== 'candidate') { addToast('Only job seekers can apply for jobs.', 'warning'); return; }
                  setApplyOpen(true);
                }}>Apply Now</button>
                <button
                  className={`btn btn-outline btn-lg ${saved ? 'saved' : ''}`}
                  onClick={() => { toggleSaveJob(job._id); addToast(saved ? 'Job removed' : 'Job saved!', saved ? 'info' : 'success'); }}
                >
                  {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                  {saved ? 'Saved' : 'Save Job'}
                </button>
                <button className="btn btn-ghost btn-lg" onClick={handleShare}>
                  <Share2 size={18} /> Share
                </button>
              </div>
            </div>

            {/* Description */}
            <div className="card job-section">
              <h2>About the Position</h2>
              <p>{job.description}</p>

              <h3>Responsibilities</h3>
              <ul className="job-list">
                {(job.responsibilities || []).map((r, i) => (
                  <li key={i}><CheckCircle size={16} />{r}</li>
                ))}
              </ul>

              <h3>Requirements</h3>
              <ul className="job-list">
                {(job.requirements || []).map((r, i) => (
                  <li key={i}><CheckCircle size={16} />{r}</li>
                ))}
              </ul>

              {job.qualifications?.length > 0 && (
                <>
                  <h3>Qualifications</h3>
                  <ul className="job-list">
                    {job.qualifications.map((q, i) => (
                      <li key={i}><CheckCircle size={16} />{q}</li>
                    ))}
                  </ul>
                </>
              )}

              <h3>Required Skills</h3>
              <div className="job-skills-list">
                {(job.skills || []).map(s => <span key={s} className="skill-tag">{s}</span>)}
              </div>

              {job.benefits?.length > 0 && (
                <>
                  <h3>Benefits</h3>
                  <div className="job-skills-list">
                    {job.benefits.map(b => <span key={b} className="badge badge-success">{b}</span>)}
                  </div>
                </>
              )}
            </div>
          </article>

          {/* Sidebar */}
          <aside className="job-detail-sidebar">
            {/* Job Overview */}
            <div className="card">
              <h3 className="sidebar-section-title">Job Overview</h3>
              <dl className="job-overview">
                <div><dt>Posted</dt><dd>{timeAgo(job.postedDate)}</dd></div>
                <div><dt>Deadline</dt><dd>{formatDate(job.deadline)}</dd></div>
                <div><dt>Category</dt><dd>{job.category}</dd></div>
                <div><dt>Level</dt><dd>{job.level}</dd></div>
                <div><dt>Work Mode</dt><dd>{job.workMode}</dd></div>
              </dl>
            </div>

            <button className="btn btn-primary w-full btn-lg" onClick={() => {
              if (!user) { navigate('/login?redirect=/jobs/' + job._id); return; }
              if (user.role !== 'candidate') { addToast('Only job seekers can apply for jobs.', 'warning'); return; }
              setApplyOpen(true);
            }}>
              Apply for this Job
            </button>
          </aside>
        </div>
      </div>

      {/* Application Modal */}
      <Modal isOpen={applyOpen} onClose={() => { setApplyOpen(false); setSubmitted(false); setErrors({}); }} title="Apply for this Job" size="lg">
        {submitted ? (
          <div className="apply-success">
            <CheckCircle size={56} color="var(--success)" />
            <h3>Application Submitted!</h3>
            <p>Your application for <strong>{job.title}</strong> at <strong>{job.companyName}</strong> has been submitted successfully.</p>
            <p className="text-sm text-muted">You can track your application status from your candidate dashboard.</p>
            <div className="flex gap-3" style={{ marginTop: '1.5rem' }}>
              <button className="btn btn-outline" onClick={() => { setApplyOpen(false); setSubmitted(false); }}>Close</button>
              <Link to="/candidate/applications" className="btn btn-primary" onClick={() => setApplyOpen(false)}>View My Applications</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="apply-form" noValidate>

            {/* Section: Personal Info */}
            <p style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Personal Information</p>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+251 91 000 0000" />
                {errors.phone && <p className="form-error">{errors.phone}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="your@email.com" />
              </div>
              <div className="form-group">
                <label className="form-label">Location / City</label>
                <input className="form-input" value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Addis Ababa" />
              </div>
              <div className="form-group">
                <label className="form-label">LinkedIn Profile</label>
                <input className="form-input" value={form.linkedin} onChange={e => set('linkedin', e.target.value)} placeholder="https://linkedin.com/in/yourname" />
              </div>
              <div className="form-group">
                <label className="form-label">Portfolio / Website</label>
                <input className="form-input" value={form.portfolio} onChange={e => set('portfolio', e.target.value)} placeholder="https://yourportfolio.com" />
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.25rem 0' }} />

            {/* Section: Professional Background */}
            <p style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Professional Background</p>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Current / Most Recent Role</label>
                <input className="form-input" value={form.currentRole} onChange={e => set('currentRole', e.target.value)} placeholder="e.g. Junior Developer at XYZ" />
              </div>
              <div className="form-group">
                <label className="form-label">Years of Experience</label>
                <input type="number" className="form-input" value={form.yearsOfExperience} onChange={e => set('yearsOfExperience', e.target.value)} placeholder="e.g. 3" min="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Highest Education</label>
                <select className="form-select" value={form.education} onChange={e => set('education', e.target.value)}>
                  <option value="">Select...</option>
                  <option>High School</option>
                  <option>Diploma / TVET</option>
                  <option>Bachelor's Degree</option>
                  <option>Master's Degree</option>
                  <option>PhD</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Key Skills (comma separated)</label>
                <input className="form-input" value={form.skills} onChange={e => set('skills', e.target.value)} placeholder="React, JavaScript, Communication" />
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.25rem 0' }} />

            {/* Section: Offer Details */}
            <p style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Offer Details</p>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Expected Salary (ETB/month)</label>
                <input type="number" className="form-input" value={form.expectedSalary} onChange={e => set('expectedSalary', e.target.value)} placeholder="e.g. 30000" />
              </div>
              <div className="form-group">
                <label className="form-label">Availability to Start</label>
                <select className="form-select" value={form.availability} onChange={e => set('availability', e.target.value)}>
                  <option value="">Select...</option>
                  <option>Immediately</option>
                  <option>1 week notice</option>
                  <option>2 weeks notice</option>
                  <option>1 month notice</option>
                  <option>More than 1 month</option>
                </select>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.25rem 0' }} />

            {/* Section: Cover Letter */}
            <p style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Cover Letter & CV</p>
            <div className="form-group">
              <label className="form-label">Cover Letter *</label>
              <textarea
                className="form-textarea"
                rows={5}
                value={form.coverLetter}
                onChange={e => set('coverLetter', e.target.value)}
                placeholder="Tell the employer why you are the right fit for this role. Mention relevant experience, skills, and motivation..."
              />
              {errors.coverLetter && <p className="form-error">{errors.coverLetter}</p>}
            </div>

            {/* CV Upload */}
            <div className="form-group">
              <label className="form-label">Upload CV / Resume</label>
              <input ref={cvInputRef} type="file" accept=".pdf,.doc,.docx,.txt" style={{ display: 'none' }} onChange={handleCvChange} />
              {form.cvFileName ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                  <Upload size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{form.cvFileName}</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(p => ({ ...p, cvFile: '', cvFileName: '' }))} style={{ padding: '0.125rem 0.375rem' }}>
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => cvInputRef.current?.click()}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.875rem 1.25rem', border: '2px dashed var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg-secondary)', cursor: 'pointer', width: '100%', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}
                >
                  <Upload size={18} style={{ color: 'var(--primary)' }} />
                  Click to upload CV (PDF, DOC, DOCX · max 5MB)
                </button>
              )}
            </div>

            <div className="flex gap-3 justify-end" style={{ marginTop: '1.5rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setApplyOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? <><span className="spinner spinner-sm" /> Submitting...</> : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
