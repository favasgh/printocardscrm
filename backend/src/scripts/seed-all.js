import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dnsHookUrl = pathToFileURL(path.resolve(__dirname, '../config/dns.js')).href;
const childEnv = {
  ...process.env,
  NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import ${dnsHookUrl}`.trim()
};

console.log('========================================================');
console.log('🌱 PRINTO ERP-CRM: MASTER DATABASE SEEDER (PHASES 1 - 10)');
console.log('========================================================\n');

const seedScripts = [
  { name: '1. Core Organization, Departments, Roles & Employees', file: 'seed.js' },
  { name: '2. CRM Leads, Pipeline, Customers & Follow-ups', file: 'seed-crm.js' },
  { name: '3. Products Catalog, Warehouses & Quotations', file: 'seed-inventory.js' },
  { name: '4. Operations: Design Desk, Job Cards, QC & Dispatch', file: 'seed-operations.js' },
  { name: '5. Accounts: GST Invoices, Payments, Expenses & POs', file: 'seed-billing.js' },
  { name: '6. Marketing Campaigns, WhatsApp & Support Helpdesk', file: 'seed-phase6.js' },
  { name: '7. Automation Rules, Approvals, HR & Targets', file: 'seed-phase7.js' }
];

for (const step of seedScripts) {
  console.log(`\n⏳ Executing: ${step.name}...`);
  try {
    const scriptPath = path.join(__dirname, step.file);
    execSync(`node "${scriptPath}"`, { stdio: 'inherit', env: childEnv });
    console.log(`✓ Completed: ${step.name}`);
  } catch (error) {
    console.error(`❌ Failed at ${step.name}:`, error.message);
    process.exit(1);
  }
}

console.log('\n========================================================');
console.log('🎉 ALL 7 ENTERPRISE SEED MODULES COMPLETED SUCCESSFULLY!');
console.log('========================================================\n');
