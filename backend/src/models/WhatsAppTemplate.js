import mongoose from 'mongoose';

const whatsAppTemplateSchema = new mongoose.Schema({
  templateCode: { type: String, required: true, unique: true, uppercase: true }, // e.g. WHA-LEAD-01
  title: { type: String, required: true, trim: true },
  language: {
    type: String,
    enum: ['English', 'Malayalam', 'Bilingual'],
    default: 'English'
  },
  category: {
    type: String,
    enum: [
      'LEAD_GREETING',
      'QUOTATION_SHARE',
      'ORDER_CONFIRMATION',
      'DISPATCH_TRACKING',
      'PAYMENT_REMINDER',
      'CUSTOMER_SUPPORT'
    ],
    required: true
  },
  bodyText: { type: String, required: true },
  malayalamText: String,
  variables: [{ type: String }], // ['{name}', '{company}', '{product}', '{quote_link}', '{tracking_no}', '{amount_due}']
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

whatsAppTemplateSchema.index({ category: 1 });
whatsAppTemplateSchema.index({ isActive: 1 });

export default mongoose.model('WhatsAppTemplate', whatsAppTemplateSchema);
