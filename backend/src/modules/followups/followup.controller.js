import FollowUp from '../../models/FollowUp.js';
import Lead from '../../models/Lead.js';
import Activity from '../../models/Activity.js';
import { logAudit } from '../../services/auditService.js';
import { getDataScopeFilter } from '../../middleware/rbac.js';

export const getFollowUps = async (req, res, next) => {
  try {
    const { status, type, leadId, customerId, startDate, endDate, overdueOnly } = req.query;

    const query = { isDeleted: false };
    const scopeFilter = await getDataScopeFilter(req.user, 'assignedTo');
    Object.assign(query, scopeFilter);

    if (status) query.status = status;
    if (type) query.type = type;
    if (leadId) query.leadId = leadId;
    if (customerId) query.customerId = customerId;

    if (overdueOnly === 'true') {
      query.status = 'PENDING';
      query.scheduledAt = { $lt: new Date() };
    } else if (startDate || endDate) {
      query.scheduledAt = {};
      if (startDate) query.scheduledAt.$gte = new Date(startDate);
      if (endDate) query.scheduledAt.$lte = new Date(endDate);
    }

    const followUps = await FollowUp.find(query)
      .populate('leadId', 'companyName contactPerson mobile leadNumber leadStatus')
      .populate('customerId', 'companyName primaryContactPerson mobile customerNumber')
      .populate('assignedTo', 'firstName lastName employeeId designation')
      .sort({ scheduledAt: 1 });

    res.status(200).json({ success: true, followUps });
  } catch (err) {
    next(err);
  }
};

export const createFollowUp = async (req, res, next) => {
  try {
    const { leadId, customerId, assignedTo, type, scheduledAt, title, notes } = req.body;

    const followUp = await FollowUp.create({
      leadId,
      customerId,
      assignedTo: assignedTo || req.user._id,
      type: type || 'CALL',
      scheduledAt: new Date(scheduledAt),
      title,
      notes,
      status: 'PENDING',
      createdBy: req.user._id
    });

    if (leadId) {
      await Lead.findByIdAndUpdate(leadId, { nextFollowUpDate: new Date(scheduledAt) });
      await Activity.create({
        leadId,
        actorId: req.user._id,
        actorName: req.user.fullName,
        type: 'NOTE',
        title: `Follow-up Scheduled: ${type}`,
        description: `${title} on ${new Date(scheduledAt).toLocaleString()}`
      });
    }

    res.status(201).json({ success: true, followUp });
  } catch (err) {
    next(err);
  }
};

export const completeFollowUp = async (req, res, next) => {
  try {
    const { outcomeNotes, callDurationSeconds, salesOutcome } = req.body;
    const followUp = await FollowUp.findById(req.params.id);

    if (!followUp || followUp.isDeleted) {
      return res.status(404).json({ success: false, message: 'Follow-up not found' });
    }

    followUp.status = 'COMPLETED';
    followUp.outcomeNotes = outcomeNotes || 'Completed';
    followUp.completedAt = new Date();
    await followUp.save();

    // Log corresponding activity
    if (followUp.leadId) {
      await Lead.findByIdAndUpdate(followUp.leadId, {
        lastContactDate: new Date(),
        ...(salesOutcome ? { salesOutcome } : {})
      });

      await Activity.create({
        leadId: followUp.leadId,
        actorId: req.user._id,
        actorName: req.user.fullName,
        type: 'CALL_LOG',
        title: `Follow-up Done: ${followUp.type}`,
        description: outcomeNotes,
        callOutcome: salesOutcome,
        callDurationSeconds: callDurationSeconds || 0
      });
    }

    res.status(200).json({ success: true, followUp });
  } catch (err) {
    next(err);
  }
};
