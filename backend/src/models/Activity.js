import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  actorName: { type: String },
  type: {
    type: String,
    enum: ['NOTE', 'CALL_LOG', 'WHATSAPP_SENT', 'STATUS_CHANGE', 'STAGE_MOVE', 'QUOTATION_CREATED', 'TASK_COMPLETED', 'CUSTOMER_CONVERTED'],
    required: true
  },
  title: { type: String, required: true },
  description: { type: String },
  callOutcome: { type: String },
  callDurationSeconds: { type: Number, default: 0 },
  whatsappTemplateUsed: { type: String },
  attachments: [{
    fileName: String,
    fileUrl: String,
    fileSize: Number
  }],
  mentions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }]
}, { timestamps: true });

activitySchema.index({ leadId: 1, createdAt: -1 });
activitySchema.index({ customerId: 1, createdAt: -1 });

export default mongoose.model('Activity', activitySchema);
