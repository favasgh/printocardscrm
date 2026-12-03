import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  PhoneCall, Users, Search, Plus, Filter, ArrowRight, Upload,
  Download, MessageSquare, AlertCircle, CheckCircle2, X, Clock,
  MoreVertical, Shield, Sparkles, Building2, ChevronRight, Layers
} from 'lucide-react';

const STAGES = ['CREATED', 'CONTACTED', 'QUALIFIED', 'DISQUALIFIED', 'CONVERTED'];

const STAGE_COLORS = {
  CREATED: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400',
  CONTACTED: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400',
  QUALIFIED: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400',
  DISQUALIFIED: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400',
  CONVERTED: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400'
};

export default function Leads() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
  const [leads, setLeads] = useState([]);
  const [kanbanData, setKanbanData] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [statusModalLead, setStatusModalLead] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [disqualificationReason, setDisqualificationReason] = useState('');
  const [statusSalesOutcome, setStatusSalesOutcome] = useState('Interested');

  // Form State
  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    mobile: '',
    whatsapp: '',
    email: '',
    city: 'Kozhikode',
    state: 'Kerala',
    leadType: 'B2B Reseller',
    interestedProducts: ['PVC Blank Cards'],
    source: 'Meta Ads',
    priority: 'MEDIUM',
    estimatedValue: '',
    remarks: ''
  });

  const [importJsonText, setImportJsonText] = useState('');
  const [importResult, setImportResult] = useState(null);

  useEffect(() => {
    fetchLeads();
  }, [viewMode, statusFilter, sourceFilter, search]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = {
        view: viewMode,
        search
      };
      if (statusFilter) params.status = statusFilter;
      if (sourceFilter) params.source = sourceFilter;

      const res = await api.get('/leads', { params });
      if (res.data.success) {
        if (viewMode === 'kanban') {
          setKanbanData(res.data.kanban || {});
        } else {
          setLeads(res.data.leads || []);
        }
      }
    } catch (err) {
      console.error('Failed to load leads:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLead = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/leads', formData);
      if (res.data.success) {
        setCreateModalOpen(false);
        setFormData({
          companyName: '',
          contactPerson: '',
          mobile: '',
          whatsapp: '',
          email: '',
          city: 'Kozhikode',
          state: 'Kerala',
          leadType: 'B2B Reseller',
          interestedProducts: ['PVC Blank Cards'],
          source: 'Meta Ads',
          priority: 'MEDIUM',
          estimatedValue: '',
          remarks: ''
        });
        fetchLeads();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create lead');
    }
  };

  const handleMoveStage = async (e) => {
    e.preventDefault();
    if (!statusModalLead) return;

    if (newStatus === 'DISQUALIFIED' && !disqualificationReason) {
      alert('A reason is required when marking a lead as DISQUALIFIED.');
      return;
    }

    try {
      const res = await api.patch(`/leads/${statusModalLead._id}/status`, {
        leadStatus: newStatus,
        salesOutcome: statusSalesOutcome,
        disqualificationReason: newStatus === 'DISQUALIFIED' ? disqualificationReason : undefined
      });

      if (res.data.success) {
        setStatusModalLead(null);
        fetchLeads();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update stage');
    }
  };

  const handleImport = async () => {
    try {
      const parsed = JSON.parse(importJsonText);
      const res = await api.post('/leads/import', { leads: parsed });
      if (res.data.success) {
        setImportResult(res.data);
        fetchLeads();
      }
    } catch (err) {
      alert('Invalid JSON format. Please provide valid array of lead objects.');
    }
  };

  const openWhatsApp = (lead) => {
    const phone = (lead.whatsapp || lead.mobile).replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${lead.contactPerson}, Greetings from Printo Cards & Technologies, Kozhikode! We received your enquiry for ${lead.interestedProducts?.join(', ') || 'PVC Cards'}. How can we assist you today?`
    );
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white flex items-center gap-2">
            Leads & CRM Pipeline
            <span className="text-xs bg-orange-100 dark:bg-orange-950/40 text-printo-orange font-bold px-2 py-0.5 rounded-full">
              Zoho/Odoo Style
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Meta Ads & WhatsApp lead capture • 5 Capital Stages • Sales outcomes & duplicate detection
          </p>
        </div>

        {/* View Switcher & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${viewMode === 'kanban'
                ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              <Layers className="w-3.5 h-3.5" /> Kanban
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${viewMode === 'list'
                ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              List View
            </button>
          </div>

          <button
            onClick={() => setImportModalOpen(true)}
            className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition"
            title="Import Meta Ads Leads (CSV / JSON format)"
          >
            <Upload className="w-3.5 h-3.5" /> Import
          </button>

          {hasPermission('leads', 'create') && (
            <button
              onClick={() => setCreateModalOpen(true)}
              className="px-3.5 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> Add Lead
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by company, person, mobile, or ID..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-printo-orange"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Stages (5)</option>
          {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Lead Sources</option>
          <option value="Meta Ads">Meta Ads</option>
          <option value="WhatsApp Inquiry">WhatsApp Inquiry</option>
          <option value="Inbound Call">Inbound Call</option>
          <option value="IndiaMART">IndiaMART</option>
          <option value="Referral">Referral</option>
          <option value="Walk-in">Walk-in</option>
        </select>
      </div>

      {/* VIEW 1: INTERACTIVE KANBAN BOARD */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const stageLeads = kanbanData[stage] || [];
            return (
              <div
                key={stage}
                className="bg-slate-100/70 dark:bg-slate-900/60 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800 flex flex-col min-w-[240px]"
              >
                {/* Stage Header */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-slate-800">
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${STAGE_COLORS[stage]}`}>
                    {stage}
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {stageLeads.length}
                  </span>
                </div>

                {/* Cards in Column */}
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[70vh] pr-1">
                  {stageLeads.length === 0 ? (
                    <div className="py-8 text-center text-[11px] text-slate-400">
                      No leads in {stage}
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead._id}
                        className="bg-white dark:bg-slate-800 rounded-xl p-3.5 shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md hover:border-printo-orange/40 transition group cursor-pointer"
                        onClick={() => navigate(`/leads/${lead._id}`)}
                      >
                        <div className="flex items-start justify-between mb-1.5">
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            {lead.leadNumber}
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${lead.priority === 'URGENT' ? 'bg-rose-100 text-rose-700' :
                            lead.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                              'bg-slate-100 text-slate-600'
                            }`}>
                            {lead.priority}
                          </span>
                        </div>

                        <h4 className="font-heading font-bold text-xs text-slate-800 dark:text-white group-hover:text-printo-orange transition truncate">
                          {lead.companyName}
                        </h4>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {lead.contactPerson} • {lead.city}
                        </p>

                        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px]">
                          <span className="font-bold text-printo-orange">
                            ₹{(lead.estimatedValue || 0).toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-400 bg-slate-50 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                            {lead.salesOutcome}
                          </span>
                        </div>

                        {/* Quick Card Controls */}
                        <div className="mt-2.5 pt-2 flex items-center justify-between text-slate-400 text-xs border-t border-slate-50 dark:border-slate-700/30">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openWhatsApp(lead);
                            }}
                            className="p-1 text-emerald-500 hover:bg-emerald-50 rounded"
                            title="Quick WhatsApp message"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setStatusModalLead(lead);
                              setNewStatus(lead.leadStatus);
                              setStatusSalesOutcome(lead.salesOutcome);
                              setDisqualificationReason(lead.disqualificationReason || '');
                            }}
                            className="text-[10px] font-bold text-printo-orange hover:underline flex items-center gap-0.5"
                          >
                            Move Stage →
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: DETAILED TABLE VIEW */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Lead ID & Company</th>
                  <th className="py-3 px-4">Contact Person</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Sales Outcome</th>
                  <th className="py-3 px-4">Est. Value</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Assigned To</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leads.map((l) => (
                  <tr
                    key={l._id}
                    onClick={() => navigate(`/leads/${l._id}`)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 dark:text-white">{l.companyName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{l.leadNumber} • {l.city}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-700 dark:text-slate-200">{l.contactPerson}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{l.mobile}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STAGE_COLORS[l.leadStatus]}`}>
                        {l.leadStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {l.salesOutcome}
                    </td>
                    <td className="py-3 px-4 font-bold text-printo-orange">
                      ₹{(l.estimatedValue || 0).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {l.source}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {l.assignedTo?.firstName || 'Unassigned'}
                    </td>
                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openWhatsApp(l)}
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                          title="WhatsApp"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setStatusModalLead(l);
                            setNewStatus(l.leadStatus);
                            setStatusSalesOutcome(l.salesOutcome);
                            setDisqualificationReason(l.disqualificationReason || '');
                          }}
                          className="px-2 py-1 text-[11px] font-bold text-printo-orange hover:bg-orange-50 rounded-lg transition"
                        >
                          Stage
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD NEW LEAD */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-printo-orange" />
                Capture New B2B Lead
              </h3>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. Cochin Card World"
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="Full name"
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Mobile Number (Duplicate Check) *</label>
                  <input
                    type="text"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 98470 xxxxx"
                    className="w-full mt-1 p-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">WhatsApp Number</label>
                  <input
                    type="text"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="Same as mobile if blank"
                    className="w-full mt-1 p-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">City / District</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Lead Source</label>
                  <select
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  >
                    <option value="Meta Ads">Meta Ads</option>
                    <option value="WhatsApp Inquiry">WhatsApp Inquiry</option>
                    <option value="Inbound Call">Inbound Call</option>
                    <option value="IndiaMART">IndiaMART</option>
                    <option value="GeM Portal">GeM Portal</option>
                    <option value="Website Form">Website Form</option>
                    <option value="Referral">Referral</option>
                    <option value="Walk-in">Walk-in</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Est. Order Value (₹)</label>
                  <input
                    type="number"
                    value={formData.estimatedValue}
                    onChange={(e) => setFormData({ ...formData, estimatedValue: e.target.value })}
                    placeholder="₹50,000"
                    className="w-full mt-1 p-2 text-xs font-bold bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Requirements & Remarks</label>
                <textarea
                  rows={2}
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="e.g. 5,000 blank cards + ribbons"
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Ingest Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: MOVE STAGE WITH OUTCOME & DISQUALIFICATION REASON */}
      {statusModalLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
                  Update Lead Stage
                </h3>
                <p className="text-xs text-slate-400">{statusModalLead.companyName}</p>
              </div>
              <button onClick={() => setStatusModalLead(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMoveStage} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Target Stage (CAPITAL)</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full mt-1 p-2 text-xs font-bold bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                >
                  {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Sales Outcome</label>
                <select
                  value={statusSalesOutcome}
                  onChange={(e) => setStatusSalesOutcome(e.target.value)}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                >
                  <option value="Interested">Interested</option>
                  <option value="Details Sent on WhatsApp">Details Sent on WhatsApp</option>
                  <option value="Price Shared">Price Shared</option>
                  <option value="Sample Requested">Sample Requested</option>
                  <option value="Quotation Sent">Quotation Sent</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Order Confirmed">Order Confirmed</option>
                  <option value="Call Back">Call Back</option>
                  <option value="Busy">Busy</option>
                  <option value="No Response">No Response</option>
                  <option value="Not Interested">Not Interested</option>
                </select>
              </div>

              {newStatus === 'DISQUALIFIED' && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-1">
                  <label className="text-xs font-bold text-rose-700 dark:text-rose-400">
                    Disqualification Reason (Strictly Required) *
                  </label>
                  <input
                    type="text"
                    required
                    value={disqualificationReason}
                    onChange={(e) => setDisqualificationReason(e.target.value)}
                    placeholder="e.g. Budget mismatch, fake contact, out of area"
                    className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-rose-300 rounded-lg outline-none"
                  />
                </div>
              )}

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStatusModalLead(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Save Stage Move
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: IMPORT META LEADS (JSON / CSV) */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-printo-orange" />
                Meta Ads Lead Ingestion
              </h3>
              <button onClick={() => setImportModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-500">
                Paste your Meta Ads Lead Form export payload (JSON array). Includes duplicate detection by mobile.
              </p>

              <textarea
                rows={6}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder='[{"companyName": "Apex Prints", "contactPerson": "Riyaz", "mobile": "+919847199999", "city": "Kozhikode"}]'
                className="w-full p-2.5 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
              ></textarea>

              {importResult && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 text-xs rounded-xl">
                  Imported: {importResult.importedCount} new leads | Duplicates skipped: {importResult.duplicateCount}
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => setImportModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Close
                </button>
                <button
                  onClick={handleImport}
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Run Ingestion
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
