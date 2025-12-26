const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  employeeId: {
    type: String,
    required: true
  },
  employeeName: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['check_in', 'check_out'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    required: true
  },
  imagePath: {
    type: String
  },
  confidence: {
    type: Number
  },
  status: {
    type: String,
    enum: ['success', 'failed', 'no_face', 'multiple_faces'],
    default: 'success'
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  }
}, {
  timestamps: true
});

// Index for faster queries
attendanceSchema.index({ employee: 1, timestamp: -1 });
attendanceSchema.index({ employeeId: 1, timestamp: -1 });
attendanceSchema.index({ timestamp: -1 });
attendanceSchema.index({ type: 1, timestamp: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
