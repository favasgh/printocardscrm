import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true, default: 'Printo Cards & Technologies' },
  legalName: { type: String, default: 'Printo Cards & Technologies Pvt Ltd' },
  tagline: { type: String, default: 'ISO 9001:2015 Certified PVC & Smart Card Manufacturers' },
  subBrand: { type: String, default: 'PACTO - Blank PVC Wholesale' },
  gstin: { type: String, default: '32AAECP1234F1Z8' },
  cin: { type: String, default: 'U72900KL2018PTC054321' },
  pan: { type: String, default: 'AAECP1234F' },
  email: { type: String, default: 'contact@printocards.com' },
  salesEmail: { type: String, default: 'sales@printocards.com' },
  phone: { type: String, default: '+91 98470 12345' },
  supportPhone: { type: String, default: '+91 495 2720000' },
  website: { type: String, default: 'https://printocards.com' },
  logoUrl: { type: String, default: '' },
  headquarters: {
    addressLine1: { type: String, default: 'Printo Tower, Near Mavoor Road Junction' },
    addressLine2: { type: String, default: 'Arayidathupalam' },
    city: { type: String, default: 'Kozhikode' },
    district: { type: String, default: 'Kozhikode' },
    state: { type: String, default: 'Kerala' },
    country: { type: String, default: 'India' },
    pincode: { type: String, default: '673004' }
  },
  bankDetails: {
    bankName: { type: String, default: 'State Bank of India' },
    accountName: { type: String, default: 'Printo Cards & Technologies' },
    accountNumber: { type: String, default: '38901234567' },
    ifscCode: { type: String, default: 'SBIN0000861' },
    branchName: { type: String, default: 'Calicut Main Branch' }
  },
  upiId: { type: String, default: 'printocards@sbi' },
  currency: { type: String, default: 'INR' },
  currencySymbol: { type: String, default: '₹' },
  termsAndConditions: {
    type: String,
    default: '1. 100% advance or approved credit limit for dispatch. 2. Goods once sold cannot be taken back unless manufacturing defect reported within 48 hours of delivery. 3. Disputes subject to Kozhikode jurisdiction.'
  },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Organization', organizationSchema);
