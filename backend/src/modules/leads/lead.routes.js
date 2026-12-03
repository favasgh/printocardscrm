import express from 'express';
import {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  updateLeadStatus,
  convertLeadToCustomer,
  importMetaLeads
} from './lead.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.LEADS, ACTIONS.VIEW), getLeads);
router.get('/:id', authorize(MODULES.LEADS, ACTIONS.VIEW), getLeadById);
router.post('/', authorize(MODULES.LEADS, ACTIONS.CREATE), createLead);
router.put('/:id', authorize(MODULES.LEADS, ACTIONS.EDIT), updateLead);
router.patch('/:id/status', authorize(MODULES.LEADS, ACTIONS.EDIT), updateLeadStatus);
router.post('/:id/convert', authorize(MODULES.LEADS, ACTIONS.EDIT), convertLeadToCustomer);
router.post('/import', authorize(MODULES.LEADS, ACTIONS.IMPORT), importMetaLeads);

export default router;
