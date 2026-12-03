import express from 'express';
import {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
} from './department.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.DEPARTMENTS, ACTIONS.VIEW), getDepartments);
router.get('/:id', authorize(MODULES.DEPARTMENTS, ACTIONS.VIEW), getDepartmentById);
router.post('/', authorize(MODULES.DEPARTMENTS, ACTIONS.CREATE), createDepartment);
router.put('/:id', authorize(MODULES.DEPARTMENTS, ACTIONS.EDIT), updateDepartment);
router.delete('/:id', authorize(MODULES.DEPARTMENTS, ACTIONS.DELETE), deleteDepartment);

export default router;
