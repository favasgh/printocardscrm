import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  description: { type: String, required: true },
  hsnCode: { type: String, default: '3926' },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'PCS' },
  unitPrice: { type: Number, required: true },
  discountPercent: { type: Number, default: 0 },
  taxableAmount: { type: Number, required: true },
  gstRate: { type: Number, default: 18 },
  cgstAmount: { type: Number, default: 0 },
  sgstAmount: { type: Number, default: 0 },
  igstAmount: { type: Number, default: 0 },
  lineTotal: { type: Number, required: true }
}, { _id: false });

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. INV-2026-0001
  invoiceType: {
    type: String,
    enum: ['TAX_INVOICE', 'PROFORMA_INVOICE', 'CREDIT_NOTE', 'DELIVERY_CHALLAN'],
    default: 'TAX_INVOICE'
  },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  clientName: { type: String, required: true },
  clientGstin: String,
  billingAddress: {
    addressLine1: String,
    city: String,
    state: String,
    pincode: String
  },
  shippingAddress: {
    addressLine1: String,
    city: String,
    state: String,
    pincode: String
  },
  invoiceDate: { type: Date, default: Date.now },
  dueDate: {
    type: Date,
    default: () => new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
  },
  items: [invoiceItemSchema],
  subTotal: { type: Number, required: true },
  cgstTotal: { type: Number, default: 0 },
  sgstTotal: { type: Number, default: 0 },
  igstTotal: { type: Number, default: 0 },
  roundOff: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true },
  amountPaid: { type: Number, default: 0 },
  balanceDue: { type: Number, required: true },
  status: {
    type: String,
    enum: ['DRAFT', 'SENT', 'PAID', 'PARTIALLY_PAID', 'OVERDUE', 'CANCELLED'],
    default: 'SENT'
  },
  paymentTerms: { type: String, default: 'Immediate / 100% Advance' },
  notes: String,
  createdById: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

invoiceSchema.index({ customerId: 1 });
invoiceSchema.index({ orderId: 1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ invoiceDate: -1 });

export default mongoose.model('Invoice', invoiceSchema);
