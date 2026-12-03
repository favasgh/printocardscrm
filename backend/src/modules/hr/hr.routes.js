import express from 'express';
import {
  getAttendance,
  checkIn,
  checkOut,
  getLeaveRequests,
  createLeaveRequest,
  getTargets,
  createTarget,
  updateTargetProgress
} from './hr.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

// Attendance
router.get('/attendance', authorize(MODULES.HR, ACTIONS.VIEW), getAttendance);
router.post('/attendance/check-in', authorize(MODULES.HR, ACTIONS.CREATE), checkIn);
router.post('/attendance/check-out', authorize(MODULES.HR, ACTIONS.CREATE), checkOut);

// Leave Requests
router.get('/leaves', authorize(MODULES.HR, ACTIONS.VIEW), getLeaveRequests);
router.post('/leaves', authorize(MODULES.HR, ACTIONS.CREATE), createLeaveRequest);

// Targets & Leaderboards
router.get('/targets', authorize(MODULES.TARGETS, ACTIONS.VIEW), getTargets);
router.post('/targets', authorize(MODULES.TARGETS, ACTIONS.CREATE), createTarget);
router.patch('/targets/:id/progress', authorize(MODULES.TARGETS, ACTIONS.EDIT), updateTargetProgress);

export default router;
