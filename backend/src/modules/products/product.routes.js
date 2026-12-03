import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  adjustStock
} from './product.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.INVENTORY, ACTIONS.VIEW), getProducts);
router.get('/:id', authorize(MODULES.INVENTORY, ACTIONS.VIEW), getProductById);
router.post('/', authorize(MODULES.INVENTORY, ACTIONS.CREATE), createProduct);
router.put('/:id', authorize(MODULES.INVENTORY, ACTIONS.EDIT), updateProduct);
router.post('/:id/adjust-stock', authorize(MODULES.INVENTORY, ACTIONS.EDIT), adjustStock);

export default router;
