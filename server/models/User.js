const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['candidate', 'employer', 'admin'], default: 'candidate' },
  // 'pending' = waiting for admin approval (employers only)
  // 'active'  = fully approved and can use the platform
  // 'suspended' = blocked by admin
  status: { type: String, enum: ['pending', 'active', 'suspended'], default: 'active' },
  photo: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
