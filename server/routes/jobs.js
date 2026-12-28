const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const Company = require('../models/Company');
const Category = require('../models/Category');
const { protect, requireRole } = require('../middleware/auth');

// Helper: update the openJobs count for a company
async function refreshOpenJobs(companyId) {
  if (!companyId) return;
  const count = await Job.countDocuments({ companyId, active: true });
  await Company.findByIdAndUpdate(companyId, { openJobs: count });
}

// GET /api/jobs/categories — public, returns all categories with live job counts
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    // Compute live job counts per category
    const withCounts = await Promise.all(
      categories.map(async (cat) => {
        const count = await Job.countDocuments({ category: cat.name, active: true });
        return { ...cat, jobCount: count };
      })
    );
    res.json({ success: true, categories: withCounts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/jobs — public, with filters
router.get('/', async (req, res) => {
  try {
    const { search, location, category, type, experience, workMode, salaryRange, featured, limit } = req.query;
    const query = { active: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { skills: { $elemMatch: { $regex: search, $options: 'i' } } },
      ];
    }
    if (location && location !== 'All') query.location = location;
    if (category && category !== 'All') query.category = category;
    if (type && type !== 'All') query.type = type;
    if (experience && experience !== 'All') query.experience = experience;
    if (workMode && workMode !== 'All') query.workMode = workMode;
    if (featured === 'true') query.featured = true;

    if (salaryRange && salaryRange !== 'All') {
      const ranges = {
        'Under 10,000': [0, 10000],
        '10,000–20,000': [10000, 20000],
        '20,000–40,000': [20000, 40000],
        '40,000+': [40000, Infinity],
      };
      const [min, max] = ranges[salaryRange] || [0, Infinity];
      query.salaryMin = { $gte: min };
      if (max !== Infinity) query.salaryMin.$lte = max;
    }

    let q = Job.find(query).sort({ createdAt: -1 });
    if (limit) q = q.limit(parseInt(limit));
    const jobs = await q;
    res.json({ success: true, total: jobs.length, jobs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/jobs — employer/admin only
router.post('/', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    // Block pending employers from posting
    if (req.user.role === 'employer' && req.user.status !== 'active') {
      return res.status(403).json({
        success: false,
        error: 'Your employer account is pending admin approval. You cannot post jobs yet.',
      });
    }
    const body = { ...req.body };
    if (!body.title || !String(body.title).trim()) {
      return res.status(400).json({ success: false, error: 'Job title is required' });
    }
    // Parse line-separated strings into arrays if provided as strings
    const toArray = (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') return val.split('\n').map(s => s.replace(/^- /, '').trim()).filter(Boolean);
      return [];
    };
    const toCommaSplit = (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
      return [];
    };

    // Auto-link the employer's approved company — no manual assignment needed
    let company = null;
    if (req.user.role === 'employer') {
      company = await Company.findOne({ ownerId: req.user.id, approved: true });
    }
    // Admins can pass an explicit companyId in the body
    if (req.user.role === 'admin' && body.companyId) {
      company = await Company.findById(body.companyId);
      if (!company) {
        return res.status(404).json({ success: false, error: 'Selected company not found' });
      }
    }

    const jobData = {
      ...body,
      responsibilities: toArray(body.responsibilities),
      requirements: toArray(body.requirements),
      qualifications: toArray(body.qualifications),
      benefits: toCommaSplit(body.benefits),
      skills: toCommaSplit(body.skills),
      employerId: req.user.id,
      postedDate: new Date().toISOString().split('T')[0],
      active: body.active !== undefined ? Boolean(body.active) : true,
    };

    // Auto-fill company fields if linked, or strip empty companyId so Mongoose does not fail casting ""
    if (company) {
      jobData.companyId = company._id;
      jobData.companyName = company.name;
      jobData.companyLogo = company.logo;
    } else {
      delete jobData.companyId;
      delete jobData.companyName;
      delete jobData.companyLogo;
    }

    const job = await Job.create(jobData);

    // Update the company's openJobs count
    if (company) await refreshOpenJobs(company._id);

    res.status(201).json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/jobs/:id
router.put('/:id', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    const body = { ...req.body };

    // If the job has no company yet, try to auto-link the employer's approved company
    const existing = await Job.findById(req.params.id);
    if (existing && !existing.companyId && req.user.role === 'employer') {
      const company = await Company.findOne({ ownerId: req.user.id, approved: true });
      if (company) {
        body.companyId = company._id;
        body.companyName = company.name;
        body.companyLogo = company.logo;
      }
    }

    const job = await Job.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });

    // Refresh openJobs if company changed or active status changed
    if (job.companyId && (body.companyId !== undefined || body.active !== undefined)) {
      await refreshOpenJobs(job.companyId);
    }

    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/jobs/:id
router.delete('/:id', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
    await Job.findByIdAndDelete(req.params.id);
    // Update the company's openJobs count
    if (job.companyId) await refreshOpenJobs(job.companyId);
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
