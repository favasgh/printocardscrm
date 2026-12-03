import Customer from '../../models/Customer.js';
import Contact from '../../models/Contact.js';
import Activity from '../../models/Activity.js';
import FollowUp from '../../models/FollowUp.js';
import { logAudit } from '../../services/auditService.js';
import { getDataScopeFilter } from '../../middleware/rbac.js';

export const getCustomers = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 50 } = req.query;

    const query = { isDeleted: false };
    const scopeFilter = await getDataScopeFilter(req.user, 'assignedSalespersonId');
    Object.assign(query, scopeFilter);

    if (category) query.customerCategory = category;

    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { customerNumber: { $regex: search, $options: 'i' } },
        { primaryContactPerson: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { gstin: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Customer.countDocuments(query);

    const customers = await Customer.find(query)
      .populate('assignedSalespersonId', 'firstName lastName employeeId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      customers,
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

export const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate('assignedSalespersonId', 'firstName lastName employeeId designation mobile email');

    if (!customer || customer.isDeleted) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const contacts = await Contact.find({ customerId: customer._id, isDeleted: false });
    const activities = await Activity.find({ customerId: customer._id })
      .populate('actorId', 'firstName lastName')
      .sort({ createdAt: -1 });
    const followUps = await FollowUp.find({ customerId: customer._id })
      .populate('assignedTo', 'firstName lastName')
      .sort({ scheduledAt: -1 });

    res.status(200).json({
      success: true,
      customer,
      contacts,
      activities,
      followUps
    });
  } catch (err) {
    next(err);
  }
};

export const createCustomer = async (req, res, next) => {
  try {
    const {
      companyName,
      tradeName,
      customerCategory,
      gstin,
      pan,
      primaryContactPerson,
      mobile,
      whatsapp,
      email,
      billingAddress,
      assignedSalespersonId,
      creditLimit,
      paymentTerms,
      priceTier
    } = req.body;

    const count = await Customer.countDocuments();
    const customerNumber = `CUST-${String(count + 1).padStart(4, '0')}`;

    const customer = await Customer.create({
      customerNumber,
      companyName,
      tradeName,
      customerCategory: customerCategory || 'Reseller / Dealer',
      gstin,
      pan,
      primaryContactPerson,
      mobile,
      whatsapp: whatsapp || mobile,
      email,
      billingAddress: billingAddress || {},
      assignedSalespersonId: assignedSalespersonId || req.user._id,
      creditLimit: creditLimit || 0,
      paymentTerms: paymentTerms || '100% Advance',
      priceTier: priceTier || 'PACTO Wholesale Slab'
    });

    // Create primary contact
    await Contact.create({
      customerId: customer._id,
      name: primaryContactPerson,
      mobile,
      whatsapp: whatsapp || mobile,
      email,
      isPrimary: true
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'customers',
      recordId: customer._id,
      recordName: `${customer.companyName} (${customer.customerNumber})`,
      details: 'Created customer master'
    });

    res.status(201).json({ success: true, customer });
  } catch (err) {
    next(err);
  }
};

export const updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer || customer.isDeleted) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const updated = await Customer.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'customers',
      recordId: updated._id,
      recordName: updated.companyName,
      details: 'Updated customer account'
    });

    res.status(200).json({ success: true, customer: updated });
  } catch (err) {
    next(err);
  }
};

export const addCustomerContact = async (req, res, next) => {
  try {
    const { name, designation, department, mobile, whatsapp, email, isPrimary } = req.body;
    const contact = await Contact.create({
      customerId: req.params.id,
      name,
      designation,
      department,
      mobile,
      whatsapp: whatsapp || mobile,
      email,
      isPrimary: !!isPrimary
    });

    res.status(201).json({ success: true, contact });
  } catch (err) {
    next(err);
  }
};
