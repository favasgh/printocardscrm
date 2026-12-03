import mongoose from 'mongoose';

const stockMovementSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
  type: {
    type: String,
    enum: ['PURCHASE_RECEIPT', 'SALES_DISPATCH', 'PRODUCTION_CONSUMPTION', 'STOCK_ADJUSTMENT', 'WAREHOUSE_TRANSFER', 'RETURN'],
    required: true
  },
  quantity: { type: Number, required: true }, // positive for addition, negative for reduction
  previousStock: { type: Number, required: true },
  newStock: { type: Number, required: true },
  referenceDocument: {
    docType: { type: String, enum: ['ORDER', 'PURCHASE_ORDER', 'JOB_CARD', 'MANUAL_ADJUSTMENT'], default: 'MANUAL_ADJUSTMENT' },
    docId: String,
    docNumber: String
  },
  batchNumber: String,
  serialNumbers: [String],
  notes: String,
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }
}, { timestamps: true });

stockMovementSchema.index({ productId: 1, createdAt: -1 });
stockMovementSchema.index({ warehouseId: 1 });

export default mongoose.model('StockMovement', stockMovementSchema);
