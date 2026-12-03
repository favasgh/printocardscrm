import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Building2, Users, Shield, Plus, Edit, ChevronRight, X, Check,
  Briefcase, PhoneCall, Megaphone, Palette, Factory, CheckCircle2,
  Truck, PackageCheck, Receipt, Headset, Search
} from 'lucide-react';

const iconMap = {
  Shield, Briefcase, PhoneCall, Megaphone, Palette, Factory,
  CheckCircle2, Truck, PackageCheck, Receipt, Users, Headset, Building2
};

export default function Departments() {
  const { hasPermission } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState(null);
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [deptEmployees, setDeptEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/departments');
      if (res.data.success) {
        setDepartments(res.data.departments);
      }
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDept = async (dept) => {
    setSelectedDept(dept);
    setDeptModalOpen(true);
    try {
      setLoadingEmployees(true);
      const res = await api.get(`/departments/${dept._id}`);
      if (res.data.success) {
        setDeptEmployees(res.data.employees || []);
      }
    } catch (err) {
      console.error('Failed to fetch dept employees:', err);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const filteredDepts = departments.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.code.toLowerCase().includes(search.toLowerCase()) ||
    (d.description && d.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white">
            12 Operating Departments
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Departmental structures, designated department heads, active headcount & module permissions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search departments..."
              className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-printo-orange w-56"
            />
          </div>
        </div>
      </div>

      {/* Grid of Departments */}
      {loading ? (
        <div className="flex justify-center py-20 text-slate-400">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDepts.map((dept) => {
            const IconComponent = iconMap[dept.icon] || Building2;
            return (
              <div
                key={dept._id}
                onClick={() => handleOpenDept(dept)}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-printo-orange/40 transition cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-slate-800 text-printo-orange group-hover:bg-printo-orange group-hover:text-white flex items-center justify-center transition shadow-sm">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {dept.code}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white group-hover:text-printo-orange transition">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {dept.description || 'Core operating division of Printo Cards & Technologies'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">Head of Department:</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200 truncate max-w-[150px]">
                      {dept.headEmployeeId ? `${dept.headEmployeeId.firstName} ${dept.headEmployeeId.lastName}` : 'Unassigned'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">Active Staff:</span>
                    <span className="font-bold text-printo-orange bg-orange-50 dark:bg-orange-950/40 px-2 py-0.5 rounded-full">
                      {dept.employeeCount || 0} members
                    </span>
                  </div>

                  <div className="pt-2 flex items-center justify-end text-[11px] font-bold text-printo-orange group-hover:translate-x-1 transition">
                    <span>View Team & Modules →</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Department Team Modal */}
      {deptModalOpen && selectedDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">

            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-printo-orange text-white flex items-center justify-center shadow-md">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-slate-800 dark:text-white">
                    {selectedDept.name} ({selectedDept.code})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Department Team Directory & Enabled Modules
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDeptModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-5">

              {/* Allowed Modules */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Enabled Apps / Modules for this Department
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDept.allowedModules?.map((mod, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-slate-800 text-printo-orange border border-printo-orange/20 text-xs font-bold">
                      {mod.toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Department Team List */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Assigned Employees ({deptEmployees.length})</span>
                  <span className="text-printo-orange font-semibold">Kozhikode Main Office</span>
                </h4>

                {loadingEmployees ? (
                  <div className="py-8 text-center text-slate-400 text-xs">Loading team members...</div>
                ) : (
                  <div className="space-y-2">
                    {deptEmployees.map((emp) => (
                      <div
                        key={emp._id}
                        className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-printo-navy text-white flex items-center justify-center font-bold text-xs uppercase">
                            {emp.firstName.charAt(0)}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-800 dark:text-white">
                              {emp.firstName} {emp.lastName}
                              <span className="ml-2 text-[10px] text-slate-400 font-normal">
                                ({emp.employeeId})
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {emp.designation} • {emp.roleId?.name}
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600">
                            {emp.status}
                          </span>
                          <p className="text-[10px] text-slate-400 mt-0.5">{emp.mobile}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
