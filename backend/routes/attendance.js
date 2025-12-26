const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Attendance = require('../models/Attendance');
const faceService = require('../services/faceService');

const router = express.Router();

// Configure multer for memory storage (for face processing)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Record attendance (Check In/Out)
router.post('/record', upload.single('image'), async (req, res) => {
  try {
    let { type } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image provided'
      });
    }

    // Compare face first
    const result = await faceService.compareFace(req.file.buffer);

    if (!result.success) {
      // Log failed attempt
      await Attendance.create({
        employee: null,
        employeeId: 'UNKNOWN',
        employeeName: 'Unknown',
        type: 'check_in',
        status: result.status,
        confidence: 0,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      return res.status(200).json({
        success: false,
        status: result.status,
        message: result.message
      });
    }

    // Auto-detect check-in/check-out if type not provided or is 'auto'
    let checkInTime = null;
    if (!type || type === 'auto') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Get all today's attendance for this employee
      const todayAttendanceRecords = await Attendance.find({
        employee: result.employee.id,
        timestamp: { $gte: today, $lt: tomorrow },
        status: 'success'
      }).sort({ timestamp: 1 });

      // Check if already checked in and out today
      const hasCheckIn = todayAttendanceRecords.some(r => r.type === 'check_in');
      const hasCheckOut = todayAttendanceRecords.some(r => r.type === 'check_out');

      // If both check-in and check-out exist for today, return error
      if (hasCheckIn && hasCheckOut) {
        return res.status(200).json({
          success: false,
          status: 'already_completed',
          message: 'You have already checked in and out today. See you tomorrow!'
        });
      }

      // Get the last record to determine next action
      const lastRecord = todayAttendanceRecords[todayAttendanceRecords.length - 1];

      if (lastRecord && lastRecord.type === 'check_in') {
        type = 'check_out';
        checkInTime = lastRecord.timestamp;
      } else {
        type = 'check_in';
      }
    }

    // Save captured image
    const filename = `${result.employee.employeeId}-${type}-${Date.now()}.jpg`;
    const uploadDir = path.join(__dirname, '../uploads');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const imagePath = path.join(uploadDir, filename);
    fs.writeFileSync(imagePath, req.file.buffer);

    // Create attendance record
    const attendance = await Attendance.create({
      employee: result.employee.id,
      employeeId: result.employee.employeeId,
      employeeName: result.employee.name,
      type,
      imagePath: `/uploads/${filename}`,
      confidence: parseFloat(result.confidence),
      status: 'success',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    // Calculate duration for check-out
    let duration = null;
    if (type === 'check_out' && checkInTime) {
      const checkOutTime = new Date(attendance.timestamp);
      const checkInDate = new Date(checkInTime);
      const diffMs = checkOutTime - checkInDate;

      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      if (hours > 0) {
        duration = `${hours}h ${minutes}m`;
      } else {
        duration = `${minutes}m`;
      }
    }

    res.json({
      success: true,
      status: 'success',
      message: `${type === 'check_in' ? 'Check In' : 'Check Out'} Successful`,
      data: {
        employee: result.employee,
        type,
        timestamp: attendance.timestamp,
        checkInTime,
        duration
      }
    });
  } catch (error) {
    console.error('Error recording attendance:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error recording attendance'
    });
  }
});

// Get attendance records
router.get('/records', async (req, res) => {
  try {
    const { date, employeeId, type, limit = 100 } = req.query;

    const query = {};

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.timestamp = { $gte: startDate, $lte: endDate };
    }

    if (employeeId) {
      query.employeeId = employeeId;
    }

    if (type) {
      query.type = type;
    }

    const records = await Attendance.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .populate('employee', 'employeeId name email department position');

    res.json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get today's attendance
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const records = await Attendance.find({
      timestamp: { $gte: today, $lt: tomorrow },
      status: 'success'
    })
      .sort({ timestamp: -1 })
      .populate('employee', 'employeeId name email department position');

    // Group by employee
    const grouped = {};
    records.forEach(record => {
      if (!grouped[record.employeeId]) {
        grouped[record.employeeId] = {
          employeeId: record.employeeId,
          name: record.employeeName,
          checkIn: null,
          checkOut: null,
          checkInTime: null,
          checkOutTime: null
        };
      }

      if (record.type === 'check_in' && !grouped[record.employeeId].checkIn) {
        grouped[record.employeeId].checkIn = record.timestamp;
        grouped[record.employeeId].checkInTime = record.timestamp.toLocaleTimeString();
      } else if (record.type === 'check_out') {
        grouped[record.employeeId].checkOut = record.timestamp;
        grouped[record.employeeId].checkOutTime = record.timestamp.toLocaleTimeString();
      }
    });

    res.json({
      success: true,
      date: today.toISOString().split('T')[0],
      data: Object.values(grouped)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get attendance by employee
router.get('/employee/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { limit = 50 } = req.query;

    const records = await Attendance.find({ employeeId })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .populate('employee', 'employeeId name email department position');

    res.json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
