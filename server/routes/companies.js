const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const { protect, requireRole } = require('../middleware/auth');

// GET /api/companies/mine — employer's own company (regardless of approval)
router.get('/mine', protect, requireRole('employer'), async (req, res) => {
  try {
    const company = await Company.findOne({ ownerId: req.user.id });
    res.json({ success: true, company: company || null });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/companies
router.get('/', async (req, res) => {
  try {
    const { search, industry } = req.query;
    const query = { approved: true };
    if (search) query.name = { $regex: search, $options: 'i' };
    if (industry && industry !== 'All') query.industry = industry;
    const companies = await Company.find(query).sort({ name: 1 });
    res.json({ success: true, companies });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/companies/:id — also allows slug lookup
router.get('/:id', async (req, res) => {
  try {
    const company = await Company.findById(req.params.id).catch(() => null)
      || await Company.findOne({ slug: req.params.id });
    if (!company) return res.status(404).json({ success: false, error: 'Company not found' });
    res.json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/companies
router.post('/', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    const body = req.body;
    const slug = (body.name || '').toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const toArray = (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
      return [];
    };
    const company = await Company.create({
      ...body,
      slug,
      benefits: toArray(body.benefits),
      ownerId: req.user.id,
      approved: req.user.role === 'admin' ? true : false,
    });
    res.status(201).json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/companies/:id
router.put('/:id', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    const body = req.body;
    // Parse benefits array if sent as string
    if (body.benefits && typeof body.benefits === 'string') {
      body.benefits = body.benefits.split(',').map(s => s.trim()).filter(Boolean);
    }
    // Employers can only update their own company
    const filter = req.user.role === 'employer'
      ? { _id: req.params.id, ownerId: req.user.id }
      : { _id: req.params.id };
    const company = await Company.findOneAndUpdate(filter, body, { new: true });
    if (!company) return res.status(404).json({ success: false, error: 'Company not found' });
    res.json({ success: true, company });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
