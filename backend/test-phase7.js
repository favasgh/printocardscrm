// Test Suite for Phase 7: Workflow Engine, Custom Fields, HR Basics & Performance Targets
const BASE_URL = 'http://localhost:5000/api';

async function runPhase7Tests() {
  console.log('🧪 Starting PRINTO ERP-CRM Phase 7 Verification Test Suite...\n');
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

    // 2. Workflow Rules
    const rulesListRes = await fetch(`${BASE_URL}/workflows/rules`, { headers: authHeaders });
    const rulesListData = await rulesListRes.json();
    assert(rulesListRes.status === 200 && rulesListData.rules.length >= 3, 'Workflow rules listing returns seeded automation rules');

    const createRuleRes = await fetch(`${BASE_URL}/workflows/rules`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'Auto-Task on Low Warehouse Stock',
        description: 'Create purchase re-order task when card ribbon stock falls below threshold',
        trigger: 'STOCK_LOW',
        conditions: [
          { field: 'currentStock', operator: 'LESS_THAN', value: 200 }
        ],
        actions: [
          { actionType: 'CREATE_TASK', parameters: { title: 'Issue Vendor PO for Primacy 2 YMCKO Ribbons' } }
        ]
      })
    });
    const createRuleData = await createRuleRes.json();
    assert(createRuleRes.status === 201 && createRuleData.rule._id, 'Create conditional automation rule (Trigger -> Condition -> Action)');

    // Toggle rule active status
    const toggleRes = await fetch(`${BASE_URL}/workflows/rules/${createRuleData.rule._id}/toggle`, {
      method: 'PATCH',
      headers: authHeaders
    });
    const toggleData = await toggleRes.json();
    assert(toggleRes.status === 200 && toggleData.rule.isActive === false, 'Toggle workflow rule active/inactive state');

    // 3. Approvals Queue
    const aprListRes = await fetch(`${BASE_URL}/workflows/approvals`, { headers: authHeaders });
    const aprListData = await aprListRes.json();
    assert(aprListRes.status === 200 && aprListData.approvals.length >= 2, 'Approvals queue returns seeded multi-level requests');

    const pendingApr = aprListData.approvals.find(a => a.status === 'PENDING') || aprListData.approvals[0];
    const processAprRes = await fetch(`${BASE_URL}/workflows/approvals/${pendingApr._id}/process`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        status: 'APPROVED',
        comments: 'Verified with Management. Approved for order confirmation.'
      })
    });
    const processAprData = await processAprRes.json();
    assert(
      processAprRes.status === 200 &&
      processAprData.approval.status === 'APPROVED',
      'Sign-off on approval request and update underlying record state'
    );

    // 4. Custom Fields Manager
    const cfListRes = await fetch(`${BASE_URL}/workflows/custom-fields`, { headers: authHeaders });
    const cfListData = await cfListRes.json();
    assert(cfListRes.status === 200 && cfListData.customFields.length >= 2, 'Custom fields directory returns seeded schema extensions');

    const dynamicFieldName = `flight_${Date.now()}`;
    const createCfRes = await fetch(`${BASE_URL}/workflows/custom-fields`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        entity: 'ORDER',
        fieldName: dynamicFieldName,
        fieldLabel: 'Expedited Air Cargo Flight Flag',
        fieldType: 'BOOLEAN',
        defaultValue: false
      })
    });
    const createCfData = await createCfRes.json();
    assert(createCfRes.status === 201 && createCfData.customField.fieldName === dynamicFieldName, 'Add dynamic custom field schema extension to Orders');

    // 5. Daily Attendance
    const attListRes = await fetch(`${BASE_URL}/hr/attendance`, { headers: authHeaders });
    const attListData = await attListRes.json();
    assert(attListRes.status === 200 && attListData.attendance.length >= 4, 'Daily attendance stream returns seeded employee check-ins');

    // 6. Leave Requests
    const leaveListRes = await fetch(`${BASE_URL}/hr/leaves`, { headers: authHeaders });
    const leaveListData = await leaveListRes.json();
    assert(leaveListRes.status === 200 && leaveListData.leaveRequests.length >= 1, 'Leave applications listing returns seeded requests');

    const createLeaveRes = await fetch(`${BASE_URL}/hr/leaves`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        leaveType: 'Earned Leave',
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
        daysCount: 2,
        reason: 'Personal travel'
      })
    });
    const createLeaveData = await createLeaveRes.json();
    assert(
      createLeaveRes.status === 201 &&
      createLeaveData.leaveRequest.requestNumber,
      'Submit employee leave application and auto-generate Approval Request'
    );

    // 7. Performance Targets & Leaderboard
    const targetListRes = await fetch(`${BASE_URL}/hr/targets`, { headers: authHeaders });
    const targetListData = await targetListRes.json();
    assert(
      targetListRes.status === 200 &&
      targetListData.targets.length >= 3 &&
      targetListData.leaderboard.length >= 3,
      'Performance targets returned with ranked employee leaderboard'
    );

    const firstTarget = targetListData.targets[0];
    const initialAchieved = firstTarget.achievedValue;

    // Update target progress
    const updateProgressRes = await fetch(`${BASE_URL}/hr/targets/${firstTarget._id}/progress`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        additionalAchieved: 50000
      })
    });
    const updateProgressData = await updateProgressRes.json();
    assert(
      updateProgressRes.status === 200 &&
      updateProgressData.target.achievedValue === initialAchieved + 50000 &&
      updateProgressData.target.achievementPercentage > 0,
      'Record target progress and recalculate achievement percentage'
    );

    console.log(`\n========================================`);
    console.log(`Phase 7 Test Results: ${passed} / ${total} passed`);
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

runPhase7Tests();
