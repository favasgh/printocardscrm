import express from 'express';
import {
  getDispatches,
  getDispatchById,
  createDispatch,
  updateDispatchStatus
} from './dispatch.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.DISPATCH, ACTIONS.VIEW), getDispatches);
router.get('/:id', authorize(MODULES.DISPATCH, ACTIONS.VIEW), getDispatchById);
router.post('/', authorize(MODULES.DISPATCH, ACTIONS.CREATE), createDispatch);
router.patch('/:id/status', authorize(MODULES.DISPATCH, ACTIONS.EDIT), updateDispatchStatus);

export default router;
