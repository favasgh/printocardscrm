import mongoose from 'mongoose';

const warehouseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true, uppercase: true },
  branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
  address: {
    addressLine1: String,
    city: { type: String, default: 'Kozhikode' },
    state: { type: String, default: 'Kerala' },
    pincode: String
  },
  managerEmployeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Warehouse', warehouseSchema);
