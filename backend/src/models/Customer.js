import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  customerNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. CUST-0001
  companyName: { type: String, required: true, trim: true },
  tradeName: { type: String, trim: true },
  customerCategory: {
    type: String,
    enum: ['Reseller / Dealer', 'Printing Shop', 'Corporate Client', 'Educational Institution', 'Hospital / Healthcare', 'Hotel / Hospitality', 'Government', 'Direct End User'],
    default: 'Reseller / Dealer'
  },
  gstin: { type: String, trim: true },
  pan: { type: String, trim: true },
  primaryContactPerson: { type: String, required: true },
  mobile: { type: String, required: true, trim: true },
  whatsapp: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  billingAddress: {
    addressLine1: String,
    addressLine2: String,
    city: { type: String, default: 'Kozhikode' },
    district: { type: String, default: 'Kozhikode' },
    state: { type: String, default: 'Kerala' },
    country: { type: String, default: 'India' },
    pincode: String
  },
  shippingAddresses: [{
    label: { type: String, default: 'Primary Warehouse' },
    contactPerson: String,
    phone: String,
    addressLine1: String,
    city: String,
    state: { type: String, default: 'Kerala' },
    pincode: String
  }],
  assignedSalespersonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  creditLimit: { type: Number, default: 0 },
  paymentTerms: {
    type: String,
    enum: ['100% Advance', '50% Advance & Balance on Dispatch', '7 Days Credit', '15 Days Credit', '30 Days Credit'],
    default: '100% Advance'
  },
  priceTier: {
    type: String,
    enum: ['PACTO Wholesale Slab', 'Standard Dealer', 'Retail / Direct', 'Special Institution'],
    default: 'PACTO Wholesale Slab'
  },
  totalRevenue: { type: Number, default: 0 },
  outstandingBalance: { type: Number, default: 0 },
  leadSourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  tags: [{ type: String }],
  notes: { type: String },
  isDeleted: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

customerSchema.index({ mobile: 1 });
customerSchema.index({ gstin: 1 });
customerSchema.index({ assignedSalespersonId: 1 });

export default mongoose.model('Customer', customerSchema);
