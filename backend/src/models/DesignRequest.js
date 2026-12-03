import mongoose from 'mongoose';

const fileItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  version: { type: Number, default: 1 },
  type: {
    type: String,
    enum: ['BRIEF', 'PROOF', 'PRINT_READY', 'REVISION'],
    default: 'PROOF'
  },
  uploadedAt: { type: Date, default: Date.now }
}, { _id: false });

const designRequestSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
  orderNumber: { type: String },
  clientName: { type: String, required: true },
  designerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  brief: { type: String, required: true },
  cardOrientation: {
    type: String,
    enum: ['HORIZONTAL (CR80)', 'VERTICAL (CR80)', 'CUSTOM'],
    default: 'HORIZONTAL (CR80)'
  },
  specifications: {
    slotPunch: { type: Boolean, default: false },
    magneticStripe: { type: Boolean, default: false },
    chipEncoding: { type: Boolean, default: false },
    foilStamping: { type: Boolean, default: false },
    uvOverlay: { type: Boolean, default: false }
  },
  files: [fileItemSchema],
  clientApprovalStatus: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'CHANGES_REQUESTED'],
    default: 'PENDING'
  },
  feedbackHistory: [{
    author: String,
    text: String,
    createdAt: { type: Date, default: Date.now }
  }],
  approvalDate: Date,
  turnaroundHours: { type: Number, default: 24 },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

designRequestSchema.index({ orderId: 1 });
designRequestSchema.index({ clientApprovalStatus: 1 });

export default mongoose.model('DesignRequest', designRequestSchema);
