import mongoose from 'mongoose';

const customFieldSchema = new mongoose.Schema({
  entity: {
    type: String,
    enum: ['LEAD', 'CUSTOMER', 'PRODUCT', 'ORDER', 'INVOICE'],
    required: true
  },
  fieldName: { type: String, required: true, trim: true }, // e.g. 'collegeAffiliationCode'
  fieldLabel: { type: String, required: true, trim: true }, // e.g. 'University / College Affiliation Code'
  fieldType: {
    type: String,
    enum: ['TEXT', 'NUMBER', 'DROPDOWN', 'DATE', 'BOOLEAN'],
    default: 'TEXT'
  },
  options: [{ type: String }],
  isRequired: { type: Boolean, default: false },
  defaultValue: mongoose.Schema.Types.Mixed,
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

customFieldSchema.index({ entity: 1, fieldName: 1 }, { unique: true });

export default mongoose.model('CustomField', customFieldSchema);
