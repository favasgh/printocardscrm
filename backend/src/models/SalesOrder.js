import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  description: String,
  hsnCode: { type: String, default: '39269099' },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'PCS' },
  unitPrice: { type: Number, required: true },
  discountPct: { type: Number, default: 0 },
  taxableAmount: { type: Number, required: true },
  gstRate: { type: Number, default: 18 },
  cgstAmount: { type: Number, default: 0 },
  sgstAmount: { type: Number, default: 0 },
  igstAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true }
}, { _id: false });

const salesOrderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. ORD-2026-0001
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  quotationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
  customerPoNumber: { type: String },
  poDate: { type: Date },
  items: [orderItemSchema],
  subTotal: { type: Number, required: true },
  totalDiscount: { type: Number, default: 0 },
  totalTaxable: { type: Number, required: true },
  cgstTotal: { type: Number, default: 0 },
  sgstTotal: { type: Number, default: 0 },
  igstTotal: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true },
  advancePaid: { type: Number, default: 0 },
  balanceDue: { type: Number, required: true },
  paymentTerms: { type: String, default: '100% Advance' },
  paymentStatus: {
    type: String,
    enum: ['UNPAID', 'PARTIALLY_PAID', 'PAID'],
    default: 'UNPAID'
  },
  expectedDeliveryDate: {
    type: Date,
    default: () => new Date(Date.now() + 4 * 24 * 60 * 60 * 1000) // 4 days turnaround
  },
  orderStatus: {
    type: String,
    enum: ['NEW', 'CONFIRMED', 'IN_DESIGN', 'IN_PRODUCTION', 'QUALITY_CHECK', 'READY', 'DISPATCHED', 'DELIVERED', 'CANCELLED'],
    default: 'NEW'
  },
  stageHandoffs: {
    designStatus: { type: String, enum: ['NOT_REQUIRED', 'PENDING', 'IN_PROGRESS', 'APPROVED'], default: 'PENDING' },
    productionStatus: { type: String, enum: ['WAITING_ARTWORK', 'PLANNED', 'IN_PROGRESS', 'COMPLETED'], default: 'WAITING_ARTWORK' },
    qcStatus: { type: String, enum: ['PENDING', 'PASSED', 'REWORK'], default: 'PENDING' },
    dispatchStatus: { type: String, enum: ['PENDING', 'PACKED', 'DISPATCHED', 'DELIVERED'], default: 'PENDING' },
    accountsStatus: { type: String, enum: ['ADVANCE_PENDING', 'ADVANCE_VERIFIED', 'INVOICED', 'SETTLED'], default: 'ADVANCE_PENDING' }
  },
  shippingAddress: {
    addressLine1: String,
    city: String,
    district: String,
    state: String,
    pincode: String,
    contactPerson: String,
    phone: String
  },
  notes: String,
  assignedSalespersonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

salesOrderSchema.index({ orderNumber: 1 });
salesOrderSchema.index({ customerId: 1 });
salesOrderSchema.index({ orderStatus: 1 });

export default mongoose.model('SalesOrder', salesOrderSchema);
