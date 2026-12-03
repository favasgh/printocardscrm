import express from 'express';
import { getAuditLogs } from './audit.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.AUDIT, ACTIONS.VIEW), getAuditLogs);

export default router;
