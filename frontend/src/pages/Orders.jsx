import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase, Search, Plus, Filter, ArrowRight, CheckCircle2,
  Clock, Truck, Factory, Palette, Check, X, Shield, AlertCircle,
  LayoutGrid, List, Eye, Download, User, IndianRupee, Calendar,
  Building2, Phone, MapPin, ChevronRight
} from 'lucide-react';

const ORDER_STAGES = [
  { id: 'NEW', label: 'New Order', color: 'bg-blue-500' },
  { id: 'CONFIRMED', label: 'Confirmed', color: 'bg-emerald-500' },
  { id: 'IN_DESIGN', label: 'In Design', color: 'bg-purple-500' },
  { id: 'IN_PRODUCTION', label: 'Production', color: 'bg-orange-500' },
  { id: 'QUALITY_CHECK', label: 'QC Check', color: 'bg-amber-500' },
  { id: 'READY', label: 'Ready to Pack', color: 'bg-teal-500' },
  { id: 'DISPATCHED', label: 'Dispatched', color: 'bg-indigo-500' },
  { id: 'DELIVERED', label: 'Delivered', color: 'bg-slate-700' }
];

export default function Orders() {
  const { user, hasPermission } = useAuth();
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'kanban'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Selected Order for Details Drawer & Status Update
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [statusUpdateOpen, setStatusUpdateOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('');

  // Create Order Modal State
  const [createOrderOpen, setCreateOrderOpen] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customerId: '',
    customerPoNumber: '',
    paymentTerms: '100% Advance',
    advancePaid: 0,
    expectedDeliveryDate: '',
    notes: '',
    items: [
      { productId: '', name: 'Premium CR80 PVC Cards', quantity: 5000, unitPrice: 3.25, discountPct: 0 }
    ]
  });

  useEffect(() => {
    fetchOrders();
    fetchMetadata();
  }, [statusFilter, search]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = { search };
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/orders', { params });
      if (res.data.success) {
        setOrders(res.data.orders || []);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers'),
        api.get('/products')
      ]);
      if (custRes.data.success) setCustomers(custRes.data.customers || []);
      if (prodRes.data.success) setProducts(prodRes.data.products || []);
    } catch (err) {
      console.error('Failed to load customers/products:', err);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/orders/${orderId}/status`, {
        orderStatus: newStatus
      });
      if (res.data.success) {
        setStatusUpdateOpen(false);
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(res.data.order);
        }
        fetchOrders();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!newOrder.customerId) {
      alert('Please select a customer');
      return;
    }
    try {
      const res = await api.post('/orders', newOrder);
      if (res.data.success) {
        setCreateOrderOpen(false);
        fetchOrders();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create sales order');
    }
  };

  const handleExportCSV = () => {
    if (orders.length === 0) return;
    const headers = ['Order Number', 'Customer', 'PO Number', 'Status', 'Grand Total', 'Balance Due', 'Payment Status', 'Date'];
    const rows = orders.map(o => [
      o.orderNumber,
      `"${o.customerId?.companyName || ''}"`,
      o.customerPoNumber || '',
      o.orderStatus,
      o.grandTotal,
      o.balanceDue,
      o.paymentStatus,
      new Date(o.createdAt).toLocaleDateString()
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `printo_sales_orders_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-printo-orange">
              <Briefcase className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-heading font-semibold text-slate-900 dark:text-white">
              Sales Orders & Department Handoffs
            </h1>
            <span className="text-[11px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full">
              Operations Board
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Confirmed orders automatically orchestrated through Design, Production, QC, Dispatch & Accounts
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition ${viewMode === 'list' ? 'bg-white dark:bg-slate-900 text-printo-orange shadow-sm' : 'text-slate-500'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg transition ${viewMode === 'kanban' ? 'bg-white dark:bg-slate-900 text-printo-orange shadow-sm' : 'text-slate-500'}`}
              title="Kanban Operations Board"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          {hasPermission('orders', 'create') && (
            <button
              onClick={() => setCreateOrderOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-printo-orange hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create Sales Order</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders by order #, PO #, or customer name..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-printo-orange"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Order Statuses ({ORDER_STAGES.length})</option>
          {ORDER_STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      {/* TABULAR LIST VIEW */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Order # & Customer</th>
                  <th className="py-3 px-4">PO Reference</th>
                  <th className="py-3 px-4">Grand Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Operational Handoffs</th>
                  <th className="py-3 px-4">Order Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 dark:text-white">
                        {ord.customerId?.companyName || 'Corporate Client'}
                      </div>
                      <div className="text-[10px] font-mono font-bold text-printo-orange">
                        {ord.orderNumber}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-mono">
                      {ord.customerPoNumber || 'Direct Booking'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800 dark:text-white text-sm">
                        ₹{ord.grandTotal?.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Bal Due: ₹{ord.balanceDue?.toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ord.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-700' :
                        ord.paymentStatus === 'PARTIALLY_PAID' ? 'bg-amber-100 text-amber-700' :
                          'bg-rose-100 text-rose-700'
                        }`}>
                        {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className={`px-1.5 py-0.5 rounded font-semibold ${ord.stageHandoffs?.designStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                          🎨 {ord.stageHandoffs?.designStatus}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded font-semibold ${ord.stageHandoffs?.productionStatus === 'IN_PROGRESS' ? 'bg-orange-100 text-printo-orange' : 'bg-slate-100 text-slate-500'
                          }`}>
                          ⚙️ {ord.stageHandoffs?.productionStatus}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded font-semibold ${ord.stageHandoffs?.qcStatus === 'PASSED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                          ✓ {ord.stageHandoffs?.qcStatus}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-printo-orange">
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setSelectedOrder(ord);
                          setDetailsDrawerOpen(true);
                        }}
                        className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        title="View Order Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedOrder(ord);
                          setTargetStatus(ord.orderStatus);
                          setStatusUpdateOpen(true);
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold text-printo-orange hover:bg-orange-50 rounded-lg transition"
                      >
                        Stage →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* KANBAN OPERATIONS BOARD */}
      {viewMode === 'kanban' && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {ORDER_STAGES.map((col) => {
            const columnOrders = orders.filter(o => o.orderStatus === col.id);
            return (
              <div key={col.id} className="w-72 shrink-0 bg-slate-100/70 dark:bg-slate-900/60 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[75vh]">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                    <span className="font-heading font-bold text-xs text-slate-800 dark:text-white uppercase tracking-wider">
                      {col.label}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold bg-white dark:bg-slate-800 text-slate-600 px-2 py-0.5 rounded-full shadow-xs">
                    {columnOrders.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3">
                  {columnOrders.map((ord) => (
                    <div
                      key={ord._id}
                      onClick={() => {
                        setSelectedOrder(ord);
                        setDetailsDrawerOpen(true);
                      }}
                      className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs hover:border-printo-orange/40 hover:shadow-md transition cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-printo-orange">
                          {ord.orderNumber}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          {new Date(ord.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </div>

                      <p className="font-bold text-xs text-slate-800 dark:text-white truncate">
                        {ord.customerId?.companyName || 'Direct Booking'}
                      </p>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-700 text-[11px]">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          ₹{ord.grandTotal?.toLocaleString('en-IN')}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${ord.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                          {ord.paymentStatus}
                        </span>
                      </div>
                    </div>
                  ))}

                  {columnOrders.length === 0 && (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      No orders in this stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ORDER DETAILS 360° DRAWER */}
      {detailsDrawerOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 h-full overflow-y-auto p-6 shadow-2xl border-l border-slate-200 dark:border-slate-800 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="font-mono text-xs font-bold text-printo-orange">
                  {selectedOrder.orderNumber}
                </span>
                <h3 className="font-heading font-semibold text-lg text-slate-900 dark:text-white">
                  {selectedOrder.customerId?.companyName || 'Sales Order 360°'}
                </h3>
              </div>
              <button
                onClick={() => setDetailsDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Summary Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Grand Total</span>
                <p className="text-base font-semibold text-slate-900 dark:text-white mt-1">
                  ₹{selectedOrder.grandTotal?.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Advance Paid</span>
                <p className="text-base font-semibold text-emerald-600 mt-1">
                  ₹{selectedOrder.advancePaid?.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Balance Due</span>
                <p className="text-base font-semibold text-rose-600 mt-1">
                  ₹{selectedOrder.balanceDue?.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Stage Handoff Pipeline */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Department Handoff Status
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800">
                  <span>🎨 Design Desk</span>
                  <span className="font-bold text-emerald-600">{selectedOrder.stageHandoffs?.designStatus}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800">
                  <span>⚙️ Production</span>
                  <span className="font-bold text-printo-orange">{selectedOrder.stageHandoffs?.productionStatus}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800">
                  <span>✓ Quality Control</span>
                  <span className="font-bold text-teal-600">{selectedOrder.stageHandoffs?.qcStatus}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800">
                  <span>🚚 Dispatch</span>
                  <span className="font-bold text-blue-600">{selectedOrder.stageHandoffs?.dispatchStatus}</span>
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Order Line Items ({selectedOrder.items?.length || 0})
              </span>
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-2.5">Item Description</th>
                      <th className="p-2.5">Qty</th>
                      <th className="p-2.5">Unit Price</th>
                      <th className="p-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedOrder.items?.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 font-medium">{it.name}</td>
                        <td className="p-2.5 font-mono">{it.quantity?.toLocaleString()}</td>
                        <td className="p-2.5 font-mono">₹{it.unitPrice}</td>
                        <td className="p-2.5 font-mono font-bold text-right">₹{it.totalAmount?.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Advance Buttons */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-500">Current: <strong className="text-printo-orange">{selectedOrder.orderStatus}</strong></span>
              <button
                onClick={() => {
                  setTargetStatus(selectedOrder.orderStatus);
                  setStatusUpdateOpen(true);
                }}
                className="px-4 py-2 bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                Change Operational Stage →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE ORDER MODAL */}
      {createOrderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-heading font-semibold text-base text-slate-800 dark:text-white">
                Create New Confirmed Sales Order
              </h3>
              <button onClick={() => setCreateOrderOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Customer Account</label>
                <select
                  value={newOrder.customerId}
                  onChange={(e) => setNewOrder({ ...newOrder, customerId: e.target.value })}
                  required
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                >
                  <option value="">-- Select Customer --</option>
                  {customers.map(c => <option key={c._id} value={c._id}>{c.companyName} ({c.contactPerson})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Customer PO Number</label>
                  <input
                    type="text"
                    placeholder="e.g. PO-2026-904"
                    value={newOrder.customerPoNumber}
                    onChange={(e) => setNewOrder({ ...newOrder, customerPoNumber: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Advance Received (INR)</label>
                  <input
                    type="number"
                    value={newOrder.advancePaid}
                    onChange={(e) => setNewOrder({ ...newOrder, advancePaid: Number(e.target.value) })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
              </div>

              {/* Items Section */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Primary Product Line</label>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border space-y-2">
                  <select
                    value={newOrder.items[0]?.name}
                    onChange={(e) => {
                      const selProd = products.find(p => p.name === e.target.value);
                      const updated = [...newOrder.items];
                      updated[0] = {
                        ...updated[0],
                        name: e.target.value,
                        unitPrice: selProd ? selProd.sellingPrice : 3.25
                      };
                      setNewOrder({ ...newOrder, items: updated });
                    }}
                    className="w-full p-2 text-xs bg-white dark:bg-slate-900 border rounded-lg"
                  >
                    {products.map(p => <option key={p._id} value={p.name}>{p.name} - ₹{p.sellingPrice}/{p.unit}</option>)}
                  </select>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Quantity"
                      value={newOrder.items[0]?.quantity}
                      onChange={(e) => {
                        const updated = [...newOrder.items];
                        updated[0].quantity = Number(e.target.value);
                        setNewOrder({ ...newOrder, items: updated });
                      }}
                      className="p-2 text-xs bg-white dark:bg-slate-900 border rounded-lg"
                    />
                    <input
                      type="number"
                      placeholder="Unit Price"
                      value={newOrder.items[0]?.unitPrice}
                      onChange={(e) => {
                        const updated = [...newOrder.items];
                        updated[0].unitPrice = Number(e.target.value);
                        setNewOrder({ ...newOrder, items: updated });
                      }}
                      className="p-2 text-xs bg-white dark:bg-slate-900 border rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOrderOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-printo-orange hover:bg-orange-600 text-white rounded-xl shadow-md transition"
                >
                  Confirm & Route to Operations
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {statusUpdateOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
                  Update Order Operational Stage
                </h3>
                <p className="text-xs text-slate-400">{selectedOrder.orderNumber}</p>
              </div>
              <button onClick={() => setStatusUpdateOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Operational Target Stage</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value)}
                  className="w-full mt-1 p-2 text-xs font-bold bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                >
                  {ORDER_STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Advancing stage automatically updates cross-department handoffs for Design Desk, Production Floor, Quality Control and Logistics Dispatch.
              </p>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStatusUpdateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedOrder._id, targetStatus)}
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Save Order Stage
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
