import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  assignedDepartmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  dueDate: { type: Date, required: true },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
    default: 'MEDIUM'
  },
  status: {
    type: String,
    enum: ['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED', 'CANCELLED'],
    default: 'TODO'
  },
  relatedTo: {
    entityType: { type: String, enum: ['LEAD', 'CUSTOMER', 'ORDER', 'PRODUCTION', 'GENERAL'], default: 'GENERAL' },
    entityId: { type: String }
  },
  checklist: [{
    text: String,
    completed: { type: Boolean, default: false }
  }],
  comments: [{
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    authorName: String,
    text: String,
    createdAt: { type: Date, default: Date.now }
  }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ dueDate: 1 });

export default mongoose.model('Task', taskSchema);
