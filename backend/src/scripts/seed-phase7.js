import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import WorkflowRule from '../models/WorkflowRule.js';
import ApprovalRequest from '../models/ApprovalRequest.js';
import CustomField from '../models/CustomField.js';
import Attendance from '../models/Attendance.js';
import LeaveRequest from '../models/LeaveRequest.js';
import Target from '../models/Target.js';
import Employee from '../models/Employee.js';
import Quotation from '../models/Quotation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedPhase7 = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/printo_erp';
    await mongoose.connect(mongoUri);
    console.log('[Phase 7 Seed] Connected to MongoDB');

    const admin = await Employee.findOne({ email: 'favas@printocards.com' }) || await Employee.findOne();
    const salesHead = await Employee.findOne({ email: 'arun.sales@printocards.com' }) || admin;
    const prodHead = await Employee.findOne({ email: 'suresh.prod@printocards.com' }) || admin;
    const teleAgent = await Employee.findOne({ email: 'anjali.tele@printocards.com' }) || salesHead;
    const operator = await Employee.findOne({ email: 'sujith.prod@printocards.com' }) || prodHead;

    const quotes = await Quotation.find();
    const quote1 = quotes[0];

    // Clear existing
    await WorkflowRule.deleteMany({});
    await ApprovalRequest.deleteMany({});
    await CustomField.deleteMany({});
    await Attendance.deleteMany({});
    await LeaveRequest.deleteMany({});
    await Target.deleteMany({});
    console.log('[Phase 7 Seed] Cleared existing workflow & HR records');

    // 1. Seed Workflow Rules
    const rule1 = await WorkflowRule.create({
      name: 'Auto-route Hospital & OP Card Inquiries to Healthcare Desk',
      description: 'Automatically assigns hospital OP card inquiries to Senior Sales Specialist and schedules follow-up',
      trigger: 'LEAD_CREATED',
      conditions: [
        { field: 'interestedProducts', operator: 'CONTAINS', value: 'Hospital OP Cards' }
      ],
      actions: [
        { actionType: 'ASSIGN_EMPLOYEE', parameters: { employeeId: salesHead._id } },
        { actionType: 'CREATE_TASK', parameters: { title: 'Call Hospital Administrator & Share Medical Sample Kit' } }
      ],
      isActive: true,
      executionCount: 14,
      lastExecutedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      createdById: admin._id
    });

    const rule2 = await WorkflowRule.create({
      name: 'Mandatory Management Approval for Discounts > 15%',
      description: 'Any quotation submitted with discount percentage exceeding 15% requires Super Admin sign-off',
      trigger: 'QUOTATION_DISCOUNT_REQUESTED',
      conditions: [
        { field: 'discountPercent', operator: 'GREATER_THAN', value: 15 }
      ],
      actions: [
        { actionType: 'REQUIRE_APPROVAL', parameters: { approverRole: 'SUPER_ADMIN' } }
      ],
      isActive: true,
      executionCount: 8,
      lastExecutedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      createdById: admin._id
    });

    const rule3 = await WorkflowRule.create({
      name: 'QC Failure Immediate Press Floor Alert',
      description: 'When card batch fails ISO 9001 quality check, instantly notify Works Manager and pause packing',
      trigger: 'QC_INSPECTION_FAILED',
      conditions: [],
      actions: [
        { actionType: 'SEND_NOTIFICATION', parameters: { department: 'PROD', message: 'Urgent: Batch inspection failed. Check lamination press heat.' } }
      ],
      isActive: true,
      executionCount: 2,
      createdById: admin._id
    });

    console.log('[Phase 7 Seed] Seeded Workflow Automation Rules (3)');

    // 2. Seed Approvals Queue
    const apr1 = await ApprovalRequest.create({
      approvalNumber: 'APR-2026-0001',
      type: 'DISCOUNT_OVER_15',
      requesterId: salesHead._id,
      approverRole: 'SUPER_ADMIN',
      module: 'quotations',
      recordId: quote1?._id?.toString() || '6b0d34163ae4dacac1f0874a',
      recordDetails: `Quotation ${quote1?.quotationNumber || 'QUO-2026-0001'} (18% Special Wholesale Discount)`,
      requestedValue: { discountPercent: 18, client: quote1?.clientName || 'Kozhikode Medical College' },
      status: 'PENDING'
    });

    const leave1 = await LeaveRequest.create({
      requestNumber: 'LEV-2026-0001',
      employeeId: operator._id,
      leaveType: 'Casual Leave',
      startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      daysCount: 3,
      reason: 'Attending family wedding in Malappuram',
      status: 'APPROVED',
      approvedBy: prodHead._id,
      approvalComments: 'Approved. Shift 2 covered by Prashanth.',
      actionDate: new Date()
    });

    const apr2 = await ApprovalRequest.create({
      approvalNumber: 'APR-2026-0002',
      type: 'LEAVE_APPLICATION',
      requesterId: operator._id,
      approverId: prodHead._id,
      approverRole: 'DEPT_HEAD',
      module: 'hr',
      recordId: leave1._id.toString(),
      recordDetails: `Sujith S - Casual Leave (3 Days)`,
      requestedValue: { daysCount: 3, reason: leave1.reason },
      status: 'APPROVED',
      comments: 'Shift 2 covered by alternate operator',
      actionDate: new Date()
    });

    console.log('[Phase 7 Seed] Seeded Approvals Queue (2)');

    // 3. Seed Custom Fields
    const cf1 = await CustomField.create({
      entity: 'LEAD',
      fieldName: 'rfidChipType',
      fieldLabel: 'Smart Chip Technology Specification',
      fieldType: 'DROPDOWN',
      options: ['MIFARE Classic 1K (13.56 MHz)', 'MIFARE Ultralight EV1', 'EM4100 (125 KHz RFID)', 'NTAG213 / 215 NFC', 'UHF Gen2 Long Range', 'Contactless Dual Interface'],
      isRequired: false,
      defaultValue: 'MIFARE Classic 1K (13.56 MHz)'
    });

    const cf2 = await CustomField.create({
      entity: 'CUSTOMER',
      fieldName: 'taxExemptionCertNumber',
      fieldLabel: 'SEZ / Tax Exemption Certificate Number',
      fieldType: 'TEXT',
      isRequired: false
    });

    console.log('[Phase 7 Seed] Seeded Dynamic Custom Fields (2)');

    // 4. Seed Today's Attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendances = [
      {
        employeeId: admin._id,
        date: today,
        checkInTime: new Date(Date.now() - 5 * 60 * 60 * 1000),
        status: 'PRESENT',
        workHours: 8,
        notes: 'Managing Director shift'
      },
      {
        employeeId: salesHead._id,
        date: today,
        checkInTime: new Date(Date.now() - 4.8 * 60 * 60 * 1000),
        status: 'PRESENT',
        workHours: 8,
        notes: 'Sales morning huddle'
      },
      {
        employeeId: prodHead._id,
        date: today,
        checkInTime: new Date(Date.now() - 5.2 * 60 * 60 * 1000),
        status: 'PRESENT',
        workHours: 8,
        notes: 'Indigo press shift 1 start'
      },
      {
        employeeId: teleAgent._id,
        date: today,
        checkInTime: new Date(Date.now() - 4.2 * 60 * 60 * 1000),
        status: 'LATE',
        workHours: 7.5,
        notes: 'Checked in at 09:50 AM'
      }
    ];

    await Attendance.insertMany(attendances);
    console.log('[Phase 7 Seed] Seeded Daily Attendance (4)');

    // 5. Seed Performance Targets & Leaderboard
    const target1 = await Target.create({
      targetCode: 'TGT-2026-0001',
      employeeId: salesHead._id,
      monthYear: '2026-11',
      targetType: 'SALES_REVENUE',
      targetValue: 1200000,
      achievedValue: 940000,
      achievementPercentage: 78.3,
      unit: '₹',
      notes: 'November Monthly B2B Revenue Quota'
    });

    const target2 = await Target.create({
      targetCode: 'TGT-2026-0002',
      employeeId: prodHead._id,
      monthYear: '2026-11',
      targetType: 'PRODUCTION_UNITS',
      targetValue: 150000,
      achievedValue: 132000,
      achievementPercentage: 88.0,
      unit: 'PCS',
      notes: 'Plant Card Production Capacity'
    });

    const target3 = await Target.create({
      targetCode: 'TGT-2026-0003',
      employeeId: teleAgent._id,
      monthYear: '2026-11',
      targetType: 'LEADS_GENERATED',
      targetValue: 60,
      achievedValue: 54,
      achievementPercentage: 90.0,
      unit: 'LEADS',
      notes: 'Telemarketing B2B Call Lead Generation'
    });

    console.log('[Phase 7 Seed] Seeded Performance Targets (3)');
    console.log('[Phase 7 Seed] Phase 7 Seed Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[Phase 7 Seed Error]:', err);
    process.exit(1);
  }
};

seedPhase7();
