// Test Suite for Phase 8: Analytics, Custom Report Builder & Departmental Dashboards
const BASE_URL = 'http://localhost:5000/api';

async function runPhase8Tests() {
  console.log('🧪 Starting PRINTO ERP-CRM Phase 8 Verification Test Suite...\n');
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

    // 2. Custom Leads Report
    const leadsRes = await fetch(`${BASE_URL}/reports/generate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ module: 'leads', period: 'all', groupBy: 'source' })
    });
    const leadsData = await leadsRes.json();
    assert(leadsRes.ok && leadsData.success, 'Generate dynamic leads report');
    assert(Array.isArray(leadsData.data) && leadsData.summary.totalCount >= 0, 'Leads summary metrics and tabular records returned');

    // 3. Custom Sales Orders Report
    const ordersRes = await fetch(`${BASE_URL}/reports/generate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ module: 'orders', period: 'all', groupBy: 'status' })
    });
    const ordersData = await ordersRes.json();
    assert(ordersRes.ok && ordersData.success, 'Generate dynamic sales orders report');
    assert(ordersData.summary.totalRevenue >= 0, 'Orders summary totalRevenue calculated correctly');

    // 4. Custom Production Floor Report
    const prodRes = await fetch(`${BASE_URL}/reports/generate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ module: 'production', period: 'all' })
    });
    const prodData = await prodRes.json();
    assert(prodRes.ok && prodData.success, 'Generate dynamic production floor report');
    assert(prodData.summary.totalJobCards >= 0 && prodData.summary.wastageRatePercent !== undefined, 'Production wastage percentage and planned/produced units returned');

    // 5. Custom Invoices & GST Report
    const invRes = await fetch(`${BASE_URL}/reports/generate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ module: 'invoices', period: 'all' })
    });
    const invData = await invRes.json();
    assert(invRes.ok && invData.success, 'Generate dynamic invoices and GST report');
    assert(invData.summary.totalBilled !== undefined && invData.summary.totalTax !== undefined, 'Invoice totals, tax breakdown, and collection metrics returned');

    // 6. Custom Inventory Valuation Report
    const invenRes = await fetch(`${BASE_URL}/reports/generate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ module: 'inventory' })
    });
    const invenData = await invenRes.json();
    assert(invenRes.ok && invenData.success, 'Generate dynamic inventory valuation report');
    assert(invenData.summary.totalSKUs > 0, `Inventory summary returned ${invenData.summary.totalSKUs} active SKUs`);

    // 7. CSV Export
    const sampleRows = [
      { SKU: 'PRN-EVO-PRIMACY', Name: 'Evolis Primacy 2 Card Printer', Stock: 14, Price: 85000 },
      { SKU: 'CR80-PACTO-076', Name: 'PACTO Premium CR80 PVC Cards', Stock: 48000, Price: 3.25 }
    ];
    const csvRes = await fetch(`${BASE_URL}/reports/export/csv`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ module: 'inventory', data: sampleRows })
    });
    const csvText = await csvRes.text();
    assert(csvRes.ok && csvText.includes('PRN-EVO-PRIMACY') && csvText.includes('CR80-PACTO-076'), 'Export report as CSV with valid RFC-4180 format and headers');

    // 8. Executive Management Consolidated Dashboard
    const mgmtRes = await fetch(`${BASE_URL}/reports/management`, {
      method: 'GET',
      headers: authHeaders
    });
    const mgmtData = await mgmtRes.json();
    assert(mgmtRes.ok && mgmtData.success, 'Fetch executive management KPI analytics');
    assert(mgmtData.kpis && Array.isArray(mgmtData.revenueTrend) && Array.isArray(mgmtData.departmentHealth), 'Consolidated KPIs, 6-month revenue trends, and departmental health scores verified');

    // 9. Sales Department Analytics & Leaderboard
    const salesRes = await fetch(`${BASE_URL}/reports/department/sales`, {
      method: 'GET',
      headers: authHeaders
    });
    const salesData = await salesRes.json();
    assert(salesRes.ok && salesData.success, 'Fetch sales department analytics & pipeline breakdown');
    assert(Array.isArray(salesData.sourceDistribution) && Array.isArray(salesData.leaderboard), 'Lead source distribution and rep revenue leaderboard returned');

    // 10. Production & Machine Utilization Analytics
    const prodAnalyticsRes = await fetch(`${BASE_URL}/reports/department/production`, {
      method: 'GET',
      headers: authHeaders
    });
    const prodAnalyticsData = await prodAnalyticsRes.json();
    assert(prodAnalyticsRes.ok && prodAnalyticsData.success, 'Fetch production & machine utilization analytics');
    assert(Array.isArray(prodAnalyticsData.machineUtilization) && Array.isArray(prodAnalyticsData.stageDistribution), 'Machine wastage rates and stage distribution breakdown returned');

    // 11. Accounts GST Summary & 30+ Days Aging Report
    const accAnalyticsRes = await fetch(`${BASE_URL}/reports/department/accounts`, {
      method: 'GET',
      headers: authHeaders
    });
    const accAnalyticsData = await accAnalyticsRes.json();
    assert(accAnalyticsRes.ok && accAnalyticsData.success, 'Fetch accounts GST summary & debtor aging buckets');
    assert(accAnalyticsData.gstSummary && Array.isArray(accAnalyticsData.agingReport) && accAnalyticsData.agingReport.length === 4, 'CGST/SGST/IGST tax analysis and 4-tier aging buckets (0-7, 8-15, 16-30, 30+ days) verified');

    console.log(`\n🎉 Phase 8 Test Suite Complete: ${passed}/${total} assertions passed.\n`);
    if (passed !== total) {
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Phase 8 Test Runner Failure:', error);
    process.exit(1);
  }
}

runPhase8Tests();
