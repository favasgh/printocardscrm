const BASE_URL = 'http://localhost:5000/api';

const runPhase2Tests = async () => {
  console.log('====================================================');
  console.log('🧪 PRINTO ERP-CRM PHASE 2 AUTOMATED VERIFICATION SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, title, details = '') => {
    if (condition) {
      console.log(`✅ [PASS] ${title}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${title} - ${details}`);
      failed++;
    }
  };

  const request = async (endpoint, method = 'GET', body = null, headers = {}) => {
    const config = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    if (body) {
      config.body = JSON.stringify(body);
    }
    const res = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  };

  try {
    // 1. Login as Sales Head
    const loginRes = await request('/auth/login', 'POST', {
      email: 'arun.sales@printocards.com',
      password: 'Printo@123'
    });
    assert(loginRes.data.success, '1. Sales Head Login (arun.sales@printocards.com)');
    const token = loginRes.data.accessToken;
    const headers = { Authorization: `Bearer ${token}` };

    // 2. Fetch Leads List View
    const leadsListRes = await request('/leads?view=list', 'GET', null, headers);
    assert(
      leadsListRes.data.success && leadsListRes.data.leads.length > 0,
      '2. Leads List View (/api/leads?view=list)',
      `Found ${leadsListRes.data.leads?.length} leads`
    );

    // 3. Fetch Leads Kanban View (5 Stages)
    const kanbanRes = await request('/leads?view=kanban', 'GET', null, headers);
    const kanban = kanbanRes.data.kanban;
    assert(
      kanban && kanban.CREATED && kanban.CONTACTED && kanban.QUALIFIED && kanban.DISQUALIFIED && kanban.CONVERTED,
      '3. Leads 5-Stage Kanban Grouping (CREATED, CONTACTED, QUALIFIED, DISQUALIFIED, CONVERTED)'
    );

    // 4. Create New Lead
    const newMobile = `+91 98471 ${Math.floor(10000 + Math.random() * 90000)}`;
    const createLeadRes = await request('/leads', 'POST', {
      companyName: 'Test Wayanad Keycard Systems',
      contactPerson: 'Santhosh M',
      mobile: newMobile,
      whatsapp: newMobile,
      email: 'santhosh@wayanadcards.com',
      city: 'Wayanad',
      leadType: 'Hotel',
      interestedProducts: ['Hotel Key Cards (Encoded)'],
      source: 'Meta Ads',
      priority: 'HIGH',
      estimatedValue: 75000,
      remarks: 'Hot foil stamped RFID hotel key cards'
    }, headers);
    assert(createLeadRes.data.success && createLeadRes.data.lead.leadNumber, '4. Create New Lead with Auto LED-xxxx sequence');
    const createdLeadId = createLeadRes.data.lead._id;

    // 5. Test Duplicate Mobile Detection
    const duplicateRes = await request('/leads', 'POST', {
      companyName: 'Duplicate Attempt Corp',
      contactPerson: 'Imposter',
      mobile: newMobile, // duplicate!
      interestedProducts: ['PVC Blank Cards (PACTO)']
    }, headers);
    assert(
      duplicateRes.status === 409 && duplicateRes.data.message.includes('already exists'),
      '5. Mobile Duplicate Detection returns 409 Conflict'
    );

    // 6. Test Disqualification Validation (Requires Reason)
    const disqWithoutReason = await request(`/leads/${createdLeadId}/status`, 'PATCH', {
      leadStatus: 'DISQUALIFIED'
      // No reason!
    }, headers);
    assert(
      disqWithoutReason.status === 400 && disqWithoutReason.data.message.includes('reason is strictly required'),
      '6. Disqualification Validation: Blocked without reason (400)'
    );

    // 7. Disqualify with Reason
    const disqWithReason = await request(`/leads/${createdLeadId}/status`, 'PATCH', {
      leadStatus: 'DISQUALIFIED',
      salesOutcome: 'Not Interested',
      disqualificationReason: 'Outside service area / no budget'
    }, headers);
    assert(
      disqWithReason.data.success && disqWithReason.data.lead.leadStatus === 'DISQUALIFIED',
      '7. Disqualify with Reason successfully updates state and logs activity'
    );

    // 8. Lead 360 View & Timeline
    const leadDetailRes = await request(`/leads/${createdLeadId}`, 'GET', null, headers);
    assert(
      leadDetailRes.data.lead && leadDetailRes.data.activities.length > 0,
      '8. Lead 360° Profile & Activity Timeline (/api/leads/:id)'
    );

    // 9. Convert Qualified Lead to Customer Wizard
    const leadToConvertMobile = `+91 98472 ${Math.floor(10000 + Math.random() * 90000)}`;
    const leadToConvert = await request('/leads', 'POST', {
      companyName: 'Palakkad ID Solutions',
      contactPerson: 'Kishore Kumar',
      mobile: leadToConvertMobile,
      city: 'Palakkad',
      leadType: 'B2B Reseller',
      estimatedValue: 120000
    }, headers);

    const convertRes = await request(`/leads/${leadToConvert.data.lead._id}/convert`, 'POST', {}, headers);
    assert(
      convertRes.data.success && convertRes.data.customer && convertRes.data.lead.leadStatus === 'CONVERTED',
      '9. Lead Conversion Wizard creates Customer & marks lead CONVERTED'
    );

    // 10. Customers Directory
    const custRes = await request('/customers', 'GET', null, headers);
    assert(
      custRes.data.success && custRes.data.customers.length >= 4,
      '10. Customers Directory Listing (/api/customers)',
      `Found ${custRes.data.customers.length} customers`
    );

    // 11. Customer 360 Profile
    const custProfileRes = await request(`/customers/${convertRes.data.customer._id}`, 'GET', null, headers);
    assert(
      custProfileRes.data.customer && custProfileRes.data.contacts.length > 0,
      '11. Customer 360° Profile with Primary Contact & Account Ledgers'
    );

    // 12. Follow-Ups & Overdue Tracker
    const followUpsRes = await request('/followups', 'GET', null, headers);
    assert(
      followUpsRes.data.success && followUpsRes.data.followUps.length > 0,
      '12. Follow-Ups Queue & Reminders (/api/followups)'
    );

    // 13. Complete Follow-Up
    const pendingFollowUp = followUpsRes.data.followUps.find(f => f.status === 'PENDING');
    if (pendingFollowUp) {
      const compRes = await request(`/followups/${pendingFollowUp._id}/complete`, 'PATCH', {
        outcomeNotes: 'Client agreed to sample dispatch',
        salesOutcome: 'Sample Requested'
      }, headers);
      assert(compRes.data.success && compRes.data.followUp.status === 'COMPLETED', '13. Complete Follow-Up & Log Call Outcome');
    }

    // 14. Tasks Board
    const tasksRes = await request('/tasks', 'GET', null, headers);
    assert(
      tasksRes.data.success && tasksRes.data.tasks.length > 0,
      '14. Cross-Department Tasks Board (/api/tasks)'
    );

    console.log('\n====================================================');
    console.log(`PHASE 2 SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================');

    if (failed === 0) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
};

runPhase2Tests();
