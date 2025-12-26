const express = require('express');
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const mongoose = require('mongoose');

const router = express.Router();

// Dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Total employees
    const totalEmployees = await Employee.countDocuments({ isActive: true });

    // Today's check-ins
    const todayCheckIns = await Attendance.countDocuments({
      type: 'check_in',
      timestamp: { $gte: today, $lt: tomorrow },
      status: 'success'
    });

    // Today's check-outs
    const todayCheckOuts = await Attendance.countDocuments({
      type: 'check_out',
      timestamp: { $gte: today, $lt: tomorrow },
      status: 'success'
    });

    // Present today (unique employees who checked in)
    const presentToday = await Attendance.distinct('employeeId', {
      type: 'check_in',
      timestamp: { $gte: today, $lt: tomorrow },
      status: 'success'
    });

    // Recent attendance (last 10)
    const recentAttendance = await Attendance.find({
      timestamp: { $gte: today, $lt: tomorrow }
    })
      .sort({ timestamp: -1 })
      .limit(10)
      .populate('employee', 'employeeId name email department position');

    res.json({
      success: true,
      data: {
        totalEmployees,
        todayCheckIns,
        todayCheckOuts,
        presentToday: presentToday.length,
        recentAttendance
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get attendance by date range
router.get('/attendance', async (req, res) => {
  try {
    const { startDate, endDate, employeeId, type } = req.query;

    const query = { status: 'success' };

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) {
        query.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.timestamp.$lte = end;
      }
    }

    if (employeeId) {
      query.employeeId = employeeId;
    }

    if (type) {
      query.type = type;
    }

    const records = await Attendance.find(query)
      .sort({ timestamp: -1 })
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

// Export attendance as CSV
router.get('/attendance/export', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = { status: 'success' };

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) {
        query.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.timestamp.$lte = end;
      }
    }

    const records = await Attendance.find(query)
      .sort({ timestamp: 1 })
      .populate('employee', 'employeeId name email department position');

    // Group by employee and date
    const grouped = {};
    records.forEach(record => {
      const date = new Date(record.timestamp);
      const dateKey = date.toISOString().split('T')[0];
      const key = `${record.employeeId}_${dateKey}`;

      if (!grouped[key]) {
        grouped[key] = {
          employeeId: record.employeeId,
          name: record.employeeName,
          date: dateKey,
          checkInTime: null,
          checkOutTime: null
        };
      }

      if (record.type === 'check_in' && !grouped[key].checkInTime) {
        grouped[key].checkInTime = date.toLocaleTimeString();
      } else if (record.type === 'check_out') {
        grouped[key].checkOutTime = date.toLocaleTimeString();
      }
    });

    // Create CSV
    let csv = 'Employee ID,Name,Date,Check In,Check Out\n';

    Object.values(grouped).forEach(row => {
      csv += `"${row.employeeId}",`;
      csv += `"${row.name}",`;
      csv += `"${row.date}",`;
      csv += `"${row.checkInTime || 'N/A'}",`;
      csv += `"${row.checkOutTime || 'N/A'}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=attendance_${Date.now()}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get system statistics
router.get('/stats', async (req, res) => {
  try {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    // Total attendance records
    const totalRecords = await Attendance.countDocuments();

    // Records in last 7 days
    const last7DaysRecords = await Attendance.countDocuments({
      timestamp: { $gte: last7Days }
    });

    // Records in last 30 days
    const last30DaysRecords = await Attendance.countDocuments({
      timestamp: { $gte: last30Days }
    });

    // Successful vs Failed attempts
    const successfulAttempts = await Attendance.countDocuments({ status: 'success' });
    const failedAttempts = await Attendance.countDocuments({ status: { $ne: 'success' } });

    // Most active employees
    const mostActive = await Attendance.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: '$employeeId', name: { $first: '$employeeName' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        totalRecords,
        last7DaysRecords,
        last30DaysRecords,
        successfulAttempts,
        failedAttempts,
        mostActive
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get failed attendance attempts
router.get('/failed-attempts', async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const failedAttempts = await Attendance.find({
      status: { $ne: 'success' }
    })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: failedAttempts.length,
      data: failedAttempts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
