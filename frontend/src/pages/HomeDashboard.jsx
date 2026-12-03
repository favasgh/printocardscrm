import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area
} from 'recharts';
import {
  Users, CheckCircle2, PhoneCall, AlertCircle, TrendingUp,
  Building2, Shield, Calendar, ArrowUpRight, Clock, Activity, Sparkles
} from 'lucide-react';

export default function HomeDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('personal'); // 'personal' | 'management'
  const [timeRange, setTimeRange] = useState('Month');
  const [personalData, setPersonalData] = useState(null);
  const [mgmtData, setMgmtData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [personalRes, mgmtRes] = await Promise.all([
        api.get('/dashboard/personal'),
        api.get('/dashboard/management')
      ]);

      if (personalRes.data.success) {
        setPersonalData(personalRes.data);
      }
      if (mgmtRes.data.success) {
        setMgmtData(mgmtRes.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const revenueTrendData = [
    { month: 'Jun', target: 3500000, achieved: 3200000 },
    { month: 'Jul', target: 4000000, achieved: 3900000 },
    { month: 'Aug', target: 4500000, achieved: 4350000 },
    { month: 'Sep', target: 4500000, achieved: 4800000 },
    { month: 'Oct', target: 5000000, achieved: 4650000 },
    { month: 'Nov', target: 5000000, achieved: 5120000 }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
        <span className="ml-3 font-medium text-sm">Loading PRINTO Workspace...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Top Banner & Tab Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white">
              Welcome back, {user?.firstName}!
            </h1>
            <span className="text-xs bg-orange-100 dark:bg-orange-950/40 text-printo-orange font-bold px-2.5 py-0.5 rounded-full">
              {user?.departmentId?.name || 'Printo Team'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {user?.designation} • Printo Cards and Technologies
          </p>
        </div>

        {/* Tab & Filter Switches */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('personal')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'personal'
                ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              My Workspace
            </button>
            <button
              onClick={() => setActiveTab('management')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'management'
                ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Management KPI
            </button>
          </div>

          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 border-none rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
          >
            <option>Today</option>
            <option>This Week</option>
            <option>Month</option>
            <option>Quarter</option>
          </select>
        </div>
      </div>

      {/* TAB 1: PERSONAL WORKSPACE */}
      {activeTab === 'personal' && (
        <div className="space-y-6">
          {/* Quick Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">My Pending Tasks</p>
                <h3 className="text-2xl font-semibold font-heading text-slate-800 dark:text-white mt-1">
                  {personalData?.stats?.myPendingTasks || 4}
                </h3>
                <span className="text-[11px] text-emerald-500 font-bold flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 2 due today
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950/40 text-printo-orange flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Follow-ups Today</p>
                <h3 className="text-2xl font-semibold font-heading text-slate-800 dark:text-white mt-1">
                  {personalData?.stats?.myFollowUpsToday || 6}
                </h3>
                <span className="text-[11px] text-amber-500 font-bold flex items-center gap-1 mt-1">
                  <Clock className="w-3.5 h-3.5" /> 1 overdue
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
                <PhoneCall className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Approvals Pending</p>
                <h3 className="text-2xl font-semibold font-heading text-slate-800 dark:text-white mt-1">
                  {personalData?.stats?.myApprovalsPending || 2}
                </h3>
                <span className="text-[11px] text-slate-400 font-semibold mt-1">
                  Discounts & PO signoffs
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Monthly Target</p>
                <h3 className="text-2xl font-semibold font-heading text-slate-800 dark:text-white mt-1">
                  {personalData?.stats?.myMonthlyAchievementPct || 78}%
                </h3>
                <span className="text-[11px] text-printo-orange font-bold flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3.5 h-3.5" /> On track for incentive
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* Action Center & Recent Personal Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Quick Actions Panel */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-printo-orange" />
                Quick Action Launcher
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => window.location.href = '/leads'}
                  className="w-full p-3 rounded-xl bg-orange-50 dark:bg-slate-800 text-printo-orange hover:bg-orange-100 dark:hover:bg-slate-700 font-bold text-xs flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    <PhoneCall className="w-4 h-4" /> Log New Lead / Call
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => window.location.href = '/quotations'}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-xs flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Create Quotation (PDF)
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => window.location.href = '/departments'}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-xs flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> 12 Operating Departments
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => window.location.href = '/employees'}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-xs flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-4 h-4" /> 25 Employees Directory & Org Chart
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* My Recent Activity Timeline */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-printo-orange" />
                My Recent Audit & Activity Timeline
              </h3>

              <div className="space-y-4">
                {personalData?.recentActivities?.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">No recent actions logged today.</p>
                ) : (
                  personalData?.recentActivities?.map((act, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs">
                      <div className="w-2 h-2 rounded-full bg-printo-orange mt-1.5 shrink-0"></div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-700 dark:text-slate-200">
                          [{act.action}] {act.module.toUpperCase()} - {act.recordName || act.details}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {act.details} • {new Date(act.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: MANAGEMENT KPI DASHBOARD */}
      {activeTab === 'management' && (
        <div className="space-y-6">
          {/* Executive Company KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs font-semibold text-slate-400 uppercase">Monthly Sales Target</p>
              <h3 className="text-2xl font-semibold font-heading text-slate-800 dark:text-white mt-1">
                ₹38.4L <span className="text-xs font-normal text-slate-400">/ ₹50L</span>
              </h3>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                <div className="bg-printo-orange h-full rounded-full" style={{ width: '76.8%' }}></div>
              </div>
              <span className="text-[11px] text-emerald-500 font-bold mt-2 block">
                76.8% achieved (Kozhikode & GCC)
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs font-semibold text-slate-400 uppercase">Active Workforce</p>
              <h3 className="text-2xl font-semibold font-heading text-slate-800 dark:text-white mt-1">
                {mgmtData?.companyKpis?.activeEmployees || 25} Employees
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Across 12 Operating Departments
              </p>
              <span className="text-[11px] text-printo-orange font-bold mt-2 block">
                100% staff attendance today
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs font-semibold text-slate-400 uppercase">On-Time Dispatch Rate</p>
              <h3 className="text-2xl font-semibold font-heading text-slate-800 dark:text-white mt-1">
                96.2%
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                DTDC, ST Courier, Kerala Roadways
              </p>
              <span className="text-[11px] text-emerald-500 font-bold mt-2 block">
                Average turnaround: 2.1 days
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs font-medium text-slate-400 uppercase">Quality Control Score</p>
              <h3 className="text-2xl font-semibold font-heading text-slate-800 dark:text-white mt-1">
                99.1%
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Defect rate &lt; 0.9% across RFID/Cards
              </p>
              <span className="text-[11px] text-printo-lime-dark font-medium mt-2 block">
                QC Sign-off passed
              </span>
            </div>

          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Department-wise Employee Distribution */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="font-heading font-semibold text-base text-slate-800 dark:text-white mb-2">
                12 Departments - Staff Headcount Distribution
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Total 25 verified staff seeded across all operations
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mgmtData?.departmentDistribution || []}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                    <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1A1A2E', color: '#fff', borderRadius: '8px', border: 'none' }}
                      formatter={(val, name, props) => [`${val} staff`, props.payload.name]}
                    />
                    <Bar dataKey="count" fill="#F26622" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Revenue Trend */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="font-heading font-semibold text-base text-slate-800 dark:text-white mb-2">
                Revenue Trend vs Target (Last 6 Months)
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                PVC Blank Cards, RFID, Ribbons & Printers
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueTrendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 100000}L`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1A1A2E', color: '#fff', borderRadius: '8px', border: 'none' }}
                      formatter={(v) => [`₹${(v / 100000).toFixed(1)} Lakhs`]}
                    />
                    <Area type="monotone" dataKey="target" stroke="#CBDB3A" fill="#CBDB3A" fillOpacity={0.1} name="Target" />
                    <Area type="monotone" dataKey="achieved" stroke="#F26622" fill="#F26622" fillOpacity={0.2} name="Achieved" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* System Audit Log Live Stream */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
                  Live System Audit Trail & Security Stream
                </h3>
                <p className="text-xs text-slate-400">
                  Every employee action, status transition & login recorded
                </p>
              </div>
              <button
                onClick={() => window.location.href = '/audit-logs'}
                className="text-xs font-bold text-printo-orange hover:underline flex items-center gap-1"
              >
                View Complete Log <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                    <th className="py-2.5 px-3">Actor</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">Module</th>
                    <th className="py-2.5 px-3">Record / Details</th>
                    <th className="py-2.5 px-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {mgmtData?.recentSystemAudits?.map((log, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-200">
                        {log.userName} ({log.userRole})
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 uppercase text-slate-500 font-medium">
                        {log.module}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                        {log.recordName || log.details}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
