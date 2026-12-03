import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Factory, Search, Filter, Plus, CheckCircle2, Clock,
  AlertTriangle, Cpu, Play, Check, ChevronRight, Layers, Box
} from 'lucide-react';

const STATUS_COLUMNS = [
  { key: 'PLANNED', label: 'Scheduled / Planned', color: 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40' },
  { key: 'IN_PROGRESS', label: 'On Machine / Active', color: 'border-amber-300 dark:border-amber-800 bg-amber-50/20 dark:bg-amber-950/20' },
  { key: 'QC_PENDING', label: 'QC Inspection Ready', color: 'border-purple-300 dark:border-purple-800 bg-purple-50/20 dark:bg-purple-950/20' },
  { key: 'COMPLETED', label: 'Completed Batches', color: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/20 dark:bg-emerald-950/20' }
];

export default function ProductionFloor() {
  const { user } = useAuth();
  const [jobCards, setJobCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [machineFilter, setMachineFilter] = useState('');

  // Stage modal
  const [selectedJob, setSelectedJob] = useState(null);
  const [stageModalOpen, setStageModalOpen] = useState(false);
  const [activeStageName, setActiveStageName] = useState('Printing');
  const [stageStatus, setStageStatus] = useState('COMPLETED');
  const [wastageQty, setWastageQty] = useState(0);
  const [stageRemarks, setStageRemarks] = useState('');

  // Status modal
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [targetJobStatus, setTargetJobStatus] = useState('QC_PENDING');

  useEffect(() => {
    fetchJobCards();
  }, [machineFilter, search]);

  const fetchJobCards = async () => {
    try {
      setLoading(true);
      const params = {};
      if (machineFilter) params.machine = machineFilter;
      if (search) params.search = search;

      const res = await api.get('/production', { params });
      if (res.data.success) {
        setJobCards(res.data.jobCards || []);
      }
    } catch (err) {
      console.error('Failed to load job cards:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStage = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;

    try {
      const res = await api.patch(`/production/${selectedJob._id}/stages`, {
        stageName: activeStageName,
        status: stageStatus,
        wastageQuantity: Number(wastageQty),
        remarks: stageRemarks
      });
      if (res.data.success) {
        setStageModalOpen(false);
        setStageRemarks('');
        setWastageQty(0);
        fetchJobCards();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update job stage');
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;

    try {
      const res = await api.patch(`/production/${selectedJob._id}/status`, {
        jobStatus: targetJobStatus
      });
      if (res.data.success) {
        setStatusModalOpen(false);
        fetchJobCards();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const getStageBadge = (stage) => {
    switch (stage.status) {
      case 'COMPLETED':
        return 'bg-emerald-500 text-white';
      case 'IN_PROGRESS':
        return 'bg-amber-500 text-white animate-pulse';
      case 'SKIPPED':
        return 'bg-slate-300 dark:bg-slate-700 text-slate-500';
      case 'PENDING':
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-semibold text-printo-navy dark:text-white">
              Production Floor & Presses
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
              Operations Floor
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time shop floor job tracking, machine assignments, lamination presses, chip encoding, and wastage audit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search JC#, Order, Client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-printo-orange/40 w-56"
            />
          </div>

          <select
            value={machineFilter}
            onChange={(e) => setMachineFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Machines / Presses</option>
            <option value="Indigo 7900 Digital Press">Indigo 7900 Digital Press</option>
            <option value="Evolis Primacy 2 Print Station #1">Evolis Primacy 2 #1</option>
            <option value="Evolis Primacy 2 Print Station #2">Evolis Primacy 2 #2</option>
            <option value="Zebra ZC300 Fast Line">Zebra ZC300 Fast Line</option>
            <option value="Heavy-Duty Hydraulic Lamination Press">Hydraulic Lamination</option>
            <option value="High-Speed Auto Die Punch Machine">Auto Die Punch</option>
            <option value="RFID Contactless Chip Encoder Station">RFID Chip Encoder</option>
          </select>
        </div>
      </div>

      {/* Kanban Board Columns */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading job cards...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {STATUS_COLUMNS.map((col) => {
            const colJobs = jobCards.filter((j) => j.jobStatus === col.key);

            return (
              <div
                key={col.key}
                className={`rounded-2xl border p-4 flex flex-col justify-between min-h-[500px] ${col.color}`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800 mb-4">
                    <span className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
                      {col.label}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center shadow-sm">
                      {colJobs.length}
                    </span>
                  </div>

                  {colJobs.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400">
                      No jobs in this stage
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {colJobs.map((job) => {
                        const completedStagesCount = job.stages?.filter((s) => s.status === 'COMPLETED').length || 0;
                        const totalStages = job.stages?.length || 6;

                        return (
                          <div
                            key={job._id}
                            className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200/80 dark:border-slate-800 hover:shadow-md transition-all"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs font-semibold text-printo-orange">
                                {job.jobCardNumber}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                {job.orderNumber}
                              </span>
                            </div>

                            <h4 className="font-bold text-sm text-slate-800 dark:text-white mt-1.5 line-clamp-1">
                              {job.clientName}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {job.productName}
                            </p>

                            <div className="mt-3 flex items-center justify-between text-xs py-1.5 px-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                              <span className="text-slate-500">Target Qty:</span>
                              <span className="font-bold text-slate-800 dark:text-white">
                                {job.targetQuantity.toLocaleString()} pcs
                              </span>
                            </div>

                            <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1.5 truncate">
                              <Factory size={13} className="text-slate-400 flex-shrink-0" />
                              <span className="truncate">{job.machineAssigned}</span>
                            </div>

                            {/* 6 Stage Indicators */}
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                                <span>Production Stages</span>
                                <span className="font-mono text-printo-orange">
                                  {completedStagesCount}/{totalStages}
                                </span>
                              </div>

                              <div className="grid grid-cols-6 gap-1">
                                {job.stages?.map((s, idx) => (
                                  <div
                                    key={idx}
                                    title={`${s.stageName}: ${s.status}`}
                                    className={`h-2 rounded-sm ${getStageBadge(s)}`}
                                  />
                                ))}
                              </div>

                              {job.wasteQuantity > 0 && (
                                <div className="mt-2 text-[10px] text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                                  <AlertTriangle size={11} />
                                  <span>{job.wasteQuantity} pcs rejected/wasted</span>
                                </div>
                              )}
                            </div>

                            {/* Actions buttons */}
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                              <button
                                onClick={() => {
                                  setSelectedJob(job);
                                  const currentActive = job.stages?.find(s => s.status === 'IN_PROGRESS' || s.status === 'PENDING');
                                  if (currentActive) setActiveStageName(currentActive.stageName);
                                  setStageModalOpen(true);
                                }}
                                className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold text-center"
                              >
                                Advance Stage
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedJob(job);
                                  setTargetJobStatus(job.jobStatus === 'PLANNED' ? 'IN_PROGRESS' : 'QC_PENDING');
                                  setStatusModalOpen(true);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-printo-navy hover:bg-slate-800 text-white text-xs font-bold"
                              >
                                Status
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Advance Stage Modal */}
      {stageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-1">
              Advance Production Stage
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {selectedJob?.jobCardNumber} — {selectedJob?.clientName}
            </p>

            <form onSubmit={handleUpdateStage} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Manufacturing Stage
                </label>
                <select
                  value={activeStageName}
                  onChange={(e) => setActiveStageName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none font-bold"
                >
                  <option value="Printing">1. Printing (Digital / Offset / Sublimation)</option>
                  <option value="Lamination">2. Lamination (Thermal Hydraulic Press)</option>
                  <option value="Die Cutting">3. Die Cutting (CR80 Precision Punch)</option>
                  <option value="Chip Encoding">4. Chip Encoding (MIFARE / RFID / NFC)</option>
                  <option value="Quality Inspection">5. Quality Inspection (Standard Checklist)</option>
                  <option value="Packing">6. Packing (Standard Moisture-proof Boxes)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Stage Status
                </label>
                <select
                  value={stageStatus}
                  onChange={(e) => setStageStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none"
                >
                  <option value="IN_PROGRESS">IN_PROGRESS (Currently Running)</option>
                  <option value="COMPLETED">COMPLETED (Stage Finished)</option>
                  <option value="SKIPPED">SKIPPED (Not applicable to this card)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Wastage / Defect Quantity (pcs)
                </label>
                <input
                  type="number"
                  min="0"
                  value={wastageQty}
                  onChange={(e) => setWastageQty(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Machine Operator Remarks
                </label>
                <input
                  type="text"
                  placeholder="e.g. Temperature 135C, lamination bond test OK."
                  value={stageRemarks}
                  onChange={(e) => setStageRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setStageModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-orange text-white hover:bg-orange-600"
                >
                  Save Stage Progress
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Job Status Modal */}
      {statusModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-1">
              Update Job Card State
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Moving to QC_PENDING automatically triggers quality check for inspectors.
            </p>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target State
                </label>
                <select
                  value={targetJobStatus}
                  onChange={(e) => setTargetJobStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none font-bold"
                >
                  <option value="PLANNED">PLANNED (Scheduled)</option>
                  <option value="IN_PROGRESS">IN_PROGRESS (On Floor)</option>
                  <option value="QC_PENDING">QC_PENDING (Ready for Inspection)</option>
                  <option value="COMPLETED">COMPLETED (Inspected & Done)</option>
                  <option value="ON_HOLD">ON_HOLD (Awaiting Materials)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-navy text-white hover:bg-slate-800"
                >
                  Confirm State Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
