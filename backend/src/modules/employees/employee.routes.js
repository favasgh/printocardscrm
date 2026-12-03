import express from 'express';
import {
  getEmployees,
  getOrgChart,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  resetEmployeePassword
} from './employee.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/org-chart', authorize(MODULES.EMPLOYEES, ACTIONS.VIEW), getOrgChart);
router.get('/', authorize(MODULES.EMPLOYEES, ACTIONS.VIEW), getEmployees);
router.get('/:id', authorize(MODULES.EMPLOYEES, ACTIONS.VIEW), getEmployeeById);
router.post('/', authorize(MODULES.EMPLOYEES, ACTIONS.CREATE), createEmployee);
router.put('/:id', authorize(MODULES.EMPLOYEES, ACTIONS.EDIT), updateEmployee);
router.delete('/:id', authorize(MODULES.EMPLOYEES, ACTIONS.DELETE), deleteEmployee);
router.post('/:id/reset-password', authorize(MODULES.EMPLOYEES, ACTIONS.EDIT), resetEmployeePassword);

export default router;
