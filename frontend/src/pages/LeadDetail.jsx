import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  PhoneCall, Users, ArrowLeft, MessageSquare, Clock, ShieldCheck,
  CheckCircle2, AlertCircle, Calendar, Plus, FileText, ChevronRight,
  Send, Sparkles, Building2, MapPin, Tag, UserCheck
} from 'lucide-react';

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Action Forms
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [callOutcome, setCallOutcome] = useState('Interested');
  const [callNotes, setCallNotes] = useState('');
  const [callDuration, setCallDuration] = useState(60);

  const [followUpModalOpen, setFollowUpModalOpen] = useState(false);
  const [followUpType, setFollowUpType] = useState('CALL');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTitle, setFollowUpTitle] = useState('');

  const [noteText, setNoteText] = useState('');
  const [converting, setConverting] = useState(false);

  useEffect(() => {
    fetchLeadData();
  }, [id]);

  const fetchLeadData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/leads/${id}`);
      if (res.data.success) {
        setLead(res.data.lead);
        setActivities(res.data.activities || []);
        setFollowUps(res.data.followUps || []);
      }
    } catch (err) {
      console.error('Failed to load lead details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogCall = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/leads/${id}/status`, {
        salesOutcome: callOutcome,
        remarks: callNotes
      });
      setCallModalOpen(false);
      setCallNotes('');
      fetchLeadData();
    } catch (err) {
      alert('Failed to log call');
    }
  };

  const handleScheduleFollowUp = async (e) => {
    e.preventDefault();
    try {
      await api.post('/followups', {
        leadId: id,
        type: followUpType,
        scheduledAt: followUpDate,
        title: followUpTitle,
        assignedTo: user._id
      });
      setFollowUpModalOpen(false);
      setFollowUpTitle('');
      fetchLeadData();
    } catch (err) {
      alert('Failed to schedule follow-up');
    }
  };

  const handleConvertToCustomer = async () => {
    if (!window.confirm(`Convert ${lead.companyName} into an official Customer master?`)) return;
    try {
      setConverting(true);
      const res = await api.post(`/leads/${id}/convert`);
      if (res.data.success) {
        alert('Lead successfully converted to Customer!');
        fetchLeadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to convert lead');
    } finally {
      setConverting(false);
    }
  };

  const openWhatsApp = () => {
    const phone = (lead.whatsapp || lead.mobile).replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello ${lead.contactPerson}, Greetings from Printo Cards & Technologies, Kozhikode! Regarding your requirement for ${lead.interestedProducts?.join(', ') || 'PVC Cards'}:`
    );
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  if (loading || !lead) {
    return (
      <div className="py-20 text-center text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/leads')}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400">{lead.leadNumber}</span>
              <h1 className="text-xl font-bold font-heading text-slate-800 dark:text-white">
                {lead.companyName}
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-printo-orange">
                {lead.leadStatus}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {lead.contactPerson} • {lead.city}, {lead.state} • Source: {lead.source}
            </p>
          </div>
        </div>

        {/* Quick Actions Launcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCallModalOpen(true)}
            className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
          >
            <PhoneCall className="w-3.5 h-3.5" /> Log Call
          </button>

          <button
            onClick={openWhatsApp}
            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
          >
            <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
          </button>

          <button
            onClick={() => setFollowUpModalOpen(true)}
            className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
          >
            <Clock className="w-3.5 h-3.5" /> Follow-up
          </button>

          {lead.leadStatus !== 'CONVERTED' ? (
            <button
              onClick={handleConvertToCustomer}
              disabled={converting}
              className="px-3.5 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{converting ? 'Converting...' : 'Convert to Customer'}</span>
            </button>
          ) : (
            <button
              onClick={() => navigate('/customers')}
              className="px-3 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Converted Customer
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: 360° Lead Card */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider text-slate-400">
              Lead Specifications
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Sales Outcome:</span>
                <span className="font-bold text-printo-orange">{lead.salesOutcome}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Est. Order Value:</span>
                <span className="font-semibold text-slate-800 dark:text-white text-sm">
                  ₹{(lead.estimatedValue || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Lead Type:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{lead.leadType}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Mobile Phone:</span>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{lead.mobile}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">WhatsApp Phone:</span>
                <span className="font-mono text-emerald-600 font-bold">{lead.whatsapp || lead.mobile}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Assigned To:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {lead.assignedTo?.firstName || 'Unassigned'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Next Follow-Up:</span>
                <span className="font-bold text-purple-600">
                  {lead.nextFollowUpDate ? new Date(lead.nextFollowUpDate).toLocaleDateString() : 'None Scheduled'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-400 block mb-1.5">Interested Products</span>
              <div className="flex flex-wrap gap-1">
                {lead.interestedProducts?.map((p, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md bg-orange-50 dark:bg-slate-800 text-printo-orange text-[10px] font-bold border border-printo-orange/20">
                    {p}
                  </span>
                ))}
              </div>
            </div>

            {lead.remarks && (
              <div className="pt-2 text-xs text-slate-500 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl leading-relaxed">
                <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Remarks / Brief:</span>
                {lead.remarks}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Activity Timeline & Scheduled Follow-Ups */}
        <div className="lg:col-span-2 space-y-6">

          {/* Scheduled Follow-ups card */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white flex items-center justify-between">
              <span>Scheduled Follow-ups ({followUps.length})</span>
              <button
                onClick={() => setFollowUpModalOpen(true)}
                className="text-xs text-printo-orange hover:underline font-bold"
              >
                + Schedule
              </button>
            </h3>

            {followUps.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">No pending follow-ups scheduled.</p>
            ) : (
              <div className="space-y-2">
                {followUps.map((f) => (
                  <div
                    key={f._id}
                    className={`p-3 rounded-xl border flex items-center justify-between text-xs ${f.status === 'COMPLETED'
                      ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 text-slate-400'
                      : new Date(f.scheduledAt) < new Date()
                        ? 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 text-rose-700 font-semibold'
                        : 'bg-purple-50/50 dark:bg-purple-950/20 border-purple-200 text-purple-900 dark:text-purple-300 font-medium'
                      }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        [{f.type}] {f.title}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Due: {new Date(f.scheduledAt).toLocaleString()} • Assigned: {f.assignedTo?.firstName}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800">
                      {f.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white">
              Activity History & Communications Timeline
            </h3>

            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No timeline events recorded yet.</p>
              ) : (
                activities.map((act) => (
                  <div key={act._id} className="flex items-start gap-3 text-xs">
                    <div className="w-8 h-8 rounded-xl bg-orange-100 dark:bg-slate-800 text-printo-orange flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      {act.type === 'CALL_LOG' ? <PhoneCall className="w-4 h-4" /> :
                        act.type === 'STAGE_MOVE' ? <ChevronRight className="w-4 h-4" /> :
                          act.type === 'CUSTOMER_CONVERTED' ? <UserCheck className="w-4 h-4 text-emerald-600" /> :
                            <FileText className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-white">
                          {act.title}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(act.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {act.description}
                      </p>
                      <div className="mt-2 text-[10px] text-slate-400">
                        Actor: <span className="font-semibold">{act.actorName || 'Staff'}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* LOG CALL MODAL */}
      {callModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Log Inbound / Outbound Call
            </h3>
            <form onSubmit={handleLogCall} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Sales Outcome</label>
                <select
                  value={callOutcome}
                  onChange={(e) => setCallOutcome(e.target.value)}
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

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Call Summary / Remarks</label>
                <textarea
                  rows={3}
                  required
                  value={callNotes}
                  onChange={(e) => setCallNotes(e.target.value)}
                  placeholder="Client discussed requirement for 10,000 CR80 cards..."
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCallModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Save Call Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SCHEDULE FOLLOW-UP MODAL */}
      {followUpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Schedule Follow-up
            </h3>
            <form onSubmit={handleScheduleFollowUp} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Type</label>
                <select
                  value={followUpType}
                  onChange={(e) => setFollowUpType(e.target.value)}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                >
                  <option value="CALL">Phone Call</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EMAIL">Email</option>
                  <option value="MEETING">Meeting</option>
                  <option value="SAMPLE_DISPATCH">Sample Dispatch</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Action Title</label>
                <input
                  type="text"
                  required
                  value={followUpTitle}
                  onChange={(e) => setFollowUpTitle(e.target.value)}
                  placeholder="e.g. Call to finalize order quantity"
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFollowUpModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
