const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String },
  logo: { type: String },
  cover: { type: String },
  industry: { type: String },
  size: { type: String },
  location: { type: String },
  website: { type: String },
  email: { type: String },
  phone: { type: String },
  description: { type: String },
  about: { type: String },
  benefits: [{ type: String }],
  culture: { type: String },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  openJobs: { type: Number, default: 0 },
  approved: { type: Boolean, default: false },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
