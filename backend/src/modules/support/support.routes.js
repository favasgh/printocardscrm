import express from 'express';
import {
  getTickets,
  getTicketById,
  createTicket,
  updateTicket
} from './support.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(MODULES.SUPPORT, ACTIONS.VIEW), getTickets);
router.get('/:id', authorize(MODULES.SUPPORT, ACTIONS.VIEW), getTicketById);
router.post('/', authorize(MODULES.SUPPORT, ACTIONS.CREATE), createTicket);
router.patch('/:id', authorize(MODULES.SUPPORT, ACTIONS.EDIT), updateTicket);

export default router;
