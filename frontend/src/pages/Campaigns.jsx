import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Megaphone, Search, Plus, Filter, TrendingUp, DollarSign,
  Users, BarChart3, ArrowUpRight, CheckCircle2, Clock, MapPin
} from 'lucide-react';

export default function Campaigns() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [spendModalOpen, setSpendModalOpen] = useState(false);
  const [selectedCamp, setSelectedCamp] = useState(null);

  // Create Campaign Form
  const [cName, setCName] = useState('');
  const [cPlatform, setCPlatform] = useState('Meta Ads (FB/IG)');
  const [cAudience, setCAudience] = useState('');
  const [cBudget, setCBudget] = useState('');
  const [cDistricts, setCDistricts] = useState(['Kozhikode', 'Malappuram']);

  // Spend form
  const [addSpend, setAddSpend] = useState('');
  const [addImpr, setAddImpr] = useState('');
  const [addClicks, setAddClicks] = useState('');

  useEffect(() => {
    fetchCampaigns();
  }, [platformFilter, search]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const params = {};
      if (platformFilter) params.platform = platformFilter;
      if (search) params.search = search;

      const res = await api.get('/campaigns', { params });
      if (res.data.success) {
        setCampaigns(res.data.campaigns || []);
        setSummary(res.data.summary);
      }
    } catch (err) {
      console.error('Failed to load campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    if (!cName || !cBudget) return;

    try {
      const res = await api.post('/campaigns', {
        campaignName: cName,
        platform: cPlatform,
        targetAudience: cAudience,
        budget: Number(cBudget),
        targetDistricts: cDistricts
      });

      if (res.data.success) {
        setCreateModalOpen(false);
        setCName('');
        setCBudget('');
        fetchCampaigns();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create campaign');
    }
  };

  const handleUpdateSpend = async (e) => {
    e.preventDefault();
    if (!selectedCamp || !addSpend) return;

    try {
      const res = await api.patch(`/campaigns/${selectedCamp._id}/spend`, {
        additionalSpend: Number(addSpend),
        impressions: Number(addImpr || 0),
        clicks: Number(addClicks || 0)
      });

      if (res.data.success) {
        setSpendModalOpen(false);
        setAddSpend('');
        setAddImpr('');
        setAddClicks('');
        fetchCampaigns();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update spend');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-semibold text-printo-navy dark:text-white">
              Marketing & Campaign ROI
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-orange-100 text-printo-orange dark:bg-orange-950/40 dark:text-orange-400">
              Growth Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Meta Lead Ads, Google Search, IndiaMART, and WhatsApp campaigns. Real-time CPL (Cost Per Lead) and conversion analytics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-printo-orange/40 w-48 md:w-56"
            />
          </div>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Ad Platforms</option>
            <option value="Meta Ads (FB/IG)">Meta Ads (FB/IG)</option>
            <option value="Google Search Ads">Google Search Ads</option>
            <option value="IndiaMART">IndiaMART</option>
            <option value="Click-to-WhatsApp Ads">Click-to-WhatsApp</option>
          </select>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-orange-500/20"
          >
            <Plus size={14} />
            <span>New Campaign</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Total Ad Spend</span>
              <DollarSign size={16} className="text-printo-orange" />
            </div>
            <p className="text-2xl font-semibold text-slate-800 dark:text-white mt-1 font-mono">
              ₹{summary.totalSpend?.toLocaleString()}
            </p>
            <span className="text-[11px] text-slate-400">Budget: ₹{summary.totalBudget?.toLocaleString()}</span>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Leads Generated</span>
              <Users size={16} className="text-blue-500" />
            </div>
            <p className="text-2xl font-semibold text-blue-600 mt-1 font-mono">
              {summary.totalLeads}
            </p>
            <span className="text-[11px] text-slate-400">Inbound B2B Prospects</span>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Overall CPL (Cost/Lead)</span>
              <TrendingUp size={16} className="text-emerald-500" />
            </div>
            <p className="text-2xl font-semibold text-emerald-600 mt-1 font-mono">
              ₹{summary.overallCPL?.toLocaleString()}
            </p>
            <span className="text-[11px] text-emerald-500 font-semibold">Across all channels</span>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Attributed Revenue</span>
              <BarChart3 size={16} className="text-purple-500" />
            </div>
            <p className="text-2xl font-semibold text-purple-600 mt-1 font-mono">
              ₹{summary.totalRevenue?.toLocaleString()}
            </p>
            <span className="text-[11px] text-purple-500 font-semibold">From won campaign orders</span>
          </div>
        </div>
      )}

      {/* Campaigns Listing */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading marketing campaigns...</p>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
          <Megaphone size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No campaigns launched yet</h3>
          <p className="text-xs text-slate-400 mt-1">Create Meta, Google, or IndiaMART campaigns to start tracking leads and CPL.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Code</th>
                  <th className="py-3 px-4 font-bold">Campaign Name & Target</th>
                  <th className="py-3 px-4 font-bold">Platform</th>
                  <th className="py-3 px-4 font-bold text-right">Spend / Budget</th>
                  <th className="py-3 px-4 font-bold text-center">Leads</th>
                  <th className="py-3 px-4 font-bold text-right">Cost Per Lead (CPL)</th>
                  <th className="py-3 px-4 font-bold text-right">Revenue Won</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {campaigns.map((camp) => (
                  <tr key={camp._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                      {camp.campaignCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-white text-sm">{camp.campaignName}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                        <MapPin size={11} className="text-slate-400" />
                        <span>{camp.targetDistricts?.join(', ')}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {camp.platform}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono">
                      <div className="font-bold text-slate-900 dark:text-white">₹{camp.totalSpend?.toLocaleString()}</div>
                      <div className="text-[10px] text-slate-400">of ₹{camp.budget?.toLocaleString()}</div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-mono font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded">
                        {camp.metrics?.leadsGenerated || 0}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">
                      ₹{camp.metrics?.costPerLead ? camp.metrics.costPerLead.toLocaleString() : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-purple-600">
                      ₹{camp.metrics?.revenueGenerated?.toLocaleString() || 0}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          camp.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {camp.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedCamp(camp);
                          setSpendModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                      >
                        Log Spend
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Campaign Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Create Marketing Campaign
            </h3>

            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Meta Ads - Kerala Schools ID Cards 2026"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Ad Platform
                </label>
                <select
                  value={cPlatform}
                  onChange={(e) => setCPlatform(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-semibold"
                >
                  <option value="Meta Ads (FB/IG)">Meta Ads (Facebook & Instagram)</option>
                  <option value="Google Search Ads">Google Search Ads</option>
                  <option value="IndiaMART">IndiaMART B2B</option>
                  <option value="Click-to-WhatsApp Ads">Click-to-WhatsApp Direct Ads</option>
                  <option value="Website SEO">Website Inbound</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Audience
                </label>
                <input
                  type="text"
                  placeholder="e.g. School Principals, Printing shop owners"
                  value={cAudience}
                  onChange={(e) => setCAudience(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Allocated Budget (₹)
                </label>
                <input
                  type="number"
                  min="500"
                  required
                  placeholder="25000"
                  value={cBudget}
                  onChange={(e) => setCBudget(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                />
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
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Spend Modal */}
      {spendModalOpen && selectedCamp && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-1">
              Log Ad Spend & Impressions
            </h3>
            <p className="text-xs text-slate-500 mb-4">{selectedCamp.campaignName}</p>

            <form onSubmit={handleUpdateSpend} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Additional Spend Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="2500"
                  value={addSpend}
                  onChange={(e) => setAddSpend(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Impressions
                  </label>
                  <input
                    type="number"
                    value={addImpr}
                    onChange={(e) => setAddImpr(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Clicks
                  </label>
                  <input
                    type="number"
                    value={addClicks}
                    onChange={(e) => setAddClicks(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSpendModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-navy text-white hover:bg-slate-800"
                >
                  Update Spend & CPL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
