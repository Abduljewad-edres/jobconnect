const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, name: user.name, email: user.email, role: user.role, photo: user.photo, status: user.status },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const photo = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4F46E5&color=fff`;

    // Employers start as 'pending' until admin approves them
    const status = role === 'employer' ? 'pending' : 'active';

    const user = await User.create({ name, email: email.toLowerCase(), password: hashedPassword, role, photo, status });

    // If employer, don't issue a token yet — they must wait for approval
    if (role === 'employer') {
      return res.status(201).json({
        success: true,
        pendingApproval: true,
        message: 'Account created! Please wait for admin approval before logging in.',
      });
    }

    const token = generateToken(user);
    const sessionUser = { id: user._id, name: user.name, email: user.email, role: user.role, photo: user.photo, status: user.status };
    res.status(201).json({ success: true, token, user: sessionUser });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    // Block pending employers
    if (user.status === 'pending') {
      return res.status(403).json({
        success: false,
        error: 'Your account is awaiting admin approval. You will be notified once approved.',
        code: 'PENDING_APPROVAL',
      });
    }

    // Block suspended accounts
    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        error: 'Your account has been suspended. Please contact support.',
        code: 'ACCOUNT_SUSPENDED',
      });
    }

    const token = generateToken(user);
    const sessionUser = { id: user._id, name: user.name, email: user.email, role: user.role, photo: user.photo, status: user.status };
    res.json({ success: true, token, user: sessionUser });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
