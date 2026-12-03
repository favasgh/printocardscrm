import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Zap, Search, Plus, Filter, CheckCircle2, Clock, AlertTriangle,
  ToggleLeft, ToggleRight, Check, X, Shield, ArrowRight, Layers, Sliders
} from 'lucide-react';

export default function WorkflowAutomation() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('RULES'); // RULES, APPROVALS, CUSTOM_FIELDS
  const [rules, setRules] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [customFields, setCustomFields] = useState([]);
  const [loading, setLoading] = useState(true);

  // Rule Form Modal
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [rName, setRName] = useState('');
  const [rTrigger, setRTrigger] = useState('LEAD_CREATED');
  const [rField, setRField] = useState('interestedProducts');
  const [rOperator, setROperator] = useState('CONTAINS');
  const [rValue, setRValue] = useState('Hospital OP Cards');
  const [rAction, setRAction] = useState('ASSIGN_EMPLOYEE');

  // Custom Field Modal
  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [cfEntity, setCfEntity] = useState('LEAD');
  const [cfName, setCfName] = useState('');
  const [cfLabel, setCfLabel] = useState('');
  const [cfType, setCfType] = useState('TEXT');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rRes, aRes, cRes] = await Promise.all([
        api.get('/workflows/rules'),
        api.get('/workflows/approvals'),
        api.get('/workflows/custom-fields')
      ]);

      if (rRes.data.success) setRules(rRes.data.rules || []);
      if (aRes.data.success) setApprovals(aRes.data.approvals || []);
      if (cRes.data.success) setCustomFields(cRes.data.customFields || []);
    } catch (err) {
      console.error('Failed to load workflow data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRule = async (ruleId) => {
    try {
      const res = await api.patch(`/workflows/rules/${ruleId}/toggle`);
      if (res.data.success) {
        setRules(rules.map(r => r._id === ruleId ? res.data.rule : r));
      }
    } catch (err) {
      alert('Failed to toggle rule');
    }
  };

  const handleProcessApproval = async (approvalId, status) => {
    const comments = prompt(`Enter comments for ${status}:`, status === 'APPROVED' ? 'Approved' : 'Rejected');
    if (comments === null) return;

    try {
      const res = await api.post(`/workflows/approvals/${approvalId}/process`, {
        status,
        comments
      });
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to process approval');
    }
  };

  const handleCreateRule = async (e) => {
    e.preventDefault();
    if (!rName) return;

    try {
      const res = await api.post('/workflows/rules', {
        name: rName,
        trigger: rTrigger,
        conditions: [
          { field: rField, operator: rOperator, value: rValue }
        ],
        actions: [
          { actionType: rAction, parameters: { value: rValue } }
        ]
      });

      if (res.data.success) {
        setRuleModalOpen(false);
        setRName('');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create workflow rule');
    }
  };

  const handleCreateCustomField = async (e) => {
    e.preventDefault();
    if (!cfName || !cfLabel) return;

    try {
      const res = await api.post('/workflows/custom-fields', {
        entity: cfEntity,
        fieldName: cfName,
        fieldLabel: cfLabel,
        fieldType: cfType
      });

      if (res.data.success) {
        setFieldModalOpen(false);
        setCfName('');
        setCfLabel('');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create custom field');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-semibold text-printo-navy dark:text-white">
              Workflow Automation & Approvals
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
              Rule Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual triggers & conditional actions, multi-tier discount/leave approvals, and dynamic custom field schema extensions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
            <button
              onClick={() => setActiveTab('RULES')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'RULES'
                  ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Automation Rules ({rules.length})
            </button>
            <button
              onClick={() => setActiveTab('APPROVALS')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'APPROVALS'
                  ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Approvals Inbox ({approvals.filter(a => a.status === 'PENDING').length})
            </button>
            <button
              onClick={() => setActiveTab('CUSTOM_FIELDS')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'CUSTOM_FIELDS'
                  ? 'bg-white dark:bg-slate-900 text-printo-navy dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Custom Fields ({customFields.length})
            </button>
          </div>

          {activeTab === 'RULES' && (
            <button
              onClick={() => setRuleModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-orange-500/20"
            >
              <Plus size={14} />
              <span>New Rule</span>
            </button>
          )}

          {activeTab === 'CUSTOM_FIELDS' && (
            <button
              onClick={() => setFieldModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-printo-navy hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Add Field</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
          <p className="text-xs text-slate-400 mt-2">Loading workflow engine...</p>
        </div>
      ) : activeTab === 'RULES' ? (
        <div className="space-y-4">
          {rules.map((rule) => (
            <div
              key={rule._id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
                    {rule.name}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
                    {rule.trigger}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {rule.description || 'Automated execution rule'}
                </p>

                {/* Visual Logic Flow: When Trigger & Condition -> Then Action */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                    WHEN: {rule.trigger}
                  </span>
                  {rule.conditions?.length > 0 && (
                    <>
                      <span className="text-slate-400 font-bold">&</span>
                      <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-mono text-[11px]">
                        IF: {rule.conditions[0].field} {rule.conditions[0].operator} "{rule.conditions[0].value}"
                      </span>
                    </>
                  )}
                  <ArrowRight size={13} className="text-slate-400" />
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-bold">
                    DO: {rule.actions?.[0]?.actionType}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end md:self-center">
                <div className="text-right text-[11px] text-slate-400">
                  <div>Executed <span className="font-bold text-slate-700 dark:text-slate-200">{rule.executionCount}</span> times</div>
                  {rule.lastExecutedAt && <div>Last: {new Date(rule.lastExecutedAt).toLocaleDateString()}</div>}
                </div>

                <button
                  onClick={() => handleToggleRule(rule._id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    rule.isActive
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                  }`}
                >
                  {rule.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === 'APPROVALS' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
              Multi-Level Approvals Queue
            </h3>
            <span className="text-xs text-slate-400">
              {approvals.filter(a => a.status === 'PENDING').length} Requests Requiring Action
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Approval #</th>
                  <th className="py-3 px-4 font-bold">Type</th>
                  <th className="py-3 px-4 font-bold">Details</th>
                  <th className="py-3 px-4 font-bold">Requester</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {approvals.map((apr) => (
                  <tr key={apr._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-printo-orange">
                      {apr.approvalNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {apr.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-white">
                      {apr.recordDetails}
                    </td>
                    <td className="py-3.5 px-4">
                      {apr.requesterId?.firstName} {apr.requesterId?.lastName} ({apr.requesterId?.designation})
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          apr.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : apr.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                        }`}
                      >
                        {apr.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {apr.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleProcessApproval(apr._id, 'APPROVED')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleProcessApproval(apr._id, 'REJECTED')}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">{apr.comments || 'Signed off'}</span>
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
              Dynamic Custom Fields Registry
            </h3>
            <span className="text-xs text-slate-400">
              Extend entity schemas without code changes
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-bold">Target Entity</th>
                  <th className="py-3 px-4 font-bold">Field Key Name</th>
                  <th className="py-3 px-4 font-bold">Display Label</th>
                  <th className="py-3 px-4 font-bold">Data Type</th>
                  <th className="py-3 px-4 font-bold">Options / Configuration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {customFields.map((cf) => (
                  <tr key={cf._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-bold text-printo-orange">
                      {cf.entity}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold">
                      {cf.fieldName}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-white">
                      {cf.fieldLabel}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {cf.fieldType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                      {cf.options?.length > 0 ? cf.options.join(', ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Rule Modal */}
      {ruleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Create Automation Rule
            </h3>

            <form onSubmit={handleCreateRule} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Rule Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Auto-assign Malabar School Leads to Arun"
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Event Trigger
                </label>
                <select
                  value={rTrigger}
                  onChange={(e) => setRTrigger(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-semibold"
                >
                  <option value="LEAD_CREATED">When a new Lead is created</option>
                  <option value="ORDER_STATUS_CHANGED">When Order status changes</option>
                  <option value="QUOTATION_DISCOUNT_REQUESTED">When high discount is requested</option>
                  <option value="QC_INSPECTION_FAILED">When batch QC fails</option>
                  <option value="PAYMENT_RECEIVED">When payment is logged</option>
                  <option value="STOCK_LOW">When warehouse stock is below reorder</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Condition Field
                  </label>
                  <input
                    type="text"
                    value={rField}
                    onChange={(e) => setRField(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Operator
                  </label>
                  <select
                    value={rOperator}
                    onChange={(e) => setROperator(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  >
                    <option value="EQUALS">EQUALS</option>
                    <option value="CONTAINS">CONTAINS</option>
                    <option value="GREATER_THAN">GREATER_THAN</option>
                    <option value="LESS_THAN">LESS_THAN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Action to Perform
                </label>
                <select
                  value={rAction}
                  onChange={(e) => setRAction(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-bold"
                >
                  <option value="ASSIGN_EMPLOYEE">ASSIGN_EMPLOYEE (Route to specialist)</option>
                  <option value="SEND_NOTIFICATION">SEND_NOTIFICATION (Alert department)</option>
                  <option value="CREATE_TASK">CREATE_TASK (Generate operational to-do)</option>
                  <option value="REQUIRE_APPROVAL">REQUIRE_APPROVAL (Escalate to manager)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setRuleModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-orange text-white hover:bg-orange-600"
                >
                  Save Automation Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Custom Field Modal */}
      {fieldModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-white mb-2">
              Add Schema Custom Field
            </h3>

            <form onSubmit={handleCreateCustomField} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Entity
                </label>
                <select
                  value={cfEntity}
                  onChange={(e) => setCfEntity(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-bold"
                >
                  <option value="LEAD">Lead</option>
                  <option value="CUSTOMER">Customer</option>
                  <option value="PRODUCT">Product</option>
                  <option value="ORDER">Order</option>
                  <option value="INVOICE">Invoice</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Field Key Name (camelCase)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. urgentFlightDispatchRequired"
                  value={cfName}
                  onChange={(e) => setCfName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Display Label
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Urgent Flight Cargo Dispatch"
                  value={cfLabel}
                  onChange={(e) => setCfLabel(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Data Type
                </label>
                <select
                  value={cfType}
                  onChange={(e) => setCfType(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <option value="TEXT">Text</option>
                  <option value="NUMBER">Number</option>
                  <option value="DROPDOWN">Dropdown List</option>
                  <option value="BOOLEAN">Boolean (Yes/No)</option>
                  <option value="DATE">Date</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setFieldModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-printo-navy text-white hover:bg-slate-800"
                >
                  Register Field
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
