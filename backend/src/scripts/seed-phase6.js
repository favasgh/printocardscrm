import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import Campaign from '../models/Campaign.js';
import WhatsAppTemplate from '../models/WhatsAppTemplate.js';
import Ticket from '../models/Ticket.js';
import Customer from '../models/Customer.js';
import SalesOrder from '../models/SalesOrder.js';
import Employee from '../models/Employee.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedPhase6 = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/printo_erp';
    await mongoose.connect(mongoUri);
    console.log('[Phase 6 Seed] Connected to MongoDB');

    const admin = await Employee.findOne({ email: 'favas@printocards.com' }) || await Employee.findOne();
    const supportAgent = await Employee.findOne({ email: 'arun.sales@printocards.com' }) || admin;
    const customers = await Customer.find();
    const orders = await SalesOrder.find();

    const customer1 = customers[0];
    const customer2 = customers[1] || customers[0];
    const order1 = orders[0];

    // Clear existing
    await Campaign.deleteMany({});
    await WhatsAppTemplate.deleteMany({});
    await Ticket.deleteMany({});
    console.log('[Phase 6 Seed] Cleared existing campaigns, templates, tickets');

    // 1. Seed Campaigns
    const camp1 = await Campaign.create({
      campaignName: 'Meta Ads - Kerala Schools ID Cards 2026',
      campaignCode: 'CMP-2026-001',
      platform: 'Meta Ads (FB/IG)',
      targetAudience: 'School Principals, PTAs, Printing shops in Malabar',
      targetDistricts: ['Kozhikode', 'Malappuram', 'Kannur', 'Thrissur'],
      budget: 25000,
      totalSpend: 18400,
      startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
      metrics: {
        impressions: 48500,
        clicks: 1420,
        leadsGenerated: 32,
        dealsWon: 6,
        revenueGenerated: 145000,
        costPerLead: 575,
        roiPercentage: 688
      },
      utmSource: 'facebook_lead_ad',
      utmCampaign: 'kerala_school_season_2026',
      notes: 'High conversion for custom sublimation lanyards + student CR80 smart cards',
      createdById: admin?._id
    });

    const camp2 = await Campaign.create({
      campaignName: 'Google Search - RFID Hotel Key Cards Kochi & GCC',
      campaignCode: 'CMP-2026-002',
      platform: 'Google Search Ads',
      targetAudience: 'Hotels, Resorts, Serviced Apartments in Kerala & UAE',
      targetDistricts: ['Ernakulam', 'Kottayam', 'GCC / UAE'],
      budget: 40000,
      totalSpend: 28500,
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
      metrics: {
        impressions: 22000,
        clicks: 890,
        leadsGenerated: 19,
        dealsWon: 4,
        revenueGenerated: 280000,
        costPerLead: 1500,
        roiPercentage: 882
      },
      utmSource: 'google_adwords',
      utmCampaign: 'hotel_key_cards_hospitality',
      notes: 'B2B luxury wooden & contactless RFID MIFARE key cards for resorts',
      createdById: admin?._id
    });

    const camp3 = await Campaign.create({
      campaignName: 'IndiaMART - PACTO Blank PVC Cards Wholesale',
      campaignCode: 'CMP-2026-003',
      platform: 'IndiaMART',
      targetAudience: 'Card printing shops, Digital presses, Resellers across South India',
      targetDistricts: ['All India'],
      budget: 15000,
      totalSpend: 15000,
      startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
      status: 'COMPLETED',
      metrics: {
        impressions: 65000,
        clicks: 3400,
        leadsGenerated: 45,
        dealsWon: 12,
        revenueGenerated: 198000,
        costPerLead: 333,
        roiPercentage: 1220
      },
      utmSource: 'indiamart_b2b',
      notes: 'Wholesale PACTO SuperWhite boxes lead driver',
      createdById: admin?._id
    });

    console.log('[Phase 6 Seed] Seeded Campaigns (3)');

    // 2. Seed WhatsApp Templates
    const wt1 = await WhatsAppTemplate.create({
      templateCode: 'WHA-INTRO-01',
      title: 'Initial Lead Greeting & Product Catalog',
      language: 'Bilingual',
      category: 'LEAD_GREETING',
      bodyText: `Hello {name}, greetings from Printo Cards & Technologies, Kozhikode! 👋

Thank you for your enquiry regarding {product} for {company}. We are an ISO 9001:2015 certified manufacturer of PVC cards, smart RFID cards, card printers, and custom lanyards.

View our full product catalog and wholesale prices here: https://printocards.com/catalog

How many cards/units are you planning for this requirement? Please let us know so we can share the best quantity-slab price!`,
      malayalamText: `നമസ്കാരം {name}, പ്രിന്റോ കാർഡ്സ് ആൻഡ് ടെക്നോളജീസ് (കോഴിക്കോട്) നിന്നുമുള്ള അഭിവാദ്യങ്ങൾ! 👋

{company} നായുള്ള {product} ആവശ്യവുമായി ബന്ധപ്പെട്ട താങ്കളുടെ അന്വേഷണത്തിന് നന്ദി. ഞങ്ങൾ ISO 9001:2015 സർട്ടിഫൈഡ് PVC കാർഡ്, RFID സ്മാർട്ട് കാർഡ്, പ്രിന്ററുകൾ എന്നിവ നിർമ്മിച്ചു നൽകുന്നു.

എത്ര എണ്ണമാണ് താങ്കൾക്ക് ആവശ്യമുള്ളത് എന്ന് അറിയിക്കുമോ? ഏറ്റവും കുറഞ്ഞ ഹോൾസെയിൽ നിരക്കിലുള്ള ക്വട്ടേഷൻ ഞങ്ങൾ അയച്ചു തരാം!`,
      variables: ['{name}', '{company}', '{product}']
    });

    const wt2 = await WhatsAppTemplate.create({
      templateCode: 'WHA-QUOTE-02',
      title: 'Quotation Share with Direct PDF Link',
      language: 'English',
      category: 'QUOTATION_SHARE',
      bodyText: `Dear {name},

We are pleased to share our official quotation for {company}.

📄 View & Download Branded Quotation:
{quote_link}

Our offer is valid for 15 days with free sample verification and priority Kozhikode plant dispatch. Please reply here or call us at +91 495 2723456 to confirm!

Best regards,
Printo Cards Sales Team`,
      variables: ['{name}', '{company}', '{quote_link}']
    });

    const wt3 = await WhatsAppTemplate.create({
      templateCode: 'WHA-DISP-03',
      title: 'Dispatch & Courier AWB Tracking Notification',
      language: 'English',
      category: 'DISPATCH_TRACKING',
      bodyText: `Great news {name}! 🎉

Your order #{order_no} from Printo Cards & Technologies has been quality inspected under ISO 9001 standards and dispatched today.

🚚 Courier Partner: {courier}
📦 Tracking AWB: {tracking_no}
Track your shipment live: https://www.dtdc.in/tracking.asp

Thank you for trusting Printocards!`,
      variables: ['{name}', '{order_no}', '{courier}', '{tracking_no}']
    });

    const wt4 = await WhatsAppTemplate.create({
      templateCode: 'WHA-PAY-04',
      title: 'Payment Due Reminder & UPI QR Link',
      language: 'English',
      category: 'PAYMENT_REMINDER',
      bodyText: `Dear {name},

Greetings from Printo Cards Accounts Department.

This is a gentle reminder that a balance payment of ₹{amount_due} is pending against invoice #{invoice_no} for {company}.

UPI ID for instant payment: printocards@sbi
Bank Transfer (NEFT): SBI Mavoor Road, A/C: 12340500123456, IFSC: SBIN0004819.

Kindly share the UTR/screenshot once completed. Thank you!`,
      variables: ['{name}', '{company}', '{amount_due}', '{invoice_no}']
    });

    console.log('[Phase 6 Seed] Seeded WhatsApp Templates (4)');

    // 3. Seed Support Tickets
    const tck1 = await Ticket.create({
      ticketNumber: 'TCK-2026-0001',
      customerId: customer1?._id,
      clientName: customer1?.companyName || 'Kozhikode Medical College Hospital',
      orderId: order1?._id,
      orderNumber: order1?.orderNumber || 'ORD-2026-0001',
      category: 'Chip Read Failure / Encoding',
      priority: 'HIGH',
      subject: 'Hospital OP Barcode Scanner Alignment Calibration',
      description: 'Medical OP counter #3 Honeywell scanner reports intermittent reads on 15 sample cards from box 2. Need field engineer inspection or replacement.',
      assignedEmployeeId: supportAgent?._id,
      slaDueDate: new Date(Date.now() + 12 * 60 * 60 * 1000),
      status: 'IN_PROGRESS',
      createdById: admin?._id
    });

    const tck2 = await Ticket.create({
      ticketNumber: 'TCK-2026-0002',
      customerId: customer2?._id,
      clientName: customer2?.companyName || 'Calicut University Students Union',
      category: 'Lanyard / Accessory Quality',
      priority: 'MEDIUM',
      subject: 'Request for Extra 50 Yoyo Reels for Staff Badges',
      description: 'University senate staff require additional 50 heavy-duty chrome yoyo badge reels matching existing order ribbon color.',
      assignedEmployeeId: supportAgent?._id,
      slaDueDate: new Date(Date.now() - 4 * 60 * 60 * 1000),
      status: 'RESOLVED',
      resolutionNotes: 'Dispatched 50 chrome yoyo reels via local Kozhikode plant courier on same day.',
      resolvedDate: new Date(),
      customerRating: 5,
      createdById: admin?._id
    });

    console.log('[Phase 6 Seed] Seeded Support Tickets (2)');
    console.log('[Phase 6 Seed] Phase 6 Seed Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[Phase 6 Seed Error]:', err);
    process.exit(1);
  }
};

seedPhase6();
