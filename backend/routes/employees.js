const express = require('express');
const multer = require('multer');
const path = require('path');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const faceService = require('../services/faceService');

const router = express.Router();

const upload = multer({
  memoryStorage: multer.memoryStorage(),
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

// Register new employee
router.post('/register', upload.single('faceImage'), async (req, res) => {
  try {
    const { employeeId, name, email, department, position, phone } = req.body;

    if (!employeeId || !name) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID and Name are required'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Face image is required'
      });
    }

    const employeeData = {
      employeeId: employeeId.toUpperCase(),
      name,
      email,
      department,
      position,
      phone
    };

    const result = await faceService.registerEmployee(employeeData, req.file.buffer);

    if (result.success) {
      res.json({
        success: true,
        message: 'Employee registered successfully',
        data: result.employee
      });
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update employee face
router.put('/:employeeId/face', upload.single('faceImage'), async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Face image is required'
      });
    }

    const result = await faceService.updateEmployeeFace(employeeId, req.file.buffer);

    if (result.success) {
      res.json({
        success: true,
        message: 'Face updated successfully',
        data: result.employee
      });
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all employees
router.get('/', async (req, res) => {
  try {
    const { isActive = true, department } = req.query;

    const query = {};

    if (isActive !== 'all') {
      query.isActive = isActive === 'true';
    }

    if (department) {
      query.department = department;
    }

    const employees = await Employee.find(query).select('-faceDescriptor').sort({ name: 1 });

    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get employee by ID
router.get('/:employeeId', async (req, res) => {
  try {
    const employee = await Employee.findOne({ employeeId: req.params.employeeId });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      data: employee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update employee details
router.put('/:employeeId', async (req, res) => {
  try {
    const { name, email, department, position, phone, isActive } = req.body;

    const employee = await Employee.findOneAndUpdate(
      { employeeId: req.params.employeeId },
      {
        name,
        email,
        department,
        position,
        phone,
        ...(isActive !== undefined && { isActive })
      },
      { new: true, runValidators: true }
    ).select('-faceDescriptor');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: employee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete employee (soft delete - set isActive to false)
router.delete('/:employeeId', async (req, res) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      { employeeId: req.params.employeeId },
      { isActive: false },
      { new: true }
    ).select('-faceDescriptor');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      message: 'Employee deactivated successfully',
      data: employee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get employee attendance summary
router.get('/:employeeId/attendance', async (req, res) => {
  try {
    const { startDate, endDate, limit = 100 } = req.query;

    const query = { employeeId: req.params.employeeId };

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) {
        query.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        query.timestamp.$lte = new Date(endDate);
      }
    }

    const records = await Attendance.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    // Calculate stats
    const stats = {
      totalCheckIns: records.filter(r => r.type === 'check_in').length,
      totalCheckOuts: records.filter(r => r.type === 'check_out').length,
      firstCheckIn: null,
      lastCheckOut: null
    };

    const checkIns = records.filter(r => r.type === 'check_in');
    const checkOuts = records.filter(r => r.type === 'check_out');

    if (checkIns.length > 0) {
      stats.firstCheckIn = checkIns[checkIns.length - 1].timestamp;
    }
    if (checkOuts.length > 0) {
      stats.lastCheckOut = checkOuts[0].timestamp;
    }

    res.json({
      success: true,
      stats,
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
