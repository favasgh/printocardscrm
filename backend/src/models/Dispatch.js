import mongoose from 'mongoose';

const dispatchSchema = new mongoose.Schema({
  dispatchNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. DSP-2026-0001
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
  orderNumber: { type: String, required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  clientName: { type: String, required: true },
  recipientContact: {
    contactPerson: String,
    phone: String,
    shippingAddress: String,
    city: String,
    state: String,
    pincode: String
  },
  boxesCount: { type: Number, default: 1 },
  grossWeightKg: { type: Number, default: 1.5 },
  courierPartner: {
    type: String,
    enum: [
      'DTDC Express',
      'ST Courier (Kerala / TN)',
      'The Professional Couriers',
      'Kerala Roadways Transport',
      'Speed Post (India Post)',
      'Hand Delivery / Plant Pickup',
      'Other Cargo'
    ],
    default: 'DTDC Express'
  },
  trackingNumber: { type: String, trim: true },
  dispatchDate: { type: Date, default: Date.now },
  expectedDeliveryDate: Date,
  deliveredDate: Date,
  deliveryStatus: {
    type: String,
    enum: ['PACKED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED'],
    default: 'PACKED'
  },
  proofOfDeliveryUrl: String,
  shippingChallanPdf: String,
  remarks: String,
  handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

dispatchSchema.index({ orderId: 1 });
dispatchSchema.index({ trackingNumber: 1 });

export default mongoose.model('Dispatch', dispatchSchema);
