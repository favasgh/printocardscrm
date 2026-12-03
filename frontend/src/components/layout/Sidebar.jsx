import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, PhoneCall, Users, FileText, Briefcase,
  Palette, Factory, CheckCircle2, Truck, Layers, PackageCheck,
  Receipt, Building2, UserCheck, Shield, History, ChevronLeft,
  ChevronRight, Sparkles, Megaphone, MessageSquare, LifeBuoy,
  Zap, Clock, BarChart3
} from 'lucide-react';

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, hasPermission } = useAuth();
  const location = useLocation();

  const navSections = [
    {
      title: 'CORE',
      items: [
        { label: 'Dashboard', path: '/', icon: LayoutDashboard, module: 'dashboard' },
        { label: 'Reports & BI', path: '/reports', icon: BarChart3, module: 'dashboard' }
      ]
    },
    {
      title: 'SALES & CRM',
      items: [
        { label: 'Leads (CRM)', path: '/leads', icon: PhoneCall, module: 'leads' },
        { label: 'Customers 360°', path: '/customers', icon: Users, module: 'customers' },
        { label: 'Follow-ups & Tasks', path: '/followups', icon: CheckCircle2, module: 'leads' },
        { label: 'Quotations', path: '/quotations', icon: FileText, module: 'quotations' },
        { label: 'Sales Orders', path: '/orders', icon: Briefcase, module: 'orders' },
        { label: 'WhatsApp Desk', path: '/whatsapp', icon: MessageSquare, module: 'whatsapp' },
        { label: 'Campaigns & ROI', path: '/campaigns', icon: Megaphone, module: 'campaigns' },
        { label: 'Support & Tickets', path: '/support', icon: LifeBuoy, module: 'support' }
      ]
    },
    {
      title: 'MANUFACTURING & OPS',
      items: [
        { label: 'Design Desk', path: '/design', icon: Palette, module: 'design' },
        { label: 'Production Floor', path: '/production', icon: Factory, module: 'production' },
        { label: 'Quality Control', path: '/qc', icon: CheckCircle2, module: 'qc' },
        { label: 'Dispatch & Logistics', path: '/dispatch', icon: Truck, module: 'dispatch' }
      ]
    },
    {
      title: 'INVENTORY & STORE',
      items: [
        { label: 'Products & Cards', path: '/inventory', icon: Layers, module: 'inventory' },
        { label: 'Purchase & Vendors', path: '/purchase', icon: PackageCheck, module: 'purchase' }
      ]
    },
    {
      title: 'FINANCE & ACCOUNTS',
      items: [
        { label: 'GST Invoices', path: '/invoices', icon: FileText, module: 'accounts' },
        { label: 'Payments & Ledger', path: '/accounts', icon: Receipt, module: 'accounts' }
      ]
    },
    {
      title: 'ORGANIZATION & HR',
      items: [
        { label: 'Workflows & Rules', path: '/workflows', icon: Zap, module: 'organization' },
        { label: 'HR & Attendance', path: '/hr', icon: Clock, module: 'employees' },
        { label: '12 Departments', path: '/departments', icon: Building2, module: 'departments' },
        { label: 'Employees & Org Chart', path: '/employees', icon: UserCheck, module: 'employees' },
        { label: 'Roles & Permissions', path: '/roles', icon: Shield, module: 'roles' },
        { label: 'Audit Logs', path: '/audit-logs', icon: History, module: 'audit' },
        { label: 'Company Profile', path: '/organization', icon: Sparkles, module: 'organization' }
      ]
    }
  ];

  return (
    <aside
      className={`bg-printo-navy text-slate-300 transition-all duration-300 flex flex-col h-screen sticky top-0 z-40 border-r border-slate-800 ${collapsed ? 'w-20' : 'w-64'
        }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-printo-orange flex items-center justify-center text-white font-semibold text-base shadow-sm shrink-0">
              P
            </div>
            <div className="min-w-0">
              <div className="font-heading font-semibold text-white text-xs tracking-wide truncate">
                Printo Cards and Technologies
              </div>
              <div className="text-[10px] text-slate-400 font-medium tracking-wider truncate">
                ERP-CRM
              </div>
            </div>
          </div>
        )}

        {collapsed && (
          <div className="w-8 h-8 mx-auto rounded-lg bg-printo-orange flex items-center justify-center text-white font-semibold text-base shadow-sm">
            P
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition ${collapsed ? 'mx-auto mt-2' : ''
            }`}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map((sec, secIdx) => {
          // Filter items based on permissions
          const visibleItems = sec.items.filter(item => hasPermission(item.module, 'view'));
          if (visibleItems.length === 0) return null;

          return (
            <div key={secIdx}>
              {!collapsed && (
                <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase px-3 mb-2">
                  {sec.title}
                </div>
              )}
              <div className="space-y-1">
                {visibleItems.map((item, itemIdx) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <NavLink
                      key={itemIdx}
                      to={item.path}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition group ${isActive
                          ? 'bg-printo-orange text-white font-semibold shadow-md shadow-orange-950/20'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                        } ${collapsed ? 'justify-center px-0' : ''}`
                      }
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-printo-orange'}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      {!collapsed && (
        <div className="p-3 m-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-[11px] text-slate-400 shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-medium text-slate-300">System Online</span>
          </div>
          <p className="text-[10px] text-slate-500">Printo Cards and Technologies</p>
        </div>
      )}
    </aside>
  );
}
