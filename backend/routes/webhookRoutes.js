import express from 'express';
import { Webhook } from 'svix';
import User from '../models/User.js';
import Staff from '../models/Staff.js';

const router = express.Router();

router.post('/clerk', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const payload = req.body;
    const headers = req.headers;
    
    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
    const evt = wh.verify(payload, headers);
    
    const eventType = evt.type;
    
    if (eventType === 'user.created') {
      const { id, email_addresses, first_name, last_name } = evt.data;
      
      const user = await User.findOneAndUpdate(
        { clerkId: id },
        {
          clerkId: id,
          email: email_addresses[0].email_address,
          firstName: first_name,
          lastName: last_name,
          role: 'staff'
        },
        { upsert: true, new: true }
      );
      
      // Create staff record if doesn't exist
      if (!user.staffId) {
        const staff = await Staff.create({
          name: `${first_name} ${last_name}`,
          payrollNumber: `EMP${Date.now()}`,
          designation: 'Employee',
          department: 'General',
          email: email_addresses[0].email_address
        });
        
        user.staffId = staff._id;
        await user.save();
      }
    }
    
    res.json({ success: true });
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(400).json({ error: err.message });
  }
});

export default router;
