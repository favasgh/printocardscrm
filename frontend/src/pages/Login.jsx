import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('favas@printocards.com');
  const [password, setPassword] = useState('Printo@123');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const demoAccounts = [
    { label: 'Super Admin', name: 'Favas Rahman', email: 'favas@printocards.com', dept: 'Management' },
    { label: 'Sales Head', name: 'Arun Kumar', email: 'arun.sales@printocards.com', dept: 'Sales' },
    { label: 'Telemarketing', name: 'Anjali Menon', email: 'anjali.tele@printocards.com', dept: 'Telemarketing' },
    { label: 'Production Head', name: 'Suresh Babu', email: 'suresh.prod@printocards.com', dept: 'Production' },
    { label: 'Accounts Head', name: 'Kavitha M', email: 'kavitha.accounts@printocards.com', dept: 'Accounts' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigate('/');
    } else {
      setLocalError(res.message);
    }
  };

  const selectDemoAccount = (accEmail) => {
    setEmail(accEmail);
    setPassword('Printo@123');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-900 via-printo-navy to-slate-950 font-sans text-slate-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Icon */}
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-printo-orange to-orange-400 flex items-center justify-center shadow-lg shadow-orange-500/20 text-white font-semibold text-xl mb-4">
          P
        </div>
        <h1 className="text-2xl font-semibold font-heading tracking-tight text-white">
          Printo Cards and Technologies
        </h1>
        <p className="mt-1 text-xs text-slate-400 font-normal">
          Enterprise ERP-CRM System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-slate-200/20 text-slate-800 dark:text-slate-100">

          {localError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{localError}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@printocards.com"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-printo-orange outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-printo-orange outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-printo-orange hover:bg-printo-orange-hover text-white font-bold text-sm rounded-xl shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In to PRINTO</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Selector */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 text-center">
              One-Click Demo Roles (Password: Printo@123)
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {demoAccounts.map((acc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectDemoAccount(acc.email)}
                  className={`px-3 py-1.5 rounded-lg text-left text-xs flex items-center justify-between transition border ${email === acc.email
                      ? 'bg-orange-50 dark:bg-orange-950/40 border-printo-orange text-printo-orange font-bold'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-600 dark:text-slate-300'
                    }`}
                >
                  <div className="truncate">
                    <span className="font-semibold">{acc.label}</span>
                    <span className="text-[10px] text-slate-400 ml-1.5">({acc.name} • {acc.dept})</span>
                  </div>
                  {email === acc.email && <CheckCircle2 className="w-3.5 h-3.5 text-printo-orange" />}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
