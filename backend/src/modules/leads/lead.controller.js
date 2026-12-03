import Lead from '../../models/Lead.js';
import Customer from '../../models/Customer.js';
import Contact from '../../models/Contact.js';
import Activity from '../../models/Activity.js';
import FollowUp from '../../models/FollowUp.js';
import Employee from '../../models/Employee.js';
import { logAudit } from '../../services/auditService.js';
import { getDataScopeFilter } from '../../middleware/rbac.js';
import { emitBroadcast, emitToUser } from '../../services/socket.js';

// Auto-number generator
const generateLeadNumber = async () => {
  const currentYear = new Date().getFullYear();
  const count = await Lead.countDocuments();
  return `LED-${currentYear}-${String(count + 1).padStart(4, '0')}`;
};

export const getLeads = async (req, res, next) => {
  try {
    const {
      status,
      outcome,
      priority,
      source,
      assignedTo,
      search,
      view = 'list', // 'list' | 'kanban'
      page = 1,
      limit = 50
    } = req.query;

    const query = { isDeleted: false };

    // Apply RBAC data scope (OWN / TEAM / DEPARTMENT / ALL)
    const scopeFilter = await getDataScopeFilter(req.user, 'assignedTo');
    Object.assign(query, scopeFilter);

    if (status) query.leadStatus = status;
    if (outcome) query.salesOutcome = outcome;
    if (priority) query.priority = priority;
    if (source) query.source = source;
    if (assignedTo) query.assignedTo = assignedTo;

    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { leadNumber: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } }
      ];
    }

    if (view === 'kanban') {
      // Group leads by leadStatus
      const leads = await Lead.find(query)
        .populate('assignedTo', 'firstName lastName employeeId designation')
        .sort({ updatedAt: -1 });

      const stages = ['CREATED', 'CONTACTED', 'QUALIFIED', 'DISQUALIFIED', 'CONVERTED'];
      const kanban = {};
      stages.forEach(st => { kanban[st] = []; });

      leads.forEach(l => {
        if (kanban[l.leadStatus]) {
          kanban[l.leadStatus].push(l);
        }
      });

      return res.status(200).json({ success: true, kanban, total: leads.length });
    }

    // List view with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Lead.countDocuments(query);

    const leads = await Lead.find(query)
      .populate('assignedTo', 'firstName lastName employeeId designation')
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      leads,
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

export const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'firstName lastName employeeId designation mobile email')
      .populate('convertedCustomerId')
      .populate('createdBy', 'firstName lastName employeeId');

    if (!lead || lead.isDeleted) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    // Fetch activities and follow-ups timeline
    const activities = await Activity.find({ leadId: lead._id })
      .populate('actorId', 'firstName lastName designation photoUrl')
      .sort({ createdAt: -1 });

    const followUps = await FollowUp.find({ leadId: lead._id })
      .populate('assignedTo', 'firstName lastName designation')
      .sort({ scheduledAt: -1 });

    res.status(200).json({
      success: true,
      lead,
      activities,
      followUps
    });
  } catch (err) {
    next(err);
  }
};

