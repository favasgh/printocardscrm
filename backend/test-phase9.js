// Test Suite for Phase 9: Optional WhatsApp Web Automation & Throttling
const BASE_URL = 'http://localhost:5000/api';

async function runPhase9Tests() {
  console.log('🧪 Starting PRINTO ERP-CRM Phase 9 Verification Test Suite...\n');
  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`  ✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${message}`);
    }
  }

  try {
    // 1. Authenticate as Super Admin
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'favas@printocards.com', password: 'Printo@123' })
    });
    const loginData = await loginRes.json();
    assert(loginRes.ok && loginData.accessToken, 'Super Admin login successful');
    const token = loginData.accessToken;
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // 2. Check initial session status
    const statusRes = await fetch(`${BASE_URL}/whatsapp/session/status`, {
      method: 'GET',
      headers: authHeaders
    });
    const statusData = await statusRes.json();
    assert(statusRes.ok && statusData.success, 'Fetch WhatsApp Web session status');
    assert(statusData.data.dailyLimit > 0, `Safety daily limit configured (${statusData.data.dailyLimit} msgs/day)`);

    // 3. Initiate QR Pairing
    const startRes = await fetch(`${BASE_URL}/whatsapp/session/start`, {
      method: 'POST',
      headers: authHeaders
    });
    const startData = await startRes.json();
    assert(startRes.ok && startData.qrCode, 'Initiate pairing session & generate realistic QR code');
    assert(startData.status === 'SCAN_QR', 'Session status transitioned to SCAN_QR');

    // 4. Confirm Pairing
    const pairRes = await fetch(`${BASE_URL}/whatsapp/session/pair`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ phoneNumber: '919074212345' })
    });
    const pairData = await pairRes.json();
    assert(pairRes.ok && pairData.status === 'CONNECTED', 'Pairing confirmed and session status is CONNECTED');
    assert(pairData.connectedNumber === '919074212345', 'Connected phone number registered for business desk');

    // 5. Update Safety Throttle Settings
    const settingsRes = await fetch(`${BASE_URL}/whatsapp/session/settings`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ dailyLimit: 200, throttleMinSeconds: 3, throttleMaxSeconds: 8 })
    });
    const settingsData = await settingsRes.json();
    assert(settingsRes.ok && settingsData.data.dailyLimit === 200, 'Update safety throttling controls (dailyLimit=200, jitter=3-8s)');

    // 6. Opt-Out Registry Management
    const addOptOutRes = await fetch(`${BASE_URL}/whatsapp/opt-out`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ phoneNumber: '919895000000' })
    });
    const addOptOutData = await addOptOutRes.json();
    assert(addOptOutRes.ok && addOptOutData.success, 'Add telephone number to Opt-Out / Unsubscribe registry');

    const getOptOutRes = await fetch(`${BASE_URL}/whatsapp/opt-out`, {
      method: 'GET',
      headers: authHeaders
    });
    const getOptOutData = await getOptOutRes.json();
    assert(getOptOutRes.ok && getOptOutData.optOutList.includes('919895000000'), 'Verify number is persisted in Opt-Out registry');

    // 7. Enqueue Automated Message to Standard Lead
    const queueMsgRes = await fetch(`${BASE_URL}/whatsapp/queue`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        recipientMobile: '919876543210',
        messageText: 'Hello from Printo Cards! Your custom RFID hotel key card order sample is ready for dispatch.'
      })
    });
    const queueMsgData = await queueMsgRes.json();
    assert(queueMsgRes.ok && queueMsgData.success && ['QUEUED', 'SENDING', 'SENT'].includes(queueMsgData.queueItem.status), 'Enqueue message to background throttled dispatch queue');

    // 8. Enqueue Message to Opted-out Number (Safety Intercept)
    const optOutQueueRes = await fetch(`${BASE_URL}/whatsapp/queue`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        recipientMobile: '919895000000',
        messageText: 'Special discount on PVC blank cards!'
      })
    });
    const optOutQueueData = await optOutQueueRes.json();
    assert(optOutQueueData.blocked === true && optOutQueueData.reason === 'OPT_OUT_RECIPIENT', 'Safety firewall blocked message to opted-out recipient');

    // 9. Inspect Queue Items
    const queueListRes = await fetch(`${BASE_URL}/whatsapp/queue`, {
      method: 'GET',
      headers: authHeaders
    });
    const queueListData = await queueListRes.json();
    assert(queueListRes.ok && Array.isArray(queueListData.queue) && queueListData.queue.length > 0, 'Fetch queue items with transmission status and timestamps');

    // 10. Disconnect Session
    const discRes = await fetch(`${BASE_URL}/whatsapp/session/disconnect`, {
      method: 'POST',
      headers: authHeaders
    });
    const discData = await discRes.json();
    assert(discRes.ok && discData.status === 'DISCONNECTED', 'Safely terminate WhatsApp Web session');

    console.log(`\n🎉 Phase 9 Test Suite Complete: ${passed}/${total} assertions passed.\n`);
    if (passed !== total) {
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Phase 9 Test Runner Failure:', error);
    process.exit(1);
  }
}

runPhase9Tests();
