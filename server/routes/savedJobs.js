const express = require('express');
const router = express.Router();
const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const { protect } = require('../middleware/auth');

// GET /api/saved-jobs
router.get('/', protect, async (req, res) => {
  try {
    const saved = await SavedJob.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, savedJobs: saved });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/saved-jobs
router.post('/', protect, async (req, res) => {
  try {
    const { jobId } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });

    const existing = await SavedJob.findOne({ userId: req.user.id, jobId });
    if (existing) {
      // unsave
      await SavedJob.findByIdAndDelete(existing._id);
      return res.json({ success: true, saved: false, message: 'Job removed from saved' });
    }

    const savedJob = await SavedJob.create({
      userId: req.user.id,
      jobId,
      jobTitle: job.title,
      companyName: job.companyName,
      companyLogo: job.companyLogo,
      location: job.location,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      salaryCurrency: job.salaryCurrency,
      savedDate: new Date().toISOString().split('T')[0],
    });
    res.status(201).json({ success: true, saved: true, savedJob });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/saved-jobs/:jobId
router.delete('/:jobId', protect, async (req, res) => {
  try {
    await SavedJob.findOneAndDelete({ userId: req.user.id, jobId: req.params.jobId });
    res.json({ success: true, message: 'Job removed from saved' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
