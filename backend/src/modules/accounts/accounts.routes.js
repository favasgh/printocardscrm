import express from 'express';
import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  getPayments,
  recordPayment,
  getAgingReport,
  getExpenses,
  createExpense
} from './accounts.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/invoices', authorize(MODULES.ACCOUNTS, ACTIONS.VIEW), getInvoices);
router.get('/invoices/:id', authorize(MODULES.ACCOUNTS, ACTIONS.VIEW), getInvoiceById);
router.post('/invoices', authorize(MODULES.ACCOUNTS, ACTIONS.CREATE), createInvoice);

router.get('/payments', authorize(MODULES.ACCOUNTS, ACTIONS.VIEW), getPayments);
router.post('/payments', authorize(MODULES.ACCOUNTS, ACTIONS.CREATE), recordPayment);

router.get('/aging', authorize(MODULES.ACCOUNTS, ACTIONS.VIEW), getAgingReport);

router.get('/expenses', authorize(MODULES.ACCOUNTS, ACTIONS.VIEW), getExpenses);
router.post('/expenses', authorize(MODULES.ACCOUNTS, ACTIONS.CREATE), createExpense);

export default router;
