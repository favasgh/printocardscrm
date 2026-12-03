import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  receiptNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. REC-2026-0001
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  clientName: { type: String, required: true },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' },
  amount: { type: Number, required: true, min: 0.01 },
  paymentDate: { type: Date, default: Date.now },
  paymentMode: {
    type: String,
    enum: ['NEFT/RTGS', 'UPI', 'CHEQUE', 'CASH', 'CREDIT_CARD', 'RAZORPAY'],
    default: 'NEFT/RTGS'
  },
  referenceNumber: { type: String, trim: true }, // UTR or Cheque no or UPI ref
  notes: String,
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

paymentSchema.index({ customerId: 1 });
paymentSchema.index({ invoiceId: 1 });
paymentSchema.index({ paymentDate: -1 });

export default mongoose.model('Payment', paymentSchema);
