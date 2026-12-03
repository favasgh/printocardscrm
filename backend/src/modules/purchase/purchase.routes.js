import express from 'express';
import {
  getVendors,
  createVendor,
  getPurchaseOrders,
  createPurchaseOrder,
  receiveGoods
} from './purchase.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/vendors', authorize(MODULES.PURCHASE, ACTIONS.VIEW), getVendors);
router.post('/vendors', authorize(MODULES.PURCHASE, ACTIONS.CREATE), createVendor);

router.get('/orders', authorize(MODULES.PURCHASE, ACTIONS.VIEW), getPurchaseOrders);
router.post('/orders', authorize(MODULES.PURCHASE, ACTIONS.CREATE), createPurchaseOrder);
router.post('/orders/:id/grn', authorize(MODULES.PURCHASE, ACTIONS.EDIT), receiveGoods);

export default router;
