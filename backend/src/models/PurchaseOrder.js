import mongoose from 'mongoose';

const poItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'PCS' },
  unitPrice: { type: Number, required: true },
  taxRate: { type: Number, default: 18 },
  taxAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true }
}, { _id: false });

const grnItemSchema = new mongoose.Schema({
  grnNumber: { type: String, required: true },
  receivedDate: { type: Date, default: Date.now },
  receivedQuantity: { type: Number, required: true },
  remarks: String,
  receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }
}, { _id: false });

const purchaseOrderSchema = new mongoose.Schema({
  poNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. PO-2026-0001
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  vendorName: { type: String, required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  orderDate: { type: Date, default: Date.now },
  expectedDeliveryDate: Date,
  items: [poItemSchema],
  subTotal: { type: Number, required: true },
  taxTotal: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true },
  status: {
    type: String,
    enum: ['DRAFT', 'ORDERED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED'],
    default: 'DRAFT'
  },
  grnRecords: [grnItemSchema],
  vendorBillNumber: String,
  paymentStatus: {
    type: String,
    enum: ['UNPAID', 'PARTIALLY_PAID', 'PAID'],
    default: 'UNPAID'
  },
  notes: String,
  createdById: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

purchaseOrderSchema.index({ vendorId: 1 });
purchaseOrderSchema.index({ status: 1 });
purchaseOrderSchema.index({ orderDate: -1 });

export default mongoose.model('PurchaseOrder', purchaseOrderSchema);
