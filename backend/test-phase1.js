const BASE_URL = 'http://localhost:5000/api';

const runTests = async () => {
  console.log('====================================================');
  console.log('🧪 PRINTO ERP-CRM PHASE 1 AUTOMATED VERIFICATION SUITE');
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
    // 1. Health check
    const health = await request('/health');
    assert(health.data.status === 'online', '1. System Health Check (/api/health)');

    // 2. Login as Super Admin
    const adminLogin = await request('/auth/login', 'POST', {
      email: 'favas@printocards.com',
      password: 'Printo@123'
    });
    assert(adminLogin.data.success && adminLogin.data.accessToken, '2. Super Admin Login (favas@printocards.com)');
    const adminToken = adminLogin.data.accessToken;
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    // 3. Current User Profile
    const meRes = await request('/auth/me', 'GET', null, adminHeaders);
    assert(
      meRes.data.user.roleId.code === 'SUPER_ADMIN' && meRes.data.user.employeeId === 'PCT-001',
      '3. User Profile & Role Verification (/api/auth/me)'
    );

    // 4. Test Login for other major department heads
    const salesLogin = await request('/auth/login', 'POST', {
      email: 'arun.sales@printocards.com',
      password: 'Printo@123'
    });
    assert(salesLogin.data.user.departmentId.code === 'SALES', '4. Sales Dept Head Login (arun.sales@printocards.com)');

    const prodLogin = await request('/auth/login', 'POST', {
      email: 'suresh.prod@printocards.com',
      password: 'Printo@123'
    });
    assert(prodLogin.data.user.departmentId.code === 'PROD', '5. Production Works Manager Login (suresh.prod@printocards.com)');

    const accountsLogin = await request('/auth/login', 'POST', {
      email: 'kavitha.accounts@printocards.com',
      password: 'Printo@123'
    });
    assert(accountsLogin.data.user.departmentId.code === 'ACCOUNTS', '6. Accounts Head Login (kavitha.accounts@printocards.com)');

    // 5. 12 Operating Departments
    const deptsRes = await request('/departments', 'GET', null, adminHeaders);
    assert(
      deptsRes.data.departments.length === 12,
      '7. 12 Operating Departments Master Listing',
      `Found ${deptsRes.data.departments.length} departments`
    );

    // Check specific ISO departments exist
    const deptCodes = deptsRes.data.departments.map(d => d.code);
    assert(
      deptCodes.includes('PROD') && deptCodes.includes('QC') && deptCodes.includes('DISPATCH') && deptCodes.includes('TELE'),
      '8. ISO Departments Check (PROD, QC, DISPATCH, TELE)'
    );

    // 6. 25 Employees Directory
    const empRes = await request('/employees', 'GET', null, adminHeaders);
    assert(
      empRes.data.employees.length === 25,
      '9. 25 Employees Directory Master Listing',
      `Found ${empRes.data.employees.length} employees`
    );

    // 7. Org Chart Structure
    const orgChartRes = await request('/employees/org-chart', 'GET', null, adminHeaders);
    assert(
      orgChartRes.data.employees.length === 25 && orgChartRes.data.employees.some(e => e.reportingManagerId),
      '10. Hierarchical Org Chart Reporting Structure'
    );

    // 8. Roles & Permission Matrix
    const rolesRes = await request('/roles', 'GET', null, adminHeaders);
    assert(
      rolesRes.data.roles.length >= 7,
      '11. Built-in Roles & Permission Matrix (/api/roles)',
      `Found ${rolesRes.data.roles.length} roles`
    );

    // 9. Organization Profile & Branches
    const orgRes = await request('/organization', 'GET', null, adminHeaders);
    assert(
      orgRes.data.organization.subBrand.includes('PACTO') && orgRes.data.organization.gstin === '32AAECP1234F1Z8',
      '12. Printo Cards & Technologies Master Profile & PACTO Sub-Brand'
    );

    const branchRes = await request('/organization/branches', 'GET', null, adminHeaders);
    assert(
      branchRes.data.branches.length === 2,
      '13. Operating Branches (Kozhikode Plant & Kochi Regional Depot)'
    );

    // 10. Dashboards
    const personalDash = await request('/dashboard/personal', 'GET', null, adminHeaders);
    assert(
      personalDash.data.user.role === 'Super Admin' && personalDash.data.stats,
      '14. Personal Workspace Dashboard Metrics'
    );

    const mgmtDash = await request('/dashboard/management', 'GET', null, adminHeaders);
    assert(
      mgmtDash.data.companyKpis.departmentsCount === 12 && mgmtDash.data.departmentDistribution.length > 0,
      '15. Executive Management KPI Dashboard & Headcount Distribution'
    );

    // 11. Immutable Audit Trail
    const auditRes = await request('/audit', 'GET', null, adminHeaders);
    assert(
      auditRes.data.logs.length > 0,
      '16. System Security & Immutable Audit Logs Stream',
      `Found ${auditRes.data.logs.length} audit records`
    );

    // 12. RBAC Enforcement Test
    // An employee in TELE should be blocked from ACCOUNTS or ROLES if not permitted
    const teleLogin = await request('/auth/login', 'POST', {
      email: 'sneha.tele@printocards.com',
      password: 'Printo@123'
    });
    const teleHeaders = { Authorization: `Bearer ${teleLogin.data.accessToken}` };

    const teleRolesRes = await request('/roles', 'GET', null, teleHeaders);
    assert(
      teleRolesRes.status === 403,
      '17. RBAC Security: Telemarketing Employee is BLOCKED (403 Forbidden) from Roles & RBAC module'
    );

    console.log('\n====================================================');
    console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================');

    if (failed === 0) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
};

runTests();
