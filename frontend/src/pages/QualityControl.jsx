import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck, Search, Filter, CheckCircle2, XCircle, AlertTriangle,
  RotateCcw, Check, X, Shield, FileCheck, ArrowRight, UserCheck
} from 'lucide-react';

export default function QualityControl() {
  const { user } = useAuth();
  const [qcRecords, setQcRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Selected for Inspection Modal
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [inspectionModalOpen, setInspectionModalOpen] = useState(false);

  // Inspection form state
  const [checklist, setChecklist] = useState([]);
  const [inspectedQty, setInspectedQty] = useState(0);
  const [passedQty, setPassedQty] = useState(0);
  const [rejectedQty, setRejectedQty] = useState(0);
  const [qcStatus, setQcStatus] = useState('PASS');
  const [reworkReason, setReworkReason] = useState('');
  const [qcNotes, setQcNotes] = useState('');

  useEffect(() => {
    fetchQCRecords();
  }, [statusFilter, search]);

  const fetchQCRecords = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;

      const res = await api.get('/qc', { params });
      if (res.data.success) {
        setQcRecords(res.data.qcRecords || []);
      }
    } catch (err) {
      console.error('Failed to load QC records:', err);
    } finally {
      setLoading(false);
    }
  };

  const openInspection = (record) => {
    setSelectedRecord(record);
    setChecklist(record.checklist || []);
    setInspectedQty(record.inspectedQuantity || 0);
    setPassedQty(record.passedQuantity || record.inspectedQuantity || 0);
    setRejectedQty(record.rejectedQuantity || 0);
    setQcStatus(record.qcStatus || 'PASS');
    setReworkReason(record.reworkReason || '');
    setQcNotes(record.qcNotes || '');
    setInspectionModalOpen(true);
  };

  const handleToggleChecklistItem = (index) => {
    const updated = [...checklist];
    updated[index].passed = !updated[index].passed;
    setChecklist(updated);
  };

  const handleInspectionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRecord) return;

    try {
      const res = await api.put(`/qc/${selectedRecord._id}`, {
        checklist,
        inspectedQuantity: Number(inspectedQty),
        passedQuantity: Number(passedQty),
        rejectedQuantity: Number(rejectedQty),
        qcStatus,
        reworkReason,
        qcNotes
      });

      if (res.data.success) {
        setInspectionModalOpen(false);
        fetchQCRecords();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update QC inspection');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PASS':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 size={13} /> QUALITY PASSED
          </span>
        );
      case 'REWORK_REQUESTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
            <RotateCcw size={13} /> REWORK REQUESTED
          </span>
        );
      case 'FAIL':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
            <XCircle size={13} /> REJECTED BATCH
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-semibold text-printo-navy dark:text-white">
              Quality Control
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
              Clearance Protocol
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Mandatory 7-point card inspection protocol. Passing batches automatically creates dispatch labels and packs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search QC#, Order, Client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-printo-orange/40 w-56 md:w-64"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Sign-off States</option>
            <option value="PASS">Certified Pass</option>
            <option value="REWORK_REQUESTED">Rework Requested</option>
            <option value="FAIL">Batch Rejection</option>
          </select>
        </div>
      </div>

      {/* QC Protocol Banner */}
      <div className="bg-gradient-to-r from-printo-navy to-slate-800 rounded-2xl p-5 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={26} className="text-emerald-400" />
          </div>
          <div>
            <h3 className="font-heading font-semibold text-base">
              Printo Cards and Technologies Quality Assurance Protocol
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Every production lot undergoes rigorous Pantone colorimetry, thermal lamination peel testing, and 13.56 MHz RFID chip read tests.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 self-end md:self-center">
          <span className="text-xs px-3 py-1.5 rounded-full bg-white/10 font-mono text-emerald-300 font-bold">
            Zero-Defect Standard
          </span>
        </div>
      </div>

      {/* Records Table */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading QC inspection logs...</p>
        </div>
      ) : qcRecords.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
          <ShieldCheck size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No QC inspection records found</h3>
          <p className="text-xs text-slate-400 mt-1">Jobs completed on the production floor will appear here for inspection sign-off.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">QC Number</th>
                  <th className="py-3 px-4 font-bold">Order / Job Card</th>
                  <th className="py-3 px-4 font-bold">Client Name</th>
                  <th className="py-3 px-4 font-bold text-right">Inspected Qty</th>
                  <th className="py-3 px-4 font-bold text-right">Passed</th>
                  <th className="py-3 px-4 font-bold text-right">Rejected</th>
                  <th className="py-3 px-4 font-bold text-center">Protocol Status</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {qcRecords.map((qc) => (
                  <tr key={qc._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                      {qc.qcNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{qc.orderNumber}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{qc.jobCardNumber}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">
                      {qc.clientName}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold">
                      {qc.inspectedQuantity?.toLocaleString()} pcs
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">
                      {qc.passedQuantity?.toLocaleString()} pcs
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-rose-500">
                      {qc.rejectedQuantity || 0} pcs
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {getStatusBadge(qc.qcStatus)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openInspection(qc)}
                        className="px-3 py-1.5 rounded-xl bg-printo-navy hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5"
                      >
                        <span>Audit Sign-off</span>
                        <ArrowRight size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inspection Modal */}
      {inspectionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 my-8">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div>
                <span className="text-xs font-mono font-bold text-printo-orange">
                  {selectedRecord?.qcNumber}
                </span>
                <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mt-0.5">
                  Batch Quality Inspection Protocol
                </h3>
                <p className="text-xs text-slate-500">
                  Client: {selectedRecord?.clientName} • Order: {selectedRecord?.orderNumber}
                </p>
              </div>
              <button
                onClick={() => setInspectionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleInspectionSubmit} className="space-y-5">
              {/* Checklist Parameters */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  7-Point Quality Parameters
                </h4>
                <div className="space-y-2">
                  {checklist.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleToggleChecklistItem(idx)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${item.passed
                          ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-rose-200 dark:border-rose-800/60 bg-rose-50/40 dark:bg-rose-950/20'
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${item.passed ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                            }`}
                        >
                          {item.passed ? <Check size={13} /> : <X size={13} />}
                        </div>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {item.parameter}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded ${item.passed
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                          }`}
                      >
                        {item.passed ? 'PASSED' : 'FAILED'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quantities */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Inspected Qty
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={inspectedQty}
                    onChange={(e) => setInspectedQty(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Passed Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={passedQty}
                    onChange={(e) => setPassedQty(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Rejected Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={rejectedQty}
                    onChange={(e) => setRejectedQty(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              {/* Sign-off Decision */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Inspector Sign-off Status
                </label>
                <select
                  value={qcStatus}
                  onChange={(e) => setQcStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-bold"
                >
                  <option value="PASS">PASS (Certified Quality - Ready for Packing & Dispatch)</option>
                  <option value="REWORK_REQUESTED">REWORK REQUESTED (Send back to floor)</option>
                  <option value="FAIL">FAIL (Lot Rejected)</option>
                </select>
              </div>

              {qcStatus === 'REWORK_REQUESTED' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Rework Instructions for Production Team
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Surface lamination has micro-bubbles. Re-laminate with adjusted heat."
                    value={reworkReason}
                    onChange={(e) => setReworkReason(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  QC Notes / Certificate Remark
                </label>
                <textarea
                  rows="2"
                  placeholder="e.g. Certified batch clearance. Approved for dispatch."
                  value={qcNotes}
                  onChange={(e) => setQcNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setInspectionModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-navy text-white hover:bg-slate-800"
                >
                  Submit Certified Sign-off
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
