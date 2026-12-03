import express from 'express';
import {
  getTemplates,
  createTemplate,
  generateWhatsAppLink,
  logWhatsAppSent,
  getSessionStatus,
  startSession,
  pairSession,
  disconnectSession,
  updateSafetySettings,
  getOptOutList,
  addOptOut,
  removeOptOut,
  queueAutomatedMessage,
  getQueueItems
} from './whatsapp.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { MODULES, ACTIONS } from '../../config/constants.js';

const router = express.Router();

router.use(authenticate);

router.get('/templates', authorize(MODULES.WHATSAPP, ACTIONS.VIEW), getTemplates);
router.post('/templates', authorize(MODULES.WHATSAPP, ACTIONS.CREATE), createTemplate);
router.post('/generate-link', authorize(MODULES.WHATSAPP, ACTIONS.VIEW), generateWhatsAppLink);
router.post('/log-sent', authorize(MODULES.WHATSAPP, ACTIONS.CREATE), logWhatsAppSent);

// Phase 9: WhatsApp Web Automation & Throttling
router.get('/session/status', authorize(MODULES.WHATSAPP, ACTIONS.VIEW), getSessionStatus);
router.post('/session/start', authorize(MODULES.WHATSAPP, ACTIONS.EDIT), startSession);
router.post('/session/pair', authorize(MODULES.WHATSAPP, ACTIONS.EDIT), pairSession);
router.post('/session/disconnect', authorize(MODULES.WHATSAPP, ACTIONS.EDIT), disconnectSession);
router.put('/session/settings', authorize(MODULES.WHATSAPP, ACTIONS.EDIT), updateSafetySettings);
router.get('/opt-out', authorize(MODULES.WHATSAPP, ACTIONS.VIEW), getOptOutList);
router.post('/opt-out', authorize(MODULES.WHATSAPP, ACTIONS.EDIT), addOptOut);
router.delete('/opt-out', authorize(MODULES.WHATSAPP, ACTIONS.EDIT), removeOptOut);
router.post('/queue', authorize(MODULES.WHATSAPP, ACTIONS.CREATE), queueAutomatedMessage);
router.get('/queue', authorize(MODULES.WHATSAPP, ACTIONS.VIEW), getQueueItems);

export default router;
