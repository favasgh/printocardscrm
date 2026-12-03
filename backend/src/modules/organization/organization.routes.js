import express from 'express';
import { getOrganization, updateOrganization, getBranches, createBranch } from './organization.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.ORGANIZATION, ACTIONS.VIEW), getOrganization);
router.put('/', authorize(MODULES.ORGANIZATION, ACTIONS.EDIT), updateOrganization);

router.get('/branches', authorize(MODULES.ORGANIZATION, ACTIONS.VIEW), getBranches);
router.post('/branches', authorize(MODULES.ORGANIZATION, ACTIONS.CREATE), createBranch);

export default router;
