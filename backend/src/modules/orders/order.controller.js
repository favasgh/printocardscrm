import SalesOrder from '../../models/SalesOrder.js';
import Task from '../../models/Task.js';
import StockMovement from '../../models/StockMovement.js';
import Product from '../../models/Product.js';
import { logAudit } from '../../services/auditService.js';
import { getDataScopeFilter } from '../../middleware/rbac.js';
import { emitBroadcast, emitToDepartment } from '../../services/socket.js';

const generateOrderNumber = async () => {
  const currentYear = new Date().getFullYear();
  const count = await SalesOrder.countDocuments();
  return `ORD-${currentYear}-${String(count + 1).padStart(4, '0')}`;
};

export const getOrders = async (req, res, next) => {
  try {
    const { status, customerId, search, page = 1, limit = 50 } = req.query;

    const query = { isDeleted: false };
    const scopeFilter = await getDataScopeFilter(req.user, 'assignedSalespersonId');
    Object.assign(query, scopeFilter);

    if (status) query.orderStatus = status;
    if (customerId) query.customerId = customerId;

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { customerPoNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await SalesOrder.countDocuments(query);

    const orders = await SalesOrder.find(query)
      .populate('customerId', 'companyName customerNumber mobile email billingAddress')
      .populate('assignedSalespersonId', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      orders,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await SalesOrder.findById(req.params.id)
      .populate('customerId')
      .populate('quotationId')
      .populate('assignedSalespersonId', 'firstName lastName designation mobile email')
      .populate('createdBy', 'firstName lastName');

    if (!order || order.isDeleted) {
      return res.status(404).json({ success: false, message: 'Sales Order not found' });
    }

    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    const {
      customerId,
      customerPoNumber,
      poDate,
      items,
      paymentTerms,
      advancePaid,
      expectedDeliveryDate,
      shippingAddress,
      notes
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one item is required' });
    }

    let subTotal = 0;
    let totalDiscount = 0;
    let totalTaxable = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;

    const processedItems = items.map(item => {
      const qty = Number(item.quantity) || 1;
      const rate = Number(item.unitPrice) || 0;
      const discPct = Number(item.discountPct) || 0;
      const lineGross = qty * rate;
      const lineDisc = lineGross * (discPct / 100);
      const lineTaxable = lineGross - lineDisc;
      const gstRate = Number(item.gstRate) || 18;

      const cgst = lineTaxable * (gstRate / 200);
      const sgst = lineTaxable * (gstRate / 200);
      const lineTotal = lineTaxable + cgst + sgst;

      subTotal += lineGross;
      totalDiscount += lineDisc;
      totalTaxable += lineTaxable;
      cgstTotal += cgst;
      sgstTotal += sgst;

      return {
        ...item,
        quantity: qty,
        unitPrice: rate,
        discountPct: discPct,
        taxableAmount: Math.round(lineTaxable * 100) / 100,
        cgstAmount: Math.round(cgst * 100) / 100,
        sgstAmount: Math.round(sgst * 100) / 100,
        totalAmount: Math.round(lineTotal * 100) / 100
      };
    });

    const grandTotal = totalTaxable + cgstTotal + sgstTotal;
    const advance = Number(advancePaid) || 0;
    const balanceDue = grandTotal - advance;

    const orderNumber = await generateOrderNumber();

    const order = await SalesOrder.create({
      orderNumber,
      customerId,
      customerPoNumber,
      poDate,
      items: processedItems,
      subTotal: Math.round(subTotal * 100) / 100,
      totalDiscount: Math.round(totalDiscount * 100) / 100,
      totalTaxable: Math.round(totalTaxable * 100) / 100,
      cgstTotal: Math.round(cgstTotal * 100) / 100,
      sgstTotal: Math.round(sgstTotal * 100) / 100,
      igstTotal: 0,
      grandTotal: Math.round(grandTotal * 100) / 100,
      advancePaid: advance,
      balanceDue: Math.round(balanceDue * 100) / 100,
      paymentTerms: paymentTerms || '100% Advance',
      paymentStatus: advance >= grandTotal ? 'PAID' : advance > 0 ? 'PARTIALLY_PAID' : 'UNPAID',
      expectedDeliveryDate: expectedDeliveryDate || new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      orderStatus: 'CONFIRMED',
      shippingAddress: shippingAddress || {},
      notes,
      assignedSalespersonId: req.user._id,
      createdBy: req.user._id
    });

    // Notify Operations and Accounts
    emitToDepartment('PROD', 'notification', {
      title: 'New Confirmed Order',
      message: `Order ${order.orderNumber} initiated. Artwork & job card queue active.`,
      type: 'order'
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'orders',
      recordId: order._id,
      recordName: order.orderNumber,
      details: `Created sales order for ₹${order.grandTotal}`
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, notes } = req.body;
    const order = await SalesOrder.findById(req.params.id);

    if (!order || order.isDeleted) {
      return res.status(404).json({ success: false, message: 'Sales Order not found' });
    }

    const oldStatus = order.orderStatus;
    order.orderStatus = orderStatus;
    if (notes) order.notes = notes;

    // Cross-department handoff updates
    if (orderStatus === 'IN_DESIGN') {
      order.stageHandoffs.designStatus = 'IN_PROGRESS';
    } else if (orderStatus === 'IN_PRODUCTION') {
      order.stageHandoffs.designStatus = 'APPROVED';
      order.stageHandoffs.productionStatus = 'IN_PROGRESS';
    } else if (orderStatus === 'QUALITY_CHECK') {
      order.stageHandoffs.productionStatus = 'COMPLETED';
      order.stageHandoffs.qcStatus = 'PENDING';
    } else if (orderStatus === 'READY' || orderStatus === 'DISPATCHED') {
      order.stageHandoffs.qcStatus = 'PASSED';
      order.stageHandoffs.dispatchStatus = orderStatus === 'DISPATCHED' ? 'DISPATCHED' : 'PACKED';
    } else if (orderStatus === 'DELIVERED') {
      order.stageHandoffs.dispatchStatus = 'DELIVERED';
    }

    await order.save();

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'orders',
      recordId: order._id,
      recordName: order.orderNumber,
      changes: [{ field: 'orderStatus', oldValue: oldStatus, newValue: orderStatus }],
      details: `Transitioned order status from ${oldStatus} to ${orderStatus}`
    });

    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};
