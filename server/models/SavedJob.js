const mongoose = require('mongoose');

const savedJobSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  jobTitle: { type: String },
  companyName: { type: String },
  companyLogo: { type: String },
  location: { type: String },
  salaryMin: { type: Number },
  salaryMax: { type: Number },
  salaryCurrency: { type: String },
  savedDate: { type: String },
}, { timestamps: true });

savedJobSchema.index({ userId: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model('SavedJob', savedJobSchema);
