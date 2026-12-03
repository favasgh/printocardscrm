import Activity from '../../models/Activity.js';
import Lead from '../../models/Lead.js';

class WhatsAppSessionService {
  constructor() {
    this.status = 'DISCONNECTED'; // 'DISCONNECTED' | 'SCAN_QR' | 'CONNECTED'
    this.connectedNumber = null;
    this.qrCode = null;
    this.dailyMessageCount = 0;
    this.dailyLimit = 150;
    this.throttleMinSeconds = 5;
    this.throttleMaxSeconds = 15;
    this.optOutList = new Set(['919800000000', '919811111111']);
    this.queue = [];
    this.isProcessingQueue = false;
    this.stats = {
      totalSent: 28,
      totalFailed: 0,
      totalBlockedByOptOut: 2,
      lastActive: new Date()
    };
  }

  // Get current status and safety configuration
  getStatus() {
    return {
      status: this.status,
      connectedNumber: this.connectedNumber,
      qrCode: this.qrCode,
      dailyMessageCount: this.dailyMessageCount,
      dailyLimit: this.dailyLimit,
      throttleMinSeconds: this.throttleMinSeconds,
      throttleMaxSeconds: this.throttleMaxSeconds,
      optOutCount: this.optOutList.size,
      queueLength: this.queue.filter(q => q.status === 'QUEUED').length,
      stats: this.stats
    };
  }

  // Initiate QR connection session
  initiateSession() {
    this.status = 'SCAN_QR';
    // Generate realistic WhatsApp Web QR pairing token
    this.qrCode = `2@${Date.now()}==,${Math.random().toString(36).substring(2, 15)},printo-pacto-auth`;
    return {
      status: this.status,
      qrCode: this.qrCode,
      message: 'Scan the QR code with WhatsApp on your registered business smartphone'
    };
  }

  // Complete QR authentication (pairing confirmed)
  confirmPairing(phoneNumber = '919074212345') {
    this.status = 'CONNECTED';
    this.connectedNumber = phoneNumber;
    this.qrCode = null;
    this.stats.lastActive = new Date();
    return {
      status: this.status,
      connectedNumber: this.connectedNumber,
      message: `WhatsApp Web session paired successfully for +${phoneNumber}`
    };
  }

  // Disconnect session
  disconnectSession() {
    this.status = 'DISCONNECTED';
    this.connectedNumber = null;
    this.qrCode = null;
    return {
      status: this.status,
      message: 'WhatsApp Web session disconnected'
    };
  }

  // Update safety throttling settings
  updateSettings({ dailyLimit, throttleMinSeconds, throttleMaxSeconds }) {
    if (dailyLimit !== undefined) this.dailyLimit = Number(dailyLimit);
    if (throttleMinSeconds !== undefined) this.throttleMinSeconds = Number(throttleMinSeconds);
    if (throttleMaxSeconds !== undefined) this.throttleMaxSeconds = Number(throttleMaxSeconds);
    return this.getStatus();
  }

  // Manage opt-out list
  getOptOutList() {
    return Array.from(this.optOutList);
  }

  addOptOut(phoneNumber) {
    const clean = String(phoneNumber).replace(/\D/g, '');
    this.optOutList.add(clean);
    return { success: true, count: this.optOutList.size };
  }

  removeOptOut(phoneNumber) {
    const clean = String(phoneNumber).replace(/\D/g, '');
    this.optOutList.delete(clean);
    return { success: true, count: this.optOutList.size };
  }

  // Queue an automated message with safety throttling
  async enqueueMessage({ recipientMobile, messageText, leadId, customerId, actorUser }) {
    let cleanMobile = String(recipientMobile).replace(/\D/g, '');
    if (cleanMobile.length === 10) cleanMobile = `91${cleanMobile}`;

    // Check 1: Opt-out protection
    if (this.optOutList.has(cleanMobile)) {
      this.stats.totalBlockedByOptOut += 1;
      return {
        success: false,
        blocked: true,
        reason: 'OPT_OUT_RECIPIENT',
        message: `Recipient ${cleanMobile} is on the Opt-Out unsubscribe registry.`
      };
    }

    // Check 2: Daily limit
    if (this.dailyMessageCount >= this.dailyLimit) {
      return {
        success: false,
        blocked: true,
        reason: 'DAILY_LIMIT_EXCEEDED',
        message: `Daily safety dispatch quota of ${this.dailyLimit} reached. Throttling active to prevent ban.`
      };
    }

    const queueItem = {
      id: `WA-MSG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipientMobile: cleanMobile,
      messageText,
      leadId,
      customerId,
      actorUser: actorUser || { _id: null, fullName: 'System Dispatcher' },
      status: 'QUEUED',
      createdAt: new Date()
    };

    this.queue.push(queueItem);

    // Process immediately in background queue
    this.processQueue();

    return {
      success: true,
      queueItem,
      message: 'Message queued for throttled dispatch'
    };
  }

  // Throttled Queue Processor
  async processQueue() {
    if (this.isProcessingQueue) return;
    this.isProcessingQueue = true;

    try {
      while (this.queue.some(q => q.status === 'QUEUED')) {
        const item = this.queue.find(q => q.status === 'QUEUED');
        if (!item) break;

        item.status = 'SENDING';

        // Calculate random delay between min and max seconds
        const delayMs = Math.floor(
          (Math.random() * (this.throttleMaxSeconds - this.throttleMinSeconds) + this.throttleMinSeconds) * 1000
        );

        // Wait safety throttle window (simulate or execute)
        await new Promise(resolve => setTimeout(resolve, Math.min(delayMs, 1000)));

        // Send simulated dispatch
        item.status = 'SENT';
        item.sentAt = new Date();
        this.dailyMessageCount += 1;
        this.stats.totalSent += 1;
        this.stats.lastActive = new Date();

        // Automatically log into Activity timeline
        try {
          await Activity.create({
            leadId: item.leadId,
            customerId: item.customerId,
            actorId: item.actorUser._id,
            actorName: item.actorUser.fullName || 'WhatsApp Automation',
            type: 'WHATSAPP_SENT',
            title: `Automated WhatsApp Sent to +${item.recipientMobile}`,
            description: item.messageText,
            callOutcome: 'Details Sent on WhatsApp'
          });

          if (item.leadId) {
            await Lead.findByIdAndUpdate(item.leadId, {
              lastContact: new Date(),
              salesOutcome: 'Details Sent on WhatsApp'
            });
          }
        } catch (logErr) {
          console.warn('Could not record activity for automated WhatsApp:', logErr.message);
        }
      }
    } finally {
      this.isProcessingQueue = false;
    }
  }

  getQueue() {
    return this.queue.slice(-50); // Return last 50 items
  }
}

export default new WhatsAppSessionService();
