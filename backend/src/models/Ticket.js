import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  ticketNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. TCK-2026-0001
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  clientName: { type: String, required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' },
  orderNumber: String,
  category: {
    type: String,
    enum: [
      'Card Defect / Reprint',
      'Chip Read Failure / Encoding',
      'Courier Delay / Damage',
      'Lanyard / Accessory Quality',
      'Billing / GST Invoice Query',
      'General Inquiry'
    ],
    required: true
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
    default: 'MEDIUM'
  },
  subject: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  assignedEmployeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  slaDueDate: {
    type: Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // Default 24h SLA
  },
  status: {
    type: String,
    enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
    default: 'OPEN'
  },
  resolutionNotes: String,
  resolvedDate: Date,
  customerRating: { type: Number, min: 1, max: 5 },
  createdById: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

ticketSchema.index({ customerId: 1 });
ticketSchema.index({ status: 1 });
ticketSchema.index({ priority: 1 });
ticketSchema.index({ slaDueDate: 1 });

export default mongoose.model('Ticket', ticketSchema);
