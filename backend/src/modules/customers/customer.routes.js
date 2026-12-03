import express from 'express';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  addCustomerContact
} from './customer.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.CUSTOMERS, ACTIONS.VIEW), getCustomers);
router.get('/:id', authorize(MODULES.CUSTOMERS, ACTIONS.VIEW), getCustomerById);
router.post('/', authorize(MODULES.CUSTOMERS, ACTIONS.CREATE), createCustomer);
router.put('/:id', authorize(MODULES.CUSTOMERS, ACTIONS.EDIT), updateCustomer);
router.post('/:id/contacts', authorize(MODULES.CUSTOMERS, ACTIONS.CREATE), addCustomerContact);

export default router;
