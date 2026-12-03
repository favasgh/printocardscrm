import WorkflowRule from '../../models/WorkflowRule.js';
import ApprovalRequest from '../../models/ApprovalRequest.js';
import CustomField from '../../models/CustomField.js';
import Quotation from '../../models/Quotation.js';
import PurchaseOrder from '../../models/PurchaseOrder.js';
import LeaveRequest from '../../models/LeaveRequest.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

// ================= WORKFLOW RULES =================
export const getWorkflowRules = async (req, res, next) => {
  try {
    const { trigger, search } = req.query;
    const query = { isDeleted: false };

    if (trigger) query.trigger = trigger;
    if (search) query.name = { $regex: search, $options: 'i' };

    const rules = await WorkflowRule.find(query)
      .populate('createdById', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, rules });
  } catch (err) {
    next(err);
  }
};

export const createWorkflowRule = async (req, res, next) => {
  try {
    const { name, description, trigger, conditions, actions } = req.body;

    const rule = await WorkflowRule.create({
      name,
      description,
      trigger,
      conditions: conditions || [],
      actions: actions || [],
      createdById: req.user._id
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'workflows',
      recordId: rule._id,
      recordName: rule.name,
      details: `Created automation rule on trigger: ${trigger}`
    });

    res.status(201).json({ success: true, rule });
  } catch (err) {
    next(err);
  }
};

export const toggleRuleStatus = async (req, res, next) => {
  try {
    const rule = await WorkflowRule.findById(req.params.id);
    if (!rule || rule.isDeleted) {
      return res.status(404).json({ success: false, message: 'Workflow rule not found' });
    }

    rule.isActive = !rule.isActive;
    await rule.save();

    res.status(200).json({ success: true, rule });
  } catch (err) {
    next(err);
  }
};

// ================= APPROVAL REQUESTS =================
export const getApprovals = async (req, res, next) => {
  try {
    const { status, type } = req.query;
    const query = { isDeleted: false };

    if (status) query.status = status;
    if (type) query.type = type;

    const approvals = await ApprovalRequest.find(query)
      .populate('requesterId', 'firstName lastName designation employeeId')
      .populate('approverId', 'firstName lastName designation')
      .sort({ createdAt: -1 });

    const pendingCount = approvals.filter(a => a.status === 'PENDING').length;

    res.status(200).json({ success: true, pendingCount, approvals });
  } catch (err) {
    next(err);
  }
};

export const processApproval = async (req, res, next) => {
  try {
    const { status, comments } = req.body; // status: 'APPROVED' or 'REJECTED'
    const approval = await ApprovalRequest.findById(req.params.id);

    if (!approval || approval.isDeleted) {
      return res.status(404).json({ success: false, message: 'Approval request not found' });
    }

    approval.status = status;
    approval.comments = comments;
    approval.approverId = req.user._id;
    approval.actionDate = new Date();
    await approval.save();

    // Cross-module execution when approved/rejected
    if (approval.module === 'quotations' && approval.type === 'DISCOUNT_OVER_15') {
      const quote = await Quotation.findById(approval.recordId);
      if (quote) {
        if (status === 'APPROVED') {
          quote.discountApproval = {
            required: true,
            status: 'APPROVED',
            approvedBy: req.user._id,
            approvalDate: new Date(),
            notes: comments || 'Approved by Manager'
          };
          quote.status = 'SENT';
        } else {
          quote.discountApproval = {
            required: true,
            status: 'REJECTED',
            notes: comments || 'Discount too high'
          };
        }
        await quote.save();
      }
    } else if (approval.module === 'hr' && approval.type === 'LEAVE_APPLICATION') {
      const leave = await LeaveRequest.findById(approval.recordId);
      if (leave) {
        leave.status = status;
        leave.approvedBy = req.user._id;
        leave.approvalComments = comments;
        leave.actionDate = new Date();
        await leave.save();
      }
    }

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'workflows',
      recordId: approval._id,
      recordName: approval.approvalNumber,
      details: `${status} request (${approval.type}) for ${approval.recordDetails}`
    });

    res.status(200).json({ success: true, approval });
  } catch (err) {
    next(err);
  }
};

// ================= CUSTOM FIELDS =================
export const getCustomFields = async (req, res, next) => {
  try {
    const { entity } = req.query;
    const query = { isDeleted: false, isActive: true };
    if (entity) query.entity = entity;

    const fields = await CustomField.find(query).sort({ entity: 1, fieldLabel: 1 });
    res.status(200).json({ success: true, customFields: fields });
  } catch (err) {
    next(err);
  }
};

export const createCustomField = async (req, res, next) => {
  try {
    const { entity, fieldName, fieldLabel, fieldType = 'TEXT', options, isRequired, defaultValue } = req.body;

    const field = await CustomField.create({
      entity,
      fieldName,
      fieldLabel,
      fieldType,
      options: options || [],
      isRequired: Boolean(isRequired),
      defaultValue
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'workflows',
      recordId: field._id,
      recordName: `${entity}.${fieldName}`,
      details: `Created dynamic field: ${fieldLabel} (${fieldType})`
    });

    res.status(201).json({ success: true, customField: field });
  } catch (err) {
    next(err);
  }
};
