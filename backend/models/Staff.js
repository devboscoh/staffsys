import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  payrollNumber: {
    type: String,
    required: true,
    unique: true
  },
  designation: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  leaveBalances: {
    annual: {
      type: Number,
      default: 21
    },
    sick: {
      type: Number,
      default: 14
    },
    study: {
      type: Number,
      default: 0
    },
    compassionate: {
      type: Number,
      default: 7
    }
  }
}, {
  timestamps: true
});

export default mongoose.model('Staff', staffSchema);
