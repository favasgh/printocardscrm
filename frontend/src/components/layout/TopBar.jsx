import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import {
  Search, Bell, Sun, Moon, Globe, Building2,
  ChevronDown, LogOut, User, ShieldCheck, Sparkles, Check,
  Plus, PhoneCall, FileText, Briefcase, CheckCircle2, MessageSquare, LifeBuoy
} from 'lucide-react';

export default function TopBar({ onOpenAppSwitcher, onOpenCommandPalette, onOpenNotifications }) {
  const navigate = useNavigate();
  const { user, logout, switchDemoRole, language, setLanguage, theme, toggleTheme } = useAuth();
  const { unreadCount } = useSocket();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);

  const demoAccounts = [
    { name: 'Favas Rahman', role: 'Super Admin', dept: 'Management', email: 'favas@printocards.com' },
    { name: 'Arun Kumar', role: 'Dept Head', dept: 'Sales', email: 'arun.sales@printocards.com' },
    { name: 'Anjali Menon', role: 'Team Lead', dept: 'Telemarketing', email: 'anjali.tele@printocards.com' },
    { name: 'Suresh Babu', role: 'Dept Head', dept: 'Production', email: 'suresh.prod@printocards.com' },
    { name: 'Kavitha M', role: 'Dept Head', dept: 'Accounts', email: 'kavitha.accounts@printocards.com' },
    { name: 'Harikrishnan K', role: 'Dept Head', dept: 'Quality Control', email: 'hari.qc@printocards.com' },
    { name: 'Nidheesh TP', role: 'Dept Head', dept: 'Dispatch', email: 'nidheesh.dispatch@printocards.com' }
  ];

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between sticky top-0 z-30 select-none">

      {/* Left: App Switcher & Global Search */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenAppSwitcher}
          title="App Switcher (Zoho / Odoo style)"
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-printo-orange hover:bg-orange-50 dark:hover:bg-slate-800 rounded-xl transition flex items-center justify-center border border-slate-200 dark:border-slate-800"
        >
          <div className="grid grid-cols-3 gap-0.5 w-4 h-4">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="w-1 h-1 bg-current rounded-sm"></div>
            ))}
          </div>
        </button>

        {/* Global Search Bar */}
        <button
          onClick={onOpenCommandPalette}
          className="hidden sm:flex items-center gap-3 px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl text-xs font-medium border border-transparent transition w-64 md:w-80 justify-between"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-printo-orange" />
            <span>Search apps, records, leads...</span>
          </span>
          <kbd className="px-1.5 py-0.5 text-[10px] bg-white dark:bg-slate-700 text-slate-500 rounded border border-slate-200 dark:border-slate-600 font-mono">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Right: Actions, Demo Role Switcher, Profile */}
      <div className="flex items-center gap-2">

        {/* Quick Create (+) Dropdown (Zoho / Odoo style) */}
        <div className="relative">
          <button
            onClick={() => setQuickCreateOpen(!quickCreateOpen)}
            className="w-8 h-8 rounded-xl bg-printo-orange hover:bg-orange-600 text-white flex items-center justify-center font-semibold shadow-sm transition"
            title="Quick Create Record"
          >
            <Plus className="w-4 h-4" />
          </button>

          {quickCreateOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-fade-in">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                Quick Create
              </div>
              {[
                { label: 'New CRM Lead', path: '/leads', icon: PhoneCall },
                { label: 'New Quotation', path: '/quotations', icon: FileText },
                { label: 'New Sales Order', path: '/orders', icon: Briefcase },
                { label: 'Follow-up / Task', path: '/followups', icon: CheckCircle2 },
                { label: 'WhatsApp Message', path: '/whatsapp', icon: MessageSquare },
                { label: 'Support Ticket', path: '/support', icon: LifeBuoy }
              ].map((item, idx) => {
                const ItemIcon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      navigate(item.path);
                      setQuickCreateOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-800 hover:text-printo-orange flex items-center gap-2.5 transition"
                  >
                    <ItemIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Instant Role Switcher for Testing (Zoho / Odoo feature) */}
        <div className="relative">
          <button
            onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-orange-50 dark:bg-orange-950/30 text-printo-orange hover:bg-orange-100 rounded-xl text-xs font-bold border border-printo-orange/20 transition"
            title="Switch User Role for instant RBAC testing"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Switch Role:</span>
            <span className="underline">{user?.roleId?.name || 'Role'}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {roleSwitcherOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50">
              <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Instant RBAC Demo Switcher
              </div>
              {demoAccounts.map((acc, idx) => (
                <button
                  key={idx}
                  onClick={async () => {
                    await switchDemoRole(acc.email);
                    setRoleSwitcherOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-orange-50 dark:hover:bg-slate-800 transition ${user?.email === acc.email ? 'bg-orange-50/70 font-bold text-printo-orange' : 'text-slate-700 dark:text-slate-200'
                    }`}
                >
                  <div>
                    <div className="font-semibold">{acc.name}</div>
                    <div className="text-[10px] text-slate-400">{acc.role} • {acc.dept}</div>
                  </div>
                  {user?.email === acc.email && <Check className="w-4 h-4 text-printo-orange" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition border border-slate-200 dark:border-slate-800"
          title="Toggle Dark / Light Mode"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Notification Bell */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition border border-slate-200 dark:border-slate-800"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-printo-orange rounded-full animate-pulse"></span>
          )}
        </button>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2.5 p-1 pl-2 pr-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 transition"
          >
            <div className="w-7 h-7 rounded-lg bg-printo-navy text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
              {user?.firstName?.charAt(0) || 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                {user?.fullName || 'User'}
              </div>
              <div className="text-[10px] text-slate-400 leading-tight">
                {user?.designation || user?.roleId?.name || 'Staff'}
              </div>
            </div>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-fade-in">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-800 dark:text-white">{user?.fullName}</p>
                <p className="text-[11px] text-slate-400">{user?.email}</p>
                <span className="inline-block mt-1 text-[10px] font-semibold bg-orange-100 dark:bg-orange-950/40 text-printo-orange px-2 py-0.5 rounded-full">
                  {user?.roleId?.name} • {user?.departmentId?.name}
                </span>
              </div>
              <button
                onClick={logout}
                className="w-full px-4 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center gap-2 font-medium transition"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
