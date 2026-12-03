import mongoose from 'mongoose';

const stageItemSchema = new mongoose.Schema({
  stageName: {
    type: String,
    enum: ['Printing', 'Lamination', 'Die Cutting', 'Chip Encoding', 'Quality Inspection', 'Packing'],
    required: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED'],
    default: 'PENDING'
  },
  operatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  operatorName: String,
  startTime: Date,
  endTime: Date,
  wastageQuantity: { type: Number, default: 0 },
  remarks: String
}, { _id: false });

const materialItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'PCS' }
}, { _id: false });

const jobCardSchema = new mongoose.Schema({
  jobCardNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. JC-2026-0001
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
  orderNumber: { type: String, required: true },
  clientName: { type: String, required: true },
  designRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'DesignRequest' },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: { type: String, required: true },
  targetQuantity: { type: Number, required: true },
  goodQuantity: { type: Number, default: 0 },
  wasteQuantity: { type: Number, default: 0 },
  machineAssigned: {
    type: String,
    enum: [
      'Indigo 7900 Digital Press',
      'Evolis Primacy 2 Print Station #1',
      'Evolis Primacy 2 Print Station #2',
      'Zebra ZC300 Fast Line',
      'Heavy-Duty Hydraulic Lamination Press',
      'High-Speed Auto Die Punch Machine',
      'RFID Contactless Chip Encoder Station',
      'Manual Assembly & Packing Desk'
    ],
    default: 'Indigo 7900 Digital Press'
  },
  operatorEmployeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  stages: [stageItemSchema],
  rawMaterialsConsumed: [materialItemSchema],
  jobStatus: {
    type: String,
    enum: ['PLANNED', 'IN_PROGRESS', 'QC_PENDING', 'COMPLETED', 'ON_HOLD'],
    default: 'PLANNED'
  },
  plannedStartDate: { type: Date, default: Date.now },
  plannedEndDate: Date,
  actualEndDate: Date,
  notes: String,
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

jobCardSchema.index({ orderId: 1 });
jobCardSchema.index({ jobStatus: 1 });

export default mongoose.model('JobCard', jobCardSchema);
