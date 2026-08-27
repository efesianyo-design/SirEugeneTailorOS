/**
 * TailorMate Tasks Hub Screen
 * Manages daily atelier production steps with sub-tabs and interactive checkboxes
 */

import React, { useState, useMemo } from 'react';
import {
  CheckSquare,
  Square,
  Clock,
  AlertTriangle,
  Scissors,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  User,
  Sparkles,
  Layers,
  X
} from 'lucide-react';
import { TailorTask, SEED_TASKS, SEED_WORKERS, SEED_ORDERS } from '../../data/tailorMateData';

interface TasksTabProps {
  tasks: TailorTask[];
  onToggleTask: (taskId: string) => void;
  onAddNewTask: (task: TailorTask) => void;
}

export function TasksTab({ tasks, onToggleTask, onAddNewTask }: TasksTabProps) {
  // Sub-tabs: [Active] | [Delayed] | [Due Today] | [Due Tomorrow] | [Completed]
  const [activeSubTab, setActiveSubTab] = useState<
    'Active' | 'Delayed' | 'Due Today' | 'Due Tomorrow' | 'Completed'
  >('Active');

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New task form state
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newGarmentStyle, setNewGarmentStyle] = useState('3-Piece Tuxedo');
  const [newStepName, setNewStepName] = useState<TailorTask['stepName']>('Fabric Cutting');
  const [newArtisanId, setNewArtisanId] = useState('worker-3');
  const [newDueTime, setNewDueTime] = useState('14:00');
  const [newNotes, setNewNotes] = useState('');

  // Sub-tab definitions with counts
  const subTabs = [
    {
      id: 'Active' as const,
      label: 'Active',
      count: tasks.filter((t) => !t.completed && t.status !== 'Delayed').length
    },
    {
      id: 'Delayed' as const,
      label: 'Delayed',
      count: tasks.filter((t) => t.status === 'Delayed' && !t.completed).length,
      badgeColor: 'bg-rose-500 text-white'
    },
    {
      id: 'Due Today' as const,
      label: 'Due Today',
      count: tasks.filter((t) => t.status === 'Due Today' && !t.completed).length,
      badgeColor: 'bg-amber-500 text-slate-950'
    },
    {
      id: 'Due Tomorrow' as const,
      label: 'Due Tomorrow',
      count: tasks.filter((t) => t.status === 'Due Tomorrow' && !t.completed).length
    },
    {
      id: 'Completed' as const,
      label: 'Completed',
      count: tasks.filter((t) => t.completed).length,
      badgeColor: 'bg-emerald-500 text-white'
    }
  ];

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Sub-tab matching
      if (activeSubTab === 'Completed') {
        if (!t.completed) return false;
      } else if (activeSubTab === 'Delayed') {
        if (t.status !== 'Delayed' || t.completed) return false;
      } else if (activeSubTab === 'Due Today') {
        if (t.status !== 'Due Today' || t.completed) return false;
      } else if (activeSubTab === 'Due Tomorrow') {
        if (t.status !== 'Due Tomorrow' || t.completed) return false;
      } else if (activeSubTab === 'Active') {
        if (t.completed) return false;
      }

      // Search matching
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesClient = t.customerName.toLowerCase().includes(q);
        const matchesStep = t.stepName.toLowerCase().includes(q);
        const matchesArtisan = t.assignedArtisanName.toLowerCase().includes(q);
        const matchesOrder = t.orderNumber.toLowerCase().includes(q);
        if (!matchesClient && !matchesStep && !matchesArtisan && !matchesOrder) return false;
      }

      return true;
    });
  }, [tasks, activeSubTab, searchQuery]);

  // Handle Add Task
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim()) return;

    const artisan = SEED_WORKERS.find((w) => w.id === newArtisanId) || SEED_WORKERS[0];
    const createdTask: TailorTask = {
      id: `tsk-${Date.now()}`,
      orderId: `ord-gen-${Date.now()}`,
      orderNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: newCustomerName,
      garmentStyle: newGarmentStyle,
      stepName: newStepName,
      assignedArtisanName: artisan.name,
      assignedArtisanRole: artisan.roleTitle,
      assignedArtisanAvatar: artisan.name.split(' ').map((n) => n[0]).join('').slice(0, 2),
      dueDate: '2026-08-27',
      dueTime: newDueTime,
      status: 'Due Today',
      completed: false,
      notes: newNotes
    };

    onAddNewTask(createdTask);
    setShowAddModal(false);
    setNewCustomerName('');
    setNewNotes('');
  };

  return (
    <div className="flex flex-col space-y-4 pb-20">
      {/* --------------------------------------------------------------------- */}
      {/* 1. TOP HEADER & PROGRESS SUMMARY CARD */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-[#0F172A] rounded-2xl p-4 text-white shadow-lg border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black text-white tracking-tight">
              Atelier Task Operations
            </h2>
            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold px-2 py-0.5 rounded-full font-mono">
              Floor Queue
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {tasks.filter((t) => t.completed).length} of {tasks.length} tasks completed today
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New Task</span>
        </button>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 2. SUB-TABS BAR */}
      {/* --------------------------------------------------------------------- */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
        {subTabs.map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                  tab.badgeColor
                    ? tab.badgeColor
                    : isActive
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 3. SEARCH BAR */}
      {/* --------------------------------------------------------------------- */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search task step, client, or artisan..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-800 shadow-2xs"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
          >
            ✕
          </button>
        )}
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 4. TASK CARDS LIST */}
      {/* --------------------------------------------------------------------- */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-slate-300">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No {activeSubTab} Tasks</h4>
            <p className="text-xs text-slate-500 mt-1">All workshop operations are up to date</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            return (
              <div
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`bg-white rounded-2xl p-3.5 border transition-all cursor-pointer shadow-xs hover:shadow-md flex items-start gap-3 ${
                  task.completed
                    ? 'border-emerald-200 bg-emerald-50/30 opacity-75'
                    : task.status === 'Delayed'
                    ? 'border-rose-300 bg-rose-50/20'
                    : 'border-slate-200/90'
                }`}
              >
                {/* Interactive Checkbox */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleTask(task.id);
                  }}
                  className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                    task.completed
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'border-2 border-slate-300 hover:border-slate-500 text-transparent'
                  }`}
                >
                  {task.completed ? (
                    <CheckSquare className="w-4 h-4" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-300" />
                  )}
                </button>

                {/* Task Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-bold tracking-tight truncate ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {task.stepName}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      #{task.orderNumber}
                    </span>
                  </div>

                  {/* Customer Name & Style */}
                  <p className="text-[11px] font-semibold text-slate-700 mt-0.5 truncate">
                    {task.customerName} • <span className="text-slate-500 font-normal">{task.garmentStyle}</span>
                  </p>

                  {/* Notes if any */}
                  {task.notes && (
                    <p className="text-[10px] text-amber-800 bg-amber-50 rounded px-1.5 py-0.5 mt-1 line-clamp-1 border border-amber-200/60">
                      💡 {task.notes}
                    </p>
                  )}

                  {/* Bottom Meta: Assigned Artisan & Due Time */}
                  <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-full bg-slate-800 text-amber-300 font-bold text-[8px] flex items-center justify-center">
                        {task.assignedArtisanAvatar}
                      </div>
                      <span className="font-semibold text-slate-600 truncate">
                        {task.assignedArtisanName}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span
                        className={`font-semibold ${
                          task.status === 'Delayed'
                            ? 'text-rose-600 font-bold'
                            : task.status === 'Due Today'
                            ? 'text-amber-700 font-bold'
                            : 'text-slate-500'
                        }`}
                      >
                        {task.dueTime}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 5. ADD TASK MODAL */}
      {/* --------------------------------------------------------------------- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl text-slate-900 overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp">
            {/* Modal Header */}
            <div className="bg-[#0F172A] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-black">
                  <Plus className="w-5 h-5 stroke-[3]" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">Add Atelier Task</h3>
                  <p className="text-[10px] text-slate-300">Assign garment step to artisan</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateTask} className="p-4 space-y-3 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chief Emmanuel Adebayo"
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Garment Step *
                </label>
                <select
                  value={newStepName}
                  onChange={(e) => setNewStepName(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                >
                  <option value="Pattern Drafting">Pattern Drafting</option>
                  <option value="Fabric Cutting">Fabric Cutting</option>
                  <option value="Basting & Fusing">Basting & Fusing</option>
                  <option value="First Fitting Trial">First Fitting Trial</option>
                  <option value="Sleeve & Collar Assembly">Sleeve & Collar Assembly</option>
                  <option value="Embroidery & Handwork">Embroidery & Handwork</option>
                  <option value="Finishing & Buttonholes">Finishing & Buttonholes</option>
                  <option value="Steam Ironing & QC">Steam Ironing & QC</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Assigned Artisan
                </label>
                <select
                  value={newArtisanId}
                  onChange={(e) => setNewArtisanId(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                >
                  {SEED_WORKERS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.roleTitle})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Garment Style
                  </label>
                  <input
                    type="text"
                    value={newGarmentStyle}
                    onChange={(e) => setNewGarmentStyle(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Due Time
                  </label>
                  <input
                    type="time"
                    value={newDueTime}
                    onChange={(e) => setNewDueTime(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Craft Notes / Instructions
                </label>
                <input
                  type="text"
                  placeholder="e.g. Milanese hand stitch on lapel"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-amber-300 font-black rounded-xl text-xs tracking-wide shadow-md transition-all active:scale-95"
              >
                SCHEDULE ATELIER TASK
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
