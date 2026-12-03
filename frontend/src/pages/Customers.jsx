import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users, Search, Plus, Filter, Phone, MessageSquare, Mail,
  Building2, CreditCard, Shield, ChevronRight, X, CheckCircle2,
  FileText, TrendingUp, AlertCircle
} from 'lucide-react';

export default function Customers() {
  const { hasPermission } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    companyName: '',
    tradeName: '',
    primaryContactPerson: '',
    mobile: '',
    whatsapp: '',
    email: '',
    customerCategory: 'Reseller / Dealer',
    gstin: '',
    creditLimit: 0,
    paymentTerms: '100% Advance',
    priceTier: 'Standard Wholesale Slab'
  });

  useEffect(() => {
    fetchCustomers();
  }, [search, selectedCategory]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params = { search };
      if (selectedCategory) params.category = selectedCategory;

      const res = await api.get('/customers', { params });
      if (res.data.success) {
        setCustomers(res.data.customers || []);
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = async (c) => {
    try {
      const res = await api.get(`/customers/${c._id}`);
      if (res.data.success) {
        setSelectedCustomer(res.data);
        setDetailModalOpen(true);
      }
    } catch (err) {
      alert('Failed to load customer profile');
    }
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/customers', formData);
      if (res.data.success) {
        setAddModalOpen(false);
        setFormData({
          companyName: '',
          tradeName: '',
          primaryContactPerson: '',
          mobile: '',
          whatsapp: '',
          email: '',
          customerCategory: 'Reseller / Dealer',
          gstin: '',
          creditLimit: 0,
          paymentTerms: '100% Advance',
          priceTier: 'Standard Wholesale Slab'
        });
        fetchCustomers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create customer');
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white flex items-center gap-2">
            Customers 360° Profile
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            B2B Resellers, hospital chains, universities & hotel keycard key accounts across Kerala & GCC
          </p>
        </div>

        {hasPermission('customers', 'create') && (
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-3.5 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Customer
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by company, GSTIN, phone, or ID..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-printo-orange"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Categories</option>
          <option value="Reseller / Dealer">Reseller / Dealer</option>
          <option value="Hospital / Healthcare">Hospital / Healthcare</option>
          <option value="Educational Institution">Educational Institution</option>
          <option value="Hotel / Hospitality">Hotel / Hospitality</option>
          <option value="Printing Shop">Printing Shop</option>
          <option value="Corporate Client">Corporate Client</option>
        </select>
      </div>

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {customers.map((c) => (
          <div
            key={c._id}
            onClick={() => handleOpenDetail(c)}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-printo-orange/40 transition cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between mb-2">
                <span className="text-[10px] font-mono font-bold text-slate-400">
                  {c.customerNumber}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-printo-orange">
                  {c.customerCategory}
                </span>
              </div>

              <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white group-hover:text-printo-orange transition">
                {c.companyName}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {c.primaryContactPerson} • {c.billingAddress?.city || 'Kozhikode'}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-500">
                <div className="flex justify-between">
                  <span className="text-slate-400">GSTIN:</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{c.gstin || 'Unregistered'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Price Tier:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{c.priceTier}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Billed:</span>
                  <span className="font-bold text-slate-800 dark:text-white">₹{(c.totalRevenue || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Outstanding:</span>
                  <span className={`font-bold ${c.outstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    ₹{(c.outstandingBalance || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-2 flex items-center justify-end text-[11px] font-bold text-printo-orange group-hover:translate-x-1 transition">
              <span>View 360° Profile →</span>
            </div>
          </div>
        ))}
      </div>

      {/* 360° Customer Profile Modal */}
      {detailModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-mono font-bold text-slate-400">{selectedCustomer.customer.customerNumber}</span>
                <h3 className="font-heading font-bold text-lg text-slate-800 dark:text-white">
                  {selectedCustomer.customer.companyName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCustomer.customer.customerCategory} • {selectedCustomer.customer.priceTier}
                </p>
              </div>
              <button onClick={() => setDetailModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Credit Limit</span>
                <p className="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">
                  ₹{(selectedCustomer.customer.creditLimit || 0).toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Payment Terms</span>
                <p className="text-xs font-bold text-slate-800 dark:text-white mt-1">
                  {selectedCustomer.customer.paymentTerms}
                </p>
              </div>
              <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-xl">
                <span className="text-[10px] text-rose-500 uppercase font-semibold">Outstanding Due</span>
                <p className="text-sm font-semibold text-rose-600 mt-0.5">
                  ₹{(selectedCustomer.customer.outstandingBalance || 0).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Contacts Table */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Authorized Contacts ({selectedCustomer.contacts?.length || 0})
              </h4>
              <div className="space-y-2">
                {selectedCustomer.contacts?.map((ct) => (
                  <div key={ct._id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-white">{ct.name}</span>
                      {ct.isPrimary && <span className="ml-2 text-[10px] bg-orange-100 text-printo-orange px-1.5 py-0.2 rounded font-bold">Primary</span>}
                      <p className="text-[10px] text-slate-400">{ct.designation || 'Representative'}</p>
                    </div>
                    <span className="font-mono text-slate-600 dark:text-slate-300 font-semibold">{ct.mobile}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity History */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Account Timeline
              </h4>
              <div className="space-y-2 text-xs">
                {selectedCustomer.activities?.map((act) => (
                  <div key={act._id} className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 flex justify-between">
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{act.title}</span>
                      <p className="text-[11px] text-slate-500">{act.description}</p>
                    </div>
                    <span className="text-[10px] text-slate-400">{new Date(act.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Create New Customer Account
            </h3>
            <form onSubmit={handleCreateCustomer} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Company Name *</label>
                <input
                  type="text"
                  required
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="e.g. Kozhikode Card Hub"
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={formData.primaryContactPerson}
                    onChange={(e) => setFormData({ ...formData, primaryContactPerson: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Mobile Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full mt-1 p-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">GSTIN Number</label>
                  <input
                    type="text"
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                    placeholder="32AAAAA0000A1Z5"
                    className="w-full mt-1 p-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Price Tier</label>
                  <select
                    value={formData.priceTier}
                    onChange={(e) => setFormData({ ...formData, priceTier: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  >
                    <option value="Standard Wholesale Slab">Standard Wholesale Slab</option>
                    <option value="Standard Dealer">Standard Dealer</option>
                    <option value="Retail / Direct">Retail / Direct</option>
                    <option value="Special Institution">Special Institution</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
