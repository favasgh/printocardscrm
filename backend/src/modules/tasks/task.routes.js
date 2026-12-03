import express from 'express';
import {
  getTasks,
  createTask,
  updateTask,
  addTaskComment
} from './task.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getTasks);
router.post('/', createTask);
router.put('/:id', updateTask);
router.post('/:id/comments', addTaskComment);

export default router;
