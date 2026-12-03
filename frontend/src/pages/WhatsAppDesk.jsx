import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  MessageSquare, Search, Plus, Filter, Send, ExternalLink,
  Copy, Check, Globe, Phone, FileText, CheckCircle2, User,
  QrCode, Shield, Sliders, Play, Square, RefreshCw, AlertTriangle,
  Clock, CheckCircle, XCircle, UserX
} from 'lucide-react';

export default function WhatsAppDesk() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('click'); // 'click' | 'automation'
  const [templates, setTemplates] = useState([]);
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Click-to-WhatsApp State
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [recipientType, setRecipientType] = useState('LEAD'); // LEAD, CUSTOMER, MANUAL
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualCompany, setManualCompany] = useState('');
  const [manualProduct, setManualProduct] = useState('PVC Smart Cards');
  const [previewText, setPreviewText] = useState('');
  const [clickUrl, setClickUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [logged, setLogged] = useState(false);

  // Phase 9: Web Automation & Session State
  const [sessionData, setSessionData] = useState(null);
  const [queueItems, setQueueItems] = useState([]);
  const [optOutList, setOptOutList] = useState([]);
  const [newOptOutPhone, setNewOptOutPhone] = useState('');
  const [sessionLoading, setSessionLoading] = useState(false);
  const [autoRecipientPhone, setAutoRecipientPhone] = useState('');
  const [autoMessageText, setAutoMessageText] = useState('');
  const [queueResult, setQueueResult] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'automation') {
      fetchSessionData();
    }
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tplRes, leadRes, custRes] = await Promise.all([
        api.get('/whatsapp/templates'),
        api.get('/leads?view=list'),
        api.get('/customers')
      ]);

      if (tplRes.data.success) {
        setTemplates(tplRes.data.templates || []);
        if (tplRes.data.templates.length > 0) {
          setSelectedTemplateId(tplRes.data.templates[0]._id);
        }
      }
      if (leadRes.data.success) {
        setLeads(leadRes.data.leads || []);
        if (leadRes.data.leads.length > 0) {
          setSelectedRecipientId(leadRes.data.leads[0]._id);
        }
      }
      if (custRes.data.success) {
        setCustomers(custRes.data.customers || []);
      }
    } catch (err) {
      console.error('Failed to load WhatsApp data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSessionData = async () => {
    try {
      setSessionLoading(true);
      const [stRes, qRes, optRes] = await Promise.all([
        api.get('/whatsapp/session/status'),
        api.get('/whatsapp/queue'),
        api.get('/whatsapp/opt-out')
      ]);
      if (stRes.data.success) setSessionData(stRes.data.data);
      if (qRes.data.success) setQueueItems(qRes.data.queue || []);
      if (optRes.data.success) setOptOutList(optRes.data.optOutList || []);
    } catch (err) {
      console.error('Failed to fetch session data:', err);
    } finally {
      setSessionLoading(false);
    }
  };

  // Re-generate preview whenever form inputs change
  useEffect(() => {
    if (templates.length === 0 || !selectedTemplateId) return;

    let targetPhone = '';
    let variables = {
      product: manualProduct || 'PVC Cards',
      quote_link: 'https://printocards.com/q/PRN-789'
    };

    if (recipientType === 'LEAD') {
      const currentLead = leads.find(l => l._id === selectedRecipientId);
      if (currentLead) {
        targetPhone = currentLead.mobile || '';
        variables.name = currentLead.contactPerson || 'Customer';
        variables.company = currentLead.companyName || '';
      }
    } else if (recipientType === 'CUSTOMER') {
      const currentCust = customers.find(c => c._id === selectedRecipientId);
      if (currentCust) {
        targetPhone = currentCust.phone || currentCust.mobile || '';
        variables.name = currentCust.contactPerson || currentCust.companyName;
        variables.company = currentCust.companyName || '';
      }
    } else {
      targetPhone = manualPhone;
      variables.name = manualName || 'Sir/Madam';
      variables.company = manualCompany || '';
    }

    if (!targetPhone) {
      setPreviewText('Please select or specify a valid phone number.');
      setClickUrl('');
      return;
    }

    const generateLink = async () => {
      try {
        const res = await api.post('/whatsapp/generate-link', {
          templateId: selectedTemplateId,
          recipientMobile: targetPhone,
          variables,
          language: selectedLanguage
        });

        if (res.data.success) {
          setPreviewText(res.data.messageText);
          setClickUrl(res.data.clickUrl);
          setLogged(false);
        }
      } catch (err) {
        console.error('Link generation error:', err);
      }
    };

    generateLink();
  }, [
    selectedTemplateId, selectedLanguage, recipientType,
    selectedRecipientId, manualPhone, manualName, manualCompany, manualProduct,
    leads, customers, templates
  ]);

  const handleLaunchWhatsApp = async () => {
    if (!clickUrl) return;

    window.open(clickUrl, '_blank', 'noopener,noreferrer');

    try {
      const currentTemplate = templates.find(t => t._id === selectedTemplateId);
      await api.post('/whatsapp/log-sent', {
        leadId: recipientType === 'LEAD' ? selectedRecipientId : null,
        customerId: recipientType === 'CUSTOMER' ? selectedRecipientId : null,
        templateTitle: currentTemplate ? currentTemplate.title : 'Direct Chat',
        messagePreview: previewText,
        recipientMobile: manualPhone
      });
      setLogged(true);
    } catch (err) {
      console.error('Failed to log WhatsApp interaction:', err);
    }
  };

  const handleCopy = () => {
    if (previewText) {
      navigator.clipboard.writeText(previewText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Phase 9 Handlers
  const handleStartPairing = async () => {
    try {
      const res = await api.post('/whatsapp/session/start');
      if (res.data.success) fetchSessionData();
    } catch (err) {
      console.error('Start pairing error:', err);
    }
  };

  const handleConfirmPairing = async () => {
    try {
      const res = await api.post('/whatsapp/session/pair', { phoneNumber: '919074212345' });
      if (res.data.success) fetchSessionData();
    } catch (err) {
      console.error('Confirm pairing error:', err);
    }
  };

  const handleDisconnect = async () => {
    try {
      const res = await api.post('/whatsapp/session/disconnect');
      if (res.data.success) fetchSessionData();
    } catch (err) {
      console.error('Disconnect error:', err);
    }
  };

  const handleAddOptOut = async (e) => {
    e.preventDefault();
    if (!newOptOutPhone) return;
    try {
      await api.post('/whatsapp/opt-out', { phoneNumber: newOptOutPhone });
      setNewOptOutPhone('');
      fetchSessionData();
    } catch (err) {
      console.error('Opt-out add error:', err);
    }
  };

  const handleRemoveOptOut = async (phone) => {
    try {
      await api.delete('/whatsapp/opt-out', { data: { phoneNumber: phone } });
      fetchSessionData();
    } catch (err) {
      console.error('Opt-out delete error:', err);
    }
  };

  const handleQueueMessage = async (e) => {
    e.preventDefault();
    if (!autoRecipientPhone || !autoMessageText) return;
    try {
      const res = await api.post('/whatsapp/queue', {
        recipientMobile: autoRecipientPhone,
        messageText: autoMessageText
      });
      setQueueResult(res.data);
      setAutoRecipientPhone('');
      setAutoMessageText('');
      fetchSessionData();
    } catch (err) {
      console.error('Queue message error:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600">
              <MessageSquare className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-heading font-semibold text-slate-900 dark:text-white">
              WhatsApp Desk & Automation
            </h1>
            <span className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-mono">
              Printo Cards and Technologies
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Click-to-WhatsApp templates and background throttled dispatch engine
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('click')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'click'
              ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
              }`}
          >
            Click-to-WhatsApp
          </button>
          <button
            onClick={() => setActiveTab('automation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'automation'
              ? 'bg-white dark:bg-slate-900 text-printo-orange shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
              }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            Web Automation & QR
          </button>
        </div>
      </div>

      {/* TAB 1: CLICK-TO-WHATSAPP GENERATOR */}
      {activeTab === 'click' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Form */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Compose & Target Recipient
            </h2>

            {/* Recipient Source */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Select Recipient Type
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['LEAD', 'CUSTOMER', 'MANUAL'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setRecipientType(type)}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${recipientType === type
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Recipient Pickers */}
            {recipientType === 'LEAD' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select CRM Lead
                </label>
                <select
                  value={selectedRecipientId}
                  onChange={(e) => setSelectedRecipientId(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-white"
                >
                  {leads.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.companyName} ({l.contactPerson}) - {l.mobile}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {recipientType === 'CUSTOMER' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select Customer Account
                </label>
                <select
                  value={selectedRecipientId}
                  onChange={(e) => setSelectedRecipientId(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-white"
                >
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.companyName} ({c.contactPerson}) - {c.phone}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {recipientType === 'MANUAL' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mobile Number (with country code or 10-digit)
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 9895000000"
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Contact Name"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60"
                  />
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={manualCompany}
                    onChange={(e) => setManualCompany(e.target.value)}
                    className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60"
                  />
                </div>
              </div>
            )}

            {/* Template Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Select Message Template
              </label>
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-white font-medium"
              >
                {templates.map((tpl) => (
                  <option key={tpl._id} value={tpl._id}>
                    [{tpl.templateCode}] {tpl.title} ({tpl.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* WhatsApp Preview & Dispatch Box */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  2. Interactive Message Preview
                </span>
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-all cursor-pointer"
                >
                  {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  <span>{copied ? 'Copied' : 'Copy Text'}</span>
                </button>
              </div>

              {/* Chat Bubble */}
              <div className="bg-[#EFEAE2] dark:bg-slate-950/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner min-h-[220px]">
                <div className="bg-white dark:bg-slate-800 max-w-md p-4 rounded-2xl rounded-tl-none shadow-md space-y-2 border border-slate-100 dark:border-slate-700">
                  <p className="text-xs text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                    {previewText}
                  </p>
                  <div className="text-[10px] text-slate-400 text-right font-mono">
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ✓✓
                  </div>
                </div>
              </div>

              {logged && (
                <div className="mt-3 p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2 font-semibold">
                  <CheckCircle2 size={14} />
                  <span>Interaction successfully recorded to CRM activity timeline.</span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Launches official WhatsApp Desktop or Web client via <span className="font-mono text-emerald-600">wa.me</span> protocol.
              </span>

              <button
                onClick={handleLaunchWhatsApp}
                disabled={!clickUrl}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
              >
                <Send size={14} />
                <span>Send on WhatsApp</span>
                <ExternalLink size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WHATSAPP WEB AUTOMATION & QR PAIRING CONSOLE */}
      {activeTab === 'automation' && (
        <div className="space-y-6">
          {/* Session Status Banner */}
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${sessionData?.status === 'CONNECTED'
                ? 'bg-emerald-100 text-emerald-600'
                : sessionData?.status === 'SCAN_QR'
                  ? 'bg-amber-100 text-amber-600'
                  : 'bg-slate-100 text-slate-600'
                }`}>
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-semibold text-slate-900 dark:text-white text-base">
                    Business WhatsApp Web Daemon
                  </h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sessionData?.status === 'CONNECTED'
                    ? 'bg-emerald-100 text-emerald-700'
                    : sessionData?.status === 'SCAN_QR'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-rose-100 text-rose-700'
                    }`}>
                    {sessionData?.status || 'DISCONNECTED'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {sessionData?.connectedNumber
                    ? `Active Session on +${sessionData.connectedNumber} • Primary Printo Cards and Technologies Dispatch Desk`
                    : 'Not paired. Click Initiate to pair business smartphone.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {sessionData?.status === 'DISCONNECTED' && (
                <button
                  onClick={handleStartPairing}
                  className="px-4 py-2 bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-sm transition"
                >
                  Initiate QR Pairing
                </button>
              )}

              {sessionData?.status === 'SCAN_QR' && (
                <>
                  <button
                    onClick={handleConfirmPairing}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Smartphone Scan
                  </button>
                  <button
                    onClick={handleDisconnect}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
                  >
                    Cancel
                  </button>
                </>
              )}

              {sessionData?.status === 'CONNECTED' && (
                <button
                  onClick={handleDisconnect}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
                >
                  Disconnect Session
                </button>
              )}
            </div>
          </div>

          {/* QR Code Card if SCAN_QR */}
          {sessionData?.status === 'SCAN_QR' && (
            <div className="p-8 bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-printo-orange/40 text-center max-w-md mx-auto shadow-sm">
              <div className="w-48 h-48 mx-auto bg-slate-100 dark:bg-slate-800 rounded-2xl flex flex-col items-center justify-center p-4 border border-slate-200 dark:border-slate-700 shadow-inner">
                <QrCode className="w-32 h-32 text-slate-800 dark:text-white" />
                <span className="text-[10px] font-mono text-slate-500 mt-2 truncate w-full">
                  {sessionData.qrCode}
                </span>
              </div>
              <h4 className="font-heading font-semibold text-sm text-slate-900 dark:text-white mt-4">
                Scan with WhatsApp Web Scanner
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Open WhatsApp on phone &gt; Linked Devices &gt; Link a Device and point camera at the screen.
              </p>
            </div>
          )}

          {/* Safety Throttling Controls & Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-slate-500">Daily Anti-Ban Quota</span>
                <Shield className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-slate-900 dark:text-white">
                  {sessionData?.dailyMessageCount || 0}
                </span>
                <span className="text-xs text-slate-400">/ {sessionData?.dailyLimit || 150} msgs today</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{
                    width: `${Math.min(100, ((sessionData?.dailyMessageCount || 0) / (sessionData?.dailyLimit || 150)) * 100)}%`
                  }}
                />
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-slate-500">Jitter Throttle Delay</span>
                <Clock className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-2xl font-semibold text-slate-900 dark:text-white mt-2">
                {sessionData?.throttleMinSeconds || 5}s - {sessionData?.throttleMaxSeconds || 15}s
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Random delay to simulate human typing</p>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-slate-500">Opt-Out Registry</span>
                <UserX className="w-4 h-4 text-rose-500" />
              </div>
              <p className="text-2xl font-semibold text-slate-900 dark:text-white mt-2">
                {optOutList.length} Numbers
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Strict anti-spam blacklist</p>
            </div>
          </div>

          {/* Quick Dispatcher & Opt-Out Management */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Quick Throttled Dispatcher Form */}
            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Queue Automated Message (Safe Throttled)
              </h3>
              <form onSubmit={handleQueueMessage} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Recipient Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 919876543210"
                    value={autoRecipientPhone}
                    onChange={(e) => setAutoRecipientPhone(e.target.value)}
                    required
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Message Body
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Hi, your order proof has been updated..."
                    value={autoMessageText}
                    onChange={(e) => setAutoMessageText(e.target.value)}
                    required
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-printo-orange hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-sm transition"
                >
                  Enqueue for Safe Dispatch
                </button>
              </form>

              {queueResult && (
                <div className={`p-3 rounded-xl text-xs font-semibold ${queueResult.blocked
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                  {queueResult.message}
                </div>
              )}
            </div>

            {/* Opt-Out Registry Manager */}
            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Opt-Out / Unsubscribe Registry ({optOutList.length})
              </h3>
              <form onSubmit={handleAddOptOut} className="flex gap-2">
                <input
                  type="tel"
                  placeholder="Add phone to blacklist..."
                  value={newOptOutPhone}
                  onChange={(e) => setNewOptOutPhone(e.target.value)}
                  className="flex-1 text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
                >
                  Add
                </button>
              </form>

              <div className="max-h-48 overflow-y-auto space-y-2">
                {optOutList.map((phone, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs">
                    <span className="font-mono text-slate-800 dark:text-slate-200">+{phone}</span>
                    <button
                      onClick={() => handleRemoveOptOut(phone)}
                      className="text-[11px] text-rose-600 hover:underline font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Outgoing Queue Monitor */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white">
                Live Background Dispatch Queue ({queueItems.length})
              </span>
              <button
                onClick={fetchSessionData}
                className="text-[11px] text-printo-orange hover:underline font-bold"
              >
                Refresh Queue
              </button>
            </div>
            <div className="overflow-x-auto max-h-64">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Queue ID</th>
                    <th className="py-2.5 px-4 font-semibold">Recipient</th>
                    <th className="py-2.5 px-4 font-semibold">Message Preview</th>
                    <th className="py-2.5 px-4 font-semibold">Status</th>
                    <th className="py-2.5 px-4 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {queueItems.map((q) => (
                    <tr key={q.id}>
                      <td className="py-2.5 px-4 font-mono text-[11px]">{q.id}</td>
                      <td className="py-2.5 px-4 font-mono text-[11px]">+{q.recipientMobile}</td>
                      <td className="py-2.5 px-4 max-w-xs truncate text-[11px]">{q.messageText}</td>
                      <td className="py-2.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${q.status === 'SENT'
                          ? 'bg-emerald-100 text-emerald-700'
                          : q.status === 'SENDING'
                            ? 'bg-blue-100 text-blue-700 animate-pulse'
                            : 'bg-amber-100 text-amber-700'
                          }`}>
                          {q.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-[10px] text-slate-500">
                        {new Date(q.createdAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                  {queueItems.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">
                        Queue is empty. No pending messages.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
