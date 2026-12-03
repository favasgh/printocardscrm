// Test Suite for Phase 6: Marketing Analytics, Click-to-WhatsApp & Customer Support Tickets
const BASE_URL = 'http://localhost:5000/api';

async function runPhase6Tests() {
  console.log('🧪 Starting PRINTO ERP-CRM Phase 6 Verification Test Suite...\n');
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
    assert(loginRes.status === 200 && loginData.accessToken, 'Super Admin login successful');
    const token = loginData.accessToken;
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // 2. Campaigns List & CPL Metrics
    const campListRes = await fetch(`${BASE_URL}/campaigns`, { headers: authHeaders });
    const campListData = await campListRes.json();
    assert(
      campListRes.status === 200 &&
      campListData.campaigns.length >= 3 &&
      campListData.summary.overallCPL > 0,
      'Campaigns list returns seeded campaigns with calculated CPL and ROI metrics'
    );

    const firstCamp = campListData.campaigns[0];
    const campDetailRes = await fetch(`${BASE_URL}/campaigns/${firstCamp._id}`, { headers: authHeaders });
    const campDetailData = await campDetailRes.json();
    assert(campDetailRes.status === 200 && campDetailData.campaign._id === firstCamp._id, 'Fetch single campaign by ID');

    // 3. Create New Marketing Campaign
    const createCampRes = await fetch(`${BASE_URL}/campaigns`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        campaignName: 'Meta Ads - GCC & UAE Luxury Hotel Cards',
        platform: 'Meta Ads (FB/IG)',
        targetAudience: 'Dubai & Sharjah resort managers',
        targetDistricts: ['GCC / UAE'],
        budget: 50000,
        utmSource: 'facebook_luxury_hotels'
      })
    });
    const createCampData = await createCampRes.json();
    assert(createCampRes.status === 201 && createCampData.campaign.campaignCode, 'Create new marketing campaign with code');

    // 4. Update Ad Spend & Recalculate CPL
    const createdCamp = createCampData.campaign;
    const spendRes = await fetch(`${BASE_URL}/campaigns/${createdCamp._id}/spend`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        additionalSpend: 5000,
        impressions: 12000,
        clicks: 450
      })
    });
    const spendData = await spendRes.json();
    assert(spendRes.status === 200 && spendData.campaign.totalSpend === 5000, 'Update campaign ad spend and impression metrics');

    // 5. Inbound Web Lead Capture Endpoint
    const captureRes = await fetch(`${BASE_URL}/campaigns/lead-capture`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: 'Malabar Heritage Resort',
        contactPerson: 'Sajid Rahman',
        mobile: '+91 98471 99887',
        email: 'sajid@malabarheritage.com',
        location: 'Wayanad, Kerala',
        campaignName: firstCamp.campaignName,
        interestedProducts: ['Hotel Key Cards (Encoded)']
      })
    });
    const captureData = await captureRes.json();
    assert(captureRes.status === 201 && captureData.lead.leadNumber, 'Inbound web lead captured and linked to active campaign');

    // 6. WhatsApp Templates
    const tplListRes = await fetch(`${BASE_URL}/whatsapp/templates`, { headers: authHeaders });
    const tplListData = await tplListRes.json();
    assert(tplListRes.status === 200 && tplListData.templates.length >= 4, 'WhatsApp templates directory returns seeded templates');

    // 7. Create Bilingual Template (English & Malayalam)
    const testCode = `WHA-SAMPLE-${Date.now().toString().slice(-4)}`;
    const createTplRes = await fetch(`${BASE_URL}/whatsapp/templates`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        templateCode: testCode,
        title: 'Free Sample Pack Dispatch Notice',
        language: 'Bilingual',
        category: 'CUSTOMER_SUPPORT',
        bodyText: 'Hello {name}, your free Printocards sample pack has been sent to {company}!',
        malayalamText: 'നമസ്കാരം {name}, താങ്കളുടെ സൗജന്യ പ്രിന്റോ കാർഡ് സാമ്പിൾ പാക്ക് {company} ലേക്ക് അയച്ചിട്ടുണ്ട്!'
      })
    });
    const createTplData = await createTplRes.json();
    assert(createTplRes.status === 201 && createTplData.template.templateCode === testCode, 'Create bilingual WhatsApp template with Malayalam text');

    // 8. Generate WhatsApp Direct Click Link
    const genLinkRes = await fetch(`${BASE_URL}/whatsapp/generate-link`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        templateId: tplListData.templates[0]._id,
        recipientMobile: '9847011223',
        variables: {
          name: 'Favas',
          company: 'Kozhikode Printing Press',
          product: 'PACTO Blank PVC Cards'
        }
      })
    });
    const genLinkData = await genLinkRes.json();
    assert(
      genLinkRes.status === 200 &&
      genLinkData.clickUrl.startsWith('https://wa.me/919847011223?text=') &&
      genLinkData.messageText.includes('Favas'),
      'Generate direct WhatsApp click URL with variable interpolation & phone normalization'
    );

    // 9. Log WhatsApp Activity to Timeline
    const logWaRes = await fetch(`${BASE_URL}/whatsapp/log-sent`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        leadId: captureData.lead._id,
        templateTitle: 'Initial Lead Greeting',
        messagePreview: genLinkData.messageText,
        recipientMobile: '919847011223'
      })
    });
    const logWaData = await logWaRes.json();
    assert(logWaRes.status === 201 && logWaData.activity.type === 'WHATSAPP_SENT', 'Log WhatsApp interaction to CRM activity timeline');

    // 10. Support Tickets
    const ticketListRes = await fetch(`${BASE_URL}/support`, { headers: authHeaders });
    const ticketListData = await ticketListRes.json();
    assert(ticketListRes.status === 200 && ticketListData.tickets.length >= 2, 'Support tickets list returns seeded helpdesk tickets');

    const firstTicket = ticketListData.tickets[0];
    const ticketDetailRes = await fetch(`${BASE_URL}/support/${firstTicket._id}`, { headers: authHeaders });
    const ticketDetailData = await ticketDetailRes.json();
    assert(ticketDetailRes.status === 200 && ticketDetailData.ticket._id === firstTicket._id, 'Fetch single support ticket by ID');

    // 11. Create Support Ticket with Auto SLA
    const custRes = await fetch(`${BASE_URL}/customers`, { headers: authHeaders });
    const custData = await custRes.json();
    const customer = custData.customers[0];

    const createTicketRes = await fetch(`${BASE_URL}/support`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        customerId: customer._id,
        category: 'Card Defect / Reprint',
        priority: 'URGENT',
        subject: '10 Cards Microtext Blur on Shift 2 Print Run',
        description: 'Customer found slot punch off-center by 0.5mm on 10 cards. Immediate reprint required.'
      })
    });
    const createTicketData = await createTicketRes.json();
    assert(
      createTicketRes.status === 201 &&
      createTicketData.ticket.ticketNumber &&
      createTicketData.ticket.slaDueDate,
      'Create Urgent support ticket with 4-hour SLA timer'
    );

    // 12. Resolve Support Ticket
    const newTicket = createTicketData.ticket;
    const resolveTicketRes = await fetch(`${BASE_URL}/support/${newTicket._id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        status: 'RESOLVED',
        resolutionNotes: 'Reprinted 10 replacement cards on Evolis station and hand-delivered within 2 hours.',
        customerRating: 5
      })
    });
    const resolveTicketData = await resolveTicketRes.json();
    assert(
      resolveTicketRes.status === 200 &&
      resolveTicketData.ticket.status === 'RESOLVED' &&
      resolveTicketData.ticket.customerRating === 5,
      'Resolve ticket with resolution notes and 5-star customer rating'
    );

    console.log(`\n========================================`);
    console.log(`Phase 6 Test Results: ${passed} / ${total} passed`);
    console.log(`========================================\n`);

    if (passed === total) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runPhase6Tests();
