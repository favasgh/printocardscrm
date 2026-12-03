import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FileText, Search, Plus, Filter, CheckCircle2, Clock,
  Printer, ArrowRight, ShieldCheck, DollarSign, X, Receipt
} from 'lucide-react';

export default function Invoices() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Selected Invoice for Print / Modal
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Create form state
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [invoiceType, setInvoiceType] = useState('TAX_INVOICE');
  const [stateType, setStateType] = useState('INTRA_STATE');
  const [itemDesc, setItemDesc] = useState('');
  const [itemQty, setItemQty] = useState(1000);
  const [itemPrice, setItemPrice] = useState(10);
  const [itemHsn, setItemHsn] = useState('3926');
  const [paymentTerms, setPaymentTerms] = useState('100% Advance');

  useEffect(() => {
    fetchInvoices();
  }, [statusFilter, typeFilter, search]);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;
      if (search) params.search = search;

      const res = await api.get('/accounts/invoices', { params });
      if (res.data.success) {
        setInvoices(res.data.invoices || []);
      }
    } catch (err) {
      console.error('Failed to load invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      if (res.data.success) {
        setCustomers(res.data.customers || []);
        if (res.data.customers.length > 0) {
          setCustomerId(res.data.customers[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!customerId || !itemDesc) return;

    try {
      const res = await api.post('/accounts/invoices', {
        customerId,
        invoiceType,
        stateType,
        paymentTerms,
        items: [
          {
            description: itemDesc,
            quantity: Number(itemQty),
            unitPrice: Number(itemPrice),
            hsnCode: itemHsn,
            discountPercent: 0,
            gstRate: 18
          }
        ]
      });

      if (res.data.success) {
        setCreateModalOpen(false);
        setItemDesc('');
        fetchInvoices();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create invoice');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 size={12} /> PAID
          </span>
        );
      case 'PARTIALLY_PAID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
            <Clock size={12} /> PARTIALLY PAID
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
            OVERDUE
          </span>
        );
      case 'SENT':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400">
            SENT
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
              GST Invoices & Billing
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-orange-100 text-printo-orange dark:bg-orange-950/40 dark:text-orange-400">
              Accounts Module
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Kerala GST Tax Invoices (9% CGST + 9% SGST), Proforma Invoices, Credit Notes, and Receivable status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search INV#, Client..."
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
            <option value="">All Payment Statuses</option>
            <option value="SENT">Sent / Unpaid</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PAID">Paid</option>
          </select>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-orange-500/20"
          >
            <Plus size={14} />
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading GST invoices...</p>
        </div>
      ) : invoices.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
          <Receipt size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No invoices generated yet</h3>
          <p className="text-xs text-slate-400 mt-1">Generate tax invoices for confirmed sales orders or wholesale blank PVC deliveries.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Invoice #</th>
                  <th className="py-3 px-4 font-bold">Type</th>
                  <th className="py-3 px-4 font-bold">Customer Name</th>
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold text-right">Taxable</th>
                  <th className="py-3 px-4 font-bold text-right">GST (18%)</th>
                  <th className="py-3 px-4 font-bold text-right">Total Amount</th>
                  <th className="py-3 px-4 font-bold text-right">Balance Due</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-printo-orange">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {inv.invoiceType?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-white">
                      {inv.clientName}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(inv.invoiceDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono">
                      ₹{inv.subTotal?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500">
                      ₹{(inv.cgstTotal + inv.sgstTotal + inv.igstTotal)?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                      ₹{inv.grandTotal?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-rose-500">
                      ₹{inv.balanceDue?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getStatusBadge(inv.status)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedInvoice(inv);
                          setPrintModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold inline-flex items-center gap-1"
                      >
                        <Printer size={12} />
                        <span>Print</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 my-8">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Generate New GST Invoice
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Compliant with Kerala GST regulations. Automatic intra-state (CGST 9% + SGST 9%) calculation.
            </p>

            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Customer
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none font-semibold"
                >
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.companyName} ({c.gstin || 'Unregistered'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Invoice Document Type
                  </label>
                  <select
                    value={invoiceType}
                    onChange={(e) => setInvoiceType(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none"
                  >
                    <option value="TAX_INVOICE">Tax Invoice (Final GST)</option>
                    <option value="PROFORMA_INVOICE">Proforma Invoice (PI)</option>
                    <option value="CREDIT_NOTE">Credit Note</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Supply State Type
                  </label>
                  <select
                    value={stateType}
                    onChange={(e) => setStateType(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none font-semibold"
                  >
                    <option value="INTRA_STATE">Kerala (CGST 9% + SGST 9%)</option>
                    <option value="INTER_STATE">Inter-State / Rest of India (IGST 18%)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Item Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Smart RFID/NFC PVC Hospital OP Card (Encoded)"
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Unit Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    HSN Code
                  </label>
                  <input
                    type="text"
                    value={itemHsn}
                    onChange={(e) => setItemHsn(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              {/* Calculated Summary Preview */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs space-y-1">
                <div className="flex justify-between text-slate-500">
                  <span>Taxable Value:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-white">
                    ₹{(Number(itemQty) * Number(itemPrice)).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>GST (18%):</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-white">
                    ₹{((Number(itemQty) * Number(itemPrice)) * 0.18).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700 text-sm font-bold text-printo-orange">
                  <span>Grand Total:</span>
                  <span className="font-mono">
                    ₹{Math.round((Number(itemQty) * Number(itemPrice)) * 1.18).toLocaleString()}
                  </span>
                </div>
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
                  Generate Tax Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Branded GST Invoice Modal */}
      {printModalOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-8 shadow-2xl border border-slate-300 my-8">
            <div className="flex items-start justify-between pb-6 border-b-2 border-slate-900">
              <div>
                <h2 className="text-2xl font-heading font-semibold tracking-tight text-slate-900">
                  PRINTO CARDS AND TECHNOLOGIES
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Printo Tower, Mavoor Road Junction, Kozhikode, Kerala 673004
                </p>
                <p className="text-xs text-slate-600">
                  Phone: +91 495 2723456 • Email: accounts@printocards.com
                </p>
                <p className="text-[11px] font-bold text-slate-800 mt-1">
                  GSTIN: 32AABCP1234E1Z6 • State: 32 - Kerala (State Code)
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-900 text-white uppercase tracking-wider">
                  {selectedInvoice.invoiceType?.replace('_', ' ')}
                </span>
                <p className="text-sm font-mono font-semibold mt-2 text-slate-900">
                  {selectedInvoice.invoiceNumber}
                </p>
                <p className="text-xs text-slate-500">
                  Date: {new Date(selectedInvoice.invoiceDate).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Bill To */}
            <div className="my-6 p-4 bg-slate-50 rounded-xl border border-slate-200 flex justify-between text-xs">
              <div>
                <span className="font-bold text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                  Bill To / Consignee:
                </span>
                <h4 className="font-bold text-sm text-slate-900">{selectedInvoice.clientName}</h4>
                <p className="text-slate-600">
                  {selectedInvoice.billingAddress?.addressLine1}, {selectedInvoice.billingAddress?.city}, {selectedInvoice.billingAddress?.state} - {selectedInvoice.billingAddress?.pincode}
                </p>
                <p className="text-slate-600 mt-1">
                  <span className="font-bold">GSTIN:</span> {selectedInvoice.clientGstin || 'Unregistered'}
                </p>
              </div>
              <div className="text-right space-y-1">
                <div>
                  <span className="text-slate-500">Payment Terms:</span>
                  <span className="font-bold ml-2">{selectedInvoice.paymentTerms}</span>
                </div>
                <div>
                  <span className="text-slate-500">Payment Status:</span>
                  <span className="font-bold ml-2 text-printo-orange">{selectedInvoice.status}</span>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <table className="w-full text-left border-collapse text-xs my-4">
              <thead>
                <tr className="bg-slate-100 border-y border-slate-300 text-slate-700">
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-2">HSN</th>
                  <th className="py-2.5 px-2 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Rate</th>
                  <th className="py-2.5 px-3 text-right">Taxable</th>
                  <th className="py-2.5 px-3 text-right">CGST</th>
                  <th className="py-2.5 px-3 text-right">SGST</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {selectedInvoice.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{item.description}</td>
                    <td className="py-2.5 px-2 font-mono text-slate-600">{item.hsnCode}</td>
                    <td className="py-2.5 px-2 text-right font-mono">{item.quantity} {item.unit}</td>
                    <td className="py-2.5 px-3 text-right font-mono">₹{item.unitPrice}</td>
                    <td className="py-2.5 px-3 text-right font-mono">₹{item.taxableAmount?.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-mono">₹{item.cgstAmount?.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-mono">₹{item.sgstAmount?.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">₹{item.lineTotal?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Grand Total Box */}
            <div className="flex justify-end my-4">
              <div className="w-64 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Sub Total:</span>
                  <span className="font-mono font-semibold">₹{selectedInvoice.subTotal?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST (9%):</span>
                  <span className="font-mono font-semibold">₹{selectedInvoice.cgstTotal?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST (9%):</span>
                  <span className="font-mono font-semibold">₹{selectedInvoice.sgstTotal?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-2 border-t-2 border-slate-900 font-bold text-sm text-slate-900">
                  <span>Invoice Grand Total:</span>
                  <span className="font-mono text-base">₹{selectedInvoice.grandTotal?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Amount Paid:</span>
                  <span className="font-mono font-bold text-emerald-600">₹{selectedInvoice.amountPaid?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600 font-bold">
                  <span>Balance Due:</span>
                  <span className="font-mono text-rose-600">₹{selectedInvoice.balanceDue?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-8 mt-12 pt-6 border-t border-slate-200 text-xs">
              <div>
                <p className="text-slate-500 font-semibold mb-1">Bank Payment Details:</p>
                <p className="text-slate-700">A/C: Printo Cards & Technologies</p>
                <p className="text-slate-700 font-mono">A/C No: 12340500123456</p>
                <p className="text-slate-700">Bank: State Bank of India, Mavoor Road Branch</p>
                <p className="text-slate-700 font-mono">IFSC: SBIN0004819</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-800">For Printo Cards & Technologies</p>
                <div className="h-12"></div>
                <p className="text-slate-500 font-semibold">Authorised Signatory</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-8 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-900 text-white hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <Printer size={13} />
                <span>Print Tax Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
