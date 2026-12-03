import express from 'express';
import {
  getQuotations,
  getQuotationById,
  createQuotation,
  updateQuotationStatus,
  approveDiscount,
  convertQuotationToOrder
} from './quotation.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.QUOTATIONS, ACTIONS.VIEW), getQuotations);
router.get('/:id', authorize(MODULES.QUOTATIONS, ACTIONS.VIEW), getQuotationById);
router.post('/', authorize(MODULES.QUOTATIONS, ACTIONS.CREATE), createQuotation);
router.patch('/:id/status', authorize(MODULES.QUOTATIONS, ACTIONS.EDIT), updateQuotationStatus);
router.patch('/:id/approve-discount', authorize(MODULES.QUOTATIONS, ACTIONS.APPROVE), approveDiscount);
router.post('/:id/convert-to-order', authorize(MODULES.QUOTATIONS, ACTIONS.EDIT), convertQuotationToOrder);

export default router;
