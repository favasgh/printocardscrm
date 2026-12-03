import WhatsAppTemplate from '../../models/WhatsAppTemplate.js';
import Activity from '../../models/Activity.js';
import Lead from '../../models/Lead.js';
import Customer from '../../models/Customer.js';
import { logAudit } from '../../services/auditService.js';
import whatsAppSessionService from './whatsapp-session.service.js';

export const getTemplates = async (req, res, next) => {
  try {
    const { category, language } = req.query;
    const query = { isDeleted: false, isActive: true };

    if (category) query.category = category;
    if (language) query.language = language;

    const templates = await WhatsAppTemplate.find(query).sort({ category: 1, title: 1 });
    res.status(200).json({ success: true, templates });
  } catch (err) {
    next(err);
  }
};

export const createTemplate = async (req, res, next) => {
  try {
    const {
      templateCode,
      title,
      language = 'English',
      category,
      bodyText,
      malayalamText,
      variables
    } = req.body;

    const template = await WhatsAppTemplate.create({
      templateCode,
      title,
      language,
      category,
      bodyText,
      malayalamText,
      variables: variables || ['{name}', '{company}', '{product}']
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'whatsapp',
      recordId: template._id,
      recordName: template.templateCode,
      details: `Created WhatsApp message template: ${template.title}`
    });

    res.status(201).json({ success: true, template });
  } catch (err) {
    next(err);
  }
};

export const generateWhatsAppLink = async (req, res, next) => {
  try {
    const { templateId, recipientMobile, variables = {}, language = 'English' } = req.body;

    const template = await WhatsAppTemplate.findById(templateId);
    if (!template || template.isDeleted) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }

    let text = (language === 'Malayalam' && template.malayalamText)
      ? template.malayalamText
      : template.bodyText;

    // Perform variable interpolation
    for (const [key, val] of Object.entries(variables)) {
      const placeholder = `{${key}}`;
      text = text.replaceAll(placeholder, String(val));
    }

    // Clean phone number (strip spaces, dashes, +, prefix 91 if 10-digit Indian number)
    let cleanMobile = recipientMobile.replace(/\D/g, '');
    if (cleanMobile.length === 10) {
      cleanMobile = `91${cleanMobile}`;
    }

    const encodedText = encodeURIComponent(text);
    const clickUrl = `https://wa.me/${cleanMobile}?text=${encodedText}`;

    res.status(200).json({
      success: true,
      messageText: text,
      recipientMobile: cleanMobile,
      clickUrl
    });
  } catch (err) {
    next(err);
  }
};

export const logWhatsAppSent = async (req, res, next) => {
  try {
    const { leadId, customerId, templateTitle, messagePreview, recipientMobile } = req.body;

    const activity = await Activity.create({
      leadId,
      customerId,
      actorId: req.user._id,
      actorName: req.user.fullName || 'Sales Agent',
      type: 'WHATSAPP_SENT',
      title: `WhatsApp Sent: ${templateTitle || 'Direct Message'}`,
      description: messagePreview,
      whatsappTemplateUsed: templateTitle,
      callOutcome: 'Details Sent on WhatsApp'
    });

    if (leadId) {
      const lead = await Lead.findById(leadId);
      if (lead) {
        lead.lastContact = new Date();
        lead.salesOutcome = 'Details Sent on WhatsApp';
        await lead.save();
      }
    }

    res.status(201).json({ success: true, activity });
  } catch (err) {
    next(err);
  }
};

// Phase 9: WhatsApp Web Automation & QR Session Controller Methods
export const getSessionStatus = async (req, res) => {
  res.json({ success: true, data: whatsAppSessionService.getStatus() });
};

export const startSession = async (req, res) => {
  const result = whatsAppSessionService.initiateSession();
  res.json({ success: true, ...result });
};

export const pairSession = async (req, res) => {
  const { phoneNumber } = req.body;
  const result = whatsAppSessionService.confirmPairing(phoneNumber);
  res.json({ success: true, ...result });
};

export const disconnectSession = async (req, res) => {
  const result = whatsAppSessionService.disconnectSession();
  res.json({ success: true, ...result });
};

export const updateSafetySettings = async (req, res) => {
  const updated = whatsAppSessionService.updateSettings(req.body);
  res.json({ success: true, data: updated });
};

export const getOptOutList = async (req, res) => {
  res.json({ success: true, optOutList: whatsAppSessionService.getOptOutList() });
};

export const addOptOut = async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber) return res.status(400).json({ success: false, message: 'Phone number required' });
  const result = whatsAppSessionService.addOptOut(phoneNumber);
  res.json({ success: true, ...result });
};

export const removeOptOut = async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber) return res.status(400).json({ success: false, message: 'Phone number required' });
  const result = whatsAppSessionService.removeOptOut(phoneNumber);
  res.json({ success: true, ...result });
};

export const queueAutomatedMessage = async (req, res) => {
  const { recipientMobile, messageText, leadId, customerId } = req.body;
  if (!recipientMobile || !messageText) {
    return res.status(400).json({ success: false, message: 'recipientMobile and messageText are required' });
  }
  const result = await whatsAppSessionService.enqueueMessage({
    recipientMobile,
    messageText,
    leadId,
    customerId,
    actorUser: req.user
  });
  res.json(result);
};

export const getQueueItems = async (req, res) => {
  res.json({ success: true, queue: whatsAppSessionService.getQueue() });
};
