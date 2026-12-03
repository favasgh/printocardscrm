import express from 'express';
import {
  getCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaignSpend,
  captureWebLead
} from './campaign.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

// Public webhook/lead capture endpoint (no auth required)
router.post('/lead-capture', captureWebLead);

router.use(authenticate);

router.get('/', authorize(MODULES.CAMPAIGNS, ACTIONS.VIEW), getCampaigns);
router.get('/:id', authorize(MODULES.CAMPAIGNS, ACTIONS.VIEW), getCampaignById);
router.post('/', authorize(MODULES.CAMPAIGNS, ACTIONS.CREATE), createCampaign);
router.patch('/:id/spend', authorize(MODULES.CAMPAIGNS, ACTIONS.EDIT), updateCampaignSpend);

export default router;
