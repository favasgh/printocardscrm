import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema({
  parameter: {
    type: String,
    enum: [
      'Color Fidelity & Pantone Match',
      'Lamination Peel & Bond Strength',
      'RFID / NFC Chip Readability Test',
      'Slot Punch Clean Edge & Centering',
      'Surface Scratch & Dust Check',
      'Barcode / QR Code Scanner Verification',
      'Quantity Count & Packaging Standard'
    ],
    required: true
  },
  passed: { type: Boolean, default: true },
  notes: String
}, { _id: false });

const qcRecordSchema = new mongoose.Schema({
  qcNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. QC-2026-0001
  jobCardId: { type: mongoose.Schema.Types.ObjectId, ref: 'JobCard', required: true },
  jobCardNumber: { type: String, required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
  orderNumber: { type: String, required: true },
  clientName: { type: String, required: true },
  inspectorEmployeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  inspectedQuantity: { type: Number, required: true },
  passedQuantity: { type: Number, required: true },
  rejectedQuantity: { type: Number, default: 0 },
  checklist: [checklistItemSchema],
  qcStatus: {
    type: String,
    enum: ['PASS', 'FAIL', 'REWORK_REQUESTED'],
    default: 'PASS'
  },
  reworkReason: String,
  qcNotes: String,
  signOffDate: { type: Date, default: Date.now },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

qcRecordSchema.index({ jobCardId: 1 });
qcRecordSchema.index({ qcStatus: 1 });

export default mongoose.model('QCRecord', qcRecordSchema);
