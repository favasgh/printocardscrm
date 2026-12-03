const routes = [
  '/',
  '/login',
  '/leads',
  '/customers',
  '/followups',
  '/quotations',
  '/orders',
  '/design',
  '/production',
  '/qc',
  '/dispatch',
  '/purchase',
  '/accounts',
  '/invoices',
  '/campaigns',
  '/whatsapp',
  '/support',
  '/workflows',
  '/hr',
  '/reports',
  '/departments',
  '/employees',
  '/roles',
  '/audit-logs',
  '/organization'
];

async function verifyAllRoutes() {
  console.log('🌐 Verifying All 25 Frontend Routes on Vite Dev Server (http://localhost:5174)...');
  let passed = 0;

  for (const route of routes) {
    try {
      const res = await fetch(`http://localhost:5174${route}`);
      if (res.status === 200) {
        console.log(`  ✓ [200 OK] ${route}`);
        passed++;
      } else {
        console.error(`  ✗ [${res.status}] ${route}`);
      }
    } catch (err) {
      console.error(`  ✗ [ERROR] ${route}:`, err.message);
    }
  }

  console.log(`\n🎉 Route Verification Result: ${passed}/${routes.length} routes served cleanly with HTTP 200 OK.\n`);
  if (passed !== routes.length) process.exit(1);
}

verifyAllRoutes();
