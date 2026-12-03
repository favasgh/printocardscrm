import express from 'express';
import {
  getWorkflowRules,
  createWorkflowRule,
  toggleRuleStatus,
  getApprovals,
  processApproval,
  getCustomFields,
  createCustomField
} from './workflow.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

// Workflow Rules
router.get('/rules', authorize(MODULES.WORKFLOWS, ACTIONS.VIEW), getWorkflowRules);
router.post('/rules', authorize(MODULES.WORKFLOWS, ACTIONS.CREATE), createWorkflowRule);
router.patch('/rules/:id/toggle', authorize(MODULES.WORKFLOWS, ACTIONS.EDIT), toggleRuleStatus);

// Approvals Queue
router.get('/approvals', authorize(MODULES.WORKFLOWS, ACTIONS.VIEW), getApprovals);
router.post('/approvals/:id/process', authorize(MODULES.WORKFLOWS, ACTIONS.APPROVE), processApproval);

// Custom Fields
router.get('/custom-fields', authorize(MODULES.WORKFLOWS, ACTIONS.VIEW), getCustomFields);
router.post('/custom-fields', authorize(MODULES.WORKFLOWS, ACTIONS.CREATE), createCustomField);

export default router;
