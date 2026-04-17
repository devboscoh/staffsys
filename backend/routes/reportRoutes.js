import express from 'express';
import Attendance from '../models/Attendance.js';
import Staff from '../models/Staff.js';
import { checkRole } from '../middleware/authMiddleware.js';
import { startOfMonth, endOfMonth, format } from 'date-fns';
import PDFDocument from 'pdfkit';
import csvWriter from 'csv-writer';

const router = express.Router();

// Generate monthly report
router.get('/monthly', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();
    
    const startDate = startOfMonth(new Date(targetYear, targetMonth));
    const endDate = endOfMonth(new Date(targetYear, targetMonth));
    
    const report = await Attendance.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const totalDays = endDate.getDate();
    const totalStaff = await Staff.countDocuments();
    
    const stats = report.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});
    
    res.json({
      month: format(startDate, 'MMMM yyyy'),
      totalStaff,
      totalDays,
      stats: {
        present: stats.present || 0,
        absent: stats.absent || 0,
        leave: stats.leave || 0,
        off: stats.off || 0
      },
      absenteeRate: ((stats.absent || 0) / (totalStaff * totalDays)) * 100
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Export to PDF
router.get('/export/pdf', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();
    
    const startDate = startOfMonth(new Date(targetYear, targetMonth));
    const endDate = endOfMonth(new Date(targetYear, targetMonth));
    
    const attendance = await Attendance.find({
      date: { $gte: startDate, $lte: endDate }
    }).populate('staffId', 'name payrollNumber department');
    
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=attendance-${targetYear}-${targetMonth+1}.pdf`);
    
    doc.pipe(res);
    
    // PDF Content
    doc.fontSize(20).text('Monthly Attendance Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Month: ${format(startDate, 'MMMM yyyy')}`);
    doc.moveDown();
    
    // Add table headers
    const headers = ['Staff Name', 'Payroll No.', 'Department', 'Present', 'Absent', 'Leave', 'Off'];
    const colWidths = [150, 100, 120, 60, 60, 60, 60];
    
    let y = doc.y;
    headers.forEach((header, i) => {
      doc.text(header, 50 + colWidths.slice(0, i).reduce((a, b) => a + b, 0), y);
    });
    
    doc.moveDown();
    y = doc.y;
    
    // Group by staff
    const staffMap = new Map();
    attendance.forEach(record => {
      const staff = record.staffId;
      if (!staffMap.has(staff._id.toString())) {
        staffMap.set(staff._id.toString(), {
          ...staff.toObject(),
          present: 0,
          absent: 0,
          leave: 0,
          off: 0
        });
      }
      const staffData = staffMap.get(staff._id.toString());
      staffData[record.status]++;
    });
    
    // Add rows
    staffMap.forEach(staff => {
      const row = [
        staff.name,
        staff.payrollNumber,
        staff.department,
        staff.present.toString(),
        staff.absent.toString(),
        staff.leave.toString(),
        staff.off.toString()
      ];
      
      row.forEach((cell, i) => {
        doc.text(cell, 50 + colWidths.slice(0, i).reduce((a, b) => a + b, 0), y);
      });
      
      y += 20;
      doc.y = y;
    });
    
    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Export to CSV
router.get('/export/csv', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();
    
    const startDate = startOfMonth(new Date(targetYear, targetMonth));
    const endDate = endOfMonth(new Date(targetYear, targetMonth));
    
    const attendance = await Attendance.find({
      date: { $gte: startDate, $lte: endDate }
    }).populate('staffId', 'name payrollNumber department');
    
    // Group by staff
    const staffMap = new Map();
    attendance.forEach(record => {
      const staff = record.staffId;
      if (!staffMap.has(staff._id.toString())) {
        staffMap.set(staff._id.toString(), {
          name: staff.name,
          payrollNumber: staff.payrollNumber,
          department: staff.department,
          present: 0,
          absent: 0,
          leave: 0,
          off: 0
        });
      }
      const staffData = staffMap.get(staff._id.toString());
      staffData[record.status]++;
    });
    
    const records = Array.from(staffMap.values());
    
    const csvString = [
      ['Name', 'Payroll Number', 'Department', 'Present', 'Absent', 'Leave', 'Off'],
      ...records.map(r => [r.name, r.payrollNumber, r.department, r.present, r.absent, r.leave, r.off])
    ].map(row => row.join(',')).join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=attendance-${targetYear}-${targetMonth+1}.csv`);
    res.send(csvString);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
