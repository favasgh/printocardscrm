import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, uppercase: true, unique: true },
  description: { type: String },
  icon: { type: String, default: 'Building2' },
  headEmployeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  parentDepartmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  allowedModules: [{ type: String }],
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Department', departmentSchema);
