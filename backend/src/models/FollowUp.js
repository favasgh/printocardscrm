import mongoose from 'mongoose';

const followUpSchema = new mongoose.Schema({
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  type: {
    type: String,
    enum: ['CALL', 'WHATSAPP', 'EMAIL', 'MEETING', 'SAMPLE_DISPATCH', 'VISIT'],
    default: 'CALL'
  },
  scheduledAt: { type: Date, required: true },
  title: { type: String, required: true },
  notes: { type: String },
  status: {
    type: String,
    enum: ['PENDING', 'COMPLETED', 'CANCELLED'],
    default: 'PENDING'
  },
  outcomeNotes: { type: String },
  completedAt: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

followUpSchema.index({ assignedTo: 1, scheduledAt: 1, status: 1 });
followUpSchema.index({ leadId: 1 });

export default mongoose.model('FollowUp', followUpSchema);
