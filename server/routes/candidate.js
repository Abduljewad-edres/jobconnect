const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/candidate/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ success: true, profile: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/candidate/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, photo } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, photo },
      { new: true }
    ).select('-password');
    res.json({ success: true, profile: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
