import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Truck, Search, Filter, CheckCircle2, Clock, MapPin,
  Printer, ArrowRight, Package, Box, ExternalLink, ShieldCheck
} from 'lucide-react';

export default function DispatchLogistics() {
  const { user } = useAuth();
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Selected for modals
  const [selectedDispatch, setSelectedDispatch] = useState(null);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [challanModalOpen, setChallanModalOpen] = useState(false);

  // Status form state
  const [courierPartner, setCourierPartner] = useState('DTDC Express');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState('DISPATCHED');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    fetchDispatches();
  }, [statusFilter, search]);

  const fetchDispatches = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;

      const res = await api.get('/dispatch', { params });
      if (res.data.success) {
        setDispatches(res.data.dispatches || []);
      }
    } catch (err) {
      console.error('Failed to load dispatches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedDispatch) return;

    try {
      const res = await api.patch(`/dispatch/${selectedDispatch._id}/status`, {
        courierPartner,
        trackingNumber,
        deliveryStatus,
        remarks
      });

      if (res.data.success) {
        setStatusModalOpen(false);
        fetchDispatches();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update dispatch status');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 size={13} /> DELIVERED
          </span>
        );
      case 'DISPATCHED':
      case 'IN_TRANSIT':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400">
            <Truck size={13} /> IN TRANSIT
          </span>
        );
      case 'PACKED':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
            <Package size={13} /> PACKED READY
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
              Dispatch & Logistics Hub
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400">
              Courier Network
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            DTDC, ST Courier, Professional Couriers and Road Cargo dispatch management, live AWB tracking, and delivery challans.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search DSP#, Order, AWB..."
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
            <option value="">All Shipping States</option>
            <option value="PACKED">Packed (Pending Pickup)</option>
            <option value="DISPATCHED">Dispatched</option>
            <option value="DELIVERED">Delivered</option>
          </select>
        </div>
      </div>

      {/* Dispatches List */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading logistics consignments...</p>
        </div>
      ) : dispatches.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
          <Truck size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No dispatch consignments found</h3>
          <p className="text-xs text-slate-400 mt-1">Orders cleared by Quality Control will automatically queue here for packaging & labeling.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {dispatches.map((dsp) => (
            <div
              key={dsp._id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-printo-orange/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-printo-orange">
                        {dsp.dispatchNumber}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <span className="text-xs font-semibold text-slate-500">
                        {dsp.orderNumber}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-lg text-slate-800 dark:text-white mt-1">
                      {dsp.clientName}
                    </h3>
                  </div>
                  <div>
                    {getStatusBadge(dsp.deliveryStatus)}
                  </div>
                </div>

                {/* Recipient Shipping Address */}
                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
                    <MapPin size={13} className="text-printo-orange" />
                    <span>Destination Shipping Address:</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 pl-4 font-medium">
                    {dsp.recipientContact?.shippingAddress}, {dsp.recipientContact?.city}, {dsp.recipientContact?.state} - {dsp.recipientContact?.pincode}
                  </p>
                  {dsp.recipientContact?.phone && (
                    <p className="text-slate-500 pl-4 text-[11px]">
                      Contact: {dsp.recipientContact?.contactPerson || dsp.clientName} ({dsp.recipientContact.phone})
                    </p>
                  )}
                </div>

                {/* Package Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-2 py-2 px-3 bg-slate-100/50 dark:bg-slate-800/40 rounded-xl text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Courier Partner</span>
                    <span className="font-bold text-slate-800 dark:text-white truncate block">
                      {dsp.courierPartner}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Boxes / Gross Wt</span>
                    <span className="font-bold text-slate-800 dark:text-white block">
                      {dsp.boxesCount} Box ({dsp.grossWeightKg} kg)
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Tracking AWB</span>
                    <span className="font-mono font-bold text-printo-orange truncate block">
                      {dsp.trackingNumber || 'Pending AWB'}
                    </span>
                  </div>
                </div>

                {dsp.remarks && (
                  <p className="mt-3 text-xs text-slate-500 italic">
                    Note: "{dsp.remarks}"
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    setSelectedDispatch(dsp);
                    setChallanModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs inline-flex items-center gap-1.5"
                >
                  <Printer size={13} />
                  <span>Delivery Challan</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedDispatch(dsp);
                    setCourierPartner(dsp.courierPartner || 'DTDC Express');
                    setTrackingNumber(dsp.trackingNumber || '');
                    setDeliveryStatus(dsp.deliveryStatus === 'PACKED' ? 'DISPATCHED' : 'DELIVERED');
                    setRemarks(dsp.remarks || '');
                    setStatusModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-printo-navy hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5"
                >
                  <span>Update Tracking</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Update Tracking Modal */}
      {statusModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-1">
              Update Courier & Tracking
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {selectedDispatch?.dispatchNumber} • {selectedDispatch?.clientName}
            </p>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Courier Transport Partner
                </label>
                <select
                  value={courierPartner}
                  onChange={(e) => setCourierPartner(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none font-bold"
                >
                  <option value="DTDC Express">DTDC Express</option>
                  <option value="ST Courier (Kerala / TN)">ST Courier (Kerala / TN)</option>
                  <option value="The Professional Couriers">The Professional Couriers</option>
                  <option value="Kerala Roadways Transport">Kerala Roadways Transport</option>
                  <option value="Speed Post (India Post)">Speed Post (India Post)</option>
                  <option value="Hand Delivery / Office Pickup">Hand Delivery / Office Pickup</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  AWB / Consignment Tracking Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DTDC8829104921"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Shipping Status
                </label>
                <select
                  value={deliveryStatus}
                  onChange={(e) => setDeliveryStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none font-bold"
                >
                  <option value="PACKED">PACKED (Ready at Dispatch Bay)</option>
                  <option value="DISPATCHED">DISPATCHED (Handed to Courier)</option>
                  <option value="IN_TRANSIT">IN_TRANSIT (On the Way)</option>
                  <option value="DELIVERED">DELIVERED (Signed by Consignee)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Handling Remarks
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fragile waterproof packing verified."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-orange text-white hover:bg-orange-600"
                >
                  Save & Notify Sales
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Delivery Challan Modal */}
      {challanModalOpen && selectedDispatch && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl max-w-2xl w-full p-8 shadow-2xl border border-slate-300 my-8">
            <div className="flex items-center justify-between pb-6 border-b-2 border-slate-900">
              <div>
                <h2 className="text-xl font-heading font-semibold tracking-tight text-slate-900">
                  PRINTO CARDS AND TECHNOLOGIES
                </h2>
                <p className="text-xs text-slate-600">
                  Mavoor Road Junction, Kozhikode, Kerala 673004
                </p>
                <p className="text-[11px] text-slate-500">
                  GSTIN: 32AABCP1234E1Z6
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                  DELIVERY CHALLAN
                </span>
                <p className="text-xs font-mono font-bold mt-1 text-slate-900">
                  {selectedDispatch.dispatchNumber}
                </p>
                <p className="text-[11px] text-slate-500">
                  Date: {new Date(selectedDispatch.dispatchDate).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 my-6 text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">
                  Consignee / Deliver To:
                </span>
                <h4 className="font-bold text-sm text-slate-900">{selectedDispatch.clientName}</h4>
                <p className="text-slate-600 mt-1">
                  {selectedDispatch.recipientContact?.shippingAddress}
                </p>
                <p className="text-slate-600">
                  {selectedDispatch.recipientContact?.city}, {selectedDispatch.recipientContact?.state} - {selectedDispatch.recipientContact?.pincode}
                </p>
                <p className="text-slate-600 mt-1">
                  Phone: {selectedDispatch.recipientContact?.phone || 'N/A'}
                </p>
              </div>

              <div className="space-y-2 text-right">
                <div>
                  <span className="text-slate-500">Sales Order Ref:</span>
                  <span className="font-bold ml-2">{selectedDispatch.orderNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500">Courier Partner:</span>
                  <span className="font-bold ml-2">{selectedDispatch.courierPartner}</span>
                </div>
                <div>
                  <span className="text-slate-500">AWB Tracking No:</span>
                  <span className="font-mono font-bold ml-2 text-printo-orange">
                    {selectedDispatch.trackingNumber || 'PENDING'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Total Packages:</span>
                  <span className="font-bold ml-2">{selectedDispatch.boxesCount} Box</span>
                </div>
                <div>
                  <span className="text-slate-500">Gross Weight:</span>
                  <span className="font-bold ml-2">{selectedDispatch.grossWeightKg} kg</span>
                </div>
              </div>
            </div>

            <div className="border border-slate-300 rounded-lg p-3 text-xs bg-slate-50 text-slate-600">
              <span className="font-semibold text-slate-800">Dispatch Declaration:</span> Goods dispatched are manufactured and quality-inspected. Please verify package tamper seals upon receipt.
            </div>

            <div className="grid grid-cols-2 gap-8 mt-12 pt-6 border-t border-slate-200 text-xs">
              <div>
                <div className="h-10 border-b border-dashed border-slate-400"></div>
                <p className="text-slate-500 text-center mt-1">Dispatched By (Logistics Dept)</p>
              </div>
              <div>
                <div className="h-10 border-b border-dashed border-slate-400"></div>
                <p className="text-slate-500 text-center mt-1">Receiver Signature & Stamp</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-8 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setChallanModalOpen(false)}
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
                <span>Print Challan / Label</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
