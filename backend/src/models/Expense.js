import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  expenseNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. EXP-2026-0001
  category: {
    type: String,
    enum: [
      'Raw Materials',
      'Courier & Freight',
      'Machine Maintenance',
      'Electricity & Utilities',
      'Salaries & Wages',
      'Marketing & Ads',
      'Office & Pantry',
      'Rent & Plant',
      'Software & IT',
      'Other'
    ],
    required: true
  },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  amount: { type: Number, required: true, min: 0.01 },
  gstPaid: { type: Number, default: 0 },
  paymentMode: {
    type: String,
    enum: ['BANK_TRANSFER', 'UPI', 'PETTY_CASH', 'CREDIT_CARD'],
    default: 'BANK_TRANSFER'
  },
  vendorName: { type: String, required: true },
  date: { type: Date, default: Date.now },
  billInvoiceNumber: String,
  receiptUrl: String,
  notes: String,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

expenseSchema.index({ category: 1 });
expenseSchema.index({ date: -1 });

export default mongoose.model('Expense', expenseSchema);
