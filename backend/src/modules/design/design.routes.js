import express from 'express';
import {
  getDesignRequests,
  getDesignRequestById,
  createDesignRequest,
  uploadArtworkProof,
  updateApprovalStatus
} from './design.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.DESIGN, ACTIONS.VIEW), getDesignRequests);
router.get('/:id', authorize(MODULES.DESIGN, ACTIONS.VIEW), getDesignRequestById);
router.post('/', authorize(MODULES.DESIGN, ACTIONS.CREATE), createDesignRequest);
router.post('/:id/proofs', authorize(MODULES.DESIGN, ACTIONS.EDIT), uploadArtworkProof);
router.patch('/:id/approval', authorize(MODULES.DESIGN, ACTIONS.EDIT), updateApprovalStatus);

export default router;
