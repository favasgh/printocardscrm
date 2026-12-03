import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import Organization from '../models/Organization.js';
import Branch from '../models/Branch.js';
import Department from '../models/Department.js';
import Role from '../models/Role.js';
import Employee from '../models/Employee.js';
import AuditLog from '../models/AuditLog.js';
import Settings from '../models/Settings.js';
import { ROLES, DATA_SCOPES, MODULES, ACTIONS, DEPARTMENTS_LIST } from '../config/constants.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const allModulesList = Object.values(MODULES);
const allActionsList = Object.values(ACTIONS);

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/printo_erp';
    await mongoose.connect(mongoUri);
    console.log(`[Seed Engine] Connected to MongoDB at ${mongoUri}`);

    // Clear existing collections
    await Organization.deleteMany({});
    await Branch.deleteMany({});
    await Department.deleteMany({});
    await Role.deleteMany({});
    await Employee.deleteMany({});
    await AuditLog.deleteMany({});
    await Settings.deleteMany({});
    console.log('[Seed Engine] Cleared existing data');

    // 1. Create Organization
    const organization = await Organization.create({
      name: 'Printo Cards and Technologies',
      legalName: 'Printo Cards and Technologies Pvt Ltd',
      tagline: 'Premium PVC & Smart Card Manufacturers',
      subBrand: 'Printo Cards and Technologies',
      gstin: '32AAECP1234F1Z8',
      cin: 'U72900KL2018PTC054321',
      pan: 'AAECP1234F',
      email: 'info@printocards.com',
      salesEmail: 'sales@printocards.com',
      phone: '+91 98470 12345',
      supportPhone: '+91 495 2720000',
      website: 'https://printocards.com',
      headquarters: {
        addressLine1: 'Printo Tower, Near Mavoor Road Junction',
        addressLine2: 'Arayidathupalam',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        country: 'India',
        pincode: '673004'
      },
      bankDetails: {
        bankName: 'State Bank of India',
        accountName: 'Printo Cards & Technologies',
        accountNumber: '38901234567',
        ifscCode: 'SBIN0000861',
        branchName: 'Calicut Main Branch'
      },
      upiId: 'printocards@sbi'
    });
    console.log('[Seed Engine] Created Organization Master');

    // 2. Create Branches
    const hqBranch = await Branch.create({
      name: 'Kozhikode Headquarters & Plant',
      code: 'CLT-HQ',
      isHeadquarters: true,
      phone: '+91 495 2720000',
      email: 'clt@printocards.com',
      address: {
        addressLine1: 'Printo Tower, Mavoor Road',
        city: 'Kozhikode',
        district: 'Kozhikode',
        state: 'Kerala',
        pincode: '673004'
      },
      gstin: '32AAECP1234F1Z8'
    });

    const cochinBranch = await Branch.create({
      name: 'Kochi Sales & Regional Depot',
      code: 'COK-BR',
      isHeadquarters: false,
      phone: '+91 484 2345678',
      email: 'kochi@printocards.com',
      address: {
        addressLine1: 'Metro Pillar 420, MG Road',
        city: 'Ernakulam',
        district: 'Ernakulam',
        state: 'Kerala',
        pincode: '682016'
      },
      gstin: '32AAECP1234F1Z8'
    });
    console.log('[Seed Engine] Created Branches (CLT-HQ, COK-BR)');

    // 3. Create Standard Roles
    const superAdminRole = await Role.create({
      name: 'Super Admin',
      code: ROLES.SUPER_ADMIN,
      description: 'Full unconstrained platform control and administrative configuration',
      isSystemRole: true,
      dataScope: DATA_SCOPES.ALL,
      permissions: allModulesList.map(mod => ({
        module: mod,
        actions: allActionsList,
        fieldRestrictions: []
      }))
    });

    const adminRole = await Role.create({
      name: 'Administrator',
      code: ROLES.ADMIN,
      description: 'Operations administrator with company-wide access across all modules',
      isSystemRole: true,
      dataScope: DATA_SCOPES.ALL,
      permissions: allModulesList.map(mod => ({
        module: mod,
        actions: allActionsList,
        fieldRestrictions: []
      }))
    });

    const deptHeadRole = await Role.create({
      name: 'Department Head',
      code: ROLES.DEPT_HEAD,
      description: 'Full management and approval rights within assigned department',
      isSystemRole: true,
      dataScope: DATA_SCOPES.DEPARTMENT,
      permissions: allModulesList.map(mod => ({
        module: mod,
        actions: [ACTIONS.VIEW, ACTIONS.CREATE, ACTIONS.EDIT, ACTIONS.APPROVE, ACTIONS.ASSIGN, ACTIONS.EXPORT]
      }))
    });

    const managerRole = await Role.create({
      name: 'Manager',
      code: ROLES.MANAGER,
      description: 'Supervises direct reporting team members and operational pipelines',
      isSystemRole: true,
      dataScope: DATA_SCOPES.TEAM,
      permissions: allModulesList.map(mod => ({
        module: mod,
        actions: [ACTIONS.VIEW, ACTIONS.CREATE, ACTIONS.EDIT, ACTIONS.ASSIGN]
      }))
    });

    const teamLeadRole = await Role.create({
      name: 'Team Lead',
      code: ROLES.TEAM_LEAD,
      description: 'Leads team shifts, assigns queues and reviews records',
      isSystemRole: true,
      dataScope: DATA_SCOPES.TEAM,
      permissions: allModulesList.map(mod => ({
        module: mod,
        actions: [ACTIONS.VIEW, ACTIONS.CREATE, ACTIONS.EDIT]
      }))
    });

    const employeeRole = await Role.create({
      name: 'Employee',
      code: ROLES.EMPLOYEE,
      description: 'Operational staff handling assigned leads, orders, tasks and job cards',
      isSystemRole: true,
      dataScope: DATA_SCOPES.OWN,
      permissions: allModulesList.map(mod => ({
        module: mod,
        actions: [ACTIONS.VIEW, ACTIONS.CREATE, ACTIONS.EDIT]
      }))
    });

    const readOnlyRole = await Role.create({
      name: 'Read Only Auditor',
      code: ROLES.READ_ONLY,
      description: 'Auditor or stakeholder with view-only privileges across all systems',
      isSystemRole: true,
      dataScope: DATA_SCOPES.ALL,
      permissions: allModulesList.map(mod => ({
        module: mod,
        actions: [ACTIONS.VIEW]
      }))
    });
    console.log('[Seed Engine] Created 7 Standard Roles with RBAC permissions');

    // 4. Create 12 Departments
    const deptMap = {};
    for (const d of DEPARTMENTS_LIST) {
      let allowed = allModulesList;
      if (d.code === 'TELE') allowed = [MODULES.DASHBOARD, MODULES.LEADS, MODULES.CUSTOMERS, MODULES.TASKS, MODULES.CALENDAR, MODULES.WHATSAPP];
      if (d.code === 'PROD') allowed = [MODULES.DASHBOARD, MODULES.ORDERS, MODULES.PRODUCTION, MODULES.QC, MODULES.INVENTORY, MODULES.TASKS];
      if (d.code === 'DESIGN') allowed = [MODULES.DASHBOARD, MODULES.ORDERS, MODULES.DESIGN, MODULES.TASKS];
      if (d.code === 'DISPATCH') allowed = [MODULES.DASHBOARD, MODULES.ORDERS, MODULES.DISPATCH, MODULES.TASKS];
      if (d.code === 'QC') allowed = [MODULES.DASHBOARD, MODULES.ORDERS, MODULES.PRODUCTION, MODULES.QC, MODULES.TASKS];
      if (d.code === 'ACCOUNTS') allowed = [MODULES.DASHBOARD, MODULES.ORDERS, MODULES.ACCOUNTS, MODULES.INVENTORY, MODULES.PURCHASE, MODULES.REPORTS, MODULES.TASKS];

      const createdDept = await Department.create({
        name: d.name,
        code: d.code,
        icon: d.icon,
        description: d.description,
        allowedModules: allowed
      });
      deptMap[d.code] = createdDept;
    }
    console.log('[Seed Engine] Created 12 Departments');

    // 5. Create 25 Realistic Employees across Kerala/Kozhikode
    const employeesData = [
      // 1. Management
      {
        employeeId: 'PCT-001',
        firstName: 'Favas',
        lastName: 'Rahman',
        email: 'favas@printocards.com',
        mobile: '+91 98470 11001',
        dept: 'MGMT',
        designation: 'Managing Director & CEO',
        role: superAdminRole._id,
        isManager: true
      },
      {
        employeeId: 'PCT-002',
        firstName: 'Muhammed',
        lastName: 'Rafi',
        email: 'rafi@printocards.com',
        mobile: '+91 98470 11002',
        dept: 'MGMT',
        designation: 'General Manager & Director Ops',
        role: adminRole._id,
        managerId: 'PCT-001'
      },

      // 2. Sales
      {
        employeeId: 'PCT-003',
        firstName: 'Arun',
        lastName: 'Kumar',
        email: 'arun.sales@printocards.com',
        mobile: '+91 98470 11003',
        dept: 'SALES',
        designation: 'Head of B2B Sales (India & GCC)',
        role: deptHeadRole._id,
        managerId: 'PCT-002',
        isManager: true
      },
      {
        employeeId: 'PCT-004',
        firstName: 'Nikhil',
        lastName: 'Nambiar',
        email: 'nikhil.sales@printocards.com',
        mobile: '+91 98470 11004',
        dept: 'SALES',
        designation: 'Senior Key Account Manager (Hotel & Hospital)',
        role: managerRole._id,
        managerId: 'PCT-003',
        isManager: true
      },
      {
        employeeId: 'PCT-005',
        firstName: 'Rahul',
        lastName: 'Prasad',
        email: 'rahul.sales@printocards.com',
        mobile: '+91 98470 11005',
        dept: 'SALES',
        designation: 'PACTO Wholesale Dealer Executive',
        role: employeeRole._id,
        managerId: 'PCT-004'
      },
      {
        employeeId: 'PCT-006',
        firstName: 'Deepak',
        lastName: 'Chandran',
        email: 'deepak.sales@printocards.com',
        mobile: '+91 98470 11006',
        dept: 'SALES',
        designation: 'Card Printers & Hardware Specialist',
        role: employeeRole._id,
        managerId: 'PCT-004'
      },

      // 3. Telemarketing
      {
        employeeId: 'PCT-007',
        firstName: 'Anjali',
        lastName: 'Menon',
        email: 'anjali.tele@printocards.com',
        mobile: '+91 98470 11007',
        dept: 'TELE',
        designation: 'Telemarketing Team Lead',
        role: teamLeadRole._id,
        managerId: 'PCT-003',
        isManager: true
      },
      {
        employeeId: 'PCT-008',
        firstName: 'Sneha',
        lastName: 'Varghese',
        email: 'sneha.tele@printocards.com',
        mobile: '+91 98470 11008',
        dept: 'TELE',
        designation: 'Senior Telemarketing Specialist (Malayalam & English)',
        role: employeeRole._id,
        managerId: 'PCT-007'
      },
      {
        employeeId: 'PCT-009',
        firstName: 'Athira',
        lastName: 'Nair',
        email: 'athira.tele@printocards.com',
        mobile: '+91 98470 11009',
        dept: 'TELE',
        designation: 'Lead Qualification Specialist',
        role: employeeRole._id,
        managerId: 'PCT-007'
      },

      // 4. Digital Marketing
      {
        employeeId: 'PCT-010',
        firstName: 'Jithin',
        lastName: 'Raj',
        email: 'jithin.mktg@printocards.com',
        mobile: '+91 98470 11010',
        dept: 'MKTG',
        designation: 'Digital Marketing & Ads Lead (Meta / Google)',
        role: deptHeadRole._id,
        managerId: 'PCT-002'
      },

      // 5. Design Department
      {
        employeeId: 'PCT-011',
        firstName: 'Vishnu',
        lastName: 'Mohan',
        email: 'vishnu.design@printocards.com',
        mobile: '+91 98470 11011',
        dept: 'DESIGN',
        designation: 'Creative Design & Pre-press Lead',
        role: deptHeadRole._id,
        managerId: 'PCT-002',
        isManager: true
      },
      {
        employeeId: 'PCT-012',
        firstName: 'Rinshad',
        lastName: 'Ali',
        email: 'rinshad.design@printocards.com',
        mobile: '+91 98470 11012',
        dept: 'DESIGN',
        designation: 'Smart Card & Lanyard Visual Designer',
        role: employeeRole._id,
        managerId: 'PCT-011'
      },

      // 6. Production Department
      {
        employeeId: 'PCT-013',
        firstName: 'Suresh',
        lastName: 'Babu',
        email: 'suresh.prod@printocards.com',
        mobile: '+91 98470 11013',
        dept: 'PROD',
        designation: 'Production Works Manager',
        role: deptHeadRole._id,
        managerId: 'PCT-002',
        isManager: true
      },
      {
        employeeId: 'PCT-014',
        firstName: 'Manu',
        lastName: 'Krishnan',
        email: 'manu.prod@printocards.com',
        mobile: '+91 98470 11014',
        dept: 'PROD',
        designation: 'Digital Printing & Indigo Shift In-charge',
        role: teamLeadRole._id,
        managerId: 'PCT-013'
      },
      {
        employeeId: 'PCT-015',
        firstName: 'Prashanth',
        lastName: 'Kozhikode',
        email: 'prashanth.prod@printocards.com',
        mobile: '+91 98470 11015',
        dept: 'PROD',
        designation: 'RFID Chip Encoding & Lamination Operator',
        role: employeeRole._id,
        managerId: 'PCT-014'
      },
      {
        employeeId: 'PCT-016',
        firstName: 'Sujith',
        lastName: 'S',
        email: 'sujith.prod@printocards.com',
        mobile: '+91 98470 11016',
        dept: 'PROD',
        designation: 'Die Cutting & Finishing Machine Operator',
        role: employeeRole._id,
        managerId: 'PCT-014'
      },

      // 7. Quality Control (QC)
      {
        employeeId: 'PCT-017',
        firstName: 'Harikrishnan',
        lastName: 'K',
        email: 'hari.qc@printocards.com',
        mobile: '+91 98470 11017',
        dept: 'QC',
        designation: 'ISO 9001:2015 QC Manager',
        role: deptHeadRole._id,
        managerId: 'PCT-002'
      },
      {
        employeeId: 'PCT-018',
        firstName: 'Shyam',
        lastName: 'Sundar',
        email: 'shyam.qc@printocards.com',
        mobile: '+91 98470 11018',
        dept: 'QC',
        designation: 'Smart Card & RFID Chip QA Inspector',
        role: employeeRole._id,
        managerId: 'PCT-017'
      },

      // 8. Dispatch & Logistics
      {
        employeeId: 'PCT-019',
        firstName: 'Nidheesh',
        lastName: 'TP',
        email: 'nidheesh.dispatch@printocards.com',
        mobile: '+91 98470 11019',
        dept: 'DISPATCH',
        designation: 'Logistics & Packaging Supervisor',
        role: deptHeadRole._id,
        managerId: 'PCT-002'
      },
      {
        employeeId: 'PCT-020',
        firstName: 'Binu',
        lastName: 'George',
        email: 'binu.dispatch@printocards.com',
        mobile: '+91 98470 11020',
        dept: 'DISPATCH',
        designation: 'Courier & Transport Dispatch Officer',
        role: employeeRole._id,
        managerId: 'PCT-019'
      },

      // 9. Purchase & Inventory
      {
        employeeId: 'PCT-021',
        firstName: 'Vinod',
        lastName: 'Pillai',
        email: 'vinod.purchase@printocards.com',
        mobile: '+91 98470 11021',
        dept: 'PURCHASE',
        designation: 'Procurement & Warehouse Manager',
        role: deptHeadRole._id,
        managerId: 'PCT-002'
      },

      // 10. Accounts & Billing
      {
        employeeId: 'PCT-022',
        firstName: 'Kavitha',
        lastName: 'M',
        email: 'kavitha.accounts@printocards.com',
        mobile: '+91 98470 11022',
        dept: 'ACCOUNTS',
        designation: 'Senior Accounts & GST Billing Lead',
        role: deptHeadRole._id,
        managerId: 'PCT-001',
        isManager: true
      },
      {
        employeeId: 'PCT-023',
        firstName: 'Sreejith',
        lastName: 'K',
        email: 'sreejith.accounts@printocards.com',
        mobile: '+91 98470 11023',
        dept: 'ACCOUNTS',
        designation: 'Accounts Executive (Receivables & Billing)',
        role: employeeRole._id,
        managerId: 'PCT-022'
      },

      // 11. HR Department
      {
        employeeId: 'PCT-024',
        firstName: 'Meera',
        lastName: 'Nath',
        email: 'meera.hr@printocards.com',
        mobile: '+91 98470 11024',
        dept: 'HR',
        designation: 'HR & Administration Manager',
        role: deptHeadRole._id,
        managerId: 'PCT-001'
      },

      // 12. Customer Support
      {
        employeeId: 'PCT-025',
        firstName: 'Roshni',
        lastName: 'Paul',
        email: 'roshni.support@printocards.com',
        mobile: '+91 98470 11025',
        dept: 'SUPPORT',
        designation: 'Customer Success & Warranty Support Lead',
        role: deptHeadRole._id,
        managerId: 'PCT-002'
      }
    ];

    const empIdToDocMap = {};

    // First pass: create employees without manager references
    for (const item of employeesData) {
      const emp = await Employee.create({
        employeeId: item.employeeId,
        firstName: item.firstName,
        lastName: item.lastName,
        email: item.email,
        password: 'Printo@123',
        mobile: item.mobile,
        whatsapp: item.mobile,
        departmentId: deptMap[item.dept]._id,
        designation: item.designation,
        branchId: hqBranch._id,
        roleId: item.role,
        status: 'ACTIVE',
        joiningDate: new Date('2023-01-15')
      });
      empIdToDocMap[item.employeeId] = emp;
    }

    // Second pass: link reportingManagerId and update department heads
    for (const item of employeesData) {
      const currentEmp = empIdToDocMap[item.employeeId];
      if (item.managerId && empIdToDocMap[item.managerId]) {
        currentEmp.reportingManagerId = empIdToDocMap[item.managerId]._id;
        await currentEmp.save();
      }

      // If this employee is dept head, update department headEmployeeId
      if (item.role.toString() === deptHeadRole._id.toString() || item.employeeId === 'PCT-001') {
        await Department.findByIdAndUpdate(deptMap[item.dept]._id, {
          headEmployeeId: currentEmp._id
        });
      }
    }
    console.log('[Seed Engine] Created and linked 25 Employees across all 12 departments');

    // 6. Create Initial Audit Logs
    await AuditLog.create([
      {
        userId: empIdToDocMap['PCT-001']._id,
        userName: 'Favas Rahman',
        userEmail: 'favas@printocards.com',
        userRole: 'SUPER_ADMIN',
        action: 'CREATE',
        module: 'organization',
        recordName: 'Printo Cards & Technologies Pvt Ltd',
        details: 'Initial system provisioning and ISO 9001:2015 compliance setup'
      },
      {
        userId: empIdToDocMap['PCT-001']._id,
        userName: 'Favas Rahman',
        userEmail: 'favas@printocards.com',
        userRole: 'SUPER_ADMIN',
        action: 'CREATE',
        module: 'departments',
        recordName: '12 Operating Departments',
        details: 'Standard corporate department matrix established'
      },
      {
        userId: empIdToDocMap['PCT-022']._id,
        userName: 'Kavitha M',
        userEmail: 'kavitha.accounts@printocards.com',
        userRole: 'DEPT_HEAD',
        action: 'UPDATE',
        module: 'settings',
        recordName: 'GST Series & Tax Rules',
        details: 'Configured Kerala State GST (CGST 9% + SGST 9%) and Inter-State IGST (18%)'
      }
    ]);
    console.log('[Seed Engine] Created initial Audit Logs');

    // 7. System Settings
    await Settings.create([
      {
        key: 'NUMBER_SERIES',
        value: {
          leadPrefix: 'LED',
          quotePrefix: 'QT',
          orderPrefix: 'ORD',
          jobCardPrefix: 'JC',
          dispatchPrefix: 'DSP',
          invoicePrefix: 'INV'
        },
        category: 'SERIES',
        description: 'Automatic numbering prefix configuration'
      },
      {
        key: 'GST_RATES',
        value: [
          { rate: 18, label: '18% (Standard PVC Cards, Smart Cards, Ribbons, Lanyards)', isDefault: true },
          { rate: 12, label: '12% (Card Holders & Accessories)', isDefault: false },
          { rate: 28, label: '28% (Specialized Hardware)', isDefault: false },
          { rate: 5, label: '5% (Essential Packaging)', isDefault: false }
        ],
        category: 'FINANCE',
        description: 'Standard GST tax rate slabs'
      }
    ]);
    console.log('[Seed Engine] Created System Settings');

    console.log('\n======================================================');
    console.log('✅ PRINTO ERP-CRM PHASE 1 SEED COMPLETED SUCCESSFULLY');
    console.log('======================================================');
    console.log('Admin Login: favas@printocards.com / Printo@123 (Super Admin)');
    console.log('Sales Head: arun.sales@printocards.com / Printo@123 (Dept Head)');
    console.log('Telemarketing: anjali.tele@printocards.com / Printo@123 (Team Lead)');
    console.log('Production: suresh.prod@printocards.com / Printo@123 (Dept Head)');
    console.log('Accounts: kavitha.accounts@printocards.com / Printo@123 (Dept Head)');
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('[Seed Engine Error]:', err);
    process.exit(1);
  }
};

seedDatabase();
