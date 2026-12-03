import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users, Search, Filter, Plus, Phone, MessageSquare, Mail,
  Building2, Shield, Calendar, Network, ChevronRight, X, Check
} from 'lucide-react';

export default function Employees() {
  const { hasPermission } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table' | 'orgChart'
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);

  // New Employee Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    departmentId: '',
    roleId: '',
    designation: '',
    reportingManagerId: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, [selectedDept, selectedRole, search]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedDept) params.departmentId = selectedDept;
      if (selectedRole) params.roleId = selectedRole;
      if (search) params.search = search;

      const [empRes, deptRes, roleRes] = await Promise.all([
        api.get('/employees', { params }),
        api.get('/departments'),
        api.get('/roles')
      ]);

      if (empRes.data.success) setEmployees(empRes.data.employees);
      if (deptRes.data.success) setDepartments(deptRes.data.departments);
      if (roleRes.data.success) setRoles(roleRes.data.roles);
    } catch (err) {
      console.error('Failed to load employee directory:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/employees', formData);
      if (res.data.success) {
        setAddModalOpen(false);
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          mobile: '',
          departmentId: '',
          roleId: '',
          designation: '',
          reportingManagerId: ''
        });
        fetchInitialData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create employee');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white">
            Employee Master & Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            25 staff seeded across 12 departments • Org chart, reporting lines & role assignments
          </p>
        </div>

        {/* View Switcher & Add Action */}
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Cards
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode('orgChart')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'orgChart'
                  ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Network className="w-3.5 h-3.5" /> Org Chart
            </button>
          </div>

          {hasPermission('employees', 'create') && (
            <button
              onClick={() => setAddModalOpen(true)}
              className="px-3.5 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> Add Employee
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID (PCT-001), designation, phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-printo-orange"
          />
        </div>

        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Departments (12)</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>{d.name} ({d.code})</option>
          ))}
        </select>

        <select
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Roles</option>
          {roles.map((r) => (
            <option key={r._id} value={r._id}>{r.name}</option>
          ))}
        </select>
      </div>

      {/* VIEW 1: CARDS GRID */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {employees.map((emp) => (
            <div
              key={emp._id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-printo-navy text-white flex items-center justify-center font-semibold text-lg uppercase shadow-sm">
                      {emp.firstName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white">
                        {emp.firstName} {emp.lastName}
                      </h3>
                      <p className="text-[11px] font-semibold text-printo-orange">
                        {emp.employeeId} • {emp.designation}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600">
                    {emp.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500 py-2 border-y border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Department:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {emp.departmentId?.name || 'Unassigned'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Assigned Role:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {emp.roleId?.name || 'Staff'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Reports To:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {emp.reportingManagerId ? `${emp.reportingManagerId.firstName} ${emp.reportingManagerId.lastName}` : 'Managing Director'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Communication Actions */}
              <div className="mt-4 pt-3 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">{emp.email}</span>
                <div className="flex items-center gap-1.5">
                  <a
                    href={`tel:${emp.mobile}`}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-printo-orange hover:bg-orange-50 dark:hover:bg-slate-800 transition"
                    title="Call Employee"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`https://wa.me/${emp.whatsapp?.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-50 dark:hover:bg-slate-800 transition"
                    title="Chat on WhatsApp"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* VIEW 2: TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4">Role / Scope</th>
                  <th className="py-3 px-4">Reports To</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {employees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-white">
                      {emp.firstName} {emp.lastName}
                      <div className="text-[10px] text-slate-400 font-normal">{emp.employeeId}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-600 dark:text-slate-300">
                      {emp.departmentId?.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {emp.designation}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 dark:bg-orange-950/40 text-printo-orange">
                        {emp.roleId?.name} ({emp.roleId?.dataScope})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {emp.reportingManagerId ? `${emp.reportingManagerId.firstName} ${emp.reportingManagerId.lastName}` : 'CEO'}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono">
                      {emp.mobile}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                        {emp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: HIERARCHICAL ORG CHART VIEW */}
      {viewMode === 'orgChart' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-center max-w-sm mx-auto mb-8">
            <h3 className="font-heading font-bold text-lg text-slate-800 dark:text-white">
              Corporate Reporting Structure
            </h3>
            <p className="text-xs text-slate-400">
              Printo Cards & Technologies • Hierarchy from Managing Director down to Department Leads & Operations
            </p>
          </div>

          <div className="space-y-6 max-w-3xl mx-auto">
            {/* Level 1: CEO */}
            <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-printo-orange/40 text-center">
              <span className="text-[10px] font-bold bg-printo-orange text-white px-2 py-0.5 rounded-full uppercase">Level 1 - Executive Command</span>
              <h4 className="font-heading font-bold text-base text-slate-900 dark:text-white mt-1">Favas Rahman (PCT-001)</h4>
              <p className="text-xs text-printo-orange font-semibold">Managing Director & CEO • Super Admin</p>
            </div>

            {/* Level 2: General Manager */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center max-w-md mx-auto">
              <span className="text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-2 py-0.5 rounded-full uppercase">Level 2 - Operations Oversight</span>
              <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white mt-1">Muhammed Rafi (PCT-002)</h4>
              <p className="text-xs text-slate-500 font-medium">General Manager & Director Ops • Administrator</p>
            </div>

            {/* Level 3: Department Heads Grid */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block text-center mb-4">
                Level 3 - Operating Department Heads (Reporting to General Manager / CEO)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {employees.filter(e => e.roleId?.code === 'DEPT_HEAD').map((head) => (
                  <div key={head._id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 text-left">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-orange-100 dark:bg-slate-700 text-printo-orange rounded">
                      {head.departmentId?.name}
                    </span>
                    <h5 className="font-bold text-xs text-slate-800 dark:text-white mt-1.5">
                      {head.firstName} {head.lastName}
                    </h5>
                    <p className="text-[10px] text-slate-500 truncate">{head.designation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
                Add New Employee to Directory
              </h3>
              <button onClick={() => setAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEmployee} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">First Name</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Corporate Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@printocards.com"
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 98470 xxxxx"
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Designation</label>
                  <input
                    type="text"
                    required
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Department</label>
                  <select
                    required
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Role / Scope</label>
                  <select
                    required
                    value={formData.roleId}
                    onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  >
                    <option value="">Select Role</option>
                    {roles.map((r) => (
                      <option key={r._id} value={r._id}>{r.name} ({r.dataScope})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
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
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
