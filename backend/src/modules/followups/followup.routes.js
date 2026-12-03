import express from 'express';
import {
  getFollowUps,
  createFollowUp,
  completeFollowUp
} from './followup.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getFollowUps);
router.post('/', createFollowUp);
router.patch('/:id/complete', completeFollowUp);

export default router;
