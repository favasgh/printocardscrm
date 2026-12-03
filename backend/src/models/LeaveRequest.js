import mongoose from 'mongoose';

const leaveRequestSchema = new mongoose.Schema({
  requestNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. LEV-2026-0001
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  leaveType: {
    type: String,
    enum: ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Maternity/Paternity', 'Compensatory Off'],
    default: 'Casual Leave'
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  daysCount: { type: Number, required: true, min: 0.5 },
  reason: { type: String, required: true },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  approvalComments: String,
  actionDate: Date,
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

leaveRequestSchema.index({ employeeId: 1 });
leaveRequestSchema.index({ status: 1 });

export default mongoose.model('LeaveRequest', leaveRequestSchema);
