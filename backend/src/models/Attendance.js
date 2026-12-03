import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: Date, required: true }, // Normalized to UTC midnight
  checkInTime: { type: Date, default: Date.now },
  checkOutTime: Date,
  status: {
    type: String,
    enum: ['PRESENT', 'LATE', 'HALF_DAY', 'ON_LEAVE', 'ABSENT'],
    default: 'PRESENT'
  },
  workHours: { type: Number, default: 8 },
  notes: String,
  ipAddress: String,
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
