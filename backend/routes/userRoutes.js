import express from 'express';
import { clerkClient } from '@clerk/clerk-sdk-node';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
import { checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all users with their staff details
router.get('/', checkRole('admin'), async (req, res) => {
  try {
    const users = await User.find().populate('staffId');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new user through Clerk API
router.post('/', checkRole('admin'), async (req, res) => {
  try {
    const { email, password, firstName, lastName, role } = req.body;
    
    // 1. Create user in Clerk
    const clerkUser = await clerkClient.users.createUser({
      emailAddress: [email],
      password,
      firstName,
      lastName,
      publicMetadata: {
        role: role || 'staff'
      }
    });
    
    // 2. Create staff record in MongoDB
    const staff = await Staff.create({
      name: `${firstName} ${lastName}`,
      payrollNumber: `EMP${Date.now()}`,
      designation: 'Employee',
      department: 'General',
      email: email
    });
    
    // 3. Create user record in MongoDB
    const user = await User.create({
      clerkId: clerkUser.id,
      email,
      firstName,
      lastName,
      role: role || 'staff',
      staffId: staff._id
    });
    
    res.status(201).json({ user, staff, clerkUser });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(400).json({ message: error.message });
  }
});

// Update user role
router.put('/:clerkId/role', checkRole('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    
    // Update Clerk metadata
    await clerkClient.users.updateUser(req.params.clerkId, {
      publicMetadata: { role }
    });
    
    // Update local database
    const user = await User.findOneAndUpdate(
      { clerkId: req.params.clerkId },
      { role },
      { new: true }
    );
    
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete user
router.delete('/:clerkId', checkRole('admin'), async (req, res) => {
  try {
    // Delete from Clerk
    await clerkClient.users.deleteUser(req.params.clerkId);
    
    // Delete from local database
    const user = await User.findOneAndDelete({ clerkId: req.params.clerkId });
    
    // Delete associated staff record
    if (user?.staffId) {
      await Staff.findByIdAndDelete(user.staffId);
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get current user info
router.get('/me', async (req, res) => {
  try {
    const user = await User.findOne({ clerkId: req.auth.userId }).populate('staffId');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
