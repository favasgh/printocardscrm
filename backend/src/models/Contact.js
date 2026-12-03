import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  name: { type: String, required: true },
  designation: { type: String },
  department: { type: String },
  mobile: { type: String, required: true },
  whatsapp: { type: String },
  email: { type: String },
  isPrimary: { type: Boolean, default: false },
  notes: { type: String },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Contact', contactSchema);
