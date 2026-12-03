import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  campaignName: { type: String, required: true, trim: true },
  campaignCode: { type: String, required: true, unique: true, uppercase: true }, // e.g. CMP-2026-001
  platform: {
    type: String,
    enum: [
      'Meta Ads (FB/IG)',
      'Google Search Ads',
      'IndiaMART',
      'Click-to-WhatsApp Ads',
      'Website SEO',
      'Trade Expo / Print Fair',
      'Direct Referral'
    ],
    required: true
  },
  targetAudience: { type: String, default: 'B2B Printing shops, Schools, Hospitals, Hotels' },
  targetDistricts: [{
    type: String,
    enum: [
      'Kozhikode', 'Malappuram', 'Ernakulam', 'Kannur', 'Thrissur',
      'Palakkad', 'Kollam', 'Thiruvananthapuram', 'Kottayam', 'GCC / UAE', 'All India'
    ]
  }],
  budget: { type: Number, required: true, min: 0 },
  totalSpend: { type: Number, default: 0 },
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  status: {
    type: String,
    enum: ['PLANNED', 'ACTIVE', 'PAUSED', 'COMPLETED'],
    default: 'ACTIVE'
  },
  metrics: {
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    leadsGenerated: { type: Number, default: 0 },
    dealsWon: { type: Number, default: 0 },
    revenueGenerated: { type: Number, default: 0 },
    costPerLead: { type: Number, default: 0 },
    roiPercentage: { type: Number, default: 0 }
  },
  utmSource: String,
  utmCampaign: String,
  notes: String,
  createdById: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

campaignSchema.index({ platform: 1 });
campaignSchema.index({ status: 1 });

export default mongoose.model('Campaign', campaignSchema);
