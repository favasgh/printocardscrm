import express from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  generateCustomReport,
  exportReportCSV,
  getManagementAnalytics,
  getSalesAnalytics,
  getProductionAnalytics,
  getAccountsAnalytics
} from './reports.controller.js';

const router = express.Router();

router.use(authenticate);

// Dynamic Report Generation & Export
router.post('/generate', generateCustomReport);
router.post('/export/csv', exportReportCSV);

// Department & Management Dashboards
router.get('/management', getManagementAnalytics);
router.get('/department/sales', getSalesAnalytics);
router.get('/department/production', getProductionAnalytics);
router.get('/department/accounts', getAccountsAnalytics);

export default router;
