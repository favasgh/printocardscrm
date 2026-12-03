import Quotation from '../../models/Quotation.js';
import SalesOrder from '../../models/SalesOrder.js';
import Task from '../../models/Task.js';
import Customer from '../../models/Customer.js';
import Lead from '../../models/Lead.js';
import Organization from '../../models/Organization.js';
import { logAudit } from '../../services/auditService.js';
import { getDataScopeFilter } from '../../middleware/rbac.js';

const generateQuoteNumber = async () => {
  const currentYear = new Date().getFullYear();
  const count = await Quotation.countDocuments();
  return `QT-${currentYear}-${String(count + 1).padStart(4, '0')}`;
};

const generateOrderNumber = async () => {
  const currentYear = new Date().getFullYear();
  const count = await SalesOrder.countDocuments();
  return `ORD-${currentYear}-${String(count + 1).padStart(4, '0')}`;
};

export const getQuotations = async (req, res, next) => {
  try {
    const { status, customerId, search, page = 1, limit = 50 } = req.query;

    const query = { isDeleted: false };
    const scopeFilter = await getDataScopeFilter(req.user, 'createdBy');
    Object.assign(query, scopeFilter);

    if (status) query.status = status;
    if (customerId) query.customerId = customerId;

    if (search) {
      query.$or = [
        { quoteNumber: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Quotation.countDocuments(query);

    const quotations = await Quotation.find(query)
      .populate('customerId', 'companyName customerNumber priceTier')
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      quotations,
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

export const getQuotationById = async (req, res, next) => {
  try {
    const quote = await Quotation.findById(req.params.id)
      .populate('customerId')
      .populate('leadId')
      .populate('salesOrderId')
      .populate('discountApproverId', 'firstName lastName')
      .populate('createdBy', 'firstName lastName employeeId designation');

    if (!quote || quote.isDeleted) {
      return res.status(404).json({ success: false, message: 'Quotation not found' });
    }

    res.status(200).json({ success: true, quotation: quote });
  } catch (err) {
    next(err);
  }
};

export const createQuotation = async (req, res, next) => {
  try {
    const {
      customerId,
      leadId,
      clientName,
      contactPerson,
      phone,
      email,
      billingState,
      items,
      terms,
      validUntil
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one line item is required' });
    }

    const isInterState = billingState && billingState.toLowerCase() !== 'kerala';

    // Calculate line items, GST and totals
    let subTotal = 0;
    let totalDiscount = 0;
    let totalTaxable = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;
    let maxDiscountSeen = 0;

    const processedItems = items.map(item => {
      const qty = Number(item.quantity) || 1;
      const rate = Number(item.unitPrice) || 0;
      const discPct = Number(item.discountPct) || 0;
      if (discPct > maxDiscountSeen) maxDiscountSeen = discPct;

      const lineGross = qty * rate;
      const lineDiscount = lineGross * (discPct / 100);
      const lineTaxable = lineGross - lineDiscount;
      const gstRate = Number(item.gstRate) || 18;

      let cgst = 0, sgst = 0, igst = 0;
      if (isInterState) {
        igst = lineTaxable * (gstRate / 100);
      } else {
        cgst = lineTaxable * (gstRate / 200);
        sgst = lineTaxable * (gstRate / 200);
      }

      const lineTotal = lineTaxable + (isInterState ? igst : (cgst + sgst));

      subTotal += lineGross;
      totalDiscount += lineDiscount;
      totalTaxable += lineTaxable;
      cgstTotal += cgst;
      sgstTotal += sgst;
      igstTotal += igst;

      return {
        ...item,
        quantity: qty,
        unitPrice: rate,
        discountPct: discPct,
        taxableAmount: Math.round(lineTaxable * 100) / 100,
        cgstAmount: Math.round(cgst * 100) / 100,
        sgstAmount: Math.round(sgst * 100) / 100,
        igstAmount: Math.round(igst * 100) / 100,
        totalAmount: Math.round(lineTotal * 100) / 100
      };
    });

    const grandTotal = totalTaxable + (isInterState ? igstTotal : (cgstTotal + sgstTotal));

    // Discount approval rule: If discount > 15%, trigger approval
    const requiresApproval = maxDiscountSeen > 15;

    const quoteNumber = await generateQuoteNumber();

    const quotation = await Quotation.create({
      quoteNumber,
      customerId,
      leadId,
      clientName,
      contactPerson,
      phone,
      email,
      billingState: billingState || 'Kerala',
      isInterState,
      items: processedItems,
      subTotal: Math.round(subTotal * 100) / 100,
      totalDiscount: Math.round(totalDiscount * 100) / 100,
      totalTaxable: Math.round(totalTaxable * 100) / 100,
      cgstTotal: Math.round(cgstTotal * 100) / 100,
      sgstTotal: Math.round(sgstTotal * 100) / 100,
      igstTotal: Math.round(igstTotal * 100) / 100,
      grandTotal: Math.round(grandTotal * 100) / 100,
      status: 'DRAFT',
      discountApprovalStatus: requiresApproval ? 'PENDING' : 'NONE',
      validUntil: validUntil || new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      terms,
      createdBy: req.user._id
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'quotations',
      recordId: quotation._id,
      recordName: `${quotation.clientName} (${quotation.quoteNumber})`,
      details: `Created quotation for ₹${quotation.grandTotal}`
    });

    res.status(201).json({ success: true, quotation });
  } catch (err) {
    next(err);
  }
};

export const updateQuotationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const quote = await Quotation.findById(req.params.id);

    if (!quote || quote.isDeleted) {
      return res.status(404).json({ success: false, message: 'Quotation not found' });
    }

    quote.status = status;
    await quote.save();

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'quotations',
      recordId: quote._id,
      recordName: quote.quoteNumber,
      details: `Updated quotation status to ${status}`
    });

    res.status(200).json({ success: true, quotation: quote });
  } catch (err) {
    next(err);
  }
};

export const approveDiscount = async (req, res, next) => {
  try {
    const { approved, remarks } = req.body;
    const quote = await Quotation.findById(req.params.id);

    if (!quote || quote.isDeleted) {
      return res.status(404).json({ success: false, message: 'Quotation not found' });
    }

    quote.discountApprovalStatus = approved ? 'APPROVED' : 'REJECTED';
    quote.discountApproverId = req.user._id;
    quote.approvalRemarks = remarks;
    await quote.save();

    await logAudit({
      req,
      action: approved ? 'APPROVE' : 'REJECT',
      module: 'quotations',
      recordId: quote._id,
      recordName: quote.quoteNumber,
      details: `Discount approval: ${quote.discountApprovalStatus}`
    });

    res.status(200).json({ success: true, quotation: quote });
  } catch (err) {
    next(err);
  }
};

export const convertQuotationToOrder = async (req, res, next) => {
  try {
    const quote = await Quotation.findById(req.params.id);
    if (!quote || quote.isDeleted) {
      return res.status(404).json({ success: false, message: 'Quotation not found' });
    }

    if (quote.salesOrderId) {
      return res.status(400).json({ success: false, message: 'Quotation is already converted to a Sales Order' });
    }

    if (quote.discountApprovalStatus === 'PENDING') {
      return res.status(400).json({ success: false, message: 'Cannot convert: Discount approval is still PENDING.' });
    }

    // Find or create customer
    let customerId = quote.customerId;
    if (!customerId) {
      const custCount = await Customer.countDocuments();
      const customer = await Customer.create({
        customerNumber: `CUST-${String(custCount + 1).padStart(4, '0')}`,
        companyName: quote.clientName,
        primaryContactPerson: quote.contactPerson || quote.clientName,
        mobile: quote.phone || '+91 98470 00000',
        email: quote.email,
        assignedSalespersonId: req.user._id
      });
      customerId = customer._id;
    }

    const orderNumber = await generateOrderNumber();

    const order = await SalesOrder.create({
      orderNumber,
      customerId,
      quotationId: quote._id,
      items: quote.items,
      subTotal: quote.subTotal,
      totalDiscount: quote.totalDiscount,
      totalTaxable: quote.totalTaxable,
      cgstTotal: quote.cgstTotal,
      sgstTotal: quote.sgstTotal,
      igstTotal: quote.igstTotal,
      grandTotal: quote.grandTotal,
      advancePaid: 0,
      balanceDue: quote.grandTotal,
      orderStatus: 'CONFIRMED',
      assignedSalespersonId: req.user._id,
      createdBy: req.user._id
    });

    quote.status = 'ACCEPTED';
    quote.salesOrderId = order._id;
    await quote.save();

    // Create automatic cross-department handoff task for Design & Production
    await Task.create({
      title: `Prepare Artwork Proof for Order ${order.orderNumber} (${quote.clientName})`,
      description: `New confirmed sales order from quotation ${quote.quoteNumber}. Verify client artwork specifications and send proofs for approval.`,
      assignedTo: req.user._id,
      dueDate: new Date(Date.now() + 2 * 24 * 3600 * 1000),
      priority: 'HIGH',
      status: 'TODO',
      relatedTo: { entityType: 'ORDER', entityId: order._id.toString() },
      checklist: [
        { text: 'Check card orientation & chip position', completed: false },
        { text: 'Verify Pantone / CMYK color match', completed: false },
        { text: 'Send PDF proof on WhatsApp for client approval', completed: false }
      ],
      createdBy: req.user._id
    });

    await logAudit({
      req,
      action: 'APPROVE',
      module: 'quotations',
      recordId: quote._id,
      recordName: quote.quoteNumber,
      details: `Converted quotation to Sales Order ${order.orderNumber}`
    });

    res.status(200).json({
      success: true,
      message: 'Quotation accepted and Sales Order initiated successfully',
      salesOrder: order,
      quotation: quote
    });
  } catch (err) {
    next(err);
  }
};
