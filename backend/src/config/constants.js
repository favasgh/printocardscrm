export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  DEPT_HEAD: 'DEPT_HEAD',
  MANAGER: 'MANAGER',
  TEAM_LEAD: 'TEAM_LEAD',
  EMPLOYEE: 'EMPLOYEE',
  READ_ONLY: 'READ_ONLY',
  CUSTOM: 'CUSTOM'
};

export const DATA_SCOPES = {
  OWN: 'OWN',
  TEAM: 'TEAM',
  DEPARTMENT: 'DEPARTMENT',
  ALL: 'ALL'
};

export const MODULES = {
  ORGANIZATION: 'organization',
  DEPARTMENTS: 'departments',
  EMPLOYEES: 'employees',
  ROLES: 'roles',
  AUDIT: 'audit',
  DASHBOARD: 'dashboard',
  LEADS: 'leads',
  CUSTOMERS: 'customers',
  TASKS: 'tasks',
  CALENDAR: 'calendar',
  QUOTATIONS: 'quotations',
  ORDERS: 'orders',
  DESIGN: 'design',
  PRODUCTION: 'production',
  QC: 'qc',
  DISPATCH: 'dispatch',
  INVENTORY: 'inventory',
  PURCHASE: 'purchase',
  ACCOUNTS: 'accounts',
  CAMPAIGNS: 'campaigns',
  WHATSAPP: 'whatsapp',
  SUPPORT: 'support',
  HR: 'hr',
  TARGETS: 'targets',
  DOCUMENTS: 'documents',
  REPORTS: 'reports',
  WORKFLOWS: 'workflows',
  SETTINGS: 'settings'
};

export const ACTIONS = {
  VIEW: 'view',
  CREATE: 'create',
  EDIT: 'edit',
  DELETE: 'delete',
  EXPORT: 'export',
  IMPORT: 'import',
  APPROVE: 'approve',
  ASSIGN: 'assign'
};

export const DEPARTMENTS_LIST = [
  { code: 'MGMT', name: 'Management', icon: 'Shield', description: 'Executive leadership & strategic oversight' },
  { code: 'SALES', name: 'Sales', icon: 'Briefcase', description: 'B2B key accounts, dealer network & corporate client sales' },
  { code: 'TELE', name: 'Telemarketing', icon: 'PhoneCall', description: 'Outbound calling, inbound enquiry qualification & follow-ups' },
  { code: 'MKTG', name: 'Digital Marketing', icon: 'Megaphone', description: 'Meta Ads, Google campaigns, IndiaMART, SEO & branding' },
  { code: 'DESIGN', name: 'Design', icon: 'Palette', description: 'Card layout proofing, lanyards artwork & client approvals' },
  { code: 'PROD', name: 'Production', icon: 'Factory', description: 'Card printing, lamination, die-cutting, chip encoding' },
  { code: 'QC', name: 'Quality Control', icon: 'CheckCircle2', description: 'ISO 9001:2015 inspection, chip testing & defect triage' },
  { code: 'DISPATCH', name: 'Dispatch / Logistics', icon: 'Truck', description: 'Packaging, courier tracking, transport challans & delivery' },
  { code: 'PURCHASE', name: 'Purchase / Inventory', icon: 'PackageCheck', description: 'Raw material procurement, warehouse stock & vendor relations' },
  { code: 'ACCOUNTS', name: 'Accounts', icon: 'Receipt', description: 'GST invoicing, payment receipts, customer ledgers & expenses' },
  { code: 'HR', name: 'HR', icon: 'Users', description: 'Employee lifecycle, attendance, leaves & performance targets' },
  { code: 'SUPPORT', name: 'Customer Support', icon: 'Headset', description: 'Post-dispatch queries, reprints, warranty & complaints' }
];
