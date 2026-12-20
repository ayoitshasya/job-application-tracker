const mongoose = require('mongoose');

// Allowed values for the status field.
const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const applicationSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  status: { type: String, enum: STATUSES, default: 'Applied' },
  dateApplied: { type: Date, default: Date.now },
  jobLink: { type: String, trim: true, default: '' },
  notes: { type: String, trim: true, default: '' },
  // Set by the server on every create and edit (never sent by the client).
  lastUpdated: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;
