import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

export default function PermissionGate({ module, action = 'view', children, fallback = null }) {
  const { hasPermission } = useAuth();

  if (hasPermission(module, action)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="w-12 h-12 mx-auto rounded-full bg-rose-100 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center mb-3">
        <ShieldAlert className="w-6 h-6" />
      </div>
      <h3 className="font-heading font-bold text-lg text-slate-800 dark:text-white">
        Access Restricted
      </h3>
      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
        Your assigned role does not hold '{action}' privileges on the '{module}' module. Please request permission from your Department Head or Super Admin.
      </p>
    </div>
  );
}
