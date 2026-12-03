import mongoose from 'mongoose';

const quoteLineItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  description: String,
  hsnCode: { type: String, default: '39269099' },
  quantity: { type: Number, required: true, min: 1 },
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

const quotationSchema = new mongoose.Schema({
  quoteNumber: { type: String, required: true, uppercase: true }, // e.g. QT-2026-0001
  version: { type: Number, default: 1 },
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  clientName: { type: String, required: true },
  contactPerson: { type: String },
  phone: { type: String },
  email: { type: String },
  billingState: { type: String, default: 'Kerala' },
  isInterState: { type: Boolean, default: false }, // If state !== Kerala -> IGST, else CGST + SGST
  items: [quoteLineItemSchema],
  subTotal: { type: Number, required: true },
  totalDiscount: { type: Number, default: 0 },
  totalTaxable: { type: Number, required: true },
  cgstTotal: { type: Number, default: 0 },
  sgstTotal: { type: Number, default: 0 },
  igstTotal: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true },
  status: {
    type: String,
    enum: ['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'],
    default: 'DRAFT'
  },
  discountApprovalStatus: {
    type: String,
    enum: ['NONE', 'PENDING', 'APPROVED', 'REJECTED'],
    default: 'NONE'
  },
  discountApproverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  approvalRemarks: String,
  validUntil: {
    type: Date,
    default: () => new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) // 15 days validity
  },
  terms: {
    type: String,
    default: '1. 100% advance or approved credit limit for dispatch.\n2. Delivery 2-4 working days from artwork confirmation.\n3. GST 18% extra as applicable.\n4. Disputes subject to Kozhikode jurisdiction.'
  },
  salesOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' },
  pdfUrl: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

quotationSchema.index({ quoteNumber: 1 });
quotationSchema.index({ customerId: 1 });
quotationSchema.index({ status: 1 });

export default mongoose.model('Quotation', quotationSchema);
