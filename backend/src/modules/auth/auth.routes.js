import express from 'express';
import { login, refreshToken, getMe, logout, updatePreferences } from './auth.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/refresh-token', refreshToken);
router.get('/me', authenticate, getMe);
router.put('/preferences', authenticate, updatePreferences);
router.post('/logout', authenticate, logout);

export default router;
