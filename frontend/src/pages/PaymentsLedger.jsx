import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  CreditCard, Search, Plus, Filter, CheckCircle2, Clock,
  AlertTriangle, DollarSign, ArrowUpRight, ArrowDownLeft, X, ShieldAlert
} from 'lucide-react';

export default function PaymentsLedger() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('PAYMENTS'); // PAYMENTS or EXPENSES
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [agingSummary, setAgingSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [expModalOpen, setExpModalOpen] = useState(false);

  // Record Payment Form
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('NEFT/RTGS');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // Add Expense Form
  const [expCategory, setExpCategory] = useState('Raw Materials');
  const [expAmount, setExpAmount] = useState('');
  const [expVendor, setExpVendor] = useState('');
  const [expBillNo, setExpBillNo] = useState('');
  const [expMode, setExpMode] = useState('BANK_TRANSFER');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [payRes, agingRes, expRes, custRes, invRes] = await Promise.all([
        api.get('/accounts/payments'),
        api.get('/accounts/aging'),
        api.get('/accounts/expenses'),
        api.get('/customers'),
        api.get('/accounts/invoices?status=SENT')
      ]);

      if (payRes.data.success) setPayments(payRes.data.payments || []);
      if (agingRes.data.success) setAgingSummary(agingRes.data.summary);
      if (expRes.data.success) setExpenses(expRes.data.expenses || []);
      if (custRes.data.success) {
        setCustomers(custRes.data.customers || []);
        if (custRes.data.customers.length > 0) setCustomerId(custRes.data.customers[0]._id);
      }
      if (invRes.data.success) setInvoices(invRes.data.invoices || []);
    } catch (err) {
      console.error('Failed to load accounts ledger data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!customerId || !payAmount) return;

    try {
      const res = await api.post('/accounts/payments', {
        customerId,
        invoiceId: invoiceId || undefined,
        amount: Number(payAmount),
        paymentMode: payMode,
        referenceNumber: payRef,
        notes: payNotes
      });

      if (res.data.success) {
        setPayModalOpen(false);
        setPayAmount('');
        setPayRef('');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record payment');
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (!expAmount || !expVendor) return;

    try {
      const res = await api.post('/accounts/expenses', {
        category: expCategory,
        amount: Number(expAmount),
        vendorName: expVendor,
        billInvoiceNumber: expBillNo,
        paymentMode: expMode
      });

      if (res.data.success) {
        setExpModalOpen(false);
        setExpAmount('');
        setExpVendor('');
        setExpBillNo('');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record expense');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-semibold text-printo-navy dark:text-white">
              Payments, Ledger & Aging
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
              Receivables
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Incoming customer settlements (NEFT / UPI / Cheque), outstanding aging analysis, and factory operational expenses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
            <button
              onClick={() => setActiveTab('PAYMENTS')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'PAYMENTS'
                ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Collections (Receipts)
            </button>
            <button
              onClick={() => setActiveTab('EXPENSES')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'EXPENSES'
                ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Operating Expenses
            </button>
          </div>

          {activeTab === 'PAYMENTS' ? (
            <button
              onClick={() => setPayModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
            >
              <Plus size={14} />
              <span>Record Payment</span>
            </button>
          ) : (
            <button
              onClick={() => setExpModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-orange-500/20"
            >
              <Plus size={14} />
              <span>Add Expense</span>
            </button>
          )}
        </div>
      </div>

      {/* Operational Billing Disclaimer Banner */}
      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl p-3 flex items-center gap-3 text-xs text-amber-800 dark:text-amber-400">
        <ShieldAlert size={18} className="flex-shrink-0" />
        <div>
          <span className="font-bold">Operational Billing Notice:</span> Printo Cards and Technologies ERP-CRM provides operational billing and receivable tracking for manufacturing workflows. Statutory tax filing is prepared via audited Excel/Tally export.
        </div>
      </div>

      {/* Aging Analysis Cards */}
      {agingSummary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm col-span-2 md:col-span-1">
            <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
              Total Outstanding
            </span>
            <p className="text-xl font-semibold text-rose-600 mt-1 font-mono">
              ₹{agingSummary.totalOutstanding?.toLocaleString()}
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[11px] font-bold text-emerald-500 block uppercase tracking-wider">
              0 - 7 Days (Current)
            </span>
            <p className="text-lg font-semibold text-slate-800 dark:text-white mt-1 font-mono">
              ₹{agingSummary.days0to7?.toLocaleString()}
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[11px] font-bold text-blue-500 block uppercase tracking-wider">
              8 - 15 Days
            </span>
            <p className="text-lg font-semibold text-slate-800 dark:text-white mt-1 font-mono">
              ₹{agingSummary.days8to15?.toLocaleString()}
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[11px] font-bold text-amber-500 block uppercase tracking-wider">
              16 - 30 Days
            </span>
            <p className="text-lg font-semibold text-slate-800 dark:text-white mt-1 font-mono">
              ₹{agingSummary.days16to30?.toLocaleString()}
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[11px] font-bold text-rose-500 block uppercase tracking-wider">
              30+ Days (Overdue)
            </span>
            <p className="text-lg font-semibold text-rose-600 mt-1 font-mono">
              ₹{agingSummary.days30plus?.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Active Tab Content */}
      {activeTab === 'PAYMENTS' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
              Customer Payment Collections Ledger
            </h3>
            <span className="text-xs text-slate-400">
              {payments.length} Settlements Recorded
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Receipt #</th>
                  <th className="py-3 px-4 font-bold">Customer Name</th>
                  <th className="py-3 px-4 font-bold">Linked Invoice</th>
                  <th className="py-3 px-4 font-bold">Payment Mode</th>
                  <th className="py-3 px-4 font-bold">UTR / Reference</th>
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold text-right">Amount Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">
                      {p.receiptNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {p.clientName}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {p.invoiceId?.invoiceNumber || 'On Account'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {p.paymentMode}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      {p.referenceNumber || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(p.paymentDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 text-sm">
                      +₹{p.amount?.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
              Factory & Operational Expenses
            </h3>
            <span className="text-xs text-slate-400">
              {expenses.length} Expense Vouchers
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Voucher #</th>
                  <th className="py-3 px-4 font-bold">Category</th>
                  <th className="py-3 px-4 font-bold">Vendor / Payee</th>
                  <th className="py-3 px-4 font-bold">Bill #</th>
                  <th className="py-3 px-4 font-bold">Mode</th>
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {expenses.map((e) => (
                  <tr key={e._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-printo-orange">
                      {e.expenseNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {e.category}
                    </td>
                    <td className="py-3 px-4">
                      {e.vendorName}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400">
                      {e.billInvoiceNumber || 'Cash Memo'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {e.paymentMode}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(e.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-rose-500 text-sm">
                      -₹{e.amount?.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {payModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Record Customer Receipt
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Recording payment immediately decrements customer balance and updates invoice status.
            </p>

            <form onSubmit={handleRecordPayment} className="space-y-4">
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
                      {c.companyName} (Due: ₹{c.outstandingBalance?.toLocaleString() || 0})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Apply Against Invoice (Optional)
                </label>
                <select
                  value={invoiceId}
                  onChange={(e) => setInvoiceId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                >
                  <option value="">General On-Account Advance</option>
                  {invoices.map((inv) => (
                    <option key={inv._id} value={inv._id}>
                      {inv.invoiceNumber} — {inv.clientName} (Bal: ₹{inv.balanceDue?.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Amount Received (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="25000"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={payMode}
                    onChange={(e) => setPayMode(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-semibold"
                  >
                    <option value="NEFT/RTGS">NEFT / RTGS (Bank Transfer)</option>
                    <option value="UPI">UPI (GPay / PhonePe / QR)</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="CASH">Cash Counter</option>
                    <option value="RAZORPAY">Razorpay Payment Link</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bank UTR / UPI Ref / Cheque No
                </label>
                <input
                  type="text"
                  placeholder="e.g. SBIN0048192048"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setPayModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Confirm Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {expModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Record Operating Expense
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Add operational expense voucher for office maintenance, freight, or supplies.
            </p>

            <form onSubmit={handleCreateExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Expense Category
                </label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-semibold"
                >
                  <option value="Raw Materials">Raw Materials</option>
                  <option value="Courier & Freight">Courier & Freight</option>
                  <option value="Machine Maintenance">Machine Maintenance</option>
                  <option value="Electricity & Utilities">Electricity & Utilities</option>
                  <option value="Salaries & Wages">Salaries & Wages</option>
                  <option value="Marketing & Ads">Marketing & Ads</option>
                  <option value="Office & Pantry">Office & Pantry</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={expMode}
                    onChange={(e) => setExpMode(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  >
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="UPI">UPI</option>
                    <option value="PETTY_CASH">Petty Cash</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Vendor / Payee Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DTDC Express Kozhikode Hub"
                  value={expVendor}
                  onChange={(e) => setExpVendor(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bill / Invoice # (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. DTDC/NOV/992"
                  value={expBillNo}
                  onChange={(e) => setExpBillNo(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setExpModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-orange text-white hover:bg-orange-600"
                >
                  Record Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
