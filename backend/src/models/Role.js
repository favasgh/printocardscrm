import mongoose from 'mongoose';
import { DATA_SCOPES } from '../config/constants.js';

const permissionItemSchema = new mongoose.Schema({
  module: { type: String, required: true },
  actions: [{ type: String }],
  fieldRestrictions: [{
    field: String,
    allowed: { type: Boolean, default: false }
  }]
}, { _id: false });

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, uppercase: true, unique: true },
  description: { type: String },
  isSystemRole: { type: Boolean, default: false },
  dataScope: {
    type: String,
    enum: Object.values(DATA_SCOPES),
    default: DATA_SCOPES.OWN
  },
  permissions: [permissionItemSchema],
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Role', roleSchema);
