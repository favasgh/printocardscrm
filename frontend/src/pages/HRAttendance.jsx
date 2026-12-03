import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Calendar, Search, Plus, Filter, CheckCircle2, Clock,
  Trophy, AlertTriangle, UserCheck, ShieldCheck, Play, LogOut, ArrowRight
} from 'lucide-react';

export default function HRAttendance() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('ATTENDANCE'); // ATTENDANCE, LEAVES, TARGETS
  const [attendance, setAttendance] = useState([]);
  const [attSummary, setAttSummary] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [targets, setTargets] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  // Leave Modal
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [daysCount, setDaysCount] = useState(1);
  const [leaveReason, setLeaveReason] = useState('');

  // Target Modal
  const [targetModalOpen, setTargetModalOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [targetEmpId, setTargetEmpId] = useState('');
  const [targetType, setTargetType] = useState('SALES_REVENUE');
  const [targetVal, setTargetVal] = useState(500000);
  const [targetUnit, setTargetUnit] = useState('₹');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [attRes, lRes, tRes, empRes] = await Promise.all([
        api.get('/hr/attendance'),
        api.get('/hr/leaves'),
        api.get('/hr/targets'),
        api.get('/employees')
      ]);

      if (attRes.data.success) {
        setAttendance(attRes.data.attendance || []);
        setAttSummary(attRes.data.summary);
      }
      if (lRes.data.success) setLeaves(lRes.data.leaveRequests || []);
      if (tRes.data.success) {
        setTargets(tRes.data.targets || []);
        setLeaderboard(tRes.data.leaderboard || []);
      }
      if (empRes.data.success) {
        setEmployees(empRes.data.employees || []);
        if (empRes.data.employees.length > 0) setTargetEmpId(empRes.data.employees[0]._id);
      }
    } catch (err) {
      console.error('Failed to load HR data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      const res = await api.post('/hr/attendance/check-in');
      if (res.data.success) {
        alert('Check-in recorded successfully!');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      const res = await api.post('/hr/attendance/check-out');
      if (res.data.success) {
        alert('Check-out recorded successfully!');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    }
  };

  const handleCreateLeave = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate || !leaveReason) return;

    try {
      const res = await api.post('/hr/leaves', {
        leaveType,
        startDate,
        endDate,
        daysCount: Number(daysCount),
        reason: leaveReason
      });

      if (res.data.success) {
        setLeaveModalOpen(false);
        setLeaveReason('');
        fetchData();
        alert('Leave application submitted for Department Head approval!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to apply leave');
    }
  };

  const handleCreateTarget = async (e) => {
    e.preventDefault();
    if (!targetEmpId || !targetVal) return;

    try {
      const res = await api.post('/hr/targets', {
        employeeId: targetEmpId,
        targetType,
        targetValue: Number(targetVal),
        unit: targetUnit
      });

      if (res.data.success) {
        setTargetModalOpen(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create target');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-semibold text-printo-navy dark:text-white">
              HR, Attendance & Performance
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400">
              Human Resources
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Daily shift check-in/out, leave approvals, public holidays, and sales/production monthly target leaderboards.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
            <button
              onClick={() => setActiveTab('ATTENDANCE')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'ATTENDANCE'
                ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Daily Attendance
            </button>
            <button
              onClick={() => setActiveTab('LEAVES')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'LEAVES'
                ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Leaves ({leaves.filter(l => l.status === 'PENDING').length} Pending)
            </button>
            <button
              onClick={() => setActiveTab('TARGETS')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'TARGETS'
                ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Leaderboard & Targets
            </button>
          </div>

          {activeTab === 'ATTENDANCE' && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleCheckIn}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
              >
                <Play size={13} />
                <span>Check-In</span>
              </button>
              <button
                onClick={handleCheckOut}
                className="px-3.5 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
              >
                <LogOut size={13} />
                <span>Check-Out</span>
              </button>
            </div>
          )}

          {activeTab === 'LEAVES' && (
            <button
              onClick={() => setLeaveModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-orange-500/20"
            >
              <Plus size={14} />
              <span>Apply Leave</span>
            </button>
          )}

          {activeTab === 'TARGETS' && (
            <button
              onClick={() => setTargetModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-printo-navy hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Assign Target</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading HR desk...</p>
        </div>
      ) : activeTab === 'ATTENDANCE' ? (
        <div className="space-y-4">
          {attSummary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Present Today</span>
                <p className="text-2xl font-semibold text-emerald-600 mt-1">{attSummary.presentCount}</p>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Late Arrivals</span>
                <p className="text-2xl font-semibold text-amber-600 mt-1">{attSummary.lateCount}</p>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Total Check-ins Logged</span>
                <p className="text-2xl font-semibold text-slate-800 dark:text-white mt-1">{attSummary.totalLogged}</p>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Shift Window</span>
                <p className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 mt-2">
                  09:30 AM - 06:00 PM IST
                </p>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-3 px-4 font-bold">Emp ID</th>
                    <th className="py-3 px-4 font-bold">Employee Name</th>
                    <th className="py-3 px-4 font-bold">Check-In</th>
                    <th className="py-3 px-4 font-bold">Check-Out</th>
                    <th className="py-3 px-4 font-bold text-right">Work Hours</th>
                    <th className="py-3 px-4 font-bold text-center">Status</th>
                    <th className="py-3 px-4 font-bold">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                  {attendance.map((att) => (
                    <tr key={att._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                        {att.employeeId?.employeeId || 'PCT-001'}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-white">
                        {att.employeeId?.firstName} {att.employeeId?.lastName}
                        <div className="text-[11px] text-slate-400 font-normal">{att.employeeId?.designation}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        {new Date(att.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        {att.checkOutTime ? new Date(att.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold">
                        {att.workHours} hrs
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${att.status === 'PRESENT'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                            }`}
                        >
                          {att.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {att.notes || 'Normal'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'LEAVES' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
              Employee Leave Applications
            </h3>
            <span className="text-xs text-slate-400">
              {leaves.length} Applications Total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Leave #</th>
                  <th className="py-3 px-4 font-bold">Employee</th>
                  <th className="py-3 px-4 font-bold">Leave Type</th>
                  <th className="py-3 px-4 font-bold">Duration</th>
                  <th className="py-3 px-4 font-bold">Reason</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                  <th className="py-3 px-4 font-bold">Approval Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {leaves.map((l) => (
                  <tr key={l._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                      {l.requestNumber}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-white">
                      {l.employeeId?.firstName} {l.employeeId?.lastName}
                      <div className="text-[11px] text-slate-400 font-normal">{l.employeeId?.designation}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {l.leaveType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      {l.daysCount} days ({new Date(l.startDate).toLocaleDateString()} to {new Date(l.endDate).toLocaleDateString()})
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {l.reason}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${l.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                          : l.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                          }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {l.approvalComments || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Leaderboard Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {leaderboard.slice(0, 3).map((item, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-semibold text-lg ${idx === 0
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                    : idx === 1
                      ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      : 'bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-400'
                    }`}
                >
                  <Trophy size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">
                    Rank #{item.rank} Top Performer
                  </span>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white">
                    {item.employeeName}
                  </h4>
                  <p className="text-xs text-slate-500 font-mono">
                    {item.percentage}% ({item.achievedValue?.toLocaleString()} / {item.targetValue?.toLocaleString()} {item.unit})
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Targets Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
                Monthly Performance Quotas
              </h3>
              <span className="text-xs text-slate-400">
                November 2026 Tracking Period
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-3 px-4 font-bold">Code</th>
                    <th className="py-3 px-4 font-bold">Employee</th>
                    <th className="py-3 px-4 font-bold">Target Metric</th>
                    <th className="py-3 px-4 font-bold text-right">Target Quota</th>
                    <th className="py-3 px-4 font-bold text-right">Achieved</th>
                    <th className="py-3 px-4 font-bold text-center">Progress %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                  {targets.map((t) => (
                    <tr key={t._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                        {t.targetCode}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-white">
                        {t.employeeId?.firstName} {t.employeeId?.lastName}
                        <div className="text-[11px] text-slate-400 font-normal">{t.employeeId?.designation}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {t.targetType}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {t.targetValue?.toLocaleString()} {t.unit}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">
                        {t.achievedValue?.toLocaleString()} {t.unit}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-24 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full transition-all"
                              style={{ width: `${Math.min(100, t.achievementPercentage || 0)}%` }}
                            />
                          </div>
                          <span className="font-mono font-bold text-[11px] text-slate-700 dark:text-slate-300">
                            {t.achievementPercentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      {leaveModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Apply for Leave
            </h3>

            <form onSubmit={handleCreateLeave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Leave Category
                </label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-semibold"
                >
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Earned Leave">Earned Leave</option>
                  <option value="Compensatory Off">Compensatory Off</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Days Count
                </label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  required
                  value={daysCount}
                  onChange={(e) => setDaysCount(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Absence
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="e.g. Attending family function in Malappuram."
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setLeaveModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-orange text-white hover:bg-orange-600"
                >
                  Submit for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Target Modal */}
      {targetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Assign Performance Quota
            </h3>

            <form onSubmit={handleCreateTarget} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Employee
                </label>
                <select
                  value={targetEmpId}
                  onChange={(e) => setTargetEmpId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-semibold"
                >
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.firstName} {emp.lastName} ({emp.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Metric Type
                  </label>
                  <select
                    value={targetType}
                    onChange={(e) => setTargetType(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  >
                    <option value="SALES_REVENUE">Sales Revenue (₹)</option>
                    <option value="PRODUCTION_UNITS">Production Output (Cards)</option>
                    <option value="LEADS_GENERATED">Leads Generated (Count)</option>
                    <option value="DISPATCH_PACKAGES">Dispatch Packages</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Quota Value
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={targetVal}
                    onChange={(e) => setTargetVal(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setTargetModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-navy text-white hover:bg-slate-800"
                >
                  Assign Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
