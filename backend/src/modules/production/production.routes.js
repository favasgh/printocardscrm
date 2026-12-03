import express from 'express';
import {
  getJobCards,
  getJobCardById,
  createJobCard,
  updateJobStage,
  updateJobStatus
} from './production.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.PRODUCTION, ACTIONS.VIEW), getJobCards);
router.get('/:id', authorize(MODULES.PRODUCTION, ACTIONS.VIEW), getJobCardById);
router.post('/', authorize(MODULES.PRODUCTION, ACTIONS.CREATE), createJobCard);
router.patch('/:id/stages', authorize(MODULES.PRODUCTION, ACTIONS.EDIT), updateJobStage);
router.patch('/:id/status', authorize(MODULES.PRODUCTION, ACTIONS.EDIT), updateJobStatus);

export default router;
