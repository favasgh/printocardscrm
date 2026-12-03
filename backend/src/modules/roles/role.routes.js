import express from 'express';
import { getRoles, getRoleById, createRole, updateRole, deleteRole } from './role.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.ROLES, ACTIONS.VIEW), getRoles);
router.get('/:id', authorize(MODULES.ROLES, ACTIONS.VIEW), getRoleById);
router.post('/', authorize(MODULES.ROLES, ACTIONS.CREATE), createRole);
router.put('/:id', authorize(MODULES.ROLES, ACTIONS.EDIT), updateRole);
router.delete('/:id', authorize(MODULES.ROLES, ACTIONS.DELETE), deleteRole);

export default router;
