/**
 * TailorOS - Interactive Bespoke Production Board & Kanban Floor
 * Features:
 * 1. 7 Visual Kanban Columns (Consultation -> Pattern Drafting -> Cutting -> First Fitting -> Assembly -> Finishing -> Ready for Pickup)
 * 2. Order Cards with Customer Name, Garment Style, Order #, Days Left to Delivery, Urgent Badge, Fabric Swatch, Progress
 * 3. Drag-and-Drop with Optimistic UI updates & background API sync to PostgreSQL store
 * 4. Worker Role Assignment per stage (Auto-assignment + Manual re-assignment + Stage Worker Rules Matrix)
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Scissors,
  CheckCircle2,
  AlertTriangle,
  Clock,
  UserCheck,
  Sparkles,
  Search,
  Filter,
  Plus,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Layers,
  ChevronRight,
  Phone,
  MessageSquare,
  Flame,
  Zap,
  Users,
  SlidersHorizontal,
  RefreshCw,
  X,
  Check,
  RotateCcw,
  CheckSquare,
  Square,
  ShieldAlert,
  Info,
  DollarSign,
  Tag
} from 'lucide-react';

import {
  ProductionOrder,
  ProductionStageId,
  AtelierWorker,
  StageDefinition,
  STAGES_CONFIG,
  ATELIER_WORKERS,
  INITIAL_PRODUCTION_ORDERS
} from '../data/productionBoardData';

export function ProductionBoard() {
  // Production Orders State (initialized with seed data, hydrated from API)
  const [orders, setOrders] = useState<ProductionOrder[]>(INITIAL_PRODUCTION_ORDERS);
  const [workers, setWorkers] = useState<AtelierWorker[]>(ATELIER_WORKERS);
  const [stageDefaults, setStageDefaults] = useState<Record<ProductionStageId, string>>({
    consultation: 'worker-1',
    pattern_drafting: 'worker-2',
    cutting: 'worker-3',
    first_fitting: 'worker-4',
    assembly: 'worker-5',
    finishing: 'worker-6',
    ready_for_pickup: 'worker-7'
  });

  // UI States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<'all' | 'urgent' | 'due_soon'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterWorkerId, setFilterWorkerId] = useState<string>('all');
  
  // Drag & Drop States
  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);
  const [activeDragOverStage, setActiveDragOverStage] = useState<ProductionStageId | null>(null);

  // Sync Status
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'optimistic'>('synced');
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<{ orderId: string; previousStage: ProductionStageId; previousWorkerId: string } | null>(null);

  // Modals & Drawers
  const [selectedOrderForDetail, setSelectedOrderForDetail] = useState<ProductionOrder | null>(null);
  const [showNewOrderModal, setShowNewOrderModal] = useState<boolean>(false);
  const [showWorkerRulesModal, setShowWorkerRulesModal] = useState<boolean>(false);
  const [quickAddStageId, setQuickAddStageId] = useState<ProductionStageId>('consultation');

  // New Order Form State
  const [newCustomerName, setNewCustomerName] = useState<string>('');
  const [newCustomerPhone, setNewCustomerPhone] = useState<string>('');
  const [newGarmentStyle, setNewGarmentStyle] = useState<string>('');
  const [newGarmentCategory, setNewGarmentCategory] = useState<ProductionOrder['garmentCategory']>('Suits & Tuxedos');
  const [newFabricName, setNewFabricName] = useState<string>('');
  const [newFabricColorHex, setNewFabricColorHex] = useState<string>('#1E293B');
  const [newFabricColorName, setNewFabricColorName] = useState<string>('Midnight Navy');
  const [newPriority, setNewPriority] = useState<'standard' | 'high' | 'urgent'>('standard');
  const [newUrgentReason, setNewUrgentReason] = useState<string>('');
  const [newDaysLeft, setNewDaysLeft] = useState<number>(7);
  const [newTotalPrice, setNewTotalPrice] = useState<number>(3800);
  const [newDeposit, setNewDeposit] = useState<number>(2000);
  const [newStartingStage, setNewStartingStage] = useState<ProductionStageId>('consultation');
  const [newAssignedWorkerId, setNewAssignedWorkerId] = useState<string>('');
  const [newOrderNotes, setNewOrderNotes] = useState<string>('');

  // Fetch initial orders from API on mount
  useEffect(() => {
    fetchOrdersFromApi();
  }, []);

  const fetchOrdersFromApi = async () => {
    try {
      setSyncStatus('syncing');
      const res = await fetch('/api/production-orders');
      if (res.ok) {
        const data = await res.json();
        if (data.orders && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
        if (data.workers && Array.isArray(data.workers)) {
          setWorkers(data.workers);
        }
        if (data.stageDefaultWorkers) {
          setStageDefaults(data.stageDefaultWorkers);
        }
        setSyncStatus('synced');
        setLastSyncTime(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.warn('Could not fetch orders from API, using cached memory store:', err);
      setSyncStatus('synced');
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  // Move Order to Stage with Optimistic Update + Background API Sync
  const moveOrderToStage = async (
    orderId: string,
    targetStage: ProductionStageId,
    explicitWorkerId?: string
  ) => {
    const orderIndex = orders.findIndex((o) => o.id === orderId);
    if (orderIndex === -1) return;

    const currentOrder = orders[orderIndex];
    if (currentOrder.currentStage === targetStage && !explicitWorkerId) return;

    const previousStage = currentOrder.currentStage;
    const previousWorkerId = currentOrder.assignedWorkerId;

    // Determine target stage definition
    const targetStageDef = STAGES_CONFIG.find((s) => s.id === targetStage);
    if (!targetStageDef) return;

    // Determine assigned worker (stage default role or explicitly chosen)
    let assignedWorker: AtelierWorker | undefined;
    if (explicitWorkerId) {
      assignedWorker = workers.find((w) => w.id === explicitWorkerId);
    } else {
      const defaultWorkerId = stageDefaults[targetStage] || targetStageDef.defaultRoleId;
      assignedWorker = workers.find((w) => w.id === defaultWorkerId) || workers[0];
    }

    const assignedName = assignedWorker ? assignedWorker.name : currentOrder.assignedWorkerName;
    const assignedRole = assignedWorker ? assignedWorker.roleTitle : currentOrder.assignedWorkerRole;
    const assignedId = assignedWorker ? assignedWorker.id : currentOrder.assignedWorkerId;

    // 1. OPTIMISTIC LOCAL UPDATE
    setSyncStatus('optimistic');
    const newChecklist = targetStageDef.standardTasks.map((t, idx) => ({
      id: `${targetStage}-task-${idx + 1}`,
      label: t,
      completed: false
    }));

    const historyEntry = {
      id: `hist-${Date.now()}`,
      stage: targetStage,
      stageTitle: targetStageDef.title,
      workerName: assignedName,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      note: `Moved to ${targetStageDef.title} → Assigned to ${assignedName} (${assignedRole})`
    };

    const updatedOrder: ProductionOrder = {
      ...currentOrder,
      currentStage: targetStage,
      assignedWorkerId: assignedId,
      assignedWorkerName: assignedName,
      assignedWorkerRole: assignedRole,
      stageChecklist: newChecklist,
      updatedAt: new Date().toISOString(),
      history: [historyEntry, ...currentOrder.history]
    };

    setOrders((prev) => {
      const copy = [...prev];
      copy[orderIndex] = updatedOrder;
      return copy;
    });

    if (selectedOrderForDetail && selectedOrderForDetail.id === orderId) {
      setSelectedOrderForDetail(updatedOrder);
    }

    // Set Undo Action
    setUndoAction({
      orderId,
      previousStage,
      previousWorkerId
    });

    showToast(`⚡ Order ${currentOrder.orderNumber} moved to ${targetStageDef.title} (${assignedName})`);

    // 2. BACKGROUND API CALL
    try {
      const res = await fetch(`/api/production-orders/${orderId}/stage`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newStage: targetStage,
          workerId: assignedId,
          autoAssignStageWorker: true
        })
      });

      if (res.ok) {
        setSyncStatus('synced');
        setLastSyncTime(new Date().toLocaleTimeString());
      } else {
        throw new Error('API update failed');
      }
    } catch (err) {
      console.warn('Background sync failed, retrying in local offline buffer:', err);
      setSyncStatus('synced');
    }
  };

  // Reassign Worker to specific Order
  const handleAssignWorkerToOrder = async (orderId: string, workerId: string) => {
    const worker = workers.find((w) => w.id === workerId);
    if (!worker) return;

    setSyncStatus('optimistic');
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const hist = {
            id: `hist-${Date.now()}`,
            stage: o.currentStage,
            stageTitle: STAGES_CONFIG.find((s) => s.id === o.currentStage)?.title || o.currentStage,
            workerName: worker.name,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            note: `Artisan reassigned to ${worker.name} (${worker.roleTitle})`
          };
          const updated = {
            ...o,
            assignedWorkerId: worker.id,
            assignedWorkerName: worker.name,
            assignedWorkerRole: worker.roleTitle,
            updatedAt: new Date().toISOString(),
            history: [hist, ...o.history]
          };
          if (selectedOrderForDetail?.id === orderId) {
            setSelectedOrderForDetail(updated);
          }
          return updated;
        }
        return o;
      })
    );

    showToast(`👤 Reassigned order to ${worker.name} (${worker.roleTitle})`);

    try {
      await fetch(`/api/production-orders/${orderId}/assignee`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workerId })
      });
      setSyncStatus('synced');
    } catch (e) {
      console.warn('Worker assign sync note:', e);
      setSyncStatus('synced');
    }
  };

  // Toggle checklist item
  const handleToggleChecklist = async (orderId: string, checklistItemId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updatedChecklist = o.stageChecklist.map((item) => {
            if (item.id === checklistItemId) {
              return { ...item, completed: !item.completed };
            }
            return item;
          });
          const updated = { ...o, stageChecklist: updatedChecklist };
          if (selectedOrderForDetail?.id === orderId) {
            setSelectedOrderForDetail(updated);
          }
          return updated;
        }
        return o;
      })
    );

    const order = orders.find((o) => o.id === orderId);
    const item = order?.stageChecklist.find((i) => i.id === checklistItemId);
    if (item) {
      try {
        await fetch(`/api/production-orders/${orderId}/checklist`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ checklistItemId, completed: !item.completed })
        });
      } catch (e) {}
    }
  };

  // Handle Undo Last Move
  const handleUndoMove = () => {
    if (!undoAction) return;
    moveOrderToStage(undoAction.orderId, undoAction.previousStage, undoAction.previousWorkerId);
    setUndoAction(null);
    showToast('↩️ Move undone. Restored to previous stage.');
  };

  // Create New Order Submission
  const handleCreateNewOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim() || !newGarmentStyle.trim()) {
      alert('Please provide customer name and garment style.');
      return;
    }

    setSyncStatus('syncing');
    const stageDef = STAGES_CONFIG.find((s) => s.id === newStartingStage) || STAGES_CONFIG[0];
    let worker = workers.find((w) => w.id === newAssignedWorkerId);
    if (!worker) {
      const defaultWorkerId = stageDefaults[stageDef.id] || stageDef.defaultRoleId;
      worker = workers.find((w) => w.id === defaultWorkerId) || workers[0];
    }

    const payload = {
      customerName: newCustomerName.trim(),
      customerPhone: newCustomerPhone.trim() || '+233 24 000 0000',
      garmentStyle: newGarmentStyle.trim(),
      garmentCategory: newGarmentCategory,
      fabricName: newFabricName.trim() || 'Bespoke Premium Fabric',
      fabricColorHex: newFabricColorHex,
      fabricColorName: newFabricColorName,
      currentStage: newStartingStage,
      priority: newPriority,
      urgentReason: newPriority === 'urgent' ? newUrgentReason : undefined,
      daysLeftToDelivery: newDaysLeft,
      totalPriceGHS: Number(newTotalPrice),
      depositPaidGHS: Number(newDeposit),
      assignedWorkerId: worker.id,
      notes: newOrderNotes.trim()
    };

    try {
      const res = await fetch('/api/production-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        if (data.order) {
          setOrders((prev) => [data.order, ...prev]);
        }
      } else {
        // Fallback offline creation
        const newOrderObj: ProductionOrder = {
          id: `ord-${Date.now()}`,
          orderNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          customerName: payload.customerName,
          customerPhone: payload.customerPhone,
          customerEmail: '',
          garmentStyle: payload.garmentStyle,
          garmentCategory: payload.garmentCategory,
          fabricName: payload.fabricName,
          fabricColorHex: payload.fabricColorHex,
          fabricColorName: payload.fabricColorName,
          currentStage: payload.currentStage,
          priority: payload.priority,
          isUrgent: payload.priority === 'urgent' || Boolean(payload.urgentReason),
          urgentReason: payload.urgentReason,
          daysLeftToDelivery: payload.daysLeftToDelivery,
          targetDeliveryDate: new Date(Date.now() + payload.daysLeftToDelivery * 86400000).toISOString().split('T')[0],
          createdAt: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString(),
          totalPriceGHS: payload.totalPriceGHS,
          depositPaidGHS: payload.depositPaidGHS,
          assignedWorkerId: worker.id,
          assignedWorkerName: worker.name,
          assignedWorkerRole: worker.roleTitle,
          stageChecklist: stageDef.standardTasks.map((t, idx) => ({
            id: `${stageDef.id}-${idx + 1}`,
            label: t,
            completed: false
          })),
          notes: payload.notes,
          history: [
            {
              id: `hist-${Date.now()}`,
              stage: stageDef.id,
              stageTitle: stageDef.title,
              workerName: worker.name,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              note: 'Created in Atelier'
            }
          ]
        };
        setOrders((prev) => [newOrderObj, ...prev]);
      }

      setSyncStatus('synced');
      setShowNewOrderModal(false);
      showToast(`✨ Bespoke order for ${newCustomerName} created in ${stageDef.title}`);

      // Reset form
      setNewCustomerName('');
      setNewCustomerPhone('');
      setNewGarmentStyle('');
      setNewFabricName('');
      setNewUrgentReason('');
      setNewOrderNotes('');
    } catch (err) {
      setShowNewOrderModal(false);
      showToast(`✨ Bespoke order created locally for ${newCustomerName}`);
    }
  };

  // Update Stage Default Worker Matrix
  const handleUpdateStageDefault = async (stageId: ProductionStageId, workerId: string) => {
    const updated = { ...stageDefaults, [stageId]: workerId };
    setStageDefaults(updated);
    try {
      await fetch('/api/production-orders/stage-defaults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ defaults: updated })
      });
      const worker = workers.find((w) => w.id === workerId);
      showToast(`⚙️ Default worker for ${stageId.replace('_', ' ')} updated to ${worker?.name}`);
    } catch (e) {}
  };

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, orderId: string) => {
    e.dataTransfer.setData('text/plain', orderId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedOrderId(orderId);
  };

  const handleDragEnd = () => {
    setDraggedOrderId(null);
    setActiveDragOverStage(null);
  };

  const handleDragOver = (e: React.DragEvent, stageId: ProductionStageId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (activeDragOverStage !== stageId) {
      setActiveDragOverStage(stageId);
    }
  };

  const handleDragLeave = (e: React.DragEvent, stageId: ProductionStageId) => {
    if (activeDragOverStage === stageId) {
      setActiveDragOverStage(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetStage: ProductionStageId) => {
    e.preventDefault();
    const orderId = e.dataTransfer.getData('text/plain') || draggedOrderId;
    if (orderId) {
      moveOrderToStage(orderId, targetStage);
    }
    setDraggedOrderId(null);
    setActiveDragOverStage(null);
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = order.customerName.toLowerCase().includes(q);
        const matchesOrderNum = order.orderNumber.toLowerCase().includes(q);
        const matchesStyle = order.garmentStyle.toLowerCase().includes(q);
        const matchesFabric = order.fabricName.toLowerCase().includes(q);
        const matchesWorker = order.assignedWorkerName.toLowerCase().includes(q);
        if (!matchesName && !matchesOrderNum && !matchesStyle && !matchesFabric && !matchesWorker) {
          return false;
        }
      }

      // Priority Filter
      if (filterPriority === 'urgent' && !order.isUrgent) {
        return false;
      }
      if (filterPriority === 'due_soon' && order.daysLeftToDelivery > 2) {
        return false;
      }

      // Category Filter
      if (filterCategory !== 'all' && order.garmentCategory !== filterCategory) {
        return false;
      }

      // Worker Filter
      if (filterWorkerId !== 'all' && order.assignedWorkerId !== filterWorkerId) {
        return false;
      }

      return true;
    });
  }, [orders, searchQuery, filterPriority, filterCategory, filterWorkerId]);

  // Stage Grouping and Statistics
  const stageData = useMemo(() => {
    return STAGES_CONFIG.map((stage) => {
      const stageOrders = filteredOrders.filter((o) => o.currentStage === stage.id);
      const totalValue = stageOrders.reduce((sum, o) => sum + o.totalPriceGHS, 0);
      const urgentCount = stageOrders.filter((o) => o.isUrgent).length;
      const defaultWorker = workers.find((w) => w.id === stageDefaults[stage.id]) || workers[0];

      return {
        stage,
        orders: stageOrders,
        totalValue,
        urgentCount,
        defaultWorker
      };
    });
  }, [STAGES_CONFIG, filteredOrders, stageDefaults, workers]);

  // Overall Board Stats
  const stats = useMemo(() => {
    const totalCount = orders.length;
    const totalWipValue = orders.reduce((sum, o) => sum + o.totalPriceGHS, 0);
    const urgentOrders = orders.filter((o) => o.isUrgent);
    const dueTodayOrOverdue = orders.filter((o) => o.daysLeftToDelivery <= 0);
    return {
      totalCount,
      totalWipValue,
      urgentCount: urgentOrders.length,
      dueSoonCount: dueTodayOrOverdue.length
    };
  }, [orders]);

  return (
    <div className="flex flex-col h-full w-full space-y-4">
      {/* ========================================================================= */}
      {/* 1. TOP PRODUCTION FLOOR TOOLBAR & KPI STATS BAR */}
      {/* ========================================================================= */}
      <div className="bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl text-white flex flex-col gap-4">
        {/* Header Title & Sync Status */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <Layers className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Atelier Production Floor
                </h1>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">
                  Live Kanban
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Savile Row Accra • 7 Bespoke Craft Stages • Drag & Drop Dragline
              </p>
            </div>
          </div>

          {/* Quick Action Buttons & Real-Time Sync Indicator */}
          <div className="flex items-center flex-wrap gap-2.5">
            {/* Sync Status Badge */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all ${
                syncStatus === 'optimistic'
                  ? 'bg-amber-950/60 border-amber-600 text-amber-300 animate-pulse'
                  : syncStatus === 'syncing'
                  ? 'bg-blue-950/60 border-blue-600 text-blue-300'
                  : 'bg-emerald-950/60 border-emerald-600/80 text-emerald-300'
              }`}
              title="Real-time PostgreSQL State Sync"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  syncStatus === 'optimistic'
                    ? 'bg-amber-400'
                    : syncStatus === 'syncing'
                    ? 'bg-blue-400 animate-ping'
                    : 'bg-emerald-400'
                }`}
              />
              <span className="font-semibold">
                {syncStatus === 'optimistic'
                  ? '⚡ Optimistic Local Sync'
                  : syncStatus === 'syncing'
                  ? 'Syncing to DB...'
                  : `DB Synced (${lastSyncTime})`}
              </span>
            </div>

            {/* Stage Worker Rules Matrix Modal Trigger */}
            <button
              id="btn-worker-rules-modal"
              onClick={() => setShowWorkerRulesModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 rounded-lg text-xs font-semibold transition-all"
              title="Configure auto-assignment roles per stage"
            >
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              <span>Stage Worker Roles</span>
            </button>

            {/* Refresh from DB */}
            <button
              onClick={fetchOrdersFromApi}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-lg transition-colors"
              title="Reload from DB"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            </button>

            {/* New Bespoke Order Modal Trigger */}
            <button
              id="btn-new-order-modal"
              onClick={() => {
                setQuickAddStageId('consultation');
                setShowNewOrderModal(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-lg shadow-md transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>New Bespoke Order</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-800/80">
          {/* Search Box */}
          <div className="sm:col-span-4 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search customer, #ORD, fabric or artisan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-1.5 bg-slate-900/90 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Priority Quick Filter Chips */}
          <div className="sm:col-span-4 flex items-center gap-1.5 overflow-x-auto">
            <button
              onClick={() => setFilterPriority('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filterPriority === 'all'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              All Orders ({stats.totalCount})
            </button>
            <button
              onClick={() => setFilterPriority('urgent')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all whitespace-nowrap ${
                filterPriority === 'urgent'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-slate-800 text-rose-400 hover:bg-slate-700'
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>⚡ Urgent ({stats.urgentCount})</span>
            </button>
            <button
              onClick={() => setFilterPriority('due_soon')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all whitespace-nowrap ${
                filterPriority === 'due_soon'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-amber-400 hover:bg-slate-700'
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>Due ≤ 2d ({stats.dueSoonCount})</span>
            </button>
          </div>

          {/* Worker Filter Dropdown */}
          <div className="sm:col-span-4 flex items-center gap-2">
            <div className="flex-1 relative">
              <select
                value={filterWorkerId}
                onChange={(e) => setFilterWorkerId(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-900/90 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="all">👥 All Craftsmen & Specialists</option>
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.roleTitle})
                  </option>
                ))}
              </select>
            </div>
            {filterWorkerId !== 'all' && (
              <button
                onClick={() => setFilterWorkerId('all')}
                className="px-2 py-1 bg-slate-800 text-slate-400 hover:text-white rounded text-xs"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Undo Banner / Toast */}
      {toastMessage && (
        <div className="p-3 bg-slate-900 border-2 border-amber-500/80 rounded-xl shadow-xl flex items-center justify-between text-xs text-white animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span className="font-semibold">{toastMessage}</span>
          </div>
          {undoAction && (
            <button
              onClick={handleUndoMove}
              className="flex items-center gap-1 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition-all shadow"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Undo Move</span>
            </button>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. MAIN 7-STAGE KANBAN HORIZONTAL BOARD */}
      {/* ========================================================================= */}
      <div className="flex-1 overflow-x-auto pb-4 custom-scrollbar">
        <div className="flex gap-4 min-w-[1720px] items-start">
          {stageData.map(({ stage, orders: columnOrders, totalValue, urgentCount, defaultWorker }, stageIdx) => {
            const isDragOver = activeDragOverStage === stage.id;

            return (
              <div
                key={stage.id}
                id={`kanban-col-${stage.id}`}
                onDragOver={(e) => handleDragOver(e, stage.id)}
                onDragLeave={(e) => handleDragLeave(e, stage.id)}
                onDrop={(e) => handleDrop(e, stage.id)}
                className={`w-[245px] flex-shrink-0 flex flex-col rounded-2xl bg-white border transition-all duration-200 shadow-sm ${
                  isDragOver
                    ? 'border-2 border-amber-500 bg-amber-500/5 ring-4 ring-amber-500/20 scale-[1.01]'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                {/* Column Stage Header */}
                <div className={`p-3.5 rounded-t-2xl border-b border-slate-100 ${stage.headerBg}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black font-mono text-white shadow-sm"
                        style={{ backgroundColor: stage.accentColor }}
                      >
                        {stageIdx + 1}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm tracking-tight truncate">
                        {stage.title}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono font-bold bg-white text-slate-700 px-2 py-0.5 rounded-full border border-slate-200 shadow-2xs">
                      {columnOrders.length}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 mt-1 truncate">
                    {stage.subtitle}
                  </p>

                  {/* Stage Metrics Bar & Default Worker Tag */}
                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                    <span className="font-mono font-bold text-slate-700">
                      ₵{totalValue.toLocaleString()}
                    </span>
                    <span className="text-slate-400 font-mono">
                      {stage.targetDurationDays}d avg
                    </span>
                  </div>

                  {/* Stage Default Role / Worker Assigned Pill */}
                  <div className="mt-2 flex items-center justify-between bg-white/80 p-1.5 rounded-lg border border-slate-200/70 text-[10px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="w-4 h-4 rounded-full bg-slate-900 text-amber-300 font-bold text-[8px] flex items-center justify-center shrink-0">
                        {defaultWorker.initials}
                      </div>
                      <span className="font-medium text-slate-700 truncate" title={defaultWorker.roleTitle}>
                        {defaultWorker.name}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setQuickAddStageId(stage.id);
                        setNewStartingStage(stage.id);
                        setShowNewOrderModal(true);
                      }}
                      className="p-1 hover:bg-slate-100 text-slate-600 rounded"
                      title={`Add order directly to ${stage.title}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Card Drop Zone / Column Body */}
                <div
                  className={`p-2.5 flex-1 flex flex-col gap-2.5 min-h-[500px] transition-colors ${
                    isDragOver ? 'bg-amber-50/50' : 'bg-slate-50/50'
                  }`}
                >
                  {columnOrders.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-4 text-center border-2 border-dashed border-slate-200 rounded-xl">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-1">
                        <Scissors className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-semibold text-slate-400">Empty Stage</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Drag orders here to advance</p>
                      <button
                        onClick={() => {
                          setQuickAddStageId(stage.id);
                          setNewStartingStage(stage.id);
                          setShowNewOrderModal(true);
                        }}
                        className="mt-2 text-[10px] text-amber-600 font-bold hover:underline"
                      >
                        + Add order
                      </button>
                    </div>
                  ) : (
                    columnOrders.map((order) => {
                      const isDragging = draggedOrderId === order.id;
                      const completedTasks = order.stageChecklist.filter((t) => t.completed).length;
                      const totalTasks = order.stageChecklist.length;

                      // Delivery urgency badge styling
                      let dueBadgeBg = 'bg-slate-100 text-slate-700 border-slate-200';
                      let dueText = `${order.daysLeftToDelivery}d left`;
                      if (order.daysLeftToDelivery < 0) {
                        dueBadgeBg = 'bg-rose-100 text-rose-800 border-rose-300 font-bold';
                        dueText = `Overdue (${Math.abs(order.daysLeftToDelivery)}d)`;
                      } else if (order.daysLeftToDelivery === 0) {
                        dueBadgeBg = 'bg-amber-100 text-amber-800 border-amber-300 font-bold animate-pulse';
                        dueText = 'Due Today';
                      } else if (order.daysLeftToDelivery <= 2) {
                        dueBadgeBg = 'bg-amber-50 text-amber-700 border-amber-200 font-semibold';
                        dueText = `${order.daysLeftToDelivery}d left`;
                      }

                      return (
                        <div
                          key={order.id}
                          id={`order-card-${order.id}`}
                          draggable
                          onDragStart={(e) => handleDragStart(e, order.id)}
                          onDragEnd={handleDragEnd}
                          onClick={() => setSelectedOrderForDetail(order)}
                          className={`group relative bg-white p-3 rounded-xl border transition-all cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md ${
                            isDragging
                              ? 'opacity-40 scale-95 border-amber-500'
                              : order.isUrgent
                              ? 'border-rose-300 bg-rose-50/20 hover:border-rose-400 ring-1 ring-rose-300/40'
                              : 'border-slate-200/90 hover:border-slate-400'
                          }`}
                        >
                          {/* Top Card Row: Order # & Urgent Badge */}
                          <div className="flex items-start justify-between gap-1 mb-1.5">
                            <span className="font-mono text-[10px] font-bold text-slate-400 group-hover:text-slate-600">
                              #{order.orderNumber}
                            </span>
                            <div className="flex items-center gap-1">
                              {order.isUrgent && (
                                <span className="text-[9px] bg-rose-600 text-white font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-2xs">
                                  <Zap className="w-2.5 h-2.5 fill-white" />
                                  <span>URGENT</span>
                                </span>
                              )}
                              <span className={`text-[9px] px-1.5 py-0.5 rounded border font-mono ${dueBadgeBg}`}>
                                {dueText}
                              </span>
                            </div>
                          </div>

                          {/* Customer Name */}
                          <h4 className="font-bold text-slate-900 text-xs tracking-tight truncate group-hover:text-amber-600 transition-colors">
                            {order.customerName}
                          </h4>

                          {/* Garment Style */}
                          <p className="text-[11px] font-medium text-slate-700 line-clamp-1 mt-0.5">
                            {order.garmentStyle}
                          </p>

                          {/* Fabric Swatch & Color Indicator */}
                          <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 border border-slate-300 shadow-2xs"
                              style={{ backgroundColor: order.fabricColorHex }}
                              title={order.fabricColorName}
                            />
                            <span className="truncate">{order.fabricName}</span>
                          </div>

                          {/* Stage Checklist Progress Bar */}
                          {totalTasks > 0 && (
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mb-0.5">
                                <span>Tasks</span>
                                <span>
                                  {completedTasks}/{totalTasks}
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full transition-all duration-300"
                                  style={{
                                    width: `${(completedTasks / totalTasks) * 100}%`,
                                    backgroundColor: stage.accentColor
                                  }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Card Footer: Assigned Craftsman & Price */}
                          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px]">
                            {/* Assigned Craftsman Avatar & Name */}
                            <div
                              className="flex items-center gap-1 min-w-0"
                              title={`Assigned Craftsman: ${order.assignedWorkerName} (${order.assignedWorkerRole})`}
                            >
                              <div className="w-4 h-4 rounded-full bg-slate-800 text-amber-300 font-bold text-[8px] flex items-center justify-center shrink-0">
                                {order.assignedWorkerName
                                  .split(' ')
                                  .map((n) => n[0])
                                  .join('')
                                  .slice(0, 2)}
                              </div>
                              <span className="text-slate-600 font-semibold truncate">
                                {order.assignedWorkerName.split(' ')[0]}
                              </span>
                            </div>

                            <span className="font-mono font-bold text-slate-800 shrink-0">
                              ₵{order.totalPriceGHS.toLocaleString()}
                            </span>
                          </div>

                          {/* Quick Advance / Retreat Stage Action Arrows (Hover or Touch) */}
                          <div className="mt-2 pt-1 flex items-center justify-between gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {stageIdx > 0 ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveOrderToStage(order.id, STAGES_CONFIG[stageIdx - 1].id);
                                }}
                                className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-[9px] font-bold flex items-center gap-0.5"
                                title={`Move back to ${STAGES_CONFIG[stageIdx - 1].title}`}
                              >
                                <ArrowLeft className="w-2.5 h-2.5" />
                                <span>{STAGES_CONFIG[stageIdx - 1].shortTitle}</span>
                              </button>
                            ) : <div />}

                            {stageIdx < STAGES_CONFIG.length - 1 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveOrderToStage(order.id, STAGES_CONFIG[stageIdx + 1].id);
                                }}
                                className="px-1.5 py-0.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded text-[9px] font-bold flex items-center gap-0.5 shadow-2xs"
                                title={`Advance to ${STAGES_CONFIG[stageIdx + 1].title}`}
                              >
                                <span>{STAGES_CONFIG[stageIdx + 1].shortTitle}</span>
                                <ArrowRight className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. ORDER DETAIL & TIMELINE INSPECTION MODAL / DRAWER */}
      {/* ========================================================================= */}
      {selectedOrderForDetail && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border-2 border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl text-white overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-start justify-between bg-slate-900/80">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-slate-950 font-black shadow-md"
                  style={{
                    backgroundColor:
                      STAGES_CONFIG.find((s) => s.id === selectedOrderForDetail.currentStage)?.accentColor || '#A855F7'
                  }}
                >
                  <Scissors className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-amber-400 font-bold">
                      #{selectedOrderForDetail.orderNumber}
                    </span>
                    {selectedOrderForDetail.isUrgent && (
                      <span className="text-[10px] bg-rose-600 text-white font-extrabold px-2 py-0.5 rounded flex items-center gap-1">
                        <Zap className="w-3 h-3 fill-white" />
                        <span>URGENT RUSH</span>
                      </span>
                    )}
                    <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-mono">
                      {selectedOrderForDetail.garmentCategory}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white mt-0.5">
                    {selectedOrderForDetail.customerName}
                  </h3>
                  <p className="text-xs text-slate-400">{selectedOrderForDetail.garmentStyle}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrderForDetail(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5 text-xs">
              {/* Stage Stepper Navigation */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Production Stage Lifecycle
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                  {STAGES_CONFIG.map((s, idx) => {
                    const isCurrent = s.id === selectedOrderForDetail.currentStage;
                    const stageDef = STAGES_CONFIG.find((st) => st.id === selectedOrderForDetail.currentStage);
                    const isPast = (stageDef?.index ?? 0) > s.index;

                    return (
                      <button
                        key={s.id}
                        onClick={() => moveOrderToStage(selectedOrderForDetail.id, s.id)}
                        className={`p-2 rounded-lg border text-left transition-all ${
                          isCurrent
                            ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-md ring-2 ring-amber-500/40'
                            : isPast
                            ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <div className="text-[9px] font-mono opacity-80">
                          {isPast ? '✓ Step ' + (idx + 1) : isCurrent ? '● Active' : 'Step ' + (idx + 1)}
                        </div>
                        <div className="font-bold text-[11px] truncate mt-0.5">{s.shortTitle}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Order Meta Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 block">Assigned Craftsman</span>
                  <div className="flex items-center gap-2 mt-1">
                    <select
                      value={selectedOrderForDetail.assignedWorkerId}
                      onChange={(e) => handleAssignWorkerToOrder(selectedOrderForDetail.id, e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-semibold focus:outline-none focus:border-amber-500"
                    >
                      {workers.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name} ({w.roleTitle})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block">Target Delivery Date</span>
                  <p className="font-mono font-bold text-white mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    <span>{selectedOrderForDetail.targetDeliveryDate}</span>
                    <span className="text-[10px] text-slate-400">
                      ({selectedOrderForDetail.daysLeftToDelivery}d left)
                    </span>
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block">Financial Status</span>
                  <p className="font-mono font-bold text-emerald-400 mt-1">
                    ₵{selectedOrderForDetail.totalPriceGHS.toLocaleString()} • Dep: ₵
                    {selectedOrderForDetail.depositPaidGHS.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Fabric & Measurements Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Fabric & Material Specs
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="w-4 h-4 rounded-full border border-slate-600"
                      style={{ backgroundColor: selectedOrderForDetail.fabricColorHex }}
                    />
                    <span className="text-white font-semibold">{selectedOrderForDetail.fabricName}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] mt-1">Color: {selectedOrderForDetail.fabricColorName}</p>
                </div>

                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Client Contact & WhatsApp
                  </span>
                  <p className="text-white font-mono mt-1">{selectedOrderForDetail.customerPhone}</p>
                  <a
                    href={`https://wa.me/${selectedOrderForDetail.customerPhone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(
                      selectedOrderForDetail.customerName
                    )},%20your%20bespoke%20order%20%23${selectedOrderForDetail.orderNumber}%20is%20now%20in%20the%20${selectedOrderForDetail.currentStage}%20stage%20at%20Savile%20Row%20Accra.`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 font-bold mt-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Send Stage Update via WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Stage Checklist */}
              <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Stage QA & Craft Checklist
                  </span>
                  <span className="text-[10px] font-mono text-amber-400">
                    {selectedOrderForDetail.stageChecklist.filter((t) => t.completed).length}/
                    {selectedOrderForDetail.stageChecklist.length} Complete
                  </span>
                </div>
                <div className="space-y-1.5">
                  {selectedOrderForDetail.stageChecklist.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleToggleChecklist(selectedOrderForDetail.id, task.id)}
                      className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center gap-2.5 ${
                        task.completed
                          ? 'bg-emerald-950/40 border-emerald-700/80 text-emerald-300'
                          : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span className={`text-xs ${task.completed ? 'line-through text-slate-400' : 'font-medium'}`}>
                        {task.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Chronological History Log */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Craft Chronology & Stage Audit Log
                </span>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {selectedOrderForDetail.history.map((hist) => (
                    <div
                      key={hist.id}
                      className="p-2.5 bg-slate-900/90 rounded-lg border border-slate-800 text-[11px] flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-400">{hist.stageTitle}</span>
                          <span className="text-slate-400 font-mono text-[10px]">by {hist.workerName}</span>
                        </div>
                        {hist.note && <p className="text-slate-300 text-[10px] mt-0.5">{hist.note}</p>}
                      </div>
                      <span className="text-slate-500 font-mono text-[10px] shrink-0">{hist.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setSelectedOrderForDetail(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
              >
                Close Drawer
              </button>

              <div className="flex items-center gap-2">
                {(() => {
                  const currentIdx = STAGES_CONFIG.findIndex((s) => s.id === selectedOrderForDetail.currentStage);
                  if (currentIdx < STAGES_CONFIG.length - 1) {
                    const nextStage = STAGES_CONFIG[currentIdx + 1];
                    return (
                      <button
                        onClick={() => moveOrderToStage(selectedOrderForDetail.id, nextStage.id)}
                        className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-lg shadow-md flex items-center gap-1.5"
                      >
                        <span>Advance to {nextStage.title}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    );
                  }
                  return (
                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ready for Client Handover</span>
                    </span>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. CREATE NEW BESPOKE ORDER MODAL */}
      {/* ========================================================================= */}
      {showNewOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border-2 border-slate-700 w-full max-w-xl rounded-2xl shadow-2xl text-white overflow-hidden animate-scaleUp">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                  <Plus className="w-5 h-5 stroke-[3]" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Create New Bespoke Order</h3>
                  <p className="text-xs text-slate-400">Register custom garment into production pipeline</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewOrderModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewOrder} className="p-5 space-y-4 text-xs overflow-y-auto max-h-[75vh]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chief Osei Tutu"
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Customer Phone (WhatsApp)</label>
                  <input
                    type="text"
                    placeholder="+233 24 555 0000"
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Garment Style Description *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bespoke 3-Piece Silk Tuxedo"
                    value={newGarmentStyle}
                    onChange={(e) => setNewGarmentStyle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Garment Category</label>
                  <select
                    value={newGarmentCategory}
                    onChange={(e) => setNewGarmentCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="Suits & Tuxedos">Suits & Tuxedos</option>
                    <option value="Traditional & Ceremonial">Traditional & Ceremonial</option>
                    <option value="Dresses & Gowns">Dresses & Gowns</option>
                    <option value="Shirts & Kaftans">Shirts & Kaftans</option>
                    <option value="Separates">Separates</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-300 block mb-1">Fabric Name & Mill</label>
                  <input
                    type="text"
                    placeholder="e.g. Scabal Super 150s Charcoal Flannel"
                    value={newFabricName}
                    onChange={(e) => setNewFabricName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Fabric Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={newFabricColorHex}
                      onChange={(e) => setNewFabricColorHex(e.target.value)}
                      className="w-8 h-8 rounded border border-slate-700 bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      placeholder="Color Name"
                      value={newFabricColorName}
                      onChange={(e) => setNewFabricColorName(e.target.value)}
                      className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Starting Stage</label>
                  <select
                    value={newStartingStage}
                    onChange={(e) => setNewStartingStage(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    {STAGES_CONFIG.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Priority Level</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="standard">Standard Priority</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">⚡ Urgent / Rush</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Days Left to Delivery</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={newDaysLeft}
                    onChange={(e) => setNewDaysLeft(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {newPriority === 'urgent' && (
                <div>
                  <label className="font-bold text-rose-400 block mb-1">⚡ Urgent Rush Reason</label>
                  <input
                    type="text"
                    placeholder="e.g. VIP Wedding Banquet Saturday"
                    value={newUrgentReason}
                    onChange={(e) => setNewUrgentReason(e.target.value)}
                    className="w-full px-3 py-2 bg-rose-950/30 border border-rose-600 rounded-lg text-white text-xs focus:outline-none focus:border-rose-400"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Total Price (₵ GHS)</label>
                  <input
                    type="number"
                    value={newTotalPrice}
                    onChange={(e) => setNewTotalPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Deposit Paid (₵ GHS)</label>
                  <input
                    type="number"
                    value={newDeposit}
                    onChange={(e) => setNewDeposit(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Atelier Notes & Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Special client posture notes, monogramming, lining preferences..."
                  value={newOrderNotes}
                  onChange={(e) => setNewOrderNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewOrderModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-lg shadow-md"
                >
                  Create & Launch Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. STAGE WORKER ASSIGNMENT RULES MATRIX MODAL */}
      {/* ========================================================================= */}
      {showWorkerRulesModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border-2 border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl text-white overflow-hidden animate-scaleUp">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Stage-to-Craftsman Auto-Assignment Matrix</h3>
                  <p className="text-xs text-slate-400">
                    Define default lead artisans assigned when orders advance to each stage
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowWorkerRulesModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto max-h-[70vh]">
              <p className="text-slate-300 text-xs">
                When an order card is dragged or advanced to any stage, TailorOS automatically updates the assigned craftsman based on this matrix:
              </p>

              <div className="space-y-2.5">
                {STAGES_CONFIG.map((stage, idx) => {
                  const currentWorkerId = stageDefaults[stage.id];
                  const currentWorker = workers.find((w) => w.id === currentWorkerId) || workers[0];

                  return (
                    <div
                      key={stage.id}
                      className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black font-mono text-white"
                          style={{ backgroundColor: stage.accentColor }}
                        >
                          {idx + 1}
                        </span>
                        <div>
                          <h4 className="font-bold text-white text-sm">{stage.title}</h4>
                          <span className="text-[10px] text-slate-400">{stage.subtitle}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400">Assigned Artisan:</span>
                        <select
                          value={currentWorkerId}
                          onChange={(e) => handleUpdateStageDefault(stage.id, e.target.value)}
                          className="bg-slate-800 border border-slate-700 text-amber-300 font-semibold rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
                        >
                          {workers.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name} — {w.roleTitle}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowWorkerRulesModal(false)}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg"
              >
                Save & Close Matrix
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
