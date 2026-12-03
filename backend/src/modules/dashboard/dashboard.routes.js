import express from 'express';
import { getPersonalDashboard, getManagementDashboard } from './dashboard.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/personal', getPersonalDashboard);
router.get('/management', authorize(MODULES.DASHBOARD, ACTIONS.VIEW), getManagementDashboard);

export default router;