export const createLead = async (req, res, next) => {
  try {
    const {
      companyName,
      contactPerson,
      mobile,
      whatsapp,
      email,
      location,
      city,
      district,
      state,
      leadType,
      businessType,
      interestedProducts,
      source,
      campaignName,
      assignedTo,
      priority,
      estimatedValue,
      remarks
    } = req.body;

    // Duplicate detection by mobile
    const existing = await Lead.findOne({ mobile: mobile.trim(), isDeleted: false });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `A lead with mobile number ${mobile} already exists (${existing.leadNumber} - ${existing.companyName}).`,
        existingLeadId: existing._id
      });
    }

    const leadNumber = await generateLeadNumber();

    const lead = await Lead.create({
      leadNumber,
      companyName,
      contactPerson,
      mobile: mobile.trim(),
      whatsapp: whatsapp || mobile,
      email,
      location: location || 'Kozhikode',
      city: city || 'Kozhikode',
      district: district || 'Kozhikode',
      state: state || 'Kerala',
      leadType: leadType || 'B2B Reseller',
      businessType: businessType || 'ID Card Supplier',
      interestedProducts: interestedProducts || ['PVC Blank Cards (PACTO)'],
      source: source || 'Meta Ads',
      campaignName: campaignName || 'Kerala Wholesale Campaign',
      assignedTo: assignedTo || req.user._id,
      leadStatus: 'CREATED',
      salesOutcome: 'Interested',
      priority: priority || 'MEDIUM',
      estimatedValue: estimatedValue || 0,
      remarks,
      createdBy: req.user._id
    });

    // Record creation activity
    await Activity.create({
      leadId: lead._id,
      actorId: req.user._id,
      actorName: req.user.fullName,
      type: 'STATUS_CHANGE',
      title: 'Lead Ingested',
      description: `New lead created from ${lead.source} with status CREATED`
    });

    // Audit log
    await logAudit({
      req,
      action: 'CREATE',
      module: 'leads',
      recordId: lead._id,
      recordName: `${lead.companyName} (${lead.leadNumber})`,
      details: `Lead created from ${lead.source}`
    });

    // Notify assigned employee via Socket.IO
    if (lead.assignedTo) {
      emitToUser(lead.assignedTo, 'notification', {
        title: 'New Lead Assigned',
        message: `${lead.companyName} (${lead.contactPerson}) assigned to you.`,
        type: 'lead'
      });
    }

    const populated = await Lead.findById(lead._id).populate('assignedTo', 'firstName lastName');

    res.status(201).json({ success: true, lead: populated });
  } catch (err) {
    next(err);
  }
};

export const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead || lead.isDeleted) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const updated = await Lead.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).populate('assignedTo', 'firstName lastName');

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'leads',
      recordId: updated._id,
      recordName: updated.companyName,
      details: 'Updated lead profile details'
    });

    res.status(200).json({ success: true, lead: updated });
  } catch (err) {
    next(err);
  }
};

export const updateLeadStatus = async (req, res, next) => {
  try {
    const { leadStatus, salesOutcome, disqualificationReason, remarks } = req.body;

    const lead = await Lead.findById(req.params.id);
    if (!lead || lead.isDeleted) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    // Require reason if disqualified
    if (leadStatus === 'DISQUALIFIED' && !disqualificationReason) {
      return res.status(400).json({
        success: false,
        message: 'A disqualification reason is strictly required when marking lead as DISQUALIFIED.'
      });
    }

    const oldStatus = lead.leadStatus;
    lead.leadStatus = leadStatus;
    if (salesOutcome) lead.salesOutcome = salesOutcome;
    if (disqualificationReason) lead.disqualificationReason = disqualificationReason;
    if (remarks) lead.remarks = remarks;
    lead.lastContactDate = new Date();
    await lead.save();

    // Log Activity
    await Activity.create({
      leadId: lead._id,
      actorId: req.user._id,
      actorName: req.user.fullName,
      type: 'STAGE_MOVE',
      title: `Stage Moved: ${oldStatus} → ${leadStatus}`,
      description: `Sales Outcome: ${lead.salesOutcome}. ${disqualificationReason ? `Reason: ${disqualificationReason}` : ''}`
    });

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'leads',
      recordId: lead._id,
      recordName: lead.companyName,
      changes: [{ field: 'leadStatus', oldValue: oldStatus, newValue: leadStatus }],
      details: `Moved stage from ${oldStatus} to ${leadStatus}`
    });

    res.status(200).json({ success: true, lead });
  } catch (err) {
    next(err);
  }
};

