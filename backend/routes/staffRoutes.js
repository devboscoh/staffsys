import express from 'express';
import Staff from '../models/Staff.js';
import { checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all staff members
router.get('/', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const staff = await Staff.find().sort({ name: 1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single staff member by ID
router.get('/:staffId', checkRole('admin', 'clerk', 'staff'), async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.staffId);
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new staff member
router.post('/', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const staff = new Staff(req.body);
    await staff.save();
    res.status(201).json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a staff member
router.put('/:staffId', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(req.params.staffId, req.body, {
      new: true,
      runValidators: true
    });
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a staff member
router.delete('/:staffId', checkRole('admin', 'clerk'), async (req, res) => {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.staffId);
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }
    res.json({ message: 'Staff member deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
