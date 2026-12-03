import mongoose from 'mongoose';

const targetSchema = new mongoose.Schema({
  targetCode: { type: String, required: true, unique: true, uppercase: true }, // e.g. TGT-2026-0001
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  monthYear: { type: String, required: true }, // e.g. '2026-11'
  targetType: {
    type: String,
    enum: ['SALES_REVENUE', 'PRODUCTION_UNITS', 'LEADS_GENERATED', 'DISPATCH_PACKAGES'],
    required: true
  },
  targetValue: { type: Number, required: true, min: 1 },
  achievedValue: { type: Number, default: 0 },
  achievementPercentage: { type: Number, default: 0 },
  unit: { type: String, default: '₹' },
  notes: String,
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

targetSchema.index({ employeeId: 1, monthYear: 1, targetType: 1 }, { unique: true });

export default mongoose.model('Target', targetSchema);
