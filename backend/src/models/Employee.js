import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true, uppercase: true },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, trim: true, default: '' },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  mobile: { type: String, required: true, trim: true },
  whatsapp: { type: String, trim: true },
  photoUrl: { type: String, default: '' },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  designation: { type: String, required: true },
  reportingManagerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
  roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
  status: {
    type: String,
    enum: ['ACTIVE', 'PROBATION', 'INACTIVE', 'SUSPENDED'],
    default: 'ACTIVE'
  },
  joiningDate: { type: Date, default: Date.now },
  documents: [{
    title: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  preferences: {
    language: { type: String, enum: ['en', 'ml'], default: 'en' },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' }
  },
  refreshToken: { type: String, select: false },
  lastLoginAt: { type: Date },
  isDeleted: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

employeeSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`.trim();
});

employeeSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

employeeSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('Employee', employeeSchema);
