import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FileText, Plus, Search, Filter, Printer, MessageSquare,
  CheckCircle2, AlertTriangle, ArrowRight, X, Sparkles, Building2,
  Calendar, CreditCard
} from 'lucide-react';

export default function Quotations() {
  const { user, hasPermission } = useAuth();
  const [quotations, setQuotations] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // View / Print Modal
  const [viewModalQuote, setViewModalQuote] = useState(null);

  // Create Quotation State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [billingState, setBillingState] = useState('Kerala');
  const [quoteItems, setQuoteItems] = useState([
    { productId: '', name: '', quantity: 1, unitPrice: 0, discountPct: 0, gstRate: 18 }
  ]);

  useEffect(() => {
    fetchQuotations();
    fetchProducts();
  }, [statusFilter, search]);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const params = { search };
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/quotations', { params });
      if (res.data.success) {
        setQuotations(res.data.quotations || []);
      }
    } catch (err) {
      console.error('Failed to load quotations:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products?limit=100');
      if (res.data.success) {
        setProducts(res.data.products || []);
      }
    } catch (err) {
      console.error('Failed to load product list:', err);
    }
  };

  const handleAddItemRow = () => {
    setQuoteItems([
      ...quoteItems,
      { productId: '', name: '', quantity: 1, unitPrice: 0, discountPct: 0, gstRate: 18 }
    ]);
  };

  const handleSelectProduct = (index, prodId) => {
    const prod = products.find(p => p._id === prodId);
    if (!prod) return;
    const items = [...quoteItems];
    items[index] = {
      ...items[index],
      productId: prod._id,
      name: prod.name,
      unitPrice: prod.sellingPrice,
      gstRate: prod.gstRate || 18
    };
    setQuoteItems(items);
  };

  const handleCreateQuotation = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/quotations', {
        clientName,
        contactPerson,
        phone,
        billingState,
        items: quoteItems
      });

      if (res.data.success) {
        setCreateModalOpen(false);
        setClientName('');
        setContactPerson('');
        setPhone('');
        fetchQuotations();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate quotation');
    }
  };

  const handleConvertToOrder = async (quoteId) => {
    if (!window.confirm('Accept quotation and convert into an active Sales Order?')) return;
    try {
      const res = await api.post(`/quotations/${quoteId}/convert-to-order`);
      if (res.data.success) {
        alert(`Sales Order ${res.data.salesOrder.orderNumber} initiated with cross-department handoffs!`);
        fetchQuotations();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Conversion error');
    }
  };

  const handleApproveDiscount = async (quoteId, approved) => {
    try {
      const res = await api.patch(`/quotations/${quoteId}/approve-discount`, {
        approved,
        remarks: approved ? 'Manager approved special rate' : 'Discount exceeded threshold'
      });
      if (res.data.success) {
        fetchQuotations();
      }
    } catch (err) {
      alert('Approval action failed');
    }
  };

  const shareQuoteWhatsApp = (q) => {
    const phone = q.phone?.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Dear ${q.contactPerson || q.clientName}, Thank you for your inquiry. Please find your official quotation ${q.quoteNumber} from Printo Cards & Technologies for ₹${q.grandTotal.toLocaleString()} (incl. GST). For advance payment & dispatch confirmation, please reply to this message.`
    );
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6">

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white flex items-center gap-2">
            Quotations & Estimates
            <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
              Slab Pricing & GST
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Branded quotations • 15% discount approval workflows • One-click Sales Order handoff
          </p>
        </div>

        {hasPermission('quotations', 'create') && (
          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-3.5 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Create Quotation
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
            placeholder="Search quotations by quote #, client name, or phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-printo-orange"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">DRAFT</option>
          <option value="SENT">SENT</option>
          <option value="ACCEPTED">ACCEPTED</option>
          <option value="REJECTED">REJECTED</option>
        </select>
      </div>

      {/* Quotations List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Quote # & Client</th>
                <th className="py-3 px-4">Items Summary</th>
                <th className="py-3 px-4">Taxable</th>
                <th className="py-3 px-4">Grand Total (GST)</th>
                <th className="py-3 px-4">Discount Approval</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {quotations.map((q) => (
                <tr key={q._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-800 dark:text-white">{q.clientName}</div>
                    <div className="text-[10px] font-mono font-bold text-printo-orange">
                      {q.quoteNumber} (v{q.version}) • {q.billingState}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {q.items?.length} items ({q.items?.[0]?.name})
                  </td>
                  <td className="py-3 px-4 font-mono">
                    ₹{q.totalTaxable?.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800 dark:text-white text-sm">
                    ₹{q.grandTotal?.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    {q.discountApprovalStatus === 'PENDING' ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1 w-max">
                        <AlertTriangle className="w-3 h-3" /> Needs Approval
                      </span>
                    ) : q.discountApprovalStatus === 'APPROVED' ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Approved
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">Standard</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${q.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' :
                      q.status === 'SENT' ? 'bg-blue-100 text-blue-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setViewModalQuote(q)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        title="View & Print Quote"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => shareQuoteWhatsApp(q)}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                        title="Share on WhatsApp"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>

                      {q.discountApprovalStatus === 'PENDING' && user?.roleId?.code !== 'EMPLOYEE' && (
                        <button
                          onClick={() => handleApproveDiscount(q._id, true)}
                          className="px-2 py-1 text-[10px] font-bold bg-amber-500 text-white rounded-lg shadow-sm"
                        >
                          Approve %
                        </button>
                      )}

                      {q.status !== 'ACCEPTED' && q.discountApprovalStatus !== 'PENDING' && (
                        <button
                          onClick={() => handleConvertToOrder(q._id)}
                          className="px-2.5 py-1 text-[10px] font-bold bg-printo-orange hover:bg-printo-orange-hover text-white rounded-lg shadow-sm transition"
                        >
                          Accept & Order
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE QUOTATION BUILDER MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
                New Quotation Builder
              </h3>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuotation} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Client / Company Name *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Aster MIMS Hospital"
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Contact Person</label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Mobile Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full mt-1 p-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Billing State (GST Rule)</label>
                  <select
                    value={billingState}
                    onChange={(e) => setBillingState(e.target.value)}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  >
                    <option value="Kerala">Kerala (Intra-State: CGST 9% + SGST 9%)</option>
                    <option value="Tamil Nadu">Tamil Nadu (Inter-State: IGST 18%)</option>
                    <option value="Karnataka">Karnataka (Inter-State: IGST 18%)</option>
                    <option value="Maharashtra">Maharashtra (Inter-State: IGST 18%)</option>
                    <option value="Dubai (Export)">Dubai UAE (Export 0% GST)</option>
                  </select>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Quotation Line Items</span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-xs text-printo-orange font-bold hover:underline"
                  >
                    + Add Item Row
                  </button>
                </div>

                {quoteItems.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2 text-xs">
                    <div className="grid grid-cols-12 gap-2">
                      <div className="col-span-6">
                        <label className="text-[10px] text-slate-400">Select Product Catalog SKU</label>
                        <select
                          value={item.productId}
                          onChange={(e) => handleSelectProduct(idx, e.target.value)}
                          className="w-full p-1.5 text-xs bg-white dark:bg-slate-700 border rounded-lg outline-none"
                        >
                          <option value="">-- Choose Product --</option>
                          {products.map(p => (
                            <option key={p._id} value={p._id}>
                              {p.sku} - {p.name} (₹{p.sellingPrice})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] text-slate-400">Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => {
                            const items = [...quoteItems];
                            items[idx].quantity = e.target.value;
                            setQuoteItems(items);
                          }}
                          className="w-full p-1.5 text-xs font-bold bg-white dark:bg-slate-700 border rounded-lg outline-none"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] text-slate-400">Rate (₹)</label>
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => {
                            const items = [...quoteItems];
                            items[idx].unitPrice = e.target.value;
                            setQuoteItems(items);
                          }}
                          className="w-full p-1.5 text-xs font-bold bg-white dark:bg-slate-700 border rounded-lg outline-none"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] text-slate-400">Disc %</label>
                        <input
                          type="number"
                          value={item.discountPct}
                          onChange={(e) => {
                            const items = [...quoteItems];
                            items[idx].discountPct = e.target.value;
                            setQuoteItems(items);
                          }}
                          className="w-full p-1.5 text-xs bg-white dark:bg-slate-700 border rounded-lg outline-none text-rose-500 font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end gap-2">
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
                  Generate Official Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BRANDED PRINT / PDF VIEW MODAL */}
      {viewModalQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-8 text-slate-800 space-y-6">

            {/* Header */}
            <div className="flex justify-between items-start pb-6 border-b-2 border-slate-900">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-printo-orange text-white flex items-center justify-center font-semibold text-xl">
                  P
                </div>
                <div>
                  <h2 className="font-heading font-semibold text-lg text-slate-900 tracking-wide">
                    Printo Cards and Technologies
                  </h2>
                  <p className="text-xs font-medium text-printo-orange">
                    Plastic Cards & Smart RFID Manufacturer
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Mavoor Road, Kozhikode, Kerala 673004 • GSTIN: 32AAECP1234F1Z8
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-sm font-semibold font-mono text-slate-900 block">{viewModalQuote.quoteNumber}</span>
                <span className="text-[11px] text-slate-500">Date: {new Date(viewModalQuote.createdAt).toLocaleDateString()}</span>
                <span className="text-[11px] text-emerald-600 font-bold block mt-0.5">Valid for 15 Days</span>
              </div>
            </div>

            {/* Client Info */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs flex justify-between">
              <div>
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Quotation Issued To:</span>
                <h4 className="font-bold text-sm text-slate-900">{viewModalQuote.clientName}</h4>
                <p className="text-slate-500">{viewModalQuote.contactPerson} • {viewModalQuote.phone}</p>
              </div>
              <div className="text-right">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Place of Supply:</span>
                <p className="font-bold text-slate-900">{viewModalQuote.billingState}</p>
                <p className="text-slate-500">{viewModalQuote.isInterState ? 'Inter-State (IGST 18%)' : 'Intra-State (CGST 9% + SGST 9%)'}</p>
              </div>
            </div>

            {/* Line items table */}
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 uppercase text-slate-600 font-bold border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Rate (₹)</th>
                  <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                  <th className="py-2.5 px-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {viewModalQuote.items?.map((it, i) => (
                  <tr key={i}>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{it.name}</td>
                    <td className="py-2.5 px-3 text-center font-bold">{it.quantity} {it.unit}</td>
                    <td className="py-2.5 px-3 text-right font-mono">₹{it.unitPrice}</td>
                    <td className="py-2.5 px-3 text-right font-mono">₹{it.taxableAmount?.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">₹{it.totalAmount?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end pt-3 border-t-2 border-slate-200">
              <div className="w-64 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span className="font-mono">₹{viewModalQuote.subTotal?.toLocaleString()}</span>
                </div>
                {viewModalQuote.totalDiscount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount:</span>
                    <span className="font-mono">-₹{viewModalQuote.totalDiscount?.toLocaleString()}</span>
                  </div>
                )}
                {!viewModalQuote.isInterState ? (
                  <>
                    <div className="flex justify-between text-slate-500">
                      <span>CGST (9%):</span>
                      <span className="font-mono">₹{viewModalQuote.cgstTotal?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>SGST (9%):</span>
                      <span className="font-mono">₹{viewModalQuote.sgstTotal?.toLocaleString()}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-slate-500">
                    <span>IGST (18%):</span>
                    <span className="font-mono">₹{viewModalQuote.igstTotal?.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-semibold text-slate-900 pt-2 border-t border-slate-300">
                  <span>Grand Total:</span>
                  <span className="font-mono text-printo-orange">₹{viewModalQuote.grandTotal?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Bank details & Terms */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600">
              <div>
                <span className="font-bold text-slate-800 block mb-1">Bank Payment Details:</span>
                <p>Bank: State Bank of India | Branch: Calicut Main</p>
                <p className="font-mono font-bold text-slate-800">A/C: 38901234567 | IFSC: SBIN0000861</p>
                <p className="text-emerald-700 font-bold">UPI ID: printocards@sbi</p>
              </div>
              <div>
                <span className="font-bold text-slate-800 block mb-1">Standard Terms:</span>
                <p>1. 100% advance or approved credit limit for dispatch.</p>
                <p>2. Production delivery 2-4 working days from proof sign-off.</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Quotation PDF
              </button>
              <button
                onClick={() => setViewModalQuote(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
