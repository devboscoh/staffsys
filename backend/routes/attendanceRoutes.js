import express from 'express';
import Attendance from '../models/Attendance.js';
import Staff from '../models/Staff.js';
import User from '../models/User.js';
import { checkRole } from '../middleware/authMiddleware.js';
import { startOfDay, endOfDay, startOfMonth, endOfMonth } from 'date-fns';

const router = express.Router();

// Mark attendance
router.post('/mark', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const { staffId, date, status, leaveType } = req.body;
    const userId = req.auth.userId;
    
    // Get user's MongoDB ID
    const user = await User.findOne({ clerkId: userId });
    
    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);
    
    // Check for existing entry
    const existing = await Attendance.findOne({
      staffId,
      date: attendanceDate
    });
    
    let attendance;
    let oldStatus = existing?.status;
    
    if (existing) {
      // Update existing
      attendance = await Attendance.findByIdAndUpdate(
        existing._id,
        { status, leaveType, markedBy: user._id },
        { new: true }
      );
    } else {
      // Create new
      attendance = await Attendance.create({
        staffId,
        date: attendanceDate,
        status,
        leaveType,
        markedBy: user._id
      });
    }
    
    // Handle leave balance deduction
    if (status === 'leave' && leaveType && oldStatus !== 'leave') {
      const staff = await Staff.findById(staffId);
      if (staff.leaveBalances[leaveType] > 0) {
        staff.leaveBalances[leaveType] -= 1;
        await staff.save();
      } else {
        return res.status(400).json({ 
          message: `No ${leaveType} leave days remaining` 
        });
      }
    }
    
    // Refund leave if status changed from leave
    if (oldStatus === 'leave' && status !== 'leave' && existing.leaveType) {
      const staff = await Staff.findById(staffId);
      staff.leaveBalances[existing.leaveType] += 1;
      await staff.save();
    }
    
    res.json(attendance);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'Attendance already marked for this date' });
    } else {
      res.status(500).json({ message: error.message });
    }
  }
});

// Get daily attendance
router.get('/daily', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const { date } = req.query;
    const attendanceDate = date ? new Date(date) : new Date();
    attendanceDate.setHours(0, 0, 0, 0);
    
    const attendance = await Attendance.find({
      date: attendanceDate
    }).populate('staffId', 'name payrollNumber department designation');
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get monthly attendance stats
router.get('/monthly', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();
    
    const startDate = startOfMonth(new Date(targetYear, targetMonth));
    const endDate = endOfMonth(new Date(targetYear, targetMonth));
    
    const attendance = await Attendance.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            staffId: '$staffId',
            status: '$status'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.staffId',
          stats: {
            $push: {
              status: '$_id.status',
              count: '$count'
            }
          }
        }
      }
    ]);
    
    // Populate staff details
    const staffIds = attendance.map(a => a._id);
    const staffDetails = await Staff.find(
      { _id: { $in: staffIds } },
      'name payrollNumber department'
    );
    
    const result = attendance.map(item => {
      const staff = staffDetails.find(s => s._id.equals(item._id));
      const stats = {};
      item.stats.forEach(s => { stats[s.status] = s.count; });
      
      return {
        ...staff.toObject(),
        stats: {
          present: stats.present || 0,
          absent: stats.absent || 0,
          leave: stats.leave || 0,
          off: stats.off || 0,
          total: (stats.present || 0) + (stats.absent || 0) + 
                 (stats.leave || 0) + (stats.off || 0)
        }
      };
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get staff attendance history
router.get('/staff/:staffId', checkRole('admin', 'clerk', 'staff'), async (req, res) => {
  try {
    const { staffId } = req.params;
    const { month, year } = req.query;
    
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();
    
    const startDate = startOfMonth(new Date(targetYear, targetMonth));
    const endDate = endOfMonth(new Date(targetYear, targetMonth));
    
    const attendance = await Attendance.find({
      staffId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
