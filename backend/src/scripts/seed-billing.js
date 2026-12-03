import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import Expense from '../models/Expense.js';
import Vendor from '../models/Vendor.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import Customer from '../models/Customer.js';
import SalesOrder from '../models/SalesOrder.js';
import Product from '../models/Product.js';
import Warehouse from '../models/Warehouse.js';
import Department from '../models/Department.js';
import Employee from '../models/Employee.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedBilling = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/printo_erp';
    await mongoose.connect(mongoUri);
    console.log('[Billing Seed] Connected to MongoDB');

    const accountsAdmin = await Employee.findOne({ email: 'kavitha.accounts@printocards.com' }) || await Employee.findOne();
    const accountsDept = await Department.findOne({ code: 'ACCOUNTS' });
    const warehouse = await Warehouse.findOne({ code: 'WH-CLT-MAIN' }) || await Warehouse.findOne();
    const customers = await Customer.find();
    const orders = await SalesOrder.find();
    const products = await Product.find();

    if (!customers.length || !orders.length || !products.length) {
      console.log('[Billing Seed] Prerequisites missing (customers/orders/products).');
      process.exit(0);
    }

    const customer1 = customers[0];
    const customer2 = customers[1] || customers[0];
    const order1 = orders[0];
    const product1 = products[0];

    // Clear existing
    await Invoice.deleteMany({});
    await Payment.deleteMany({});
    await Expense.deleteMany({});
    await Vendor.deleteMany({});
    await PurchaseOrder.deleteMany({});
    console.log('[Billing Seed] Cleared existing accounts & purchase records');

    // 1. Seed Vendors
    const vendor1 = await Vendor.create({
      vendorCode: 'VND-001',
      name: 'PACTO Polymers Gujarat Ltd',
      contactPerson: 'Bhavesh Patel',
      mobile: '+91 98250 12345',
      email: 'sales@pactopolymers.in',
      gstin: '24AAACP9988D1Z2',
      category: 'PVC Core Sheets',
      address: {
        addressLine1: 'Plot 48, GIDC Industrial Estate, Sachin',
        city: 'Surat',
        state: 'Gujarat',
        pincode: '394230'
      },
      paymentTerms: 'Net 30 Days'
    });

    const vendor2 = await Vendor.create({
      vendorCode: 'VND-002',
      name: 'SmartChip Silicon Tech India Pvt Ltd',
      contactPerson: 'Ramesh Sundaram',
      mobile: '+91 98450 77889',
      email: 'orders@smartchip-tech.in',
      gstin: '29AABCS5544E1ZX',
      category: 'RFID & Smart Chips',
      address: {
        addressLine1: 'Electronic City Phase 1, Hosur Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560100'
      },
      paymentTerms: '50% Advance, Balance on Dispatch'
    });

    const vendor3 = await Vendor.create({
      vendorCode: 'VND-003',
      name: 'Evolis India Distribution Hub',
      contactPerson: 'Sameer Kulkarni',
      mobile: '+91 98200 44332',
      email: 'supplies@evolis-india.com',
      gstin: '27AABCE1122F1Z4',
      category: 'Printer Ribbons & Films',
      address: {
        addressLine1: 'Andheri East Commercial Complex',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400069'
      },
      paymentTerms: 'Net 15 Days'
    });

    console.log('[Billing Seed] Seeded Vendors (3)');

    // 2. Seed Purchase Orders
    const po1 = await PurchaseOrder.create({
      poNumber: 'PO-2026-0001',
      vendorId: vendor1._id,
      vendorName: vendor1.name,
      warehouseId: warehouse?._id,
      expectedDeliveryDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      items: [
        {
          productId: product1._id,
          productName: product1.name,
          quantity: 100,
          unit: 'BOX',
          unitPrice: 550,
          taxRate: 18,
          taxAmount: 9900,
          totalAmount: 64900
        }
      ],
      subTotal: 55000,
      taxTotal: 9900,
      grandTotal: 64900,
      status: 'RECEIVED',
      grnRecords: [
        {
          grnNumber: 'GRN-2026-001',
          receivedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          receivedQuantity: 100,
          remarks: 'Inspected 100 boxes PACTO SuperWhite. All packaging seals intact.',
          receivedBy: accountsAdmin?._id
        }
      ],
      vendorBillNumber: 'PPG/2026/0892',
      paymentStatus: 'PAID',
      notes: 'Monthly blank card wholesale replenishment'
    });

    const po2 = await PurchaseOrder.create({
      poNumber: 'PO-2026-0002',
      vendorId: vendor2._id,
      vendorName: vendor2.name,
      warehouseId: warehouse?._id,
      expectedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      items: [
        {
          productName: 'MIFARE Classic 1K 13.56MHz Contactless Inlays (Sheet of 25)',
          quantity: 2000,
          unit: 'PCS',
          unitPrice: 12,
          taxRate: 18,
          taxAmount: 4320,
          totalAmount: 28320
        }
      ],
      subTotal: 24000,
      taxTotal: 4320,
      grandTotal: 28320,
      status: 'ORDERED',
      notes: 'Urgent inlays for hospital and university smart card orders'
    });

    console.log('[Billing Seed] Seeded Purchase Orders (2)');

    // 3. Seed Invoices
    const inv1 = await Invoice.create({
      invoiceNumber: 'INV-2026-0001',
      invoiceType: 'TAX_INVOICE',
      orderId: order1._id,
      customerId: customer1._id,
      clientName: customer1.companyName,
      clientGstin: customer1.gstin,
      billingAddress: {
        addressLine1: customer1.billingAddress?.addressLine1 || 'Mavoor Road',
        city: 'Kozhikode',
        state: 'Kerala',
        pincode: '673001'
      },
      shippingAddress: {
        addressLine1: customer1.shippingAddress?.addressLine1 || 'Mavoor Road',
        city: 'Kozhikode',
        state: 'Kerala',
        pincode: '673001'
      },
      invoiceDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      items: [
        {
          productId: product1._id,
          description: 'Smart RFID/NFC PVC Hospital OP Card (Encoded & Printed)',
          hsnCode: '3926',
          quantity: 5000,
          unit: 'PCS',
          unitPrice: 7.00,
          discountPercent: 0,
          taxableAmount: 35000,
          gstRate: 18,
          cgstAmount: 3150,
          sgstAmount: 3150,
          igstAmount: 0,
          lineTotal: 41300
        }
      ],
      subTotal: 35000,
      cgstTotal: 3150,
      sgstTotal: 3150,
      igstTotal: 0,
      roundOff: 0,
      grandTotal: 41300,
      amountPaid: 20000,
      balanceDue: 21300,
      status: 'PARTIALLY_PAID',
      paymentTerms: '50% Advance, Balance on Delivery',
      createdById: accountsAdmin?._id
    });

    const inv2 = await Invoice.create({
      invoiceNumber: 'INV-2026-0002',
      invoiceType: 'PROFORMA_INVOICE',
      customerId: customer2._id,
      clientName: customer2.companyName,
      clientGstin: customer2.gstin,
      billingAddress: {
        addressLine1: 'University Campus, Thenhipalam',
        city: 'Malappuram',
        state: 'Kerala',
        pincode: '673635'
      },
      invoiceDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      items: [
        {
          description: 'PACTO SuperWhite Blank PVC Cards (Box of 250)',
          hsnCode: '3926',
          quantity: 20,
          unit: 'BOX',
          unitPrice: 800,
          discountPercent: 0,
          taxableAmount: 16000,
          gstRate: 18,
          cgstAmount: 1440,
          sgstAmount: 1440,
          igstAmount: 0,
          lineTotal: 18880
        }
      ],
      subTotal: 16000,
      cgstTotal: 1440,
      sgstTotal: 1440,
      igstTotal: 0,
      roundOff: 0,
      grandTotal: 18880,
      amountPaid: 0,
      balanceDue: 18880,
      status: 'SENT',
      paymentTerms: '100% Advance before dispatch',
      createdById: accountsAdmin?._id
    });

    console.log('[Billing Seed] Seeded Invoices (2)');

    // 4. Seed Payments
    const pay1 = await Payment.create({
      receiptNumber: 'REC-2026-0001',
      customerId: customer1._id,
      clientName: customer1.companyName,
      invoiceId: inv1._id,
      orderId: order1._id,
      amount: 20000,
      paymentDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      paymentMode: 'NEFT/RTGS',
      referenceNumber: 'SBIN0048192048',
      notes: 'Advance 50% payment for hospital OP smart cards order',
      recordedBy: accountsAdmin?._id
    });

    console.log('[Billing Seed] Seeded Payments (1)');

    // 5. Seed Expenses
    const exp1 = await Expense.create({
      expenseNumber: 'EXP-2026-0001',
      category: 'Raw Materials',
      departmentId: accountsDept?._id,
      amount: 15400,
      gstPaid: 2349,
      paymentMode: 'BANK_TRANSFER',
      vendorName: 'PACTO Polymers Gujarat',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      billInvoiceNumber: 'PPG/EXP/2026-01',
      notes: 'Hydraulic lamination core sheets trial lot',
      approvedBy: accountsAdmin?._id
    });

    const exp2 = await Expense.create({
      expenseNumber: 'EXP-2026-0002',
      category: 'Courier & Freight',
      departmentId: accountsDept?._id,
      amount: 2800,
      gstPaid: 504,
      paymentMode: 'UPI',
      vendorName: 'DTDC Express Kozhikode Hub',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      billInvoiceNumber: 'DTDC/CLT/NOV-442',
      notes: 'Weekly consolidated dispatch freight to Kochi and Trivandrum',
      approvedBy: accountsAdmin?._id
    });

    console.log('[Billing Seed] Seeded Operational Expenses (2)');
    console.log('[Billing Seed] Billing & Procurement Seed Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[Billing Seed Error]:', err);
    process.exit(1);
  }
};

seedBilling();
