import express from 'express';
import {
  getQCRecords,
  getQCRecordById,
  updateQCInspection
} from './qc.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.QC, ACTIONS.VIEW), getQCRecords);
router.get('/:id', authorize(MODULES.QC, ACTIONS.VIEW), getQCRecordById);
router.put('/:id', authorize(MODULES.QC, ACTIONS.EDIT), updateQCInspection);

export default router;
