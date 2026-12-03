const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');
const { protect } = require('../middleware/auth');

// GET /api/interviews
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'candidate') query.candidateId = req.user.id;
    const interviews = await Interview.find(query).sort({ date: 1 });
    res.json({ success: true, interviews });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/interviews
router.post('/', protect, async (req, res) => {
  try {
    const interview = await Interview.create(req.body);
    res.status(201).json({ success: true, interview });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
