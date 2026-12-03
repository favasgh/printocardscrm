import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import DesignRequest from '../models/DesignRequest.js';
import JobCard from '../models/JobCard.js';
import QCRecord from '../models/QCRecord.js';
import Dispatch from '../models/Dispatch.js';
import SalesOrder from '../models/SalesOrder.js';
import Customer from '../models/Customer.js';
import Employee from '../models/Employee.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedOperations = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/printo_erp';
    await mongoose.connect(mongoUri);
    console.log('[Operations Seed] Connected to MongoDB');

    // Fetch key personnel
    const designer = await Employee.findOne({ email: 'sarath.design@printocards.com' });
    const prodOperator = await Employee.findOne({ email: 'manu.prod@printocards.com' });
    const qcInspector = await Employee.findOne({ email: 'hari.qc@printocards.com' });
    const dispatchPerson = await Employee.findOne({ email: 'nidheesh.dispatch@printocards.com' });

    // Fetch existing sales orders
    const orders = await SalesOrder.find().populate('customerId');
    if (!orders || orders.length === 0) {
      console.log('[Operations Seed] No orders found to seed operations against.');
      process.exit(0);
    }

    const order1 = orders[0];
    const order2 = orders[1] || orders[0];

    // Clear existing operations records
    await DesignRequest.deleteMany({});
    await JobCard.deleteMany({});
    await QCRecord.deleteMany({});
    await Dispatch.deleteMany({});
    console.log('[Operations Seed] Cleared existing operations records');

    // 1. Seed Design Requests
    const design1 = await DesignRequest.create({
      orderId: order1._id,
      orderNumber: order1.orderNumber,
      clientName: order1.customerId?.companyName || 'Kozhikode Medical College Hospital',
      designerId: designer?._id,
      brief: 'Hospital OP Card with high-contrast barcode on back, hospital green Pantone 348C color branding, patient photo placeholder on top-left, Malayalam disclaimer text on back side.',
      cardOrientation: 'HORIZONTAL (CR80)',
      specifications: {
        dimensions: '85.6mm x 54mm (CR80 Standard)',
        thickness: '0.76mm (30 Mil Solid PVC)',
        laminationType: 'Thermal Gloss Lamination',
        securityFeatures: 'Ghost watermark logo under UV light, high-density 128 barcode'
      },
      files: [
        {
          name: 'KMCH_OP_Card_Draft_v1.pdf',
          url: '/uploads/designs/KMCH_OP_Card_Draft_v1.pdf',
          type: 'BRIEF',
          version: 1,
          uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        },
        {
          name: 'KMCH_OP_Card_Final_Proof_v2.pdf',
          url: '/uploads/designs/KMCH_OP_Card_Final_Proof_v2.pdf',
          type: 'PROOF',
          version: 2,
          uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        }
      ],
      clientApprovalStatus: 'APPROVED',
      approvalDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      feedbackHistory: [
        {
          author: 'Dr. Radhakrishnan (Medical Supt)',
          text: 'Please enlarge the hospital OP registration barcode by 15% for faster Honeywell scanner reads.',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        },
        {
          author: 'Dr. Radhakrishnan (Medical Supt)',
          text: 'Revised proof v2 looks perfect and crisp. Approved for production printing.',
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        }
      ]
    });

    const design2 = await DesignRequest.create({
      orderId: order2._id,
      orderNumber: order2.orderNumber,
      clientName: order2.customerId?.companyName || 'Calicut University Students Union',
      designerId: designer?._id,
      brief: 'Student Identity smart cards with MIFARE 1K chip encoding UID on back, university emblem in gold foil effect, maroon border.',
      cardOrientation: 'VERTICAL (CR80)',
      specifications: {
        dimensions: '54mm x 85.6mm (Vertical CR80)',
        thickness: '0.84mm with embedded MIFARE Classic 1K chip',
        laminationType: 'Matte Anti-Scratch Finish',
        securityFeatures: 'Microtext border reading "UNIVERSITY OF CALICUT", holographic overlay'
      },
      files: [
        {
          name: 'CU_StudentID_Proof_v1.pdf',
          url: '/uploads/designs/CU_StudentID_Proof_v1.pdf',
          type: 'PROOF',
          version: 1,
          uploadedAt: new Date()
        }
      ],
      clientApprovalStatus: 'PENDING',
      feedbackHistory: []
    });

    console.log('[Operations Seed] Created Design Requests (2)');

    // 2. Seed Job Cards
    const jobCard1 = await JobCard.create({
      jobCardNumber: 'JC-2026-0001',
      orderId: order1._id,
      orderNumber: order1.orderNumber,
      clientName: order1.customerId?.companyName || 'Kozhikode Medical College Hospital',
      designRequestId: design1._id,
      productId: order1.items[0]?.productId,
      productName: order1.items[0]?.productName || 'Smart RFID/NFC PVC Card',
      targetQuantity: 5000,
      goodQuantity: 4980,
      wasteQuantity: 20,
      machineAssigned: 'Indigo 7900 Digital Press',
      operatorEmployeeId: prodOperator?._id,
      stages: [
        {
          stageName: 'Printing',
          status: 'COMPLETED',
          operatorName: prodOperator?.firstName + ' ' + prodOperator?.lastName,
          startTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
          endTime: new Date(Date.now() - 20 * 60 * 60 * 1000),
          wastageQuantity: 12,
          remarks: 'Cyan ink balance calibrated at sheet 50.'
        },
        {
          stageName: 'Lamination',
          status: 'COMPLETED',
          operatorName: 'Prashanth Kozhikode',
          startTime: new Date(Date.now() - 19 * 60 * 60 * 1000),
          endTime: new Date(Date.now() - 16 * 60 * 60 * 1000),
          wastageQuantity: 5,
          remarks: 'Hydraulic press heat set to 135C.'
        },
        {
          stageName: 'Die Cutting',
          status: 'COMPLETED',
          operatorName: 'Sujith S',
          startTime: new Date(Date.now() - 15 * 60 * 60 * 1000),
          endTime: new Date(Date.now() - 12 * 60 * 60 * 1000),
          wastageQuantity: 3,
          remarks: 'High-speed auto punch CR80 standard round corner.'
        },
        {
          stageName: 'Chip Encoding',
          status: 'COMPLETED',
          operatorName: 'Prashanth Kozhikode',
          startTime: new Date(Date.now() - 11 * 60 * 60 * 1000),
          endTime: new Date(Date.now() - 8 * 60 * 60 * 1000),
          wastageQuantity: 0,
          remarks: '13.56 MHz UID sequential verify 100% OK.'
        },
        {
          stageName: 'Quality Inspection',
          status: 'COMPLETED',
          operatorName: qcInspector?.firstName + ' ' + qcInspector?.lastName,
          startTime: new Date(Date.now() - 7 * 60 * 60 * 1000),
          endTime: new Date(Date.now() - 5 * 60 * 60 * 1000),
          wastageQuantity: 0,
          remarks: 'Passed ISO 9001 checklist with 0 critical defects.'
        },
        {
          stageName: 'Packing',
          status: 'COMPLETED',
          operatorName: 'Nidheesh TP',
          startTime: new Date(Date.now() - 4 * 60 * 60 * 1000),
          endTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
          wastageQuantity: 0,
          remarks: 'Packed in 20 moisture-proof inner boxes of 250 cards each.'
        }
      ],
      jobStatus: 'COMPLETED',
      plannedStartDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      actualEndDate: new Date(Date.now() - 3 * 60 * 60 * 1000),
      notes: 'Priority hospital order. Quality verified.'
    });

    const jobCard2 = await JobCard.create({
      jobCardNumber: 'JC-2026-0002',
      orderId: order2._id,
      orderNumber: order2.orderNumber,
      clientName: order2.customerId?.companyName || 'Calicut University Students Union',
      designRequestId: design2._id,
      productId: order2.items[0]?.productId,
      productName: order2.items[0]?.productName || 'PACTO SuperWhite Blank PVC Cards (Box of 250)',
      targetQuantity: 2000,
      goodQuantity: 0,
      wasteQuantity: 4,
      machineAssigned: 'Evolis Primacy 2 Print Station #1',
      operatorEmployeeId: prodOperator?._id,
      stages: [
        {
          stageName: 'Printing',
          status: 'IN_PROGRESS',
          operatorName: prodOperator?.firstName + ' ' + prodOperator?.lastName,
          startTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
          wastageQuantity: 4,
          remarks: 'Front full color YMCKO underway.'
        },
        { stageName: 'Lamination', status: 'PENDING', wastageQuantity: 0 },
        { stageName: 'Die Cutting', status: 'PENDING', wastageQuantity: 0 },
        { stageName: 'Chip Encoding', status: 'PENDING', wastageQuantity: 0 },
        { stageName: 'Quality Inspection', status: 'PENDING', wastageQuantity: 0 },
        { stageName: 'Packing', status: 'PENDING', wastageQuantity: 0 }
      ],
      jobStatus: 'IN_PROGRESS',
      plannedStartDate: new Date(),
      plannedEndDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      notes: 'Ensure gold metallic ribbon finish is smooth.'
    });

    console.log('[Operations Seed] Created Job Cards (2)');

    // 3. Seed QC Record
    const qc1 = await QCRecord.create({
      qcNumber: 'QC-2026-0001',
      jobCardId: jobCard1._id,
      jobCardNumber: jobCard1.jobCardNumber,
      orderId: order1._id,
      orderNumber: order1.orderNumber,
      clientName: order1.customerId?.companyName || 'Kozhikode Medical College Hospital',
      inspectorEmployeeId: qcInspector?._id,
      inspectedQuantity: 4980,
      passedQuantity: 4980,
      rejectedQuantity: 0,
      checklist: [
        { parameter: 'Color Fidelity & Pantone Match', passed: true, notes: 'Delta E < 1.2, Pantone 348C accurate' },
        { parameter: 'Lamination Peel & Bond Strength', passed: true, notes: 'Thermal cross-bond test passed' },
        { parameter: 'RFID / NFC Chip Readability Test', passed: true, notes: '100% sample rate read via ACR122U NFC reader' },
        { parameter: 'Slot Punch Clean Edge & Centering', passed: true, notes: 'Precision CR80 die clean cut without burrs' },
        { parameter: 'Surface Scratch & Dust Check', passed: true, notes: 'Gloss surface mirror finish, no foreign debris' },
        { parameter: 'Barcode / QR Code Scanner Verification', passed: true, notes: 'First-pass scan rate 100% on OP barcode' },
        { parameter: 'Quantity Count & Packaging Standard', passed: true, notes: '5,000 cards in 20 shrink-wrapped master boxes' }
      ],
      qcStatus: 'PASS',
      qcNotes: 'Certified ISO 9001:2015 batch clearance. Approved for dispatch.',
      signOffDate: new Date(Date.now() - 5 * 60 * 60 * 1000)
    });

    console.log('[Operations Seed] Created QC Records (1)');

    // 4. Seed Dispatch Record
    const dispatch1 = await Dispatch.create({
      dispatchNumber: 'DSP-2026-0001',
      orderId: order1._id,
      orderNumber: order1.orderNumber,
      customerId: order1.customerId?._id,
      clientName: order1.customerId?.companyName || 'Kozhikode Medical College Hospital',
      recipientContact: {
        contactPerson: 'Dr. Radhakrishnan (Medical Supt)',
        phone: '+91 94471 23456',
        shippingAddress: 'Central Stores, Medical College PO, Chevayur',
        city: 'Kozhikode',
        state: 'Kerala',
        pincode: '673008'
      },
      boxesCount: 2,
      grossWeightKg: 25.0,
      courierPartner: 'DTDC Express',
      trackingNumber: 'DTDC8829104921',
      dispatchDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
      expectedDeliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      deliveryStatus: 'DISPATCHED',
      handledBy: dispatchPerson?._id,
      remarks: 'Delivering directly to Medical College Central Stores. Fragile / Waterproof labeled.'
    });

    // Update order 1 stages
    order1.stageHandoffs.designStatus = 'APPROVED';
    order1.stageHandoffs.productionStatus = 'COMPLETED';
    order1.stageHandoffs.qcStatus = 'PASSED';
    order1.stageHandoffs.dispatchStatus = 'DISPATCHED';
    order1.orderStatus = 'DISPATCHED';
    await order1.save();

    console.log('[Operations Seed] Created Dispatch Record (DSP-2026-0001)');
    console.log('[Operations Seed] Seed Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[Operations Seed Error]:', err);
    process.exit(1);
  }
};

seedOperations();
