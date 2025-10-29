const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  song: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Song'
  },
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  reason: {
    type: String,
    enum: ['Copyright Infringement', 'Inappropriate Content', 'Other'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'resolved'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Prevent a user from reporting the same song multiple times
ReportSchema.index({ song: 1, reporter: 1 }, { unique: true });

const Report = mongoose.model('Report', ReportSchema);

module.exports = Report;
