import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import Lead from '../models/Lead.js';
import Customer from '../models/Customer.js';
import Contact from '../models/Contact.js';
import Activity from '../models/Activity.js';
import FollowUp from '../models/FollowUp.js';
import Task from '../models/Task.js';
import Employee from '../models/Employee.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedCRM = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/printo_erp';
    await mongoose.connect(mongoUri);
    console.log('[CRM Seed] Connected to MongoDB');

    // Fetch existing staff for assignment
    const salesHead = await Employee.findOne({ email: 'arun.sales@printocards.com' });
    const teleLead = await Employee.findOne({ email: 'anjali.tele@printocards.com' });
    const teleCaller1 = await Employee.findOne({ email: 'sneha.tele@printocards.com' });
    const teleCaller2 = await Employee.findOne({ email: 'athira.tele@printocards.com' });
    const pactoSales = await Employee.findOne({ email: 'rahul.sales@printocards.com' });
    const designLead = await Employee.findOne({ email: 'vishnu.design@printocards.com' });

    const staffList = [salesHead, teleLead, teleCaller1, teleCaller2, pactoSales].filter(Boolean);

    // Clear CRM data
    await Lead.deleteMany({});
    await Customer.deleteMany({});
    await Contact.deleteMany({});
    await Activity.deleteMany({});
    await FollowUp.deleteMany({});
    await Task.deleteMany({});
    console.log('[CRM Seed] Cleared existing CRM collections');

    const rawLeads = [
      {
        companyName: 'Malabar Card Solutions',
        contactPerson: 'Sajid K',
        mobile: '+91 98471 20001',
        whatsapp: '+91 98471 20001',
        email: 'sajid@malabarcard.com',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        leadType: 'B2B Reseller',
        businessType: 'Printing & ID Shop',
        interestedProducts: ['PVC Blank Cards (PACTO)', 'Printer Ribbons (YMCKO)'],
        source: 'Meta Ads',
        leadStatus: 'QUALIFIED',
        salesOutcome: 'Quotation Sent',
        priority: 'HIGH',
        estimatedValue: 45000,
        remarks: 'Requires 5,000 PACTO CR80 blank cards and 2 Evolis Zenius ribbons.'
      },
      {
        companyName: 'Aster MIMS Hospital',
        contactPerson: 'Dr. Suresh V',
        mobile: '+91 98471 20002',
        whatsapp: '+91 98471 20002',
        email: 'procurement@mims.com',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        leadType: 'Hospital',
        businessType: 'Super Specialty Hospital',
        interestedProducts: ['Hospital OP Cards', 'Smart Cards (MIFARE 1K/4K)'],
        source: 'Inbound Call',
        leadStatus: 'CONTACTED',
        salesOutcome: 'Sample Requested',
        priority: 'URGENT',
        estimatedValue: 120000,
        remarks: 'Sample batch of 50 patient health OP cards with barcode requested.'
      },
      {
        companyName: 'Cochin Digital ID Hub',
        contactPerson: 'Biju Mathew',
        mobile: '+91 98471 20003',
        whatsapp: '+91 98471 20003',
        email: 'biju@cochinid.in',
        city: 'Ernakulam',
        district: 'Ernakulam',
        state: 'Kerala',
        leadType: 'Printing Shop',
        businessType: 'Digital Print Studio',
        interestedProducts: ['Card Printers (Evolis / Zebra / Entrust)', 'Custom Printed Lanyards'],
        source: 'IndiaMART',
        leadStatus: 'CREATED',
        salesOutcome: 'Interested',
        priority: 'MEDIUM',
        estimatedValue: 85000,
        remarks: 'Inquiry for Evolis Primacy 2 dual-sided card printer.'
      },
      {
        companyName: 'The Raviz Kadavu Luxury Resort',
        contactPerson: 'Pradeep Nambisan',
        mobile: '+91 98471 20004',
        whatsapp: '+91 98471 20004',
        email: 'frontdesk.kadavu@theraviz.com',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        leadType: 'Hotel',
        businessType: '5-Star Resort',
        interestedProducts: ['Hotel Key Cards (Encoded)', 'Card Holders & Yoyo Reels'],
        source: 'Referral',
        leadStatus: 'QUALIFIED',
        salesOutcome: 'Negotiation',
        priority: 'HIGH',
        estimatedValue: 65000,
        remarks: '13.56 MHz RFID contactless keycards with custom gold hot-foil logo.'
      },
      {
        companyName: 'Farook College Campus Store',
        contactPerson: 'Prof. Abdul Kareem',
        mobile: '+91 98471 20005',
        whatsapp: '+91 98471 20005',
        email: 'campus@farookcollege.ac.in',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        leadType: 'School / College',
        businessType: 'Autonomous College',
        interestedProducts: ['Custom Printed Lanyards', 'Smart Cards (MIFARE 1K/4K)'],
        source: 'Trade Expo',
        leadStatus: 'CONTACTED',
        salesOutcome: 'Price Shared',
        priority: 'MEDIUM',
        estimatedValue: 95000,
        remarks: '3,200 multi-color satin lanyards with metal dog-hook and safety buckle.'
      },
      {
        companyName: 'Calicut Wholesale Printers',
        contactPerson: 'Rasheed Ali',
        mobile: '+91 98471 20006',
        whatsapp: '+91 98471 20006',
        email: 'rasheed@calicutprinters.com',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        leadType: 'B2B Reseller',
        businessType: 'Wholesale Stationer',
        interestedProducts: ['PVC Blank Cards (PACTO)'],
        source: 'WhatsApp Inquiry',
        leadStatus: 'CONVERTED',
        salesOutcome: 'Order Confirmed',
        priority: 'HIGH',
        estimatedValue: 150000,
        remarks: 'Confirmed dealer order for 20,000 PACTO wholesale blank PVC cards.'
      },
      {
        companyName: 'Kannur Digital Print Mart',
        contactPerson: 'Dinesh Kumar',
        mobile: '+91 98471 20007',
        whatsapp: '+91 98471 20007',
        email: 'dinesh@kannurprint.com',
        city: 'Kannur',
        district: 'Kannur',
        state: 'Kerala',
        leadType: 'Printing Shop',
        businessType: 'Offset & Digital Print',
        interestedProducts: ['PVC Blank Cards (PACTO)', 'Card Holders & Yoyo Reels'],
        source: 'Meta Ads',
        leadStatus: 'DISQUALIFIED',
        salesOutcome: 'Not Interested',
        disqualificationReason: 'Only requested free samples without business credentials',
        priority: 'LOW',
        estimatedValue: 5000,
        remarks: 'Not an active business; disqualified.'
      },
      {
        companyName: 'Dubai Smart Identity FZE',
        contactPerson: 'Zuhair Al Hashemi',
        mobile: '+971 50 1234567',
        whatsapp: '+971 50 1234567',
        email: 'zuhair@dubaismartid.ae',
        city: 'Dubai',
        district: 'Dubai',
        state: 'Dubai',
        country: 'United Arab Emirates',
        leadType: 'B2B Reseller',
        businessType: 'GCC Card Distributor',
        interestedProducts: ['NFC Cards (NTAG213/215/216)', 'PVC Blank Cards (PACTO)'],
        source: 'Website Form',
        leadStatus: 'QUALIFIED',
        salesOutcome: 'Quotation Sent',
        priority: 'URGENT',
        estimatedValue: 480000,
        remarks: 'Export inquiry for 50,000 PACTO cards and 10,000 NTAG215 cards CIF Dubai.'
      },
      {
        companyName: 'Cyberpark Tech Solutions',
        contactPerson: 'Anand R',
        mobile: '+91 98471 20009',
        whatsapp: '+91 98471 20009',
        email: 'anand@cyberparktech.com',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        leadType: 'Corporate',
        businessType: 'Software Development Firm',
        interestedProducts: ['Smart Cards (MIFARE 1K/4K)', 'Custom Printed Lanyards'],
        source: 'Referral',
        leadStatus: 'CONTACTED',
        salesOutcome: 'Details Sent on WhatsApp',
        priority: 'MEDIUM',
        estimatedValue: 35000,
        remarks: 'Access control smart cards for 250 engineers.'
      },
      {
        companyName: 'Silver Hills Public School',
        contactPerson: 'Sister Mary V',
        mobile: '+91 98471 20010',
        whatsapp: '+91 98471 20010',
        email: 'office@silverhills.edu.in',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        leadType: 'School / College',
        businessType: 'CBSE Senior Secondary',
        interestedProducts: ['Button Badges & Keychains', 'Custom Printed Lanyards'],
        source: 'Walk-in',
        leadStatus: 'CREATED',
        salesOutcome: 'Call Back',
        priority: 'MEDIUM',
        estimatedValue: 55000,
        remarks: 'Annual sports meet button badges and house lanyards.'
      }
    ];

    // Generate remaining leads up to 25 leads programmatically
    const districts = ['Kozhikode', 'Malappuram', 'Wayanad', 'Kannur', 'Palakkad', 'Thrissur', 'Ernakulam'];
    for (let i = 11; i <= 25; i++) {
      const dist = districts[i % districts.length];
      rawLeads.push({
        companyName: `${dist} ID Card & Badge Works #${i}`,
        contactPerson: `Contact Person ${i}`,
        mobile: `+91 98471 ${String(20000 + i).padStart(5, '0')}`,
        whatsapp: `+91 98471 ${String(20000 + i).padStart(5, '0')}`,
        email: `contact${i}@${dist.toLowerCase()}id.com`,
        city: dist,
        district: dist,
        state: 'Kerala',
        leadType: i % 2 === 0 ? 'Printing Shop' : 'B2B Reseller',
        businessType: 'Commercial Card Printing',
        interestedProducts: ['PVC Blank Cards (PACTO)', 'Printer Ribbons (YMCKO)', 'Card Holders & Yoyo Reels'],
        source: i % 3 === 0 ? 'Meta Ads' : i % 3 === 1 ? 'IndiaMART' : 'WhatsApp Inquiry',
        leadStatus: i % 5 === 0 ? 'CONVERTED' : i % 4 === 0 ? 'QUALIFIED' : i % 3 === 0 ? 'CONTACTED' : 'CREATED',
        salesOutcome: i % 5 === 0 ? 'Order Confirmed' : i % 4 === 0 ? 'Quotation Sent' : 'Interested',
        priority: i % 3 === 0 ? 'HIGH' : 'MEDIUM',
        estimatedValue: 20000 + (i * 3500),
        remarks: `Routine B2B dealer requirement for ${dist} territory.`
      });
    }

    console.log(`[CRM Seed] Generated ${rawLeads.length} leads data payload`);

    // Insert leads and link to employees
    const createdLeads = [];
    for (let idx = 0; idx < rawLeads.length; idx++) {
      const data = rawLeads[idx];
      const assignedStaff = staffList[idx % staffList.length];
      const leadNumber = `LED-2026-${String(idx + 1).padStart(4, '0')}`;

      const lead = await Lead.create({
        ...data,
        leadNumber,
        assignedTo: assignedStaff?._id,
        createdBy: assignedStaff?._id,
        nextFollowUpDate: new Date(Date.now() + (idx * 24 * 3600 * 1000)),
        lastContactDate: new Date(Date.now() - (idx * 12 * 3600 * 1000))
      });
      createdLeads.push(lead);

      // Create activity record
      await Activity.create({
        leadId: lead._id,
        actorId: assignedStaff?._id,
        actorName: assignedStaff?.fullName || 'Sales Executive',
        type: lead.leadStatus === 'CONVERTED' ? 'CUSTOMER_CONVERTED' : 'STATUS_CHANGE',
        title: `Lead Status: ${lead.leadStatus}`,
        description: `Outcome: ${lead.salesOutcome} • Notes: ${lead.remarks}`
      });
    }
    console.log('[CRM Seed] Inserted 25 realistic Leads with activity histories');

    // 2. Create Customers from converted leads + established B2B accounts
    const establishedCustomers = [
      {
        customerNumber: 'CUST-0001',
        companyName: 'Calicut Wholesale Printers Pvt Ltd',
        tradeName: 'Calicut Printers',
        customerCategory: 'Reseller / Dealer',
        gstin: '32AAACC1234A1Z5',
        primaryContactPerson: 'Rasheed Ali',
        mobile: '+91 98471 20006',
        whatsapp: '+91 98471 20006',
        email: 'rasheed@calicutprinters.com',
        billingAddress: {
          addressLine1: 'SM Street Commercial Complex',
          city: 'Kozhikode',
          district: 'Kozhikode',
          state: 'Kerala',
          pincode: '673001'
        },
        creditLimit: 200000,
        paymentTerms: '15 Days Credit',
        priceTier: 'PACTO Wholesale Slab',
        totalRevenue: 850000,
        outstandingBalance: 65000,
        assignedSalespersonId: pactoSales?._id
      },
      {
        customerNumber: 'CUST-0002',
        companyName: 'Baby Memorial Hospital Ltd',
        tradeName: 'BMH Kozhikode',
        customerCategory: 'Hospital / Healthcare',
        gstin: '32AAACB5678B1Z2',
        primaryContactPerson: 'Mathew Joseph',
        mobile: '+91 98471 30002',
        whatsapp: '+91 98471 30002',
        email: 'purchase@babymhospital.org',
        billingAddress: {
          addressLine1: 'Indira Gandhi Road, Arayidathupalam',
          city: 'Kozhikode',
          district: 'Kozhikode',
          state: 'Kerala',
          pincode: '673004'
        },
        creditLimit: 500000,
        paymentTerms: '30 Days Credit',
        priceTier: 'Special Institution',
        totalRevenue: 1450000,
        outstandingBalance: 120000,
        assignedSalespersonId: salesHead?._id
      },
      {
        customerNumber: 'CUST-0003',
        companyName: 'National Institute of Technology Calicut',
        tradeName: 'NITC Central Store',
        customerCategory: 'Educational Institution',
        gstin: '32AAAGN9999K1Z1',
        primaryContactPerson: 'Dr. Hariharan P',
        mobile: '+91 98471 30003',
        whatsapp: '+91 98471 30003',
        email: 'stores@nitc.ac.in',
        billingAddress: {
          addressLine1: 'NIT Campus PO, Chathamangalam',
          city: 'Kozhikode',
          district: 'Kozhikode',
          state: 'Kerala',
          pincode: '673601'
        },
        creditLimit: 300000,
        paymentTerms: '30 Days Credit',
        priceTier: 'Special Institution',
        totalRevenue: 620000,
        outstandingBalance: 0,
        assignedSalespersonId: salesHead?._id
      },
      {
        customerNumber: 'CUST-0004',
        companyName: 'Gateway Hotel Marine Drive',
        tradeName: 'Taj Gateway Kochi',
        customerCategory: 'Hotel / Hospitality',
        gstin: '32AAACG4321C1Z3',
        primaryContactPerson: 'Vivek Nair',
        mobile: '+91 98471 30004',
        whatsapp: '+91 98471 30004',
        email: 'it.gatewaykochi@tajhotels.com',
        billingAddress: {
          addressLine1: 'Shanmugham Road, Marine Drive',
          city: 'Ernakulam',
          district: 'Ernakulam',
          state: 'Kerala',
          pincode: '682011'
        },
        creditLimit: 150000,
        paymentTerms: '15 Days Credit',
        priceTier: 'Standard Dealer',
        totalRevenue: 340000,
        outstandingBalance: 28000,
        assignedSalespersonId: salesHead?._id
      }
    ];

    const createdCustomers = [];
    for (const custData of establishedCustomers) {
      const cust = await Customer.create(custData);
      createdCustomers.push(cust);

      // Create primary contact
      await Contact.create({
        customerId: cust._id,
        name: cust.primaryContactPerson,
        mobile: cust.mobile,
        whatsapp: cust.whatsapp,
        email: cust.email,
        isPrimary: true
      });
    }
    console.log('[CRM Seed] Created established B2B Customers & Primary Contacts');

    // 3. Create Follow-Ups (Scheduled, Overdue, and Completed)
    const now = new Date();
    const followUpsData = [
      {
        leadId: createdLeads[0]._id,
        assignedTo: teleLead?._id,
        type: 'CALL',
        title: 'Discuss PACTO Wholesale Slab Pricing',
        notes: 'Call customer regarding volume discount for 5,000 cards.',
        scheduledAt: new Date(now.getTime() + 2 * 3600 * 1000), // Today in 2 hours
        status: 'PENDING'
      },
      {
        leadId: createdLeads[1]._id,
        assignedTo: salesHead?._id,
        type: 'SAMPLE_DISPATCH',
        title: 'Send MIFARE 1K Patient OP Card Samples',
        notes: 'Handover 10 sample cards with hospital management barcode to courier.',
        scheduledAt: new Date(now.getTime() - 24 * 3600 * 1000), // Yesterday (Overdue!)
        status: 'PENDING'
      },
      {
        leadId: createdLeads[2]._id,
        assignedTo: teleCaller1?._id,
        type: 'WHATSAPP',
        title: 'Send Evolis Primacy 2 Product Brochure & Specs',
        notes: 'WhatsApp PDF brochure and Kerala dealer warranty certificate.',
        scheduledAt: new Date(now.getTime() + 24 * 3600 * 1000), // Tomorrow
        status: 'PENDING'
      },
      {
        leadId: createdLeads[3]._id,
        assignedTo: pactoSales?._id,
        type: 'MEETING',
        title: 'In-person meeting at Kadavu Resort',
        notes: 'Present gold-foil RFID keycard proofs to General Manager.',
        scheduledAt: new Date(now.getTime() + 48 * 3600 * 1000), // In 2 days
        status: 'PENDING'
      },
      {
        leadId: createdLeads[5]._id,
        assignedTo: teleCaller2?._id,
        type: 'CALL',
        title: 'Order Confirmation Sign-off Call',
        notes: 'Confirmed 20,000 PACTO CR80 cards order dispatch schedule.',
        scheduledAt: new Date(now.getTime() - 48 * 3600 * 1000),
        status: 'COMPLETED',
        outcomeNotes: 'Client approved proforma invoice and transferred 50% advance to SBI account.'
      }
    ];

    for (const f of followUpsData) {
      await FollowUp.create(f);
    }
    console.log('[CRM Seed] Created Follow-Ups (Pending, Overdue, Completed)');

    // 4. Create General Tasks across departments
    const tasksData = [
      {
        title: 'Verify PACTO Card Stock for Malabar Wholesale Order',
        description: 'Check available boxes of CR80 0.76mm blank cards in Kozhikode main warehouse.',
        assignedTo: pactoSales?._id,
        assignedDepartmentId: pactoSales?.departmentId,
        dueDate: new Date(now.getTime() + 24 * 3600 * 1000),
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        checklist: [
          { text: 'Inspect box seals and lamination quality', completed: true },
          { text: 'Count 20 carton boxes (250 cards/box)', completed: false }
        ]
      },
      {
        title: 'Prepare Aster MIMS Health Card Artwork Proof',
        description: 'Design front and back preview with high-res barcode for client approval.',
        assignedTo: designLead?._id,
        assignedDepartmentId: designLead?.departmentId,
        dueDate: new Date(now.getTime() + 48 * 3600 * 1000),
        priority: 'URGENT',
        status: 'TODO',
        checklist: [
          { text: 'Align hospital logo and emergency hotline font', completed: false },
          { text: 'Verify CR80 standard 85.6 x 54mm bleed margins', completed: false }
        ]
      },
      {
        title: 'Audit Meta Ads Lead Export CSV Mapping',
        description: 'Ensure IndiaMART and Meta click-to-WhatsApp leads are parsed without mobile duplicates.',
        assignedTo: teleLead?._id,
        assignedDepartmentId: teleLead?.departmentId,
        dueDate: new Date(now.getTime() + 72 * 3600 * 1000),
        priority: 'MEDIUM',
        status: 'TODO',
        checklist: [
          { text: 'Verify +91 prefix sanitization', completed: true },
          { text: 'Test bulk import of 50 test rows', completed: false }
        ]
      }
    ];

    for (const t of tasksData) {
      await Task.create(t);
    }
    console.log('[CRM Seed] Created Cross-Department Tasks');

    console.log('\n======================================================');
    console.log('✅ CRM & LEADS ENGINE SEEDED SUCCESSFULLY');
    console.log('======================================================');
    console.log(`Leads Created: ${createdLeads.length}`);
    console.log(`Customers Created: ${createdCustomers.length}`);
    console.log(`Follow-ups Created: ${followUpsData.length}`);
    console.log(`Tasks Created: ${tasksData.length}`);
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('[CRM Seed Error]:', err);
    process.exit(1);
  }
};

seedCRM();
