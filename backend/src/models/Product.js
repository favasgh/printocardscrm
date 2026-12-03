import mongoose from 'mongoose';

const slabPricingSchema = new mongoose.Schema({
  minQty: { type: Number, required: true },
  maxQty: { type: Number },
  price: { type: Number, required: true }
}, { _id: false });

const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  malayalamName: { type: String, trim: true },
  brand: {
    type: String,
    enum: ['Printocards', 'PACTO', 'Evolis', 'Zebra', 'Entrust', 'HID', 'Other'],
    default: 'Printocards'
  },
  category: {
    type: String,
    enum: [
      'PVC Blank Cards (PACTO)',
      'CR80 Cards',
      'CR79 Cards',
      'Smart Cards (MIFARE 1K/4K)',
      'RFID Cards (125KHz)',
      'NFC Cards (NTAG)',
      'Hotel Key Cards',
      'Hospital OP Cards',
      'Wooden Cards',
      'Card Printers',
      'Printer Ribbons',
      'Custom Lanyards',
      'Card Holders',
      'Yoyo Reels',
      'Button Badges',
      'Keychains',
      'Accessories',
      'Other'
    ],
    required: true
  },
  unit: {
    type: String,
    enum: ['PCS', 'BOX (250)', 'BOX (500)', 'ROLL', 'SET', 'PKT (100)'],
    default: 'PCS'
  },
  hsnCode: { type: String, default: '39269099' },
  gstRate: { type: Number, enum: [0, 5, 12, 18, 28], default: 18 },
  sellingPrice: { type: Number, required: true },
  slabPricing: [slabPricingSchema],
  costPrice: { type: Number, required: true }, // Field-level restricted: Accounts & Management only
  currentStock: { type: Number, default: 0 },
  reorderLevel: { type: Number, default: 500 },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
  isBatchTracked: { type: Boolean, default: false },
  isSerialTracked: { type: Boolean, default: false },
  specifications: {
    dimensions: { type: String, default: '85.6mm x 54mm (CR80 Standard)' },
    thickness: { type: String, default: '0.76mm (30 Mil)' },
    material: { type: String, default: '100% Virgin PVC' },
    chipType: { type: String },
    color: { type: String, default: 'Ultra White' }
  },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

productSchema.index({ sku: 1 });
productSchema.index({ category: 1 });
productSchema.index({ brand: 1 });

export default mongoose.model('Product', productSchema);
