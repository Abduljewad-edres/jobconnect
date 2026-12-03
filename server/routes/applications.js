const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, requireRole } = require('../middleware/auth');

// GET /api/applications — returns apps for the logged-in user (candidate or employer)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'candidate') {
      query.candidateId = req.user.id;
    } else if (req.user.role === 'employer') {
      // Find all jobs posted by this employer, then get their applications
      const employerJobs = await Job.find({ employerId: req.user.id }).select('_id');
      const jobIds = employerJobs.map(j => j._id);
      query.jobId = { $in: jobIds };
    }
    // admin sees all
    const applications = await Application.find(query).sort({ createdAt: -1 });
    res.json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/applications — candidate applies to a job
router.post('/', protect, requireRole('candidate'), async (req, res) => {
  try {
    const { jobId } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });

    // Prevent duplicate applications
    const existing = await Application.findOne({ jobId, candidateId: req.user.id });
    if (existing) return res.status(400).json({ success: false, error: 'You have already applied to this job.' });

    const today = new Date().toISOString().split('T')[0];
    const application = await Application.create({
      jobId,
      jobTitle: job.title,
      companyId: job.companyId,
      companyName: job.companyName,
      companyLogo: job.companyLogo,
      candidateId: req.user.id,
      candidateName: req.user.name,
      candidatePhoto: req.user.photo,
      appliedDate: today,
      lastUpdate: today,
      status: 'Applied',
      // All submitted fields
      phone: req.body.phone,
      email: req.body.email || req.user.email,
      location: req.body.location,
      linkedin: req.body.linkedin,
      portfolio: req.body.portfolio,
      currentRole: req.body.currentRole,
      yearsOfExperience: req.body.yearsOfExperience,
      education: req.body.education,
      skills: req.body.skills || [],
      expectedSalary: req.body.expectedSalary,
      availability: req.body.availability,
      coverLetter: req.body.coverLetter,
      cvFile: req.body.cvFile,
      cvFileName: req.body.cvFileName,
    });
    res.status(201).json({ success: true, application });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/applications/:id/status — employer/admin updates status
router.put('/:id/status', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const today = new Date().toISOString().split('T')[0];
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status, lastUpdate: today },
      { new: true }
    );
    if (!application) return res.status(404).json({ success: false, error: 'Application not found' });
    res.json({ success: true, application });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
