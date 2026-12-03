import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  userName: { type: String, default: 'System' },
  userEmail: { type: String },
  userRole: { type: String },
  action: {
    type: String,
    enum: ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'EXPORT', 'IMPORT', 'APPROVE', 'REJECT', 'ASSIGN'],
    required: true
  },
  module: { type: String, required: true },
  recordId: { type: String },
  recordName: { type: String },
  ipAddress: { type: String },
  userAgent: { type: String },
  changes: [{
    field: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed
  }],
  details: { type: String }
}, { timestamps: true });

auditLogSchema.index({ module: 1, action: 1, createdAt: -1 });
auditLogSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('AuditLog', auditLogSchema);
