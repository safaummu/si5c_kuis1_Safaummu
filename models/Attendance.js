const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GymMember',
    required: true
  },
  tanggalAbsen: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    required: true
  },
  requestedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: {
    type: Date,
    default: null
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

attendanceSchema.index({ memberId: 1, tanggalAbsen: 1 }, { unique: true });

module.exports = mongoose.models.Attendance ||
  mongoose.model('Attendance', attendanceSchema, 'attendance');
