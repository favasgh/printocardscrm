import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import Product from '../models/Product.js';
import Warehouse from '../models/Warehouse.js';
import StockMovement from '../models/StockMovement.js';
import Quotation from '../models/Quotation.js';
import SalesOrder from '../models/SalesOrder.js';
import Customer from '../models/Customer.js';
import Employee from '../models/Employee.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedInventory = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/printo_erp';
    await mongoose.connect(mongoUri);
    console.log('[Inventory Seed] Connected to MongoDB');

    const admin = await Employee.findOne({ email: 'favas@printocards.com' });
    const salesHead = await Employee.findOne({ email: 'arun.sales@printocards.com' });
    const customers = await Customer.find();

    // Clear existing inventory, quotes, orders
    await Product.deleteMany({});
    await Warehouse.deleteMany({});
    await StockMovement.deleteMany({});
    await Quotation.deleteMany({});
    await SalesOrder.deleteMany({});
    console.log('[Inventory Seed] Cleared existing products, quotations, and orders');

    // 1. Create Warehouses
    const cltWarehouse = await Warehouse.create({
      name: 'Kozhikode Main Central Plant & Store',
      code: 'WH-CLT-MAIN',
      address: {
        addressLine1: 'Printo Tower, Mavoor Road Junction',
        city: 'Kozhikode',
        state: 'Kerala',
        pincode: '673004'
      },
      managerEmployeeId: admin?._id
    });

    const cokWarehouse = await Warehouse.create({
      name: 'Kochi Regional Logistics Depot',
      code: 'WH-COK-DEPOT',
      address: {
        addressLine1: 'Metro Pillar 420, MG Road',
        city: 'Ernakulam',
        state: 'Kerala',
        pincode: '682016'
      },
      managerEmployeeId: admin?._id
    });
    console.log('[Inventory Seed] Created Warehouses (WH-CLT-MAIN, WH-COK-DEPOT)');

    // 2. 20 Realistic Products
    const productsData = [
      {
        sku: 'PACTO-CR80-WHT',
        name: 'PACTO Blank White PVC Card 0.76mm (Box of 250)',
        malayalamName: 'പാക്ടോ വൈറ്റ് പിവിസി ബ്ലാങ്ക് കാർഡ്',
        brand: 'PACTO',
        category: 'PVC Blank Cards (PACTO)',
        unit: 'BOX (250)',
        sellingPrice: 1500,
        costPrice: 850,
        currentStock: 450, // 450 boxes = 112,500 cards
        reorderLevel: 50,
        slabPricing: [
          { minQty: 1, maxQty: 10, price: 1500 },
          { minQty: 11, maxQty: 50, price: 1350 },
          { minQty: 51, price: 1200 }
        ]
      },
      {
        sku: 'SMART-MF-1K',
        name: 'MIFARE Classic 1K Contactless Smart Card (13.56 MHz)',
        malayalamName: 'മൈഫെയർ 1K സ്മാർട്ട് കാർഡ്',
        brand: 'Printocards',
        category: 'Smart Cards (MIFARE 1K/4K)',
        unit: 'PCS',
        sellingPrice: 22,
        costPrice: 11,
        currentStock: 12000,
        reorderLevel: 1000,
        slabPricing: [
          { minQty: 1, maxQty: 500, price: 22 },
          { minQty: 501, maxQty: 2000, price: 19 },
          { minQty: 2001, price: 16.5 }
        ]
      },
      {
        sku: 'RFID-EM-125K',
        name: 'EM4100 125KHz RFID Proximity Card (Pre-programmed)',
        brand: 'Printocards',
        category: 'RFID Cards (125KHz)',
        unit: 'PCS',
        sellingPrice: 14,
        costPrice: 8.5,
        currentStock: 15000,
        reorderLevel: 2000
      },
      {
        sku: 'NFC-NTAG215',
        name: 'NTAG215 NFC ISO Card (Amiibo & Smart Phone Ready)',
        brand: 'Printocards',
        category: 'NFC Cards (NTAG)',
        unit: 'PCS',
        sellingPrice: 28,
        costPrice: 17,
        currentStock: 6000,
        reorderLevel: 800
      },
      {
        sku: 'HOTEL-KEY-MAG',
        name: 'Magnetic Stripe HiCo Hotel Room Key Card (3-Track)',
        brand: 'Printocards',
        category: 'Hotel Key Cards',
        unit: 'PCS',
        sellingPrice: 18,
        costPrice: 10,
        currentStock: 8500,
        reorderLevel: 1000
      },
      {
        sku: 'HOSP-OP-CR80',
        name: 'Pre-printed Hospital Patient OP Card with Barcode',
        brand: 'Printocards',
        category: 'Hospital OP Cards',
        unit: 'PCS',
        sellingPrice: 12,
        costPrice: 6.5,
        currentStock: 25000,
        reorderLevel: 2500
      },
      {
        sku: 'WOOD-BAMBOO-RFID',
        name: 'Eco-friendly Natural Bamboo Wood RFID Contactless Card',
        brand: 'Printocards',
        category: 'Wooden Cards',
        unit: 'PCS',
        sellingPrice: 45,
        costPrice: 24,
        currentStock: 2500,
        reorderLevel: 300
      },
      {
        sku: 'PRNT-EVOLIS-PRI',
        name: 'Evolis Primacy 2 Dual-Sided ID Card Printer USB & Eth',
        brand: 'Evolis',
        category: 'Card Printers',
        unit: 'PCS',
        sellingPrice: 88000,
        costPrice: 68000,
        currentStock: 8,
        reorderLevel: 2,
        isSerialTracked: true
      },
      {
        sku: 'PRNT-ZEBRA-ZC300',
        name: 'Zebra ZC300 Dual-Sided Card Printer (Direct-to-Card)',
        brand: 'Zebra',
        category: 'Card Printers',
        unit: 'PCS',
        sellingPrice: 92000,
        costPrice: 72000,
        currentStock: 5,
        reorderLevel: 2,
        isSerialTracked: true
      },
      {
        sku: 'RIBB-EVO-YMCKO',
        name: 'Evolis High Trust R5F008SAA YMCKO Full Color Ribbon (300 prints)',
        brand: 'Evolis',
        category: 'Printer Ribbons',
        unit: 'ROLL',
        sellingPrice: 4200,
        costPrice: 3100,
        currentStock: 120,
        reorderLevel: 20
      },
      {
        sku: 'RIBB-ZEB-YMCKO',
        name: 'Zebra 800300-350IN YMCKO Full Color Ribbon (300 prints)',
        brand: 'Zebra',
        category: 'Printer Ribbons',
        unit: 'ROLL',
        sellingPrice: 4600,
        costPrice: 3400,
        currentStock: 85,
        reorderLevel: 15
      },
      {
        sku: 'LANY-SATIN-16MM',
        name: 'Custom Multi-Color Sublimation Satin Lanyard 16mm with Dog Hook',
        brand: 'Printocards',
        category: 'Custom Lanyards',
        unit: 'PCS',
        sellingPrice: 16,
        costPrice: 8.5,
        currentStock: 35000,
        reorderLevel: 5000
      },
      {
        sku: 'LANY-SATIN-20MM',
        name: 'Premium 20mm Satin Lanyard with Safety Breakaway & Metal Clip',
        brand: 'Printocards',
        category: 'Custom Lanyards',
        unit: 'PCS',
        sellingPrice: 22,
        costPrice: 12,
        currentStock: 20000,
        reorderLevel: 2000
      },
      {
        sku: 'HOLD-CR80-CLR',
        name: 'Rigid Clear Transparent ID Card Holder Vertical/Horizontal',
        brand: 'Printocards',
        category: 'Card Holders',
        unit: 'PCS',
        sellingPrice: 5.5,
        costPrice: 2.8,
        currentStock: 18000,
        reorderLevel: 2000
      },
      {
        sku: 'YOYO-MET-REEL',
        name: 'Heavy-Duty Metal Retractable Yoyo Badge Reel with Epoxy Dome',
        brand: 'Printocards',
        category: 'Yoyo Reels',
        unit: 'PCS',
        sellingPrice: 25,
        costPrice: 13,
        currentStock: 4000,
        reorderLevel: 500
      },
      {
        sku: 'BADG-BTN-58MM',
        name: 'Gloss Button Badge 58mm with Steel Safety Pin Backing',
        brand: 'Printocards',
        category: 'Button Badges',
        unit: 'PCS',
        sellingPrice: 9,
        costPrice: 4.2,
        currentStock: 15000,
        reorderLevel: 2000
      },
      {
        sku: 'KEYC-PVC-LUX',
        name: 'Custom Molded Soft Rubber / Epoxy PVC Keychain',
        brand: 'Printocards',
        category: 'Keychains',
        unit: 'PCS',
        sellingPrice: 28,
        costPrice: 14,
        currentStock: 8000,
        reorderLevel: 1000
      },
      {
        sku: 'CR79-ADH-PVC',
        name: 'CR79 Mylar Adhesive Backed PVC Card (0.38mm)',
        brand: 'Printocards',
        category: 'CR79 Cards',
        unit: 'PCS',
        sellingPrice: 19,
        costPrice: 11,
        currentStock: 5000,
        reorderLevel: 500
      },
      {
        sku: 'CLEAN-KIT-EVO',
        name: 'Evolis ACL001 Complete Printer Cleaning Kit',
        brand: 'Evolis',
        category: 'Accessories',
        unit: 'SET',
        sellingPrice: 1800,
        costPrice: 1100,
        currentStock: 60,
        reorderLevel: 10
      },
      {
        sku: 'PACTO-GLD-CARD',
        name: 'PACTO Metallic Gold Sparkle PVC Blank Card 0.76mm',
        brand: 'PACTO',
        category: 'PVC Blank Cards (PACTO)',
        unit: 'PCS',
        sellingPrice: 8.5,
        costPrice: 4.2,
        currentStock: 10000,
        reorderLevel: 1500
      }
    ];

    const createdProducts = [];
    for (const p of productsData) {
      const prod = await Product.create({
        ...p,
        warehouseId: cltWarehouse._id
      });
      createdProducts.push(prod);

      // Create opening stock movement
      await StockMovement.create({
        productId: prod._id,
        warehouseId: cltWarehouse._id,
        type: 'PURCHASE_RECEIPT',
        quantity: prod.currentStock,
        previousStock: 0,
        newStock: prod.currentStock,
        notes: 'Initial warehouse intake balance',
        performedBy: admin?._id
      });
    }
    console.log('[Inventory Seed] Seeded 20 Products and Initial Stock Movements');

    // 3. Create Sample Quotations
    const sampleQuote1 = await Quotation.create({
      quoteNumber: 'QT-2026-0001',
      version: 1,
      customerId: customers[0]?._id,
      clientName: customers[0]?.companyName || 'Calicut Wholesale Printers',
      contactPerson: 'Rasheed Ali',
      phone: '+91 98471 20006',
      billingState: 'Kerala',
      isInterState: false,
      items: [
        {
          productId: createdProducts[0]._id,
          name: createdProducts[0].name,
          quantity: 20, // 20 boxes = 5,000 cards
          unit: 'BOX (250)',
          unitPrice: 1350,
          discountPct: 5,
          taxableAmount: 25650,
          gstRate: 18,
          cgstAmount: 2308.5,
          sgstAmount: 2308.5,
          totalAmount: 30267
        },
        {
          productId: createdProducts[9]._id,
          name: createdProducts[9].name,
          quantity: 3,
          unit: 'ROLL',
          unitPrice: 4200,
          discountPct: 0,
          taxableAmount: 12600,
          gstRate: 18,
          cgstAmount: 1134,
          sgstAmount: 1134,
          totalAmount: 14868
        }
      ],
      subTotal: 39600,
      totalDiscount: 1350,
      totalTaxable: 38250,
      cgstTotal: 3442.5,
      sgstTotal: 3442.5,
      igstTotal: 0,
      grandTotal: 45135,
      status: 'SENT',
      discountApprovalStatus: 'NONE',
      createdBy: salesHead?._id
    });

    const sampleQuote2 = await Quotation.create({
      quoteNumber: 'QT-2026-0002',
      version: 1,
      customerId: customers[1]?._id,
      clientName: customers[1]?.companyName || 'Baby Memorial Hospital Ltd',
      contactPerson: 'Mathew Joseph',
      phone: '+91 98471 30002',
      billingState: 'Kerala',
      isInterState: false,
      items: [
        {
          productId: createdProducts[1]._id,
          name: createdProducts[1].name,
          quantity: 5000,
          unit: 'PCS',
          unitPrice: 16.5,
          discountPct: 18, // High discount triggering PENDING approval!
          taxableAmount: 67650,
          gstRate: 18,
          cgstAmount: 6088.5,
          sgstAmount: 6088.5,
          totalAmount: 79827
        }
      ],
      subTotal: 82500,
      totalDiscount: 14850,
      totalTaxable: 67650,
      cgstTotal: 6088.5,
      sgstTotal: 6088.5,
      igstTotal: 0,
      grandTotal: 79827,
      status: 'DRAFT',
      discountApprovalStatus: 'PENDING', // Requires manager approval!
      createdBy: salesHead?._id
    });
    console.log('[Inventory Seed] Created Sample Quotations (QT-2026-0001, QT-2026-0002)');

    // 4. Create Sample Sales Orders
    const sampleOrder1 = await SalesOrder.create({
      orderNumber: 'ORD-2026-0001',
      customerId: customers[0]?._id,
      customerPoNumber: 'PO-CUST-8891',
      poDate: new Date(),
      items: sampleQuote1.items,
      subTotal: sampleQuote1.subTotal,
      totalDiscount: sampleQuote1.totalDiscount,
      totalTaxable: sampleQuote1.totalTaxable,
      cgstTotal: sampleQuote1.cgstTotal,
      sgstTotal: sampleQuote1.sgstTotal,
      igstTotal: 0,
      grandTotal: sampleQuote1.grandTotal,
      advancePaid: 20000,
      balanceDue: sampleQuote1.grandTotal - 20000,
      paymentTerms: '15 Days Credit',
      paymentStatus: 'PARTIALLY_PAID',
      orderStatus: 'IN_PRODUCTION',
      stageHandoffs: {
        designStatus: 'APPROVED',
        productionStatus: 'IN_PROGRESS',
        qcStatus: 'PENDING',
        dispatchStatus: 'PENDING',
        accountsStatus: 'ADVANCE_VERIFIED'
      },
      assignedSalespersonId: salesHead?._id,
      createdBy: salesHead?._id
    });

    const sampleOrder2 = await SalesOrder.create({
      orderNumber: 'ORD-2026-0002',
      customerId: customers[2]?._id,
      customerPoNumber: 'NITC/PUR/2026/041',
      poDate: new Date(),
      items: [
        {
          productId: createdProducts[11]._id,
          name: createdProducts[11].name,
          quantity: 2500,
          unit: 'PCS',
          unitPrice: 16,
          discountPct: 0,
          taxableAmount: 40000,
          gstRate: 18,
          cgstAmount: 3600,
          sgstAmount: 3600,
          totalAmount: 47200
        }
      ],
      subTotal: 40000,
      totalDiscount: 0,
      totalTaxable: 40000,
      cgstTotal: 3600,
      sgstTotal: 3600,
      igstTotal: 0,
      grandTotal: 47200,
      advancePaid: 0,
      balanceDue: 47200,
      paymentTerms: '30 Days Credit',
      paymentStatus: 'UNPAID',
      orderStatus: 'CONFIRMED',
      stageHandoffs: {
        designStatus: 'PENDING',
        productionStatus: 'WAITING_ARTWORK',
        qcStatus: 'PENDING',
        dispatchStatus: 'PENDING',
        accountsStatus: 'ADVANCE_PENDING'
      },
      assignedSalespersonId: salesHead?._id,
      createdBy: salesHead?._id
    });
    console.log('[Inventory Seed] Created Confirmed Sales Orders (ORD-2026-0001, ORD-2026-0002)');

    console.log('\n======================================================');
    console.log('✅ PHASE 3 INVENTORY, QUOTES & ORDERS SEEDED');
    console.log('======================================================');
    console.log(`Products Seeded: ${createdProducts.length}`);
    console.log(`Warehouses: 2`);
    console.log(`Quotations: 2 (with discount approval trigger)`);
    console.log(`Sales Orders: 2 (with cross-department handoffs)`);
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('[Inventory Seed Error]:', err);
    process.exit(1);
  }
};

seedInventory();
