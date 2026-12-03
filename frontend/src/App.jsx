import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import HomeDashboard from './pages/HomeDashboard';
import Departments from './pages/Departments';
import Employees from './pages/Employees';
import RolesPermissions from './pages/RolesPermissions';
import AuditLogs from './pages/AuditLogs';
import OrganizationProfile from './pages/OrganizationProfile';
import Leads from './pages/Leads';
import LeadDetail from './pages/LeadDetail';
import Customers from './pages/Customers';
import FollowUpsTasks from './pages/FollowUpsTasks';
import Inventory from './pages/Inventory';
import Quotations from './pages/Quotations';
import Orders from './pages/Orders';
import DesignDesk from './pages/DesignDesk';
import ProductionFloor from './pages/ProductionFloor';
import QualityControl from './pages/QualityControl';
import DispatchLogistics from './pages/DispatchLogistics';
import Invoices from './pages/Invoices';
import PaymentsLedger from './pages/PaymentsLedger';
import PurchaseOrders from './pages/PurchaseOrders';
import Campaigns from './pages/Campaigns';
import WhatsAppDesk from './pages/WhatsAppDesk';
import SupportHelpdesk from './pages/SupportHelpdesk';
import WorkflowAutomation from './pages/WorkflowAutomation';
import HRAttendance from './pages/HRAttendance';
import ReportsBuilder from './pages/ReportsBuilder';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-printo-navy text-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-printo-orange"></div>
        <span className="ml-3 font-semibold text-sm">Initializing Printo Cards and Technologies ERP-CRM...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Module Placeholder Page for Next Phases
const ModuleUnderPhase = ({ phase, name, description }) => (
  <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-xl mx-auto mt-8">
    <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-100 dark:bg-orange-950/40 text-printo-orange flex items-center justify-center font-semibold text-xl mb-4">
      {phase}
    </div>
    <h2 className="font-heading font-bold text-xl text-slate-800 dark:text-white">
      {name}
    </h2>
    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
      {description}
    </p>
    <div className="mt-6 inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300">
      <span>Architected & ready for next phase delivery</span>
    </div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<HomeDashboard />} />
              <Route path="departments" element={<Departments />} />
              <Route path="employees" element={<Employees />} />
              <Route path="roles" element={<RolesPermissions />} />
              <Route path="audit-logs" element={<AuditLogs />} />
              <Route path="organization" element={<OrganizationProfile />} />

              {/* Connected in Phase 2 */}
              <Route path="leads" element={<Leads />} />
              <Route path="leads/:id" element={<LeadDetail />} />
              <Route path="customers" element={<Customers />} />
              <Route path="followups" element={<FollowUpsTasks />} />

              {/* Connected in Phase 3 */}
              <Route path="inventory" element={<Inventory />} />
              <Route path="quotations" element={<Quotations />} />
              <Route path="orders" element={<Orders />} />

              {/* Connected in Phase 4 */}
              <Route path="design" element={<DesignDesk />} />
              <Route path="production" element={<ProductionFloor />} />
              <Route path="qc" element={<QualityControl />} />
              <Route path="dispatch" element={<DispatchLogistics />} />

              {/* Connected in Phase 5 */}
              <Route path="purchase" element={<PurchaseOrders />} />
              <Route path="accounts" element={<PaymentsLedger />} />
              <Route path="invoices" element={<Invoices />} />

              {/* Connected in Phase 6 */}
              <Route path="campaigns" element={<Campaigns />} />
              <Route path="whatsapp" element={<WhatsAppDesk />} />
              <Route path="support" element={<SupportHelpdesk />} />

              {/* Connected in Phase 7 */}
              <Route path="workflows" element={<WorkflowAutomation />} />
              <Route path="hr" element={<HRAttendance />} />

              {/* Connected in Phase 8 */}
              <Route path="reports" element={<ReportsBuilder />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
