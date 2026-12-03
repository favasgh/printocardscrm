import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Building2, ShieldCheck, MapPin, Phone, Mail, Globe,
  CreditCard, Check, Save, Sparkles, Building
} from 'lucide-react';

export default function OrganizationProfile() {
  const { hasPermission } = useAuth();
  const [org, setOrg] = useState(null);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchOrgData();
  }, []);

  const fetchOrgData = async () => {
    try {
      setLoading(true);
      const [orgRes, branchRes] = await Promise.all([
        api.get('/organization'),
        api.get('/organization/branches')
      ]);

      if (orgRes.data.success) setOrg(orgRes.data.organization);
      if (branchRes.data.success) setBranches(branchRes.data.branches);
    } catch (err) {
      console.error('Failed to load org profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSuccessMessage('');
      const res = await api.put('/organization', org);
      if (res.data.success) {
        setSuccessMessage('Organization profile updated successfully.');
        setTimeout(() => setSuccessMessage(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update organization profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !org) {
    return (
      <div className="py-20 text-center text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-printo-navy to-slate-900 text-white p-6 rounded-2xl shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-printo-orange text-white font-semibold text-xl flex items-center justify-center shadow-md">
            P
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold font-heading text-white">{org.name}</h1>
            </div>
            <p className="text-xs text-slate-300 mt-1">{org.tagline}</p>
            <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
              <span>Kozhikode, Kerala, India</span>
            </div>
          </div>
        </div>

        {hasPermission('organization', 'edit') && (
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-2 transition"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        )}
      </div>

      {successMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-600 text-xs font-semibold rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Profile Details Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: General & Legal Identity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-printo-orange" />
              Company Legal & Tax Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-500">Legal Registered Name</label>
                <input
                  type="text"
                  value={org.legalName || ''}
                  onChange={(e) => setOrg({ ...org, legalName: e.target.value })}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Sub-Brand / Wholesale Division</label>
                <input
                  type="text"
                  value={org.subBrand || ''}
                  onChange={(e) => setOrg({ ...org, subBrand: e.target.value })}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">GSTIN Number (Kerala State 32)</label>
                <input
                  type="text"
                  value={org.gstin || ''}
                  onChange={(e) => setOrg({ ...org, gstin: e.target.value })}
                  className="w-full mt-1 p-2 text-xs font-mono font-bold text-printo-orange bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Corporate Identity Number (CIN)</label>
                <input
                  type="text"
                  value={org.cin || ''}
                  onChange={(e) => setOrg({ ...org, cin: e.target.value })}
                  className="w-full mt-1 p-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Corporate Sales Email</label>
                <input
                  type="email"
                  value={org.salesEmail || ''}
                  onChange={(e) => setOrg({ ...org, salesEmail: e.target.value })}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Primary Phone</label>
                <input
                  type="text"
                  value={org.phone || ''}
                  onChange={(e) => setOrg({ ...org, phone: e.target.value })}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500">Default Terms & Conditions (Quotes & Invoices)</label>
              <textarea
                rows={3}
                value={org.termsAndConditions || ''}
                onChange={(e) => setOrg({ ...org, termsAndConditions: e.target.value })}
                className="w-full mt-1 p-2.5 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none leading-relaxed"
              ></textarea>
            </div>
          </div>

          {/* Bank & Settlement Details */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-printo-orange" />
              Banking & Payment Settlement
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-500">Bank Name</label>
                <input
                  type="text"
                  value={org.bankDetails?.bankName || ''}
                  onChange={(e) => setOrg({ ...org, bankDetails: { ...org.bankDetails, bankName: e.target.value } })}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Account Number</label>
                <input
                  type="text"
                  value={org.bankDetails?.accountNumber || ''}
                  onChange={(e) => setOrg({ ...org, bankDetails: { ...org.bankDetails, accountNumber: e.target.value } })}
                  className="w-full mt-1 p-2 text-xs font-mono font-bold bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">IFSC Code</label>
                <input
                  type="text"
                  value={org.bankDetails?.ifscCode || ''}
                  onChange={(e) => setOrg({ ...org, bankDetails: { ...org.bankDetails, ifscCode: e.target.value } })}
                  className="w-full mt-1 p-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">UPI ID for Advance QR</label>
                <input
                  type="text"
                  value={org.upiId || ''}
                  onChange={(e) => setOrg({ ...org, upiId: e.target.value })}
                  className="w-full mt-1 p-2 text-xs font-bold text-emerald-600 bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Operating Branches */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-printo-orange" />
              Operating Branches ({branches.length})
            </h3>

            <div className="space-y-3">
              {branches.map((b) => (
                <div key={b._id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-xs text-slate-800 dark:text-white">{b.name}</h4>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-100 dark:bg-slate-700 text-printo-orange">
                      {b.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {b.address?.addressLine1}, {b.address?.city}, {b.address?.state} - {b.address?.pincode}
                  </p>
                  <div className="mt-2 text-[10px] text-slate-400 font-mono">
                    GSTIN: {b.gstin || org.gstin}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
