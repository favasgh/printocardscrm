import Vendor from '../../models/Vendor.js';
import PurchaseOrder from '../../models/PurchaseOrder.js';
import Product from '../../models/Product.js';
import StockMovement from '../../models/StockMovement.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

// ================= VENDORS =================
export const getVendors = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const query = { isDeleted: false };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { vendorCode: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } }
      ];
    }

    const vendors = await Vendor.find(query).sort({ name: 1 });
    res.status(200).json({ success: true, vendors });
  } catch (err) {
    next(err);
  }
};

export const createVendor = async (req, res, next) => {
  try {
    const {
      name,
      contactPerson,
      mobile,
      email,
      gstin,
      category,
      address,
      paymentTerms,
      bankDetails
    } = req.body;

    const count = await Vendor.countDocuments();
    const vendorCode = `VND-${String(count + 1).padStart(3, '0')}`;

    const vendor = await Vendor.create({
      vendorCode,
      name,
      contactPerson,
      mobile,
      email,
      gstin,
      category,
      address,
      paymentTerms: paymentTerms || 'Net 30 Days',
      bankDetails
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'purchase',
      recordId: vendor._id,
      recordName: `${vendor.name} (${vendor.vendorCode})`,
      details: `Registered new vendor under category: ${category}`
    });

    res.status(201).json({ success: true, vendor });
  } catch (err) {
    next(err);
  }
};

// ================= PURCHASE ORDERS =================
export const getPurchaseOrders = async (req, res, next) => {
  try {
    const { status, vendorId, search } = req.query;
    const query = { isDeleted: false };

    if (status) query.status = status;
    if (vendorId) query.vendorId = vendorId;

    if (search) {
      query.$or = [
        { poNumber: { $regex: search, $options: 'i' } },
        { vendorName: { $regex: search, $options: 'i' } }
      ];
    }

    const orders = await PurchaseOrder.find(query)
      .populate('vendorId', 'name mobile email gstin category')
      .populate('warehouseId', 'name code')
      .populate('createdById', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, purchaseOrders: orders });
  } catch (err) {
    next(err);
  }
};

export const createPurchaseOrder = async (req, res, next) => {
  try {
    const {
      vendorId,
      warehouseId,
      expectedDeliveryDate,
      items,
      notes
    } = req.body;

    const vendor = await Vendor.findById(vendorId);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const count = await PurchaseOrder.countDocuments();
    const currentYear = new Date().getFullYear();
    const poNumber = `PO-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    let subTotal = 0;
    let taxTotal = 0;

    const processedItems = (items || []).map(item => {
      const qty = Number(item.quantity) || 1;
      const price = Number(item.unitPrice) || 0;
      const rate = Number(item.taxRate) || 18;
      const taxable = qty * price;
      const tax = Number((taxable * rate / 100).toFixed(2));
      const total = Number((taxable + tax).toFixed(2));

      subTotal += taxable;
      taxTotal += tax;

      return {
        productId: item.productId,
        productName: item.productName,
        quantity: qty,
        unit: item.unit || 'PCS',
        unitPrice: price,
        taxRate: rate,
        taxAmount: tax,
        totalAmount: total
      };
    });

    const grandTotal = Math.round(subTotal + taxTotal);

    const po = await PurchaseOrder.create({
      poNumber,
      vendorId: vendor._id,
      vendorName: vendor.name,
      warehouseId,
      expectedDeliveryDate,
      items: processedItems,
      subTotal: Number(subTotal.toFixed(2)),
      taxTotal: Number(taxTotal.toFixed(2)),
      grandTotal,
      status: 'ORDERED',
      notes,
      createdById: req.user._id
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'purchase',
      recordId: po._id,
      recordName: po.poNumber,
      details: `Created Purchase Order with ${vendor.name} for ₹${grandTotal.toLocaleString()}`
    });

    res.status(201).json({ success: true, purchaseOrder: po });
  } catch (err) {
    next(err);
  }
};

export const receiveGoods = async (req, res, next) => {
  try {
    const { receivedQuantity, vendorBillNumber, remarks } = req.body;
    const po = await PurchaseOrder.findById(req.params.id);

    if (!po || po.isDeleted) {
      return res.status(404).json({ success: false, message: 'Purchase order not found' });
    }

    const grnCount = (po.grnRecords?.length || 0) + 1;
    const currentYear = new Date().getFullYear();
    const grnNumber = `GRN-${currentYear}-${String(grnCount).padStart(3, '0')}`;

    const numQty = Number(receivedQuantity) || po.items.reduce((acc, it) => acc + it.quantity, 0);

    po.grnRecords.push({
      grnNumber,
      receivedDate: new Date(),
      receivedQuantity: numQty,
      remarks,
      receivedBy: req.user._id
    });

    if (vendorBillNumber) po.vendorBillNumber = vendorBillNumber;
    po.status = 'RECEIVED';
    await po.save();

    // Auto-increment warehouse stock on products!
    for (const item of po.items) {
      if (item.productId) {
        const product = await Product.findById(item.productId);
        if (product) {
          const previousStock = product.currentStock || 0;
          product.currentStock = previousStock + item.quantity;
          await product.save();

          // Create stock movement ledger
          await StockMovement.create({
            productId: product._id,
            warehouseId: po.warehouseId,
            type: 'PURCHASE_RECEIPT',
            quantity: item.quantity,
            previousStock,
            newStock: product.currentStock,
            referenceDocument: {
              docType: 'PURCHASE_ORDER',
              docId: po._id.toString(),
              docNumber: po.poNumber
            },
            notes: `Received via ${grnNumber} from ${po.vendorName}`,
            performedBy: req.user._id
          });
        }
      }
    }

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'purchase',
      recordId: po._id,
      recordName: po.poNumber,
      details: `Goods Received Note (${grnNumber}) processed: Stock auto-incremented by ${numQty} units`
    });

    emitToDepartment('INVENTORY', 'notification', {
      title: 'Stock Updated from Purchase',
      message: `GRN ${grnNumber} received for ${po.poNumber}. Stock incremented.`,
      type: 'inventory'
    });

    res.status(200).json({ success: true, purchaseOrder: po, grnNumber });
  } catch (err) {
    next(err);
  }
};
