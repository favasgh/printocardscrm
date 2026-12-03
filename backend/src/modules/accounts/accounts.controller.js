import Invoice from '../../models/Invoice.js';
import Payment from '../../models/Payment.js';
import Expense from '../../models/Expense.js';
import Customer from '../../models/Customer.js';
import SalesOrder from '../../models/SalesOrder.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

// ================= INVOICES =================
export const getInvoices = async (req, res, next) => {
  try {
    const { status, customerId, type, search } = req.query;
    const query = { isDeleted: false };

    if (status) query.status = status;
    if (customerId) query.customerId = customerId;
    if (type) query.invoiceType = type;

    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } }
      ];
    }

    const invoices = await Invoice.find(query)
      .populate('customerId', 'companyName mobile email')
      .populate('orderId', 'orderNumber grandTotal')
      .populate('createdById', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, invoices });
  } catch (err) {
    next(err);
  }
};

export const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customerId')
      .populate('orderId')
      .populate('createdById');

    if (!invoice || invoice.isDeleted) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    // Fetch related payments
    const payments = await Payment.find({ invoiceId: invoice._id, isDeleted: false });

    res.status(200).json({ success: true, invoice, payments });
  } catch (err) {
    next(err);
  }
};

export const createInvoice = async (req, res, next) => {
  try {
    const {
      customerId,
      orderId,
      invoiceType = 'TAX_INVOICE',
      items,
      billingAddress,
      shippingAddress,
      paymentTerms,
      notes,
      stateType = 'INTRA_STATE' // INTRA_STATE (Kerala) or INTER_STATE
    } = req.body;

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const count = await Invoice.countDocuments();
    const currentYear = new Date().getFullYear();
    const invoiceNumber = `INV-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    let subTotal = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;

    const processedItems = (items || []).map(item => {
      const qty = Number(item.quantity) || 1;
      const price = Number(item.unitPrice) || 0;
      const discount = Number(item.discountPercent) || 0;
      const taxable = (qty * price) * (1 - discount / 100);
      const gstRate = Number(item.gstRate) || 18;

      let cgst = 0;
      let sgst = 0;
      let igst = 0;

      if (stateType === 'INTRA_STATE') {
        cgst = Number((taxable * (gstRate / 2) / 100).toFixed(2));
        sgst = Number((taxable * (gstRate / 2) / 100).toFixed(2));
      } else {
        igst = Number((taxable * (gstRate / 100)).toFixed(2));
      }

      const lineTotal = Number((taxable + cgst + sgst + igst).toFixed(2));

      subTotal += taxable;
      cgstTotal += cgst;
      sgstTotal += sgst;
      igstTotal += igst;

      return {
        productId: item.productId,
        description: item.description,
        hsnCode: item.hsnCode || '3926',
        quantity: qty,
        unit: item.unit || 'PCS',
        unitPrice: price,
        discountPercent: discount,
        taxableAmount: Number(taxable.toFixed(2)),
        gstRate,
        cgstAmount: cgst,
        sgstAmount: sgst,
        igstAmount: igst,
        lineTotal
      };
    });

    const rawGrandTotal = subTotal + cgstTotal + sgstTotal + igstTotal;
    const grandTotal = Math.round(rawGrandTotal);
    const roundOff = Number((grandTotal - rawGrandTotal).toFixed(2));

    const invoice = await Invoice.create({
      invoiceNumber,
      invoiceType,
      orderId,
      customerId: customer._id,
      clientName: customer.companyName,
      clientGstin: customer.gstin,
      billingAddress: billingAddress || {
        addressLine1: customer.billingAddress?.addressLine1 || '',
        city: customer.billingAddress?.city || 'Kozhikode',
        state: customer.billingAddress?.state || 'Kerala',
        pincode: customer.billingAddress?.pincode || '673001'
      },
      shippingAddress: shippingAddress || {
        addressLine1: customer.shippingAddress?.addressLine1 || '',
        city: customer.shippingAddress?.city || 'Kozhikode',
        state: customer.shippingAddress?.state || 'Kerala',
        pincode: customer.shippingAddress?.pincode || '673001'
      },
      items: processedItems,
      subTotal: Number(subTotal.toFixed(2)),
      cgstTotal: Number(cgstTotal.toFixed(2)),
      sgstTotal: Number(sgstTotal.toFixed(2)),
      igstTotal: Number(igstTotal.toFixed(2)),
      roundOff,
      grandTotal,
      amountPaid: 0,
      balanceDue: grandTotal,
      status: 'SENT',
      paymentTerms: paymentTerms || 'Immediate / 100% Advance',
      notes,
      createdById: req.user._id
    });

    // Cross-module link to Order if applicable
    if (orderId) {
      const order = await SalesOrder.findById(orderId);
      if (order) {
        order.stageHandoffs.accountsStatus = 'INVOICED';
        await order.save();
      }
    }

    // Update customer outstanding
    customer.outstandingBalance = (customer.outstandingBalance || 0) + grandTotal;
    await customer.save();

    await logAudit({
      req,
      action: 'CREATE',
      module: 'accounts',
      recordId: invoice._id,
      recordName: invoice.invoiceNumber,
      details: `Generated GST invoice for ${invoice.clientName} (₹${grandTotal.toLocaleString()})`
    });

    res.status(201).json({ success: true, invoice });
  } catch (err) {
    next(err);
  }
};

// ================= PAYMENTS =================
export const getPayments = async (req, res, next) => {
  try {
    const { customerId, search } = req.query;
    const query = { isDeleted: false };

    if (customerId) query.customerId = customerId;

    if (search) {
      query.$or = [
        { receiptNumber: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } },
        { referenceNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const payments = await Payment.find(query)
      .populate('customerId', 'companyName')
      .populate('invoiceId', 'invoiceNumber grandTotal balanceDue')
      .populate('recordedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, payments });
  } catch (err) {
    next(err);
  }
};

export const recordPayment = async (req, res, next) => {
  try {
    const {
      customerId,
      invoiceId,
      amount,
      paymentMode = 'NEFT/RTGS',
      referenceNumber,
      notes
    } = req.body;

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const payCount = await Payment.countDocuments();
    const currentYear = new Date().getFullYear();
    const receiptNumber = `REC-${currentYear}-${String(payCount + 1).padStart(4, '0')}`;

    const numAmount = Number(amount);

    const payment = await Payment.create({
      receiptNumber,
      customerId: customer._id,
      clientName: customer.companyName,
      invoiceId,
      amount: numAmount,
      paymentMode,
      referenceNumber,
      notes,
      recordedBy: req.user._id
    });

    // Update invoice if linked
    if (invoiceId) {
      const invoice = await Invoice.findById(invoiceId);
      if (invoice) {
        invoice.amountPaid = (invoice.amountPaid || 0) + numAmount;
        invoice.balanceDue = Math.max(0, invoice.grandTotal - invoice.amountPaid);
        if (invoice.balanceDue <= 0) {
          invoice.status = 'PAID';
        } else {
          invoice.status = 'PARTIALLY_PAID';
        }
        await invoice.save();

        if (invoice.orderId) {
          const order = await SalesOrder.findById(invoice.orderId);
          if (order) {
            order.advancePaid = (order.advancePaid || 0) + numAmount;
            order.balanceDue = Math.max(0, order.grandTotal - order.advancePaid);
            if (order.balanceDue <= 0) {
              order.paymentStatus = 'PAID';
              order.stageHandoffs.accountsStatus = 'SETTLED';
            } else {
              order.paymentStatus = 'PARTIALLY_PAID';
            }
            await order.save();
          }
        }
      }
    }

    // Decrement customer outstanding balance
    customer.outstandingBalance = Math.max(0, (customer.outstandingBalance || 0) - numAmount);
    await customer.save();

    await logAudit({
      req,
      action: 'CREATE',
      module: 'accounts',
      recordId: payment._id,
      recordName: payment.receiptNumber,
      details: `Received payment ₹${numAmount.toLocaleString()} via ${paymentMode} from ${payment.clientName}`
    });

    emitToDepartment('ACCOUNTS', 'notification', {
      title: 'Payment Received',
      message: `₹${numAmount.toLocaleString()} recorded for ${customer.companyName}`,
      type: 'payment'
    });

    res.status(201).json({ success: true, payment });
  } catch (err) {
    next(err);
  }
};

// ================= OUTSTANDING AGING & LEDGER =================
export const getAgingReport = async (req, res, next) => {
  try {
    const unpaidInvoices = await Invoice.find({
      balanceDue: { $gt: 0 },
      isDeleted: false
    }).populate('customerId', 'companyName phone mobile');

    const now = new Date();
    const buckets = {
      days0to7: 0,
      days8to15: 0,
      days16to30: 0,
      days30plus: 0,
      totalOutstanding: 0
    };

    const details = unpaidInvoices.map(inv => {
      const diffTime = Math.abs(now - new Date(inv.invoiceDate));
      const ageDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const due = inv.balanceDue;

      buckets.totalOutstanding += due;

      let bucket = '0-7';
      if (ageDays <= 7) {
        buckets.days0to7 += due;
        bucket = '0-7 Days';
      } else if (ageDays <= 15) {
        buckets.days8to15 += due;
        bucket = '8-15 Days';
      } else if (ageDays <= 30) {
        buckets.days16to30 += due;
        bucket = '16-30 Days';
      } else {
        buckets.days30plus += due;
        bucket = '30+ Days';
      }

      return {
        _id: inv._id,
        invoiceNumber: inv.invoiceNumber,
        clientName: inv.clientName,
        invoiceDate: inv.invoiceDate,
        grandTotal: inv.grandTotal,
        balanceDue: inv.balanceDue,
        ageDays,
        bucket
      };
    });

    res.status(200).json({
      success: true,
      summary: buckets,
      invoices: details
    });
  } catch (err) {
    next(err);
  }
};

// ================= EXPENSES =================
export const getExpenses = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const query = { isDeleted: false };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { expenseNumber: { $regex: search, $options: 'i' } },
        { vendorName: { $regex: search, $options: 'i' } },
        { billInvoiceNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const expenses = await Expense.find(query)
      .populate('departmentId', 'name code')
      .populate('approvedBy', 'firstName lastName')
      .sort({ date: -1 });

    const totalExpense = expenses.reduce((acc, exp) => acc + (exp.amount || 0), 0);

    res.status(200).json({ success: true, expenses, totalExpense });
  } catch (err) {
    next(err);
  }
};

export const createExpense = async (req, res, next) => {
  try {
    const {
      category,
      departmentId,
      amount,
      gstPaid = 0,
      paymentMode,
      vendorName,
      date,
      billInvoiceNumber,
      notes
    } = req.body;

    const count = await Expense.countDocuments();
    const currentYear = new Date().getFullYear();
    const expenseNumber = `EXP-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    const expense = await Expense.create({
      expenseNumber,
      category,
      departmentId,
      amount: Number(amount),
      gstPaid: Number(gstPaid),
      paymentMode: paymentMode || 'BANK_TRANSFER',
      vendorName,
      date: date || new Date(),
      billInvoiceNumber,
      notes,
      approvedBy: req.user._id
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'accounts',
      recordId: expense._id,
      recordName: expense.expenseNumber,
      details: `Recorded expense ₹${expense.amount.toLocaleString()} for ${category} (${vendorName})`
    });

    res.status(201).json({ success: true, expense });
  } catch (err) {
    next(err);
  }
};
