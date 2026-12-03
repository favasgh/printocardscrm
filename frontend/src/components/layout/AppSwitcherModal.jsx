import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Briefcase, PhoneCall, Factory, CheckCircle2,
  Truck, PackageCheck, Receipt, BarChart3, Settings,
  Shield, Layers, Palette, FileText, X, MessageSquare,
  Megaphone, LifeBuoy, Zap, Clock, TrendingUp
} from 'lucide-react';

export default function AppSwitcherModal({ isOpen, onClose }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const appCategories = [
    {
      category: 'Sales & CRM',
      apps: [
        { name: 'Leads & CRM', icon: PhoneCall, path: '/leads', color: 'bg-orange-500', desc: 'Inquiries, pipelines & telemarketing' },
        { name: 'Customers 360°', icon: Users, path: '/customers', color: 'bg-blue-500', desc: 'Resellers, corporate & schools' },
        { name: 'Follow-ups & Tasks', icon: CheckCircle2, path: '/followups', color: 'bg-emerald-500', desc: 'Scheduled calls, calendar & tasks' },
        { name: 'Quotations', icon: FileText, path: '/quotations', color: 'bg-amber-500', desc: 'Tier-pricing, GST & PDF quotes' },
        { name: 'Sales Orders', icon: Briefcase, path: '/orders', color: 'bg-indigo-500', desc: 'Confirmed orders & stage handoffs' },
        { name: 'WhatsApp Desk', icon: MessageSquare, path: '/whatsapp', color: 'bg-emerald-600', desc: 'Click-to-WA & background auto dispatch' },
        { name: 'Campaigns & ROI', icon: Megaphone, path: '/campaigns', color: 'bg-rose-500', desc: 'Meta Ads, CPL & Lead capture' },
        { name: 'Support & Tickets', icon: LifeBuoy, path: '/support', color: 'bg-cyan-600', desc: 'Customer complaints, SLA & feedback' }
      ]
    },
    {
      category: 'Manufacturing & Operations',
      apps: [
        { name: 'Design Desk', icon: Palette, path: '/design', color: 'bg-purple-500', desc: 'Artwork proofs & customer approval' },
        { name: 'Production Floor', icon: Factory, path: '/production', color: 'bg-rose-600', desc: 'Job cards, Indigo & RFID encoding' },
        { name: 'Quality Control', icon: CheckCircle2, path: '/qc', color: 'bg-teal-500', desc: 'Quality inspection & rework' },
        { name: 'Dispatch & Logistics', icon: Truck, path: '/dispatch', color: 'bg-indigo-600', desc: 'Packing, courier labels & challans' }
      ]
    },
    {
      category: 'Inventory & Procurement',
      apps: [
        { name: 'Products & Cards', icon: Layers, path: '/inventory', color: 'bg-cyan-500', desc: 'CR80, RFID, Evolis, Zebra, Ribbons' },
        { name: 'Purchase & Vendors', icon: PackageCheck, path: '/purchase', color: 'bg-lime-600', desc: 'Raw materials, POs & GRN' }
      ]
    },
    {
      category: 'Finance, HR & Automation',
      apps: [
        { name: 'GST Billing & Invoices', icon: Receipt, path: '/invoices', color: 'bg-emerald-600', desc: 'Tax invoices, proforma & credit notes' },
        { name: 'Payments & Ledger', icon: Receipt, path: '/accounts', color: 'bg-teal-600', desc: 'Debtor aging, payments & expenses' },
        { name: 'Workflows & Rules', icon: Zap, path: '/workflows', color: 'bg-amber-600', desc: 'Trigger-condition-action engine' },
        { name: 'HR & Attendance', icon: Clock, path: '/hr', color: 'bg-blue-600', desc: 'Daily check-in, leaves & targets' },
        { name: 'Reports & BI Analytics', icon: BarChart3, path: '/reports', color: 'bg-orange-600', desc: 'Custom reports, CSV export & executive BI' }
      ]
    },
    {
      category: 'Organization & Administration',
      apps: [
        { name: '12 Departments', icon: Shield, path: '/departments', color: 'bg-slate-700', desc: 'Management, Sales, Ops, Accounts...' },
        { name: '25 Employees & Org Chart', icon: Users, path: '/employees', color: 'bg-navy-600', desc: 'Hierarchy, profiles & managers' },
        { name: 'Roles & RBAC', icon: Settings, path: '/roles', color: 'bg-slate-800', desc: 'Permission matrix & data scopes' },
        { name: 'Audit Logs', icon: BarChart3, path: '/audit-logs', color: 'bg-rose-700', desc: 'System security & immutable logs' }
      ]
    }
  ];

  const handleSelectApp = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">

        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-printo-orange flex items-center justify-center text-white shadow-md">
              <div className="grid grid-cols-3 gap-1">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 bg-white rounded-full"></div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-lg font-semibold font-heading text-printo-navy dark:text-white flex items-center gap-2">
                Printo Cards and Technologies
              </h2>
              <p className="text-xs text-slate-500">
                Modular enterprise navigation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Categories */}
        <div className="space-y-6">
          {appCategories.map((cat, idx) => (
            <div key={idx}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 px-1">
                {cat.category}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {cat.apps.map((app, appIdx) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={appIdx}
                      onClick={() => handleSelectApp(app.path)}
                      className="flex flex-col items-start p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-printo-orange/40 hover:bg-orange-50/50 dark:hover:bg-slate-800/60 transition group text-left"
                    >
                      <div className={`w-8 h-8 rounded-lg ${app.color} text-white flex items-center justify-center shadow-sm mb-2 group-hover:scale-105 transition`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-xs text-slate-800 dark:text-slate-100 group-hover:text-printo-orange transition">
                        {app.name}
                      </span>
                      <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {app.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
