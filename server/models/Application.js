const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  jobTitle: { type: String },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  companyName: { type: String },
  companyLogo: { type: String },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  candidateName: { type: String },
  candidatePhoto: { type: String },
  appliedDate: { type: String },
  status: {
    type: String,
    enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'],
    default: 'Applied',
  },
  lastUpdate: { type: String },
  // Personal info
  phone: { type: String },
  email: { type: String },
  location: { type: String },
  linkedin: { type: String },
  portfolio: { type: String },
  // Professional
  coverLetter: { type: String },
  yearsOfExperience: { type: Number },
  currentRole: { type: String },
  education: { type: String },
  skills: [{ type: String }],
  // Offer
  expectedSalary: { type: Number },
  availability: { type: String },
  // CV — stored as base64 data URL
  cvFile: { type: String },
  cvFileName: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
