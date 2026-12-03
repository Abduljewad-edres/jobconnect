const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  jobTitle: { type: String },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  companyName: { type: String },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  candidateName: { type: String },
  date: { type: String },
  time: { type: String },
  type: { type: String },
  status: { type: String, default: 'Scheduled' },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
