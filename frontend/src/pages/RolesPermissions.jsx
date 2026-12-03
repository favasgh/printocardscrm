import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Shield, Check, X, Lock, Save, Plus, AlertCircle, Sparkles
} from 'lucide-react';

export default function RolesPermissions() {
  const { hasPermission } = useAuth();
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const modulesList = [
    { key: 'dashboard', name: 'Dashboard' },
    { key: 'leads', name: 'Leads (CRM)' },
    { key: 'customers', name: 'Customers 360°' },
    { key: 'quotations', name: 'Quotations' },
    { key: 'orders', name: 'Sales Orders' },
    { key: 'design', name: 'Design Desk' },
    { key: 'production', name: 'Production Floor' },
    { key: 'qc', name: 'Quality Control' },
    { key: 'dispatch', name: 'Dispatch & Logistics' },
    { key: 'inventory', name: 'Products & Inventory' },
    { key: 'purchase', name: 'Purchase & Vendors' },
    { key: 'accounts', name: 'Accounts & GST Billing' },
    { key: 'departments', name: 'Departments' },
    { key: 'employees', name: 'Employees Directory' },
    { key: 'roles', name: 'Roles & RBAC' },
    { key: 'audit', name: 'System Audit Logs' }
  ];

  const actionsList = ['view', 'create', 'edit', 'delete', 'export', 'import', 'approve', 'assign'];

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const res = await api.get('/roles');
      if (res.data.success) {
        setRoles(res.data.roles);
        if (res.data.roles.length > 0) {
          setSelectedRole(res.data.roles[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load roles:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePermission = (moduleKey, action) => {
    if (!selectedRole || selectedRole.code === 'SUPER_ADMIN') return;

    const currentPermissions = [...(selectedRole.permissions || [])];
    const modIndex = currentPermissions.findIndex(p => p.module === moduleKey);

    if (modIndex >= 0) {
      const actions = [...(currentPermissions[modIndex].actions || [])];
      if (actions.includes(action)) {
        currentPermissions[modIndex].actions = actions.filter(a => a !== action);
      } else {
        currentPermissions[modIndex].actions.push(action);
      }
    } else {
      currentPermissions.push({
        module: moduleKey,
        actions: [action]
      });
    }

    setSelectedRole({ ...selectedRole, permissions: currentPermissions });
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    try {
      setSaving(true);
      setSuccessMessage('');
      const res = await api.put(`/roles/${selectedRole._id}`, {
        dataScope: selectedRole.dataScope,
        permissions: selectedRole.permissions
      });

      if (res.data.success) {
        setSuccessMessage('Permissions matrix successfully synchronized and persisted to MongoDB.');
        setTimeout(() => setSuccessMessage(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save role permissions');
    } finally {
      setSaving(false);
    }
  };

  const hasModuleAction = (moduleKey, action) => {
    if (!selectedRole) return false;
    if (selectedRole.code === 'SUPER_ADMIN') return true;
    const p = selectedRole.permissions?.find(p => p.module === moduleKey);
    return !!(p && p.actions?.includes(action));
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white">
            Roles & Permission Matrix
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Backend-enforced RBAC: Role × Module × Action with Data Visibility Scopes (OWN, TEAM, DEPARTMENT, ALL)
          </p>
        </div>

        {hasPermission('roles', 'edit') && (
          <button
            onClick={handleSavePermissions}
            disabled={saving || selectedRole?.code === 'SUPER_ADMIN'}
            className="px-4 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Permissions'}</span>
          </button>
        )}
      </div>

      {successMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-600 text-xs font-semibold rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Layout: Left Role Selector + Right Permission Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Roles List */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">
            Standard & Custom Roles ({roles.length})
          </h3>
          {roles.map((r) => (
            <button
              key={r._id}
              onClick={() => setSelectedRole(r)}
              className={`w-full p-3 rounded-xl text-left transition flex items-center justify-between ${
                selectedRole?._id === r._id
                  ? 'bg-orange-50 dark:bg-orange-950/40 border border-printo-orange/40 font-bold text-printo-orange'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div>
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  {r.name}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Scope: <span className="font-semibold">{r.dataScope}</span> • {r.assignedEmployeesCount || 0} staff
                </div>
              </div>
              {selectedRole?._id === r._id && (
                <div className="w-2 h-2 rounded-full bg-printo-orange"></div>
              )}
            </button>
          ))}
        </div>

        {/* Permission Grid for Selected Role */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          
          {selectedRole && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-bold text-lg text-slate-800 dark:text-white">
                    {selectedRole.name}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {selectedRole.code}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{selectedRole.description}</p>
              </div>

              {/* Data Scope Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Data Visibility Scope:</span>
                <select
                  value={selectedRole.dataScope}
                  disabled={selectedRole.code === 'SUPER_ADMIN'}
                  onChange={(e) => setSelectedRole({ ...selectedRole, dataScope: e.target.value })}
                  className="text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-printo-orange outline-none disabled:opacity-50"
                >
                  <option value="OWN">OWN (Own Records Only)</option>
                  <option value="TEAM">TEAM (Reporting Team Records)</option>
                  <option value="DEPARTMENT">DEPARTMENT (Department Wide)</option>
                  <option value="ALL">ALL (Company Wide / Multi-Branch)</option>
                </select>
              </div>
            </div>
          )}

          {selectedRole?.code === 'SUPER_ADMIN' && (
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 text-xs rounded-xl flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Super Admin holds full, unconstrained root privileges across all modules and actions.</span>
            </div>
          )}

          {/* Matrix Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-2.5 px-3">Module</th>
                  {actionsList.map((act) => (
                    <th key={act} className="py-2.5 px-3 text-center">{act}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {modulesList.map((mod) => (
                  <tr key={mod.key} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                      {mod.name}
                    </td>
                    {actionsList.map((act) => {
                      const enabled = hasModuleAction(mod.key, act);
                      const isSuper = selectedRole?.code === 'SUPER_ADMIN';

                      return (
                        <td key={act} className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            disabled={isSuper}
                            onClick={() => handleTogglePermission(mod.key, act)}
                            className={`w-6 h-6 rounded-lg inline-flex items-center justify-center transition ${
                              enabled
                                ? 'bg-printo-orange text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-300 hover:text-slate-400'
                            }`}
                          >
                            {enabled ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Field Level Security Note */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-printo-orange shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 dark:text-white">Field-Level Access Control Active:</span>
              <p className="mt-0.5 text-[11px] leading-relaxed">
                Cost Price (`costPrice`) and Gross Profit Margins (`margin`) on products and invoices are automatically redacted by the backend middleware for all roles except Accounts and Management.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
