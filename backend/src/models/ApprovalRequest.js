import mongoose from 'mongoose';

const approvalRequestSchema = new mongoose.Schema({
  approvalNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. APR-2026-0001
  type: {
    type: String,
    enum: [
      'DISCOUNT_OVER_15',
      'PURCHASE_OVER_50K',
      'LEAVE_APPLICATION',
      'CREDIT_LIMIT_OVERRIDE',
      'CUSTOM'
    ],
    required: true
  },
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  approverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  approverRole: { type: String, default: 'DEPT_HEAD' },
  module: { type: String, required: true }, // 'quotations', 'purchase', 'hr'
  recordId: { type: String, required: true },
  recordDetails: String,
  requestedValue: mongoose.Schema.Types.Mixed, // e.g. { discountPercent: 20 }
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },
  comments: String,
  actionDate: Date,
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

approvalRequestSchema.index({ status: 1 });
approvalRequestSchema.index({ requesterId: 1 });
approvalRequestSchema.index({ approverId: 1 });

export default mongoose.model('ApprovalRequest', approvalRequestSchema);
