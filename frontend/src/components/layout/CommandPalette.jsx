import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, ArrowRight, PhoneCall, Users, FileText, Factory,
  Shield, Settings, Truck, Palette, CheckCircle2, Layers,
  PackageCheck, Receipt, Megaphone, MessageSquare, LifeBuoy,
  Zap, Clock, BarChart3
} from 'lucide-react';

export default function CommandPalette({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const quickItems = [
    { title: 'Dashboard Home & Targets', category: 'Navigation', path: '/', icon: Shield },
    { title: 'Leads & Telemarketing CRM', category: 'CRM', path: '/leads', icon: PhoneCall },
    { title: 'Customers 360° Directory', category: 'CRM', path: '/customers', icon: Users },
    { title: 'Follow-ups, Tasks & Calendar', category: 'CRM', path: '/followups', icon: CheckCircle2 },
    { title: 'Quotations & Slab Pricing', category: 'Sales', path: '/quotations', icon: FileText },
    { title: 'Confirmed Sales Orders', category: 'Sales', path: '/orders', icon: FileText },
    { title: 'WhatsApp Desk & Auto Queue', category: 'Communication', path: '/whatsapp', icon: MessageSquare },
    { title: 'Campaigns, Meta Ads & ROI', category: 'Marketing', path: '/campaigns', icon: Megaphone },
    { title: 'Customer Support & Helpdesk', category: 'Support', path: '/support', icon: LifeBuoy },
    { title: 'Design Desk & Artwork Proofs', category: 'Operations', path: '/design', icon: Palette },
    { title: 'Production Floor & Job Cards', category: 'Operations', path: '/production', icon: Factory },
    { title: 'Quality Control', category: 'Operations', path: '/qc', icon: CheckCircle2 },
    { title: 'Dispatch & Courier Challans', category: 'Logistics', path: '/dispatch', icon: Truck },
    { title: 'Products, Cards & Printers', category: 'Inventory', path: '/inventory', icon: Layers },
    { title: 'Purchase Orders & Vendors', category: 'Procurement', path: '/purchase', icon: PackageCheck },
    { title: 'GST Invoices (CGST/SGST/IGST)', category: 'Accounts', path: '/invoices', icon: Receipt },
    { title: 'Payments, Ledgers & Aging', category: 'Accounts', path: '/accounts', icon: Receipt },
    { title: 'Workflows & Automation Rules', category: 'Automation', path: '/workflows', icon: Zap },
    { title: 'HR, Attendance & Leaves', category: 'HR', path: '/hr', icon: Clock },
    { title: 'Custom Reports & BI Analytics', category: 'Analytics', path: '/reports', icon: BarChart3 },
    { title: '12 Operating Departments', category: 'Organization', path: '/departments', icon: Shield },
    { title: '25 Employees Directory & Org Chart', category: 'Organization', path: '/employees', icon: Users },
    { title: 'Roles & Permission Matrix', category: 'Security & RBAC', path: '/roles', icon: Settings },
    { title: 'System Security Audit Logs', category: 'Security', path: '/audit-logs', icon: Settings },
    { title: 'Printo Cards and Technologies Profile', category: 'Company Profile', path: '/organization', icon: Shield }
  ];

  const filtered = query.trim() === ''
    ? quickItems
    : quickItems.filter(item =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
    );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        onClose ? onClose() : null;
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">

        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-printo-orange mr-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps, departments, employees, settings... (Esc to close)"
            className="w-full bg-transparent text-slate-800 dark:text-white outline-none text-base placeholder-slate-400 font-medium"
            autoFocus
          />
          <span className="text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-1 rounded">
            ESC
          </span>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              No matching records or actions found for "{query}"
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(item.path)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center group-hover:bg-orange-100 dark:group-hover:bg-orange-950/40 group-hover:text-printo-orange transition">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-printo-orange transition">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {item.category}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-printo-orange group-hover:translate-x-1 transition" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Tip: Use <kbd className="px-1 bg-white dark:bg-slate-700 rounded border">Ctrl</kbd> + <kbd className="px-1 bg-white dark:bg-slate-700 rounded border">K</kbd> anywhere</span>
          <span>Printo Cards and Technologies</span>
        </div>

      </div>
    </div>
  );
}
