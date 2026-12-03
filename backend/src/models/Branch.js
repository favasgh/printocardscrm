import mongoose from 'mongoose';

const branchSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, uppercase: true, unique: true },
  isHeadquarters: { type: Boolean, default: false },
  phone: { type: String },
  email: { type: String },
  managerEmployeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  address: {
    addressLine1: String,
    addressLine2: String,
    city: String,
    district: String,
    state: String,
    country: { type: String, default: 'India' },
    pincode: String
  },
  gstin: String,
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Branch', branchSchema);