export const convertLeadToCustomer = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead || lead.isDeleted) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    if (lead.leadStatus === 'CONVERTED' && lead.convertedCustomerId) {
      return res.status(400).json({
        success: false,
        message: 'This lead has already been converted into a customer.'
      });
    }

    // Check if customer with same mobile already exists
    let customer = await Customer.findOne({ mobile: lead.mobile, isDeleted: false });

    if (!customer) {
      const custCount = await Customer.countDocuments();
      const customerNumber = `CUST-${String(custCount + 1).padStart(4, '0')}`;

      customer = await Customer.create({
        customerNumber,
        companyName: lead.companyName,
        primaryContactPerson: lead.contactPerson,
        mobile: lead.mobile,
        whatsapp: lead.whatsapp || lead.mobile,
        email: lead.email,
        customerCategory: lead.leadType === 'B2B Reseller' ? 'Reseller / Dealer' : 'Corporate Client',
        billingAddress: {
          addressLine1: lead.location,
          city: lead.city,
          district: lead.district,
          state: lead.state,
          country: lead.country
        },
        assignedSalespersonId: lead.assignedTo || req.user._id,
        leadSourceId: lead._id,
        priceTier: 'PACTO Wholesale Slab'
      });

      // Create primary contact
      await Contact.create({
        customerId: customer._id,
        name: lead.contactPerson,
        mobile: lead.mobile,
        whatsapp: lead.whatsapp || lead.mobile,
        email: lead.email,
        isPrimary: true
      });
    }

    lead.leadStatus = 'CONVERTED';
    lead.salesOutcome = 'Order Confirmed';
    lead.convertedCustomerId = customer._id;
    lead.convertedAt = new Date();
    await lead.save();

    await Activity.create({
      leadId: lead._id,
      customerId: customer._id,
      actorId: req.user._id,
      actorName: req.user.fullName,
      type: 'CUSTOMER_CONVERTED',
      title: 'Lead Converted to Customer',
      description: `Converted to ${customer.companyName} (${customer.customerNumber})`
    });

    await logAudit({
      req,
      action: 'APPROVE',
      module: 'leads',
      recordId: lead._id,
      recordName: lead.companyName,
      details: `Converted lead ${lead.leadNumber} into Customer ${customer.customerNumber}`
    });

    res.status(200).json({
      success: true,
      message: 'Lead successfully converted to Customer',
      customer,
      lead
    });
  } catch (err) {
    next(err);
  }
};

export const importMetaLeads = async (req, res, next) => {
  try {
    const { leads: importedRows } = req.body;

    if (!Array.isArray(importedRows) || importedRows.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an array of lead rows.' });
    }

    let importedCount = 0;
    let duplicateCount = 0;
    const errors = [];

    for (const row of importedRows) {
      try {
        const mobile = (row.mobile || row.phone || '').toString().trim();
        if (!mobile) continue;

        const existing = await Lead.findOne({ mobile, isDeleted: false });
        if (existing) {
          duplicateCount++;
          continue;
        }

        const leadNumber = await generateLeadNumber();
        await Lead.create({
          leadNumber,
          companyName: row.companyName || row.company || row.name || 'Direct Meta Enquiry',
          contactPerson: row.contactPerson || row.full_name || row.name || 'Prospect',
          mobile,
          whatsapp: row.whatsapp || mobile,
          email: row.email || '',
          city: row.city || 'Kozhikode',
          state: row.state || 'Kerala',
          leadType: row.leadType || 'B2B Reseller',
          interestedProducts: row.interestedProducts || ['PVC Blank Cards (PACTO)'],
          source: 'Meta Ads',
          campaignName: row.campaignName || 'Meta Lead Form Campaign',
          assignedTo: req.user._id,
          leadStatus: 'CREATED',
          salesOutcome: 'Interested',
          createdBy: req.user._id
        });
        importedCount++;
      } catch (rowErr) {
        errors.push(rowErr.message);
      }
    }

    res.status(200).json({
      success: true,
      importedCount,
      duplicateCount,
      errors
    });
  } catch (err) {
    next(err);
  }
};
