import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Palette, Search, Plus, Filter, CheckCircle2, Clock,
  AlertTriangle, Upload, Eye, FileText, Check, X, Shield, ArrowRight
} from 'lucide-react';

export default function DesignDesk() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  // Selected for Modal
  const [selectedReq, setSelectedReq] = useState(null);
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);

  // Proof form state
  const [proofFileName, setProofFileName] = useState('');
  const [proofVersion, setProofVersion] = useState(2);

  // Approval form state
  const [newStatus, setNewStatus] = useState('APPROVED');
  const [feedbackText, setFeedbackText] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [statusFilter, search]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;

      const res = await api.get('/design', { params });
      if (res.data.success) {
        setRequests(res.data.designRequests || []);
      }
    } catch (err) {
      console.error('Failed to fetch design requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadProof = async (e) => {
    e.preventDefault();
    if (!selectedReq || !proofFileName) return;

    try {
      const res = await api.post(`/design/${selectedReq._id}/proofs`, {
        fileName: proofFileName,
        fileUrl: `/uploads/designs/${proofFileName.replace(/\s+/g, '_')}`,
        version: proofVersion
      });
      if (res.data.success) {
        setProofModalOpen(false);
        setProofFileName('');
        fetchRequests();
        if (selectedReq) {
          setSelectedReq(res.data.designRequest);
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload proof');
    }
  };

  const handleUpdateApproval = async (e) => {
    e.preventDefault();
    if (!selectedReq) return;

    try {
      const res = await api.patch(`/design/${selectedReq._id}/approval`, {
        clientApprovalStatus: newStatus,
        feedbackText
      });
      if (res.data.success) {
        setApprovalModalOpen(false);
        setFeedbackText('');
        fetchRequests();
        if (selectedReq) {
          setSelectedReq(res.data.designRequest);
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update approval status');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 size={13} /> APPROVED BY CLIENT
          </span>
        );
      case 'CHANGES_REQUESTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
            <AlertTriangle size={13} /> CHANGES REQUESTED
          </span>
        );
      case 'PENDING':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400">
            <Clock size={13} /> PROOF PENDING APPROVAL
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
              Design & Artwork Studio
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-orange-100 text-printo-orange dark:bg-orange-950/40 dark:text-orange-400">
              Department Desk
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage card artwork briefs, proofs, Pantone matches, client approval workflows, and production handoffs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search order, client, brief..."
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
            <option value="">All Approval States</option>
            <option value="PENDING">Pending Client</option>
            <option value="APPROVED">Approved (Ready for Press)</option>
            <option value="CHANGES_REQUESTED">Changes Requested</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Artwork Requests</span>
            <Palette size={18} className="text-printo-orange" />
          </div>
          <p className="text-2xl font-semibold text-slate-800 dark:text-white mt-2">
            {requests.length}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Approved for Production</span>
            <CheckCircle2 size={18} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-semibold text-emerald-600 mt-2">
            {requests.filter(r => r.clientApprovalStatus === 'APPROVED').length}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending Client Feedback</span>
            <Clock size={18} className="text-blue-500" />
          </div>
          <p className="text-2xl font-semibold text-blue-600 mt-2">
            {requests.filter(r => r.clientApprovalStatus === 'PENDING').length}
          </p>
        </div>
      </div>

      {/* Requests Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading design desk queue...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
          <Palette size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No design requests found</h3>
          <p className="text-xs text-slate-400 mt-1">Confirmed sales orders with artwork requirement appear here automatically.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {requests.map((req) => (
            <div
              key={req._id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-printo-orange/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-printo-orange">
                        {req.orderNumber}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <span className="text-xs font-semibold text-slate-500">
                        {req.cardOrientation}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-lg text-slate-800 dark:text-white mt-1">
                      {req.clientName}
                    </h3>
                  </div>
                  <div>
                    {getStatusBadge(req.clientApprovalStatus)}
                  </div>
                </div>

                <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    Design Brief:
                  </span>
                  {req.brief}
                </div>

                {/* Specs */}
                {req.specifications && (
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Dimensions: </span>
                      {req.specifications.dimensions || 'CR80'}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Thickness: </span>
                      {req.specifications.thickness || '0.76mm'}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Lamination: </span>
                      {req.specifications.laminationType || 'Gloss'}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Security: </span>
                      {req.specifications.securityFeatures || 'Standard'}
                    </div>
                  </div>
                )}

                {/* Proofs Files */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    <span>Artwork Files & Proofs ({req.files?.length || 0})</span>
                    <button
                      onClick={() => {
                        setSelectedReq(req);
                        setProofVersion((req.files?.length || 0) + 1);
                        setProofModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 text-printo-orange hover:underline text-[11px]"
                    >
                      <Upload size={12} /> Upload New Proof
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {req.files && req.files.length > 0 ? (
                      req.files.map((f, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between px-3 py-1.5 bg-slate-100/70 dark:bg-slate-800 rounded-lg text-xs"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <FileText size={13} className="text-slate-400 flex-shrink-0" />
                            <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                              {f.name}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold">
                              v{f.version || 1}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {new Date(f.uploadedAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No proofs uploaded yet.</p>
                    )}
                  </div>
                </div>

                {/* Client Feedback history */}
                {req.feedbackHistory && req.feedbackHistory.length > 0 && (
                  <div className="mt-4 p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-200/50 dark:border-amber-900/40">
                    <span className="text-[11px] font-bold text-amber-800 dark:text-amber-400 block mb-1">
                      Latest Feedback:
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      "{req.feedbackHistory[req.feedbackHistory.length - 1].text}"
                    </p>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      — {req.feedbackHistory[req.feedbackHistory.length - 1].author} ({new Date(req.feedbackHistory[req.feedbackHistory.length - 1].createdAt).toLocaleDateString()})
                    </span>
                  </div>
                )}
              </div>

              {/* Actions footer */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="text-[11px] text-slate-400">
                  Lead Designer: <span className="font-semibold text-slate-600 dark:text-slate-300">{req.designerId?.firstName ? `${req.designerId.firstName} ${req.designerId.lastName}` : 'Unassigned'}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedReq(req);
                      setNewStatus(req.clientApprovalStatus === 'APPROVED' ? 'APPROVED' : 'APPROVED');
                      setApprovalModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-printo-navy hover:bg-slate-800 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5"
                  >
                    <span>Update Approval</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Proof Modal */}
      {proofModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Upload Artwork Proof
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Add a new version for {selectedReq?.clientName} ({selectedReq?.orderNumber}).
            </p>

            <form onSubmit={handleUploadProof} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Proof File Name (PDF / CDR / AI / TIFF)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kozhikode_Medical_OP_Card_Proof_v2.pdf"
                  value={proofFileName}
                  onChange={(e) => setProofFileName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-printo-orange/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Version Number
                </label>
                <input
                  type="number"
                  min="1"
                  value={proofVersion}
                  onChange={(e) => setProofVersion(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-printo-orange/40 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setProofModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-orange text-white hover:bg-orange-600"
                >
                  Confirm Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approval Status Modal */}
      {approvalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Update Client Approval State
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Recording client sign-off will automatically schedule Job Cards on the Production Floor.
            </p>

            <form onSubmit={handleUpdateApproval} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Approval Decision
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-printo-orange/40 focus:outline-none font-bold"
                >
                  <option value="APPROVED">APPROVED (Ready for Press Printing)</option>
                  <option value="CHANGES_REQUESTED">CHANGES REQUESTED (Re-work brief)</option>
                  <option value="PENDING">PENDING (Awaiting client reply)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Client Feedback / Sign-off Comments
                </label>
                <textarea
                  rows="3"
                  placeholder="e.g. Color proof verified on WhatsApp. Customer approved green Pantone 348C."
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-printo-orange/40 focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setApprovalModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-navy text-white hover:bg-slate-800"
                >
                  Save & Notify Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
