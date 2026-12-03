// Test Suite for Phase 4: Operations (Design, Production, QC, Dispatch)
const BASE_URL = 'http://localhost:5000/api';

async function runPhase4Tests() {
  console.log('🧪 Starting PRINTO ERP-CRM Phase 4 Verification Test Suite...\n');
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

    // 2. Design Requests
    const designListRes = await fetch(`${BASE_URL}/design`, { headers: authHeaders });
    const designListData = await designListRes.json();
    assert(designListRes.status === 200 && designListData.designRequests.length >= 2, 'Design requests list returns seeded records');

    const firstDesign = designListData.designRequests[0];
    const designDetailRes = await fetch(`${BASE_URL}/design/${firstDesign._id}`, { headers: authHeaders });
    const designDetailData = await designDetailRes.json();
    assert(designDetailRes.status === 200 && designDetailData.designRequest._id === firstDesign._id, 'Fetch single design request by ID');

    // Upload proof file
    const proofRes = await fetch(`${BASE_URL}/design/${firstDesign._id}/proofs`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        fileName: 'Revised_Color_Proof_v3.pdf',
        fileUrl: '/uploads/designs/test-proof.pdf',
        version: 3
      })
    });
    const proofData = await proofRes.json();
    assert(proofRes.status === 200 && proofData.designRequest.files.length >= 2, 'Upload artwork proof to design request');

    // Update approval status
    const approvalRes = await fetch(`${BASE_URL}/design/${firstDesign._id}/approval`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        clientApprovalStatus: 'APPROVED',
        feedbackText: 'Automated test approval confirmation'
      })
    });
    const approvalData = await approvalRes.json();
    assert(approvalRes.status === 200 && approvalData.designRequest.clientApprovalStatus === 'APPROVED', 'Client artwork approval updated');

    // 3. Production Job Cards
    const jobListRes = await fetch(`${BASE_URL}/production`, { headers: authHeaders });
    const jobListData = await jobListRes.json();
    assert(jobListRes.status === 200 && jobListData.jobCards.length >= 2, 'Job cards list returns seeded records');

    const activeJob = jobListData.jobCards.find(j => j.jobStatus === 'IN_PROGRESS') || jobListData.jobCards[0];
    const jobDetailRes = await fetch(`${BASE_URL}/production/${activeJob._id}`, { headers: authHeaders });
    const jobDetailData = await jobDetailRes.json();
    assert(jobDetailRes.status === 200 && jobDetailData.jobCard._id === activeJob._id, 'Fetch single job card by ID');

    // Update Stage status and wastage
    const stageRes = await fetch(`${BASE_URL}/production/${activeJob._id}/stages`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        stageName: 'Printing',
        status: 'COMPLETED',
        wastageQuantity: 6,
        remarks: 'Digital offset press calibration done'
      })
    });
    const stageData = await stageRes.json();
    const updatedPrinting = stageData.jobCard.stages.find(s => s.stageName === 'Printing');
    assert(stageRes.status === 200 && updatedPrinting.status === 'COMPLETED', 'Update production job stage and wastage');

    // Update Job Status to QC_PENDING
    const jobStatusRes = await fetch(`${BASE_URL}/production/${activeJob._id}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        jobStatus: 'QC_PENDING',
        goodQuantity: 1994,
        wasteQuantity: 6,
        notes: 'Ready for ISO 9001 quality check'
      })
    });
    const jobStatusData = await jobStatusRes.json();
    assert(jobStatusRes.status === 200 && jobStatusData.jobCard.jobStatus === 'QC_PENDING', 'Advance job status to QC_PENDING');

    // 4. Quality Control
    const qcListRes = await fetch(`${BASE_URL}/qc`, { headers: authHeaders });
    const qcListData = await qcListRes.json();
    assert(qcListRes.status === 200 && qcListData.qcRecords.length >= 1, 'QC records list returns records (including auto-generated for QC_PENDING)');

    const qcRecord = qcListData.qcRecords[0];
    const qcDetailRes = await fetch(`${BASE_URL}/qc/${qcRecord._id}`, { headers: authHeaders });
    const qcDetailData = await qcDetailRes.json();
    assert(qcDetailRes.status === 200 && qcDetailData.qcRecord._id === qcRecord._id, 'Fetch single QC record by ID');

    // Update QC inspection sign-off PASS
    const qcSignOffRes = await fetch(`${BASE_URL}/qc/${qcRecord._id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        qcStatus: 'PASS',
        passedQuantity: qcRecord.inspectedQuantity,
        rejectedQuantity: 0,
        qcNotes: 'All 7 ISO 9001 parameters certified by Senior QA'
      })
    });
    const qcSignOffData = await qcSignOffRes.json();
    assert(qcSignOffRes.status === 200 && qcSignOffData.qcRecord.qcStatus === 'PASS', 'QC inspection sign-off PASS recorded');

    // 5. Dispatch & Logistics
    const dispatchListRes = await fetch(`${BASE_URL}/dispatch`, { headers: authHeaders });
    const dispatchListData = await dispatchListRes.json();
    assert(dispatchListRes.status === 200 && dispatchListData.dispatches.length >= 1, 'Dispatch records list returns active dispatches');

    const firstDispatch = dispatchListData.dispatches[0];
    const dispatchDetailRes = await fetch(`${BASE_URL}/dispatch/${firstDispatch._id}`, { headers: authHeaders });
    const dispatchDetailData = await dispatchDetailRes.json();
    assert(dispatchDetailRes.status === 200 && dispatchDetailData.dispatch._id === firstDispatch._id, 'Fetch single dispatch by ID');

    // Update dispatch tracking and status to DELIVERED
    const updateDspRes = await fetch(`${BASE_URL}/dispatch/${firstDispatch._id}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        courierPartner: 'DTDC Express',
        trackingNumber: 'DTDC-KL-9988221',
        deliveryStatus: 'DELIVERED',
        remarks: 'Delivered and signed by consignee'
      })
    });
    const updateDspData = await updateDspRes.json();
    assert(updateDspRes.status === 200 && updateDspData.dispatch.deliveryStatus === 'DELIVERED', 'Dispatch tracking updated and marked DELIVERED');

    console.log(`\n========================================`);
    console.log(`Phase 4 Test Results: ${passed} / ${total} passed`);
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

runPhase4Tests();
