import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Clock, CheckCircle2, AlertCircle, Calendar, Plus, PhoneCall,
  MessageSquare, User, Check, X, MoreVertical, Layers, ArrowRight
} from 'lucide-react';

export default function FollowUpsTasks() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('followups'); // 'followups' | 'calendar' | 'tasks'
  const [followUps, setFollowUps] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Complete Followup Modal
  const [completeModalItem, setCompleteModalItem] = useState(null);
  const [outcomeNotes, setOutcomeNotes] = useState('');
  const [salesOutcome, setSalesOutcome] = useState('Interested');

  // New Task Modal
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [fRes, tRes] = await Promise.all([
        api.get('/followups'),
        api.get('/tasks')
      ]);

      if (fRes.data.success) setFollowUps(fRes.data.followUps || []);
      if (tRes.data.success) setTasks(tRes.data.tasks || []);
    } catch (err) {
      console.error('Failed to load follow-ups / tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteFollowUp = async (e) => {
    e.preventDefault();
    if (!completeModalItem) return;
    try {
      await api.patch(`/followups/${completeModalItem._id}/complete`, {
        outcomeNotes,
        salesOutcome
      });
      setCompleteModalItem(null);
      setOutcomeNotes('');
      fetchData();
    } catch (err) {
      alert('Failed to complete follow-up');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', {
        title: taskTitle,
        description: taskDesc,
        dueDate: taskDueDate,
        priority: taskPriority,
        assignedTo: user._id
      });
      setTaskModalOpen(false);
      setTaskTitle('');
      setTaskDesc('');
      fetchData();
    } catch (err) {
      alert('Failed to create task');
    }
  };

  const handleToggleChecklist = async (taskId, index) => {
    const task = tasks.find(t => t._id === taskId);
    if (!task) return;
    const checklist = [...task.checklist];
    checklist[index].completed = !checklist[index].completed;

    try {
      await api.put(`/tasks/${taskId}`, { checklist });
      fetchData();
    } catch (err) {
      console.error('Failed to toggle checklist', err);
    }
  };

  const handleUpdateTaskStatus = async (taskId, nextStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: nextStatus });
      fetchData();
    } catch (err) {
      alert('Failed to update task');
    }
  };

  const overdueFollowUps = followUps.filter(f => f.status === 'PENDING' && new Date(f.scheduledAt) < new Date());
  const pendingFollowUps = followUps.filter(f => f.status === 'PENDING' && new Date(f.scheduledAt) >= new Date());
  const completedFollowUps = followUps.filter(f => f.status === 'COMPLETED');

  return (
    <div className="space-y-6">

      {/* Top Banner & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-800 dark:text-white flex items-center gap-2">
            Follow-ups, Tasks & Calendar
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Telemarketing call queues, scheduled reminders, shared operational calendar & cross-department tasks
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('followups')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'followups'
                ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Follow-ups ({pendingFollowUps.length + overdueFollowUps.length})
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'calendar'
                ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Shared Calendar
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'tasks'
                ? 'bg-white dark:bg-slate-700 text-printo-orange shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              <Layers className="w-3.5 h-3.5" /> Tasks Board
            </button>
          </div>

          {activeTab === 'tasks' && (
            <button
              onClick={() => setTaskModalOpen(true)}
              className="px-3.5 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> New Task
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: FOLLOW-UPS LIST */}
      {activeTab === 'followups' && (
        <div className="space-y-6">

          {/* Overdue Section (Highlighted Prominently) */}
          {overdueFollowUps.length > 0 && (
            <div className="bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-sm">
                <AlertCircle className="w-5 h-5" />
                <span>Overdue Follow-ups ({overdueFollowUps.length} require immediate attention)</span>
              </div>

              <div className="space-y-2">
                {overdueFollowUps.map((f) => (
                  <div key={f._id} className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-rose-200 dark:border-rose-900 flex items-center justify-between shadow-sm">
                    <div>
                      <div className="font-bold text-xs text-slate-800 dark:text-white flex items-center gap-2">
                        <span className="text-[10px] bg-rose-100 text-rose-700 font-mono px-2 py-0.5 rounded font-bold">
                          {f.type}
                        </span>
                        {f.title}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {f.leadId ? `${f.leadId.companyName} (${f.leadId.contactPerson})` : f.customerId?.companyName} • Due: {new Date(f.scheduledAt).toLocaleString()}
                      </p>
                    </div>

                    <button
                      onClick={() => setCompleteModalItem(f)}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
                    >
                      Complete & Log Call
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Pending Follow-ups */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white flex items-center justify-between">
              <span>Upcoming Scheduled Follow-ups ({pendingFollowUps.length})</span>
            </h3>

            {pendingFollowUps.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No upcoming follow-ups scheduled.</p>
            ) : (
              <div className="space-y-2">
                {pendingFollowUps.map((f) => (
                  <div key={f._id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-slate-800 dark:text-white flex items-center gap-2">
                        <span className="text-[10px] bg-purple-100 text-purple-700 font-mono px-2 py-0.5 rounded font-bold">
                          {f.type}
                        </span>
                        {f.title}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {f.leadId ? `${f.leadId.companyName} (${f.leadId.contactPerson})` : f.customerId?.companyName} • Scheduled: {new Date(f.scheduledAt).toLocaleString()}
                      </p>
                    </div>

                    <button
                      onClick={() => setCompleteModalItem(f)}
                      className="px-3 py-1.5 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-bold rounded-xl shadow-sm transition"
                    >
                      Complete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed History */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-sm text-slate-400 uppercase tracking-wider">
              Completed Follow-up History ({completedFollowUps.length})
            </h3>
            <div className="space-y-2 text-xs">
              {completedFollowUps.map((f) => (
                <div key={f._id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-500 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300">[{f.type}] {f.title}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">{f.outcomeNotes}</p>
                  </div>
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                    Done on {f.completedAt ? new Date(f.completedAt).toLocaleDateString() : 'Completed'}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: SHARED CALENDAR VIEW */}
      {activeTab === 'calendar' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Scheduled Calendar Events & Dispatches
            </h3>
            <span className="text-xs font-semibold text-slate-400">Current Week View</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, idx) => (
              <div key={day} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl min-h-[140px] border border-slate-200 dark:border-slate-700">
                <span className="font-bold text-xs text-slate-700 dark:text-slate-300 block mb-2">{day}</span>
                {idx === 0 && (
                  <div className="p-2 bg-purple-100 text-purple-900 rounded-lg text-[10px] font-semibold shadow-sm mb-1">
                    📞 Discuss PVC Card Pricing
                  </div>
                )}
                {idx === 1 && (
                  <div className="p-2 bg-orange-100 text-orange-900 rounded-lg text-[10px] font-bold shadow-sm mb-1">
                    📦 Aster MIMS OP Samples
                  </div>
                )}
                {idx === 2 && (
                  <div className="p-2 bg-emerald-100 text-emerald-900 rounded-lg text-[10px] font-bold shadow-sm mb-1">
                    💬 WhatsApp Primacy 2 Specs
                  </div>
                )}
                {idx === 3 && (
                  <div className="p-2 bg-blue-100 text-blue-900 rounded-lg text-[10px] font-bold shadow-sm mb-1">
                    🤝 Raviz Kadavu Resort Visit
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: TASKS BOARD */}
      {activeTab === 'tasks' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {['TODO', 'IN_PROGRESS', 'COMPLETED'].map((status) => {
            const statusTasks = tasks.filter(t => t.status === status);
            return (
              <div key={status} className="bg-slate-100/70 dark:bg-slate-900/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-heading font-semibold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {status}
                  </span>
                  <span className="text-xs font-bold text-slate-400">{statusTasks.length}</span>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto">
                  {statusTasks.map((t) => (
                    <div key={t._id} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-xs text-slate-800 dark:text-white">{t.title}</h4>
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${t.priority === 'URGENT' ? 'bg-rose-100 text-rose-700' : 'bg-orange-100 text-orange-700'
                          }`}>
                          {t.priority}
                        </span>
                      </div>

                      {t.description && (
                        <p className="text-[11px] text-slate-500 leading-relaxed">{t.description}</p>
                      )}

                      {/* Checklist */}
                      {t.checklist?.length > 0 && (
                        <div className="space-y-1 pt-1">
                          {t.checklist.map((item, i) => (
                            <label key={i} className="flex items-center gap-2 text-[11px] cursor-pointer text-slate-600 dark:text-slate-300">
                              <input
                                type="checkbox"
                                checked={item.completed}
                                onChange={() => handleToggleChecklist(t._id, i)}
                                className="rounded text-printo-orange"
                              />
                              <span className={item.completed ? 'line-through text-slate-400' : ''}>{item.text}</span>
                            </label>
                          ))}
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center text-[10px] text-slate-400">
                        <span>Due: {new Date(t.dueDate).toLocaleDateString()}</span>
                        <div className="flex gap-1">
                          {status !== 'COMPLETED' && (
                            <button
                              onClick={() => handleUpdateTaskStatus(t._id, status === 'TODO' ? 'IN_PROGRESS' : 'COMPLETED')}
                              className="font-bold text-printo-orange hover:underline"
                            >
                              Move →
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* COMPLETE FOLLOW-UP MODAL */}
      {completeModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Log Follow-up Outcome & Call Notes
            </h3>
            <form onSubmit={handleCompleteFollowUp} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Sales Outcome</label>
                <select
                  value={salesOutcome}
                  onChange={(e) => setSalesOutcome(e.target.value)}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                >
                  <option value="Interested">Interested</option>
                  <option value="Details Sent on WhatsApp">Details Sent on WhatsApp</option>
                  <option value="Price Shared">Price Shared</option>
                  <option value="Sample Requested">Sample Requested</option>
                  <option value="Quotation Sent">Quotation Sent</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Order Confirmed">Order Confirmed</option>
                  <option value="Call Back">Call Back</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Outcome Notes / Next Step</label>
                <textarea
                  rows={3}
                  required
                  value={outcomeNotes}
                  onChange={(e) => setOutcomeNotes(e.target.value)}
                  placeholder="Discussed requirements; requested proforma invoice..."
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCompleteModalItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Mark Completed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE NEW TASK MODAL */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Create Cross-Department Task
            </h3>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Verify RFID chip frequency for Kadavu Resort"
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Description</label>
                <textarea
                  rows={2}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Instructions for the assignee..."
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
