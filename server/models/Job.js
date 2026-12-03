const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  companyName: { type: String },
  companyLogo: { type: String },
  employerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  location: { type: String },
  type: { type: String },
  workMode: { type: String },
  category: { type: String },
  experience: { type: String },
  level: { type: String },
  salaryMin: { type: Number },
  salaryMax: { type: Number },
  salaryCurrency: { type: String, default: 'ETB' },
  salaryPeriod: { type: String, default: 'month' },
  skills: [{ type: String }],
  postedDate: { type: String },
  deadline: { type: String },
  description: { type: String },
  responsibilities: [{ type: String }],
  requirements: [{ type: String }],
  qualifications: [{ type: String }],
  benefits: [{ type: String }],
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
}, { timestamps: true });

jobSchema.index({ title: 'text', companyName: 'text', category: 'text' });

module.exports = mongoose.model('Job', jobSchema);
