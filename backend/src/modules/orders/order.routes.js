import express from 'express';
import {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus
} from './order.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.ORDERS, ACTIONS.VIEW), getOrders);
router.get('/:id', authorize(MODULES.ORDERS, ACTIONS.VIEW), getOrderById);
router.post('/', authorize(MODULES.ORDERS, ACTIONS.CREATE), createOrder);
router.patch('/:id/status', authorize(MODULES.ORDERS, ACTIONS.EDIT), updateOrderStatus);

export default router;
