import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  leadNumber: { type: String, required: true, unique: true, uppercase: true }, // e.g. LED-2026-0001
  companyName: { type: String, required: true, trim: true },
  contactPerson: { type: String, required: true, trim: true },
  mobile: { type: String, required: true, trim: true },
  whatsapp: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  location: { type: String, default: 'Kozhikode' },
  city: { type: String, default: 'Kozhikode' },
  district: { type: String, default: 'Kozhikode' },
  state: { type: String, default: 'Kerala' },
  country: { type: String, default: 'India' },
  leadType: {
    type: String,
    enum: ['B2B Reseller', 'Printing Shop', 'Corporate', 'School / College', 'Hospital', 'Hotel', 'Government Institution', 'Direct Customer'],
    default: 'B2B Reseller'
  },
  businessType: { type: String, default: 'ID Card Supplier' },
  interestedProducts: [{
    type: String,
    enum: [
      'PVC Blank Cards (PACTO)',
      'Smart Cards (MIFARE 1K/4K)',
      'RFID Cards (125KHz)',
      'NFC Cards (NTAG213/215/216)',
      'Hotel Key Cards (Encoded)',
      'Hospital OP Cards',
      'Card Printers (Evolis / Zebra / Entrust)',
      'Printer Ribbons (YMCKO)',
      'Custom Printed Lanyards',
      'Card Holders & Yoyo Reels',
      'Button Badges & Keychains',
      'Other'
    ]
  }],
  source: {
    type: String,
    enum: ['Meta Ads', 'WhatsApp Inquiry', 'Inbound Call', 'IndiaMART', 'GeM Portal', 'Website Form', 'Referral', 'Walk-in', 'Trade Expo'],
    default: 'Meta Ads'
  },
  campaignName: { type: String, default: 'Kerala B2B Wholesale Campaign' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  leadStatus: {
    type: String,
    enum: ['CREATED', 'CONTACTED', 'QUALIFIED', 'DISQUALIFIED', 'CONVERTED'],
    default: 'CREATED'
  },
  salesOutcome: {
    type: String,
    enum: [
      'Interested',
      'Not Interested',
      'Busy',
      'Call Back',
      'Details Sent on WhatsApp',
      'Price Shared',
      'Sample Requested',
      'Quotation Sent',
      'Negotiation',
      'Order Confirmed',
      'No Response'
    ],
    default: 'Interested'
  },
  disqualificationReason: { type: String },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
    default: 'MEDIUM'
  },
  estimatedValue: { type: Number, default: 0 },
  leadScore: { type: Number, default: 50 },
  lastContactDate: { type: Date },
  nextFollowUpDate: { type: Date },
  remarks: { type: String },
  convertedCustomerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  convertedAt: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

leadSchema.index({ mobile: 1 });
leadSchema.index({ leadStatus: 1 });
leadSchema.index({ assignedTo: 1 });
leadSchema.index({ createdAt: -1 });

export default mongoose.model('Lead', leadSchema);
