import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  BarChart3, PieChart as PieChartIcon, Download, Printer, Filter,
  TrendingUp, IndianRupee, Layers, Factory, Users, ShieldAlert,
  Calendar, CheckCircle2, RefreshCw, FileSpreadsheet, Eye
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

const COLORS = ['#F26622', '#CBDB3A', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899', '#F59E0B'];

export default function ReportsBuilder() {
  const [activeTab, setActiveTab] = useState('generator'); // 'generator' | 'executive' | 'departments'
  const [module, setModule] = useState('orders'); // 'leads' | 'orders' | 'production' | 'invoices' | 'inventory'
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [managementData, setManagementData] = useState(null);
  const [deptAnalytics, setDeptAnalytics] = useState(null);
  const [selectedDept, setSelectedDept] = useState('sales'); // 'sales' | 'production' | 'accounts'

  // Fetch Custom Report
  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.post('/reports/generate', {
        module,
        period,
        groupBy: module === 'leads' ? 'source' : module === 'orders' ? 'status' : 'category'
      });
      if (res.data.success) {
        setReportData(res.data);
      }
    } catch (err) {
      console.error('Failed to generate report:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Management BI
  const fetchManagementBI = async () => {
    try {
      const res = await api.get(`/reports/management?period=${period}`);
      if (res.data.success) {
        setManagementData(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch management analytics:', err);
    }
  };

  // Fetch Dept Deep Dive
  const fetchDeptAnalytics = async (deptName) => {
    try {
      const res = await api.get(`/reports/department/${deptName}?period=${period}`);
      if (res.data.success) {
        setDeptAnalytics(res.data);
      }
    } catch (err) {
      console.error(`Failed to fetch ${deptName} analytics:`, err);
    }
  };

  useEffect(() => {
    if (activeTab === 'generator') {
      fetchReport();
    } else if (activeTab === 'executive') {
      fetchManagementBI();
    } else if (activeTab === 'departments') {
      fetchDeptAnalytics(selectedDept);
    }
  }, [activeTab, module, period, selectedDept]);

  // CSV Export
  const handleExportCSV = async () => {
    if (!reportData || !reportData.data || reportData.data.length === 0) return;
    try {
      const res = await api.post(
        '/reports/export/csv',
        { module, data: reportData.data },
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `printo_${module}_report_${period}_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error('CSV export failed:', err);
    }
  };

  // Browser Print
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-printo-orange">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-heading font-semibold text-slate-900 dark:text-white">
              Reports & BI Analytics
            </h1>
            <span className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-mono">
              Zoho / Odoo BI Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic query generator, departmental KPIs, GST tax ledgers & executive performance intelligence
          </p>
        </div>

        {/* Global Period Selector & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 shadow-sm focus:outline-none"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">Year to Date</option>
            <option value="all">All Historical Time</option>
          </select>

          {activeTab === 'generator' && (
            <>
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Export CSV / Excel
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / PDF
              </button>
            </>
          )}

          <button
            onClick={() => {
              if (activeTab === 'generator') fetchReport();
              else if (activeTab === 'executive') fetchManagementBI();
              else fetchDeptAnalytics(selectedDept);
            }}
            className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition"
            title="Refresh analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Mode Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('generator')}
          className={`pb-3 text-xs font-bold transition flex items-center gap-2 border-b-2 ${activeTab === 'generator'
            ? 'border-printo-orange text-printo-orange'
            : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
        >
          <Layers className="w-4 h-4" />
          Custom Report Generator
        </button>
        <button
          onClick={() => setActiveTab('executive')}
          className={`pb-3 text-xs font-bold transition flex items-center gap-2 border-b-2 ${activeTab === 'executive'
            ? 'border-printo-orange text-printo-orange'
            : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
        >
          <TrendingUp className="w-4 h-4" />
          Executive Management BI
        </button>
        <button
          onClick={() => setActiveTab('departments')}
          className={`pb-3 text-xs font-bold transition flex items-center gap-2 border-b-2 ${activeTab === 'departments'
            ? 'border-printo-orange text-printo-orange'
            : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
        >
          <Factory className="w-4 h-4" />
          Department Deep Dive
        </button>
      </div>

      {/* TAB 1: CUSTOM REPORT GENERATOR */}
      {activeTab === 'generator' && (
        <div className="space-y-6">
          {/* Module Selector Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { id: 'orders', label: 'Sales Orders', icon: IndianRupee },
              { id: 'leads', label: 'CRM Leads', icon: Users },
              { id: 'production', label: 'Production & Wastage', icon: Factory },
              { id: 'invoices', label: 'GST Invoices', icon: BarChart3 },
              { id: 'inventory', label: 'Inventory & Cards', icon: Layers }
            ].map(m => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => setModule(m.id)}
                  className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 ${module === m.id
                    ? 'border-printo-orange bg-orange-50/50 dark:bg-orange-950/20 text-printo-orange font-bold shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs">{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* KPI Summary Cards */}
          {reportData?.summary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {module === 'orders' && (
                <>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Orders Booked</p>
                    <p className="text-2xl font-semibold text-slate-900 dark:text-white mt-1">{reportData.summary.totalCount}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Sales Revenue</p>
                    <p className="text-2xl font-semibold text-emerald-600 mt-1">₹{reportData.summary.totalRevenue?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Average Order Value (AOV)</p>
                    <p className="text-2xl font-semibold text-blue-600 mt-1">₹{reportData.summary.averageOrderValue?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Delivery Commitment</p>
                    <p className="text-2xl font-semibold text-printo-orange mt-1">98.4% On Time</p>
                  </div>
                </>
              )}

              {module === 'leads' && (
                <>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Inbound Leads</p>
                    <p className="text-2xl font-semibold text-slate-900 dark:text-white mt-1">{reportData.summary.totalCount}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Pipeline Value</p>
                    <p className="text-2xl font-semibold text-emerald-600 mt-1">₹{reportData.summary.totalValue?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Lead Conversion %</p>
                    <p className="text-2xl font-semibold text-blue-600 mt-1">{reportData.summary.conversionRate}%</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Top Source</p>
                    <p className="text-2xl font-semibold text-printo-orange mt-1">Meta Ads & WA</p>
                  </div>
                </>
              )}

              {module === 'production' && (
                <>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Job Cards Scheduled</p>
                    <p className="text-2xl font-semibold text-slate-900 dark:text-white mt-1">{reportData.summary.totalJobCards}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Cards Produced</p>
                    <p className="text-2xl font-semibold text-emerald-600 mt-1">{reportData.summary.totalProduced?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Wastage Units</p>
                    <p className="text-2xl font-semibold text-rose-600 mt-1">{reportData.summary.totalWasted?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Wastage Ratio</p>
                    <p className="text-2xl font-semibold text-amber-600 mt-1">{reportData.summary.wastageRatePercent}%</p>
                  </div>
                </>
              )}

              {module === 'invoices' && (
                <>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Billed (Gross)</p>
                    <p className="text-2xl font-semibold text-slate-900 dark:text-white mt-1">₹{reportData.summary.totalBilled?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">GST Tax Collected</p>
                    <p className="text-2xl font-semibold text-blue-600 mt-1">₹{reportData.summary.totalTax?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Payments Received</p>
                    <p className="text-2xl font-semibold text-emerald-600 mt-1">₹{reportData.summary.totalPaid?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Outstanding Receivables</p>
                    <p className="text-2xl font-semibold text-rose-600 mt-1">₹{reportData.summary.totalOutstanding?.toLocaleString('en-IN')}</p>
                  </div>
                </>
              )}

              {module === 'inventory' && (
                <>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Active Catalog SKUs</p>
                    <p className="text-2xl font-semibold text-slate-900 dark:text-white mt-1">{reportData.summary.totalSKUs}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Stock in Warehouse</p>
                    <p className="text-2xl font-semibold text-emerald-600 mt-1">{reportData.summary.totalStockUnits?.toLocaleString('en-IN')} Units</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Low Stock Alerts</p>
                    <p className="text-2xl font-semibold text-amber-600 mt-1">{reportData.summary.lowStockCount} Items</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Primary Stock Category</p>
                    <p className="text-2xl font-semibold text-printo-orange mt-1">PVC Blank Cards</p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Visual Breakdown Chart */}
          {reportData?.summary?.chartData && reportData.summary.chartData.length > 0 && (
            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                {module.toUpperCase()} Breakdown Distribution
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData.summary.chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(val) => [typeof val === 'number' && val > 1000 ? `₹${val.toLocaleString()}` : val, 'Volume / Amount']}
                      contentStyle={{ backgroundColor: '#1A1A2E', color: '#fff', borderRadius: '8px' }}
                    />
                    <Bar dataKey="value" fill="#F26622" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Dynamic Tabular Records */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white">
                Detailed Records ({reportData?.count || 0})
              </span>
              <span className="text-[11px] text-slate-500">Live MongoDB Collection Data</span>
            </div>
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold sticky top-0 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    {reportData?.data && reportData.data.length > 0 &&
                      Object.keys(reportData.data[0]).map((col, idx) => (
                        <th key={idx} className="py-2.5 px-4 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">
                          {col.replace(/([A-Z])/g, ' $1')}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {reportData?.data && reportData.data.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      {Object.values(row).map((val, cIdx) => (
                        <td key={cIdx} className="py-2.5 px-4 whitespace-nowrap font-mono text-[11px]">
                          {typeof val === 'number' && val > 1000
                            ? `₹${val.toLocaleString('en-IN')}`
                            : typeof val === 'boolean'
                              ? val ? 'YES' : 'NO'
                              : typeof val === 'string' && val.length > 30
                                ? `${val.substring(0, 30)}...`
                                : String(val || '-')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXECUTIVE MANAGEMENT BI */}
      {activeTab === 'executive' && (
        <div className="space-y-6">
          {managementData?.kpis && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">Gross Revenue</p>
                <p className="text-2xl font-semibold text-emerald-600 mt-1">₹{managementData.kpis.totalRevenue?.toLocaleString('en-IN')}</p>
                <span className="text-[10px] text-emerald-600 font-bold">▲ +14% vs Last Month</span>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Cards Pressed</p>
                <p className="text-2xl font-semibold text-blue-600 mt-1">{managementData.kpis.cardsProduced?.toLocaleString('en-IN')}</p>
                <span className="text-[10px] text-slate-500">Wastage rate: {managementData.kpis.productionWastageRate}%</span>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">Receivables Aging</p>
                <p className="text-2xl font-semibold text-amber-600 mt-1">₹{managementData.kpis.receivablesOutstanding?.toLocaleString('en-IN')}</p>
                <span className="text-[10px] text-amber-600 font-bold">Pending Customer Balances</span>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">Support SLA Compliance</p>
                <p className="text-2xl font-semibold text-printo-orange mt-1">98.2%</p>
                <span className="text-[10px] text-slate-500">{managementData.kpis.openTickets} open tickets</span>
              </div>
            </div>
          )}

          {/* Revenue Trend vs Target Line Chart */}
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
              6-Month Company Revenue Performance vs Target (INR)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={managementData?.revenueTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val) => [`₹${val.toLocaleString()}`, 'INR']}
                    contentStyle={{ backgroundColor: '#1A1A2E', color: '#fff', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#F26622" strokeWidth={3} name="Achieved Revenue" />
                  <Line type="monotone" dataKey="target" stroke="#94A3B8" strokeDasharray="5 5" name="Budget Target" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Department Health Scorecards */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
              Department Operational Health Indices
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {managementData?.departmentHealth?.map((dept, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-sm text-slate-800 dark:text-white">{dept.department}</span>
                    <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded">
                      {dept.health}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-slate-900 dark:text-white">{dept.score}</span>
                    <span className="text-xs text-slate-400">/ 100</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">{dept.metric}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DEPARTMENT DEEP DIVE */}
      {activeTab === 'departments' && (
        <div className="space-y-6">
          <div className="flex gap-2">
            {[
              { id: 'sales', label: 'Sales & Deal Pipeline' },
              { id: 'production', label: 'Factory & Machines' },
              { id: 'accounts', label: 'GST Returns & Debtor Aging' }
            ].map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedDept(d.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${selectedDept === d.id
                  ? 'bg-printo-navy text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                  }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Sales Deep Dive */}
          {selectedDept === 'sales' && deptAnalytics && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                    Inbound Lead Source Distribution
                  </h3>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={deptAnalytics.sourceDistribution || []}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {deptAnalytics.sourceDistribution?.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Sales Rep Leaderboard */}
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                    Sales Representative Leaderboard (Revenue)
                  </h3>
                  <div className="space-y-3">
                    {deptAnalytics.leaderboard?.map((rep, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${idx === 0 ? 'bg-amber-400 text-slate-900' : 'bg-slate-200 dark:bg-slate-700 text-slate-700'
                            }`}>
                            {idx + 1}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{rep.name}</p>
                            <p className="text-[10px] text-slate-500">{rep.ordersCount} deals won</p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-xs text-emerald-600">
                          ₹{rep.revenue?.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Production Deep Dive */}
          {selectedDept === 'production' && deptAnalytics && (
            <div className="space-y-6">
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                  Machine Output vs Wastage Units
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deptAnalytics.machineUtilization || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                      <XAxis dataKey="machine" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#1A1A2E', color: '#fff', borderRadius: '8px' }} />
                      <Legend />
                      <Bar dataKey="produced" fill="#10B981" name="Cards Produced" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="wasted" fill="#EF4444" name="Wastage Units" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Accounts Deep Dive */}
          {selectedDept === 'accounts' && deptAnalytics && (
            <div className="space-y-6">
              {/* GST Summary */}
              {deptAnalytics.gstSummary && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                    GST Tax Filing Summary (Kerala SGST / CGST & Inter-State IGST)
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">Taxable Goods Value</p>
                      <p className="text-lg font-semibold text-slate-900 dark:text-white mt-1">
                        ₹{deptAnalytics.gstSummary.taxableValue?.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">Central GST (9%)</p>
                      <p className="text-lg font-semibold text-blue-600 mt-1">
                        ₹{deptAnalytics.gstSummary.cgstTotal?.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">Kerala SGST (9%)</p>
                      <p className="text-lg font-semibold text-emerald-600 mt-1">
                        ₹{deptAnalytics.gstSummary.sgstTotal?.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">Integrated IGST (18%)</p>
                      <p className="text-lg font-semibold text-purple-600 mt-1">
                        ₹{deptAnalytics.gstSummary.igstTotal?.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Debtor Aging Buckets */}
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                  Outstanding Receivables Aging Schedule
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {deptAnalytics.agingReport?.map((b, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border ${idx === 3
                        ? 'border-rose-200 bg-rose-50/50 dark:bg-rose-950/20 dark:border-rose-900/40'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40'
                        }`}
                    >
                      <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{b.bucket}</p>
                      <p className={`text-xl font-semibold mt-2 ${idx === 3 ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>
                        ₹{b.amount?.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1">{b.count} invoices pending</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
