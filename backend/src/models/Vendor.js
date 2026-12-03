import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema({
  vendorCode: { type: String, required: true, unique: true, uppercase: true }, // e.g. VND-001
  name: { type: String, required: true, trim: true },
  contactPerson: String,
  mobile: String,
  email: String,
  gstin: String,
  category: {
    type: String,
    enum: [
      'PVC Core Sheets',
      'RFID & Smart Chips',
      'Printer Ribbons & Films',
      'Lanyards & Accessories',
      'Packaging Material',
      'Machinery & Spares',
      'General Consumables'
    ],
    required: true
  },
  address: {
    addressLine1: String,
    city: String,
    state: String,
    pincode: String
  },
  paymentTerms: { type: String, default: 'Net 30 Days' },
  bankDetails: {
    accountName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE'],
    default: 'ACTIVE'
  },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

vendorSchema.index({ category: 1 });
vendorSchema.index({ status: 1 });

export default mongoose.model('Vendor', vendorSchema);
