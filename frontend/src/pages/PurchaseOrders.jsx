import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ShoppingBag, Search, Plus, Filter, CheckCircle2, Clock,
  Truck, ArrowRight, Package, Box, Layers, Building2, Check
} from 'lucide-react';

export default function PurchaseOrders() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('ORDERS'); // ORDERS or VENDORS
  const [orders, setOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  // GRN Modal
  const [selectedPO, setSelectedPO] = useState(null);
  const [grnModalOpen, setGrnModalOpen] = useState(false);
  const [receivedQty, setReceivedQty] = useState('');
  const [vendorBill, setVendorBill] = useState('');
  const [grnRemarks, setGrnRemarks] = useState('');

  // Add Vendor Modal
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [vName, setVName] = useState('');
  const [vContact, setVContact] = useState('');
  const [vMobile, setVMobile] = useState('');
  const [vEmail, setVEmail] = useState('');
  const [vGstin, setVGstin] = useState('');
  const [vCategory, setVCategory] = useState('PVC Core Sheets');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [poRes, vRes] = await Promise.all([
        api.get('/purchase/orders'),
        api.get('/purchase/vendors')
      ]);

      if (poRes.data.success) setOrders(poRes.data.purchaseOrders || []);
      if (vRes.data.success) setVendors(vRes.data.vendors || []);
    } catch (err) {
      console.error('Failed to load purchase data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessGRN = async (e) => {
    e.preventDefault();
    if (!selectedPO) return;

    try {
      const res = await api.post(`/purchase/orders/${selectedPO._id}/grn`, {
        receivedQuantity: Number(receivedQty),
        vendorBillNumber: vendorBill,
        remarks: grnRemarks
      });

      if (res.data.success) {
        setGrnModalOpen(false);
        setReceivedQty('');
        setVendorBill('');
        setGrnRemarks('');
        fetchData();
        alert(`Goods Received Note (${res.data.grnNumber}) processed! Warehouse stock updated.`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to process GRN');
    }
  };

  const handleCreateVendor = async (e) => {
    e.preventDefault();
    if (!vName) return;

    try {
      const res = await api.post('/purchase/vendors', {
        name: vName,
        contactPerson: vContact,
        mobile: vMobile,
        email: vEmail,
        gstin: vGstin,
        category: vCategory
      });

      if (res.data.success) {
        setVendorModalOpen(false);
        setVName('');
        setVContact('');
        setVMobile('');
        setVEmail('');
        setVGstin('');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create vendor');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-semibold text-printo-navy dark:text-white">
              Purchase & Vendor Procurement
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
              Supply Chain
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Raw material supplier directory, purchase orders, Goods Received Notes (GRN), and auto-increment warehouse replenishment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
            <button
              onClick={() => setActiveTab('ORDERS')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'ORDERS'
                ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Purchase Orders (POs)
            </button>
            <button
              onClick={() => setActiveTab('VENDORS')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'VENDORS'
                ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Suppliers Directory
            </button>
          </div>

          {activeTab === 'VENDORS' && (
            <button
              onClick={() => setVendorModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-orange-500/20"
            >
              <Plus size={14} />
              <span>Add Vendor</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading procurement data...</p>
        </div>
      ) : activeTab === 'ORDERS' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
              Raw Material Purchase Orders
            </h3>
            <span className="text-xs text-slate-400">
              {orders.length} Orders Active
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">PO #</th>
                  <th className="py-3 px-4 font-bold">Supplier Name</th>
                  <th className="py-3 px-4 font-bold">Item & Ordered Qty</th>
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold text-right">PO Total</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {orders.map((po) => (
                  <tr key={po._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                      {po.poNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-white">{po.vendorName}</div>
                      <div className="text-[11px] text-slate-400">{po.vendorId?.category || 'Consumables'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      {po.items?.map((item, idx) => (
                        <div key={idx} className="font-medium">
                          {item.productName} <span className="font-mono font-bold text-printo-orange">({item.quantity} {item.unit})</span>
                        </div>
                      ))}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {new Date(po.orderDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                      ₹{po.grandTotal?.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${po.status === 'RECEIVED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400'
                          }`}
                      >
                        {po.status === 'RECEIVED' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {po.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {po.status !== 'RECEIVED' ? (
                        <button
                          onClick={() => {
                            setSelectedPO(po);
                            setReceivedQty(po.items?.reduce((acc, it) => acc + it.quantity, 0) || '');
                            setGrnModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
                        >
                          <Package size={13} />
                          <span>Process GRN</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono font-semibold text-emerald-600">
                          {po.grnRecords?.[0]?.grnNumber || 'GRN Done'}
                        </span>
                      )}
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
              Approved Vendors & Material Suppliers
            </h3>
            <span className="text-xs text-slate-400">
              {vendors.length} Verified Partners
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Code</th>
                  <th className="py-3 px-4 font-bold">Vendor Name</th>
                  <th className="py-3 px-4 font-bold">Supply Category</th>
                  <th className="py-3 px-4 font-bold">Contact Person</th>
                  <th className="py-3 px-4 font-bold">Mobile</th>
                  <th className="py-3 px-4 font-bold">GSTIN</th>
                  <th className="py-3 px-4 font-bold">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {vendors.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                      {v.vendorCode}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-white">
                      {v.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {v.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {v.contactPerson || 'Sales Desk'}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {v.mobile || '—'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {v.gstin || 'Unregistered'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {v.address?.city ? `${v.address.city}, ${v.address.state}` : 'India'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Process GRN Modal */}
      {grnModalOpen && selectedPO && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-1">
              Process Goods Received Note (GRN)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              PO: {selectedPO.poNumber} • Supplier: {selectedPO.vendorName}
            </p>

            <form onSubmit={handleProcessGRN} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Received Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={receivedQty}
                  onChange={(e) => setReceivedQty(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Supplier Delivery Bill / Invoice #
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PPG/2026/0892"
                  value={vendorBill}
                  onChange={(e) => setVendorBill(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Storekeeper Verification Remarks
                </label>
                <input
                  type="text"
                  placeholder="e.g. Inspected 100 boxes. All packaging seals intact."
                  value={grnRemarks}
                  onChange={(e) => setGrnRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                />
              </div>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl text-xs text-emerald-800 dark:text-emerald-400 font-medium">
                Confirming GRN will automatically increment warehouse product stock and log a stock movement ledger entry.
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setGrnModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Confirm Goods Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Vendor Modal */}
      {vendorModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Register New Raw Material Vendor
            </h3>

            <form onSubmit={handleCreateVendor} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Vendor / Company Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Polymers Gujarat Ltd"
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Supply Category
                </label>
                <select
                  value={vCategory}
                  onChange={(e) => setVCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-semibold"
                >
                  <option value="PVC Core Sheets">PVC Core Sheets</option>
                  <option value="RFID & Smart Chips">RFID & Smart Chips</option>
                  <option value="Printer Ribbons & Films">Printer Ribbons & Films</option>
                  <option value="Lanyards & Accessories">Lanyards & Accessories</option>
                  <option value="Packaging Material">Packaging Material</option>
                  <option value="Machinery & Spares">Machinery & Spares</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={vContact}
                    onChange={(e) => setVContact(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    value={vMobile}
                    onChange={(e) => setVMobile(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  GSTIN
                </label>
                <input
                  type="text"
                  placeholder="e.g. 24AAACP9988D1Z2"
                  value={vGstin}
                  onChange={(e) => setVGstin(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setVendorModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-orange text-white hover:bg-orange-600"
                >
                  Save Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
