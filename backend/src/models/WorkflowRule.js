import mongoose from 'mongoose';

const conditionSchema = new mongoose.Schema({
  field: { type: String, required: true },
  operator: {
    type: String,
    enum: ['EQUALS', 'NOT_EQUALS', 'GREATER_THAN', 'LESS_THAN', 'CONTAINS'],
    default: 'EQUALS'
  },
  value: { type: mongoose.Schema.Types.Mixed, required: true }
}, { _id: false });

const actionSchema = new mongoose.Schema({
  actionType: {
    type: String,
    enum: [
      'ASSIGN_EMPLOYEE',
      'SEND_NOTIFICATION',
      'SEND_WHATSAPP',
      'CREATE_TASK',
      'UPDATE_STATUS',
      'REQUIRE_APPROVAL'
    ],
    required: true
  },
  parameters: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { _id: false });

const workflowRuleSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  trigger: {
    type: String,
    enum: [
      'LEAD_CREATED',
      'ORDER_STATUS_CHANGED',
      'QUOTATION_DISCOUNT_REQUESTED',
      'QC_INSPECTION_FAILED',
      'PAYMENT_RECEIVED',
      'STOCK_LOW'
    ],
    required: true
  },
  conditions: [conditionSchema],
  actions: [actionSchema],
  isActive: { type: Boolean, default: true },
  executionCount: { type: Number, default: 0 },
  lastExecutedAt: Date,
  createdById: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

workflowRuleSchema.index({ trigger: 1 });
workflowRuleSchema.index({ isActive: 1 });

export default mongoose.model('WorkflowRule', workflowRuleSchema);
