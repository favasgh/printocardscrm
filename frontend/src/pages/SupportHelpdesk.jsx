import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  LifeBuoy, Search, Plus, Filter, CheckCircle2, Clock,
  AlertTriangle, Star, ArrowRight, ShieldCheck, MessageSquare, X
} from 'lucide-react';

export default function SupportHelpdesk() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Create Ticket Form
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [orderId, setOrderId] = useState('');
  const [category, setCategory] = useState('Card Defect / Reprint');
  const [priority, setPriority] = useState('MEDIUM');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  // Resolve Ticket Form
  const [resNotes, setResNotes] = useState('');
  const [rating, setRating] = useState(5);

  useEffect(() => {
    fetchTickets();
  }, [statusFilter, priorityFilter, search]);

  useEffect(() => {
    fetchPrerequisites();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (search) params.search = search;

      const res = await api.get('/support', { params });
      if (res.data.success) {
        setTickets(res.data.tickets || []);
        setSummary(res.data.summary);
      }
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPrerequisites = async () => {
    try {
      const [custRes, ordRes] = await Promise.all([
        api.get('/customers'),
        api.get('/orders')
      ]);
      if (custRes.data.success) {
        setCustomers(custRes.data.customers || []);
        if (custRes.data.customers.length > 0) {
          setCustomerId(custRes.data.customers[0]._id);
        }
      }
      if (ordRes.data.success) {
        setOrders(ordRes.data.orders || []);
      }
    } catch (err) {
      console.error('Failed to load customers/orders:', err);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!customerId || !subject || !description) return;

    try {
      const res = await api.post('/support', {
        customerId,
        orderId: orderId || undefined,
        category,
        priority,
        subject,
        description
      });

      if (res.data.success) {
        setCreateModalOpen(false);
        setSubject('');
        setDescription('');
        fetchTickets();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create ticket');
    }
  };

  const handleResolveTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !resNotes) return;

    try {
      const res = await api.patch(`/support/${selectedTicket._id}`, {
        status: 'RESOLVED',
        resolutionNotes: resNotes,
        customerRating: Number(rating)
      });

      if (res.data.success) {
        setResolveModalOpen(false);
        setResNotes('');
        fetchTickets();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to resolve ticket');
    }
  };

  const getPriorityBadge = (p) => {
    switch (p) {
      case 'URGENT':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400 font-semibold animate-pulse';
      case 'HIGH':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 font-bold';
      case 'MEDIUM':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400';
      case 'LOW':
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'RESOLVED':
      case 'CLOSED':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400';
      case 'IN_PROGRESS':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400';
      case 'OPEN':
      default:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-semibold text-printo-navy dark:text-white">
              Customer Support & Helpdesk
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-400">
              SLA Assurance
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Resolve card reprints, chip encoding queries, courier delays, and billing clarifications with SLA timers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search tickets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-printo-orange/40 w-48 md:w-56"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-orange-500/20"
          >
            <Plus size={14} />
            <span>New Ticket</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Total Support Tickets</span>
              <LifeBuoy size={16} className="text-printo-orange" />
            </div>
            <p className="text-2xl font-semibold text-slate-800 dark:text-white mt-1">
              {summary.totalTickets}
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Active Open Queue</span>
              <Clock size={16} className="text-blue-500" />
            </div>
            <p className="text-2xl font-semibold text-blue-600 mt-1">
              {summary.totalOpen}
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Urgent SLA Escalations</span>
              <AlertTriangle size={16} className="text-rose-500" />
            </div>
            <p className="text-2xl font-semibold text-rose-600 mt-1">
              {summary.urgentCount}
            </p>
          </div>
        </div>
      )}

      {/* Tickets Table */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading support tickets...</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
          <LifeBuoy size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No support tickets found</h3>
          <p className="text-xs text-slate-400 mt-1">All client inquiries and product feedback are clear.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Ticket #</th>
                  <th className="py-3 px-4 font-bold">Client & Subject</th>
                  <th className="py-3 px-4 font-bold">Category</th>
                  <th className="py-3 px-4 font-bold text-center">Priority</th>
                  <th className="py-3 px-4 font-bold">SLA Target</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                  <th className="py-3 px-4 font-bold text-center">CSAT</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {tickets.map((tck) => (
                  <tr key={tck._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                      {tck.ticketNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-white text-sm">{tck.subject}</div>
                      <div className="text-[11px] text-slate-400">{tck.clientName} {tck.orderNumber && `(${tck.orderNumber})`}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {tck.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getPriorityBadge(tck.priority)}`}>
                        {tck.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">
                      {new Date(tck.slaDueDate).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(tck.status)}`}>
                        {tck.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {tck.customerRating ? (
                        <div className="flex items-center justify-center gap-0.5 text-amber-500 font-bold">
                          <Star size={12} className="fill-amber-400" />
                          <span>{tck.customerRating}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {tck.status !== 'RESOLVED' && tck.status !== 'CLOSED' ? (
                        <button
                          onClick={() => {
                            setSelectedTicket(tck);
                            setResolveModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                        >
                          Resolve
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-600">Resolved ✓</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Ticket Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Log Support Ticket
            </h3>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Customer
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-semibold"
                >
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  >
                    <option value="Card Defect / Reprint">Card Defect / Reprint</option>
                    <option value="Chip Read Failure / Encoding">Chip Read Failure</option>
                    <option value="Courier Delay / Damage">Courier Delay</option>
                    <option value="Lanyard / Accessory Quality">Lanyards Quality</option>
                    <option value="Billing / GST Invoice Query">Billing Query</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Priority & SLA
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-bold"
                  >
                    <option value="URGENT">URGENT (4 Hours SLA)</option>
                    <option value="HIGH">HIGH (12 Hours SLA)</option>
                    <option value="MEDIUM">MEDIUM (24 Hours SLA)</option>
                    <option value="LOW">LOW (48 Hours SLA)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Issue Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 10 Cards Microtext Blur on Shift 2 Print Run"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Detailed Issue Description
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="Describe the defect, quantities affected, and client remarks..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-orange text-white hover:bg-orange-600"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Ticket Modal */}
      {resolveModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-1">
              Resolve Support Ticket
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {selectedTicket.ticketNumber} • {selectedTicket.subject}
            </p>

            <form onSubmit={handleResolveTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Resolution Notes & Actions Taken
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="e.g. Corrected alignment, reprinted 10 replacement cards, and dispatched same day."
                  value={resNotes}
                  onChange={(e) => setResNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Customer Satisfaction Rating
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-bold"
                >
                  <option value="5">★★★★★ 5 Stars (Delighted)</option>
                  <option value="4">★★★★☆ 4 Stars (Satisfied)</option>
                  <option value="3">★★★☆☆ 3 Stars (Neutral)</option>
                  <option value="2">★★☆☆☆ 2 Stars (Unsatisfied)</option>
                  <option value="1">★☆☆☆☆ 1 Star (Dissatisfied)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setResolveModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Confirm Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
