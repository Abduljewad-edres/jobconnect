const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const Category = require('../models/Category');
const Setting = require('../models/Setting');
const { protect, requireRole } = require('../middleware/auth');

// Keep company's openJobs counter in sync with active jobs
async function syncCompanyOpenJobs(companyId) {
  if (!companyId) return;
  const openCount = await Job.countDocuments({ companyId, active: true });
  await Company.findByIdAndUpdate(companyId, { openJobs: openCount });
}

// ─── Stats ──────────────────────────────────────────────────────────────────
// GET /api/admin/stats
router.get('/stats', protect, requireRole('admin'), async (req, res) => {
  try {
    const [totalUsers, totalJobs, totalCompanies, totalApplications, pendingEmployers] = await Promise.all([
      User.countDocuments(),
      Job.countDocuments({ active: true }),
      Company.countDocuments({ approved: true }),
      Application.countDocuments(),
      User.countDocuments({ role: 'employer', status: 'pending' }),
    ]);
    res.json({ success: true, stats: { totalUsers, totalJobs, totalCompanies, totalApplications, pendingEmployers } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── User Management ────────────────────────────────────────────────────────
// GET /api/admin/users
router.get('/users', protect, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/users/:id
router.put('/users/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Employer Approvals ──────────────────────────────────────────────────────
// GET /api/admin/employers/pending
router.get('/employers/pending', protect, requireRole('admin'), async (req, res) => {
  try {
    const employers = await User.find({ role: 'employer', status: 'pending' })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ success: true, employers });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/employers/:id/approve — approve employer (set active)
router.put('/employers/:id/approve', protect, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'employer' },
      { status: 'active' },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, error: 'Employer not found' });
    res.json({ success: true, user, message: `${user.name} has been approved.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/admin/employers/:id/reject — reject employer (delete account so they can re-register)
router.delete('/employers/:id/reject', protect, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ _id: req.params.id, role: 'employer' });
    if (!user) return res.status(404).json({ success: false, error: 'Employer not found' });
    res.json({ success: true, message: `${user.name}'s account has been rejected and removed. They may re-register.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/users/:id/suspend — suspend any user
router.put('/users/:id/suspend', protect, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'suspended' }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, user, message: `${user.name} has been suspended.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/users/:id/activate — reactivate a suspended user
router.put('/users/:id/activate', protect, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'active' }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, user, message: `${user.name} has been activated.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Job Management ──────────────────────────────────────────────────────────
// GET /api/admin/jobs — all jobs
router.get('/jobs', protect, requireRole('admin'), async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/admin/jobs/:id — admin can delete any job
router.delete('/jobs/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    await syncCompanyOpenJobs(job?.companyId);
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/jobs/:id — admin can update any job
router.put('/jobs/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
    await syncCompanyOpenJobs(job.companyId);
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Company Management ──────────────────────────────────────────────────────
// GET /api/admin/companies — all companies (approved + pending)
router.get('/companies', protect, requireRole('admin'), async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json({ success: true, companies });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/admin/companies — admin creates a company (auto-approved)
router.post('/companies', protect, requireRole('admin'), async (req, res) => {
  try {
    const body = req.body;
    if (!body.name) return res.status(400).json({ success: false, error: 'Company name is required' });
    const toArray = (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
      return [];
    };
    const slug = body.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const company = await Company.create({
      ...body,
      slug,
      benefits: toArray(body.benefits),
      approved: true,
      ownerId: req.user.id,
    });
    res.status(201).json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/companies/:id — admin updates any company
router.put('/companies/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const body = { ...req.body };
    const toArray = (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
      return [];
    };
    if (body.benefits) body.benefits = toArray(body.benefits);
    // Admins always keep companies approved when editing
    body.approved = true;
    const company = await Company.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!company) return res.status(404).json({ success: false, error: 'Company not found' });
    res.json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/admin/companies/:id
router.delete('/companies/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    await Company.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Company deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/companies/:id/approve — approve or suspend
router.put('/companies/:id/approve', protect, requireRole('admin'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, error: 'Company not found' });
    company.approved = !company.approved;
    await company.save();

    // When approving, retroactively link all of this employer's existing jobs to the company
    if (company.approved && company.ownerId) {
      const updated = await Job.updateMany(
        { employerId: company.ownerId, $or: [{ companyId: null }, { companyId: { $exists: false } }] },
        { $set: { companyId: company._id, companyName: company.name, companyLogo: company.logo } }
      );
      // Recalculate openJobs
      const openCount = await Job.countDocuments({ companyId: company._id, active: true });
      company.openJobs = openCount;
      await company.save();
    }

    res.json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/jobs/:id/assign-company — assign (or unassign) a job to a company
router.put('/jobs/:id/assign-company', protect, requireRole('admin'), async (req, res) => {
  try {
    const { companyId } = req.body;
    const existingJob = await Job.findById(req.params.id);
    if (!existingJob) return res.status(404).json({ success: false, error: 'Job not found' });

    const prevCompanyId = existingJob.companyId;
    let updateFields;

    if (!companyId) {
      updateFields = { $unset: { companyId: '', companyName: '', companyLogo: '' } };
    } else {
      const company = await Company.findById(companyId);
      if (!company) return res.status(404).json({ success: false, error: 'Company not found' });
      updateFields = { companyId: company._id, companyName: company.name, companyLogo: company.logo };
    }

    const job = await Job.findByIdAndUpdate(req.params.id, updateFields, { new: true });

    await Promise.all([
      syncCompanyOpenJobs(prevCompanyId),
      syncCompanyOpenJobs(companyId),
    ]);

    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Categories ──────────────────────────────────────────────────────────────
router.get('/categories', protect, requireRole('admin'), async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/categories', protect, requireRole('admin'), async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ success: false, error: 'Name is required' });
    const category = await Category.create({ name, description });
    res.status(201).json({ success: true, category });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.put('/categories/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });
    res.json({ success: true, category });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.delete('/categories/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// ─── Applications ────────────────────────────────────────────────────────────// GET /api/admin/applications
router.get('/applications', protect, requireRole('admin'), async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    res.json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Settings ────────────────────────────────────────────────────────────────
// GET /api/admin/settings — public read (no auth needed for public pages)
router.get('/settings', async (req, res) => {
  try {
    const docs = await Setting.find();
    const settings = {};
    docs.forEach(d => { settings[d.key] = d.value; });
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/admin/settings — save all settings (admin only)
router.put('/settings', protect, requireRole('admin'), async (req, res) => {
  try {
    const { general, socials, contact } = req.body;
    const upsert = async (key, value) => {
      await Setting.findOneAndUpdate({ key }, { value }, { upsert: true, new: true });
    };
    if (general) await upsert('general', general);
    if (socials) await upsert('socials', socials);
    if (contact) await upsert('contact', contact);
    res.json({ success: true, message: 'Settings saved' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
