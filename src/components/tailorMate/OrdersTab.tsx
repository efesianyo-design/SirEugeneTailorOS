/**
 * TailorMate Orders Hub Screen
 * Matches exact TailorMate mobile visual styling & interaction
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Zap,
  Clock,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  ArrowRight,
  Phone,
  MessageSquare,
  DollarSign,
  ChevronRight,
  Sparkles,
  Scissors,
  Truck,
  X,
  Printer,
  Share2,
  Layers
} from 'lucide-react';
import { TailorOrder, SEED_ORDERS, TailorCustomer, SEED_CUSTOMERS, SEED_WORKERS } from '../../data/tailorMateData';

interface OrdersTabProps {
  orders: TailorOrder[];
  onUpdateOrder: (order: TailorOrder) => void;
  onAddNewOrder: (order: Partial<TailorOrder>) => void;
  currency: 'GHS' | 'USD' | 'NGN';
  currencyRate: number;
  currencySymbol: string;
  onOpenMeasurementStudio: () => void;
  onOpenVoiceMic: () => void;
}

export function OrdersTab({
  orders,
  onUpdateOrder,
  onAddNewOrder,
  currency,
  currencyRate,
  currencySymbol,
  onOpenMeasurementStudio,
  onOpenVoiceMic
}: OrdersTabProps) {
  // Status Tab Filters
  const [activeStatusTab, setActiveStatusTab] = useState<
    'Active' | 'Past Due' | 'Upcoming' | 'Completed' | 'Urgent' | 'Delivered' | 'In Transit'
  >('Active');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<TailorOrder | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Order Form state
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newGarmentStyle, setNewGarmentStyle] = useState('Ghanaian Kaba & Slit');
  const [newGarmentCategory, setNewGarmentCategory] = useState<TailorOrder['garmentCategory']>('Traditional Kaba & Slit');
  const [newFabricName, setNewFabricName] = useState('Vlisco Super Wax');
  const [newFabricColorHex, setNewFabricColorHex] = useState('#B45309');
  const [newFabricColorName, setNewFabricColorName] = useState('Royal Ochre');
  const [newTotalAmount, setNewTotalAmount] = useState(4500);
  const [newDeposit, setNewDeposit] = useState(2500);
  const [newDaysLeft, setNewDaysLeft] = useState(5);
  const [newIsUrgent, setNewIsUrgent] = useState(false);
  const [newUrgentReason, setNewUrgentReason] = useState('');
  const [newAssignedArtisanId, setNewAssignedArtisanId] = useState('worker-5');

  // Format currency
  const formatMoney = (amountGHS: number) => {
    const val = amountGHS * currencyRate;
    return `${currencySymbol}${Math.round(val).toLocaleString()}`;
  };

  // Status Tabs Definition
  const statusTabs: Array<{
    id: 'Active' | 'Past Due' | 'Upcoming' | 'Completed' | 'Urgent' | 'Delivered' | 'In Transit';
    label: string;
    count: number;
    badgeColor?: string;
  }> = [
    { id: 'Active', label: 'Active', count: orders.filter((o) => o.status === 'Active' || o.status === 'Urgent').length },
    { id: 'Past Due', label: 'Past Due', count: orders.filter((o) => o.status === 'Past Due').length, badgeColor: 'bg-rose-500 text-white' },
    { id: 'Upcoming', label: 'Upcoming', count: orders.filter((o) => o.status === 'Upcoming').length },
    { id: 'Completed', label: 'Completed', count: orders.filter((o) => o.status === 'Completed').length },
    { id: 'Urgent', label: '⚡ Urgent', count: orders.filter((o) => o.isUrgent).length, badgeColor: 'bg-rose-600 text-white' },
    { id: 'Delivered', label: 'Delivered', count: orders.filter((o) => o.status === 'Delivered').length },
    { id: 'In Transit', label: 'In Transit', count: orders.filter((o) => o.status === 'In Transit').length }
  ];

  // Daily activities stats
  const todayDeliveriesCount = orders.filter((o) => o.deliveryDate === '2026-08-27' || o.daysLeft === 0).length;
  const todayTrialsCount = orders.filter((o) => o.trialDate === '2026-08-27' || o.currentStage === 'first_fitting').length;

  // Filtered orders list
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      // Status matching
      if (activeStatusTab === 'Urgent') {
        if (!o.isUrgent) return false;
      } else if (activeStatusTab === 'Active') {
        if (o.status !== 'Active' && o.status !== 'Urgent') return false;
      } else {
        if (o.status !== activeStatusTab) return false;
      }

      // Search matching
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = o.customerName.toLowerCase().includes(q);
        const matchesNum = o.orderNumber.toLowerCase().includes(q);
        const matchesStyle = o.garmentStyle.toLowerCase().includes(q);
        const matchesFabric = o.fabricName.toLowerCase().includes(q);
        if (!matchesName && !matchesNum && !matchesStyle && !matchesFabric) return false;
      }

      // Category filter
      if (categoryFilter !== 'all' && o.garmentCategory !== categoryFilter) {
        return false;
      }

      return true;
    });
  }, [orders, activeStatusTab, searchQuery, categoryFilter]);

  // Handle Create New Order
  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim()) return;

    const artisan = SEED_WORKERS.find((w) => w.id === newAssignedArtisanId) || SEED_WORKERS[0];
    const orderNum = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: TailorOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      customerId: `cust-${Date.now()}`,
      customerName: newCustomerName,
      customerPhone: newCustomerPhone || '+233 24 000 0000',
      garmentStyle: newGarmentStyle,
      garmentCategory: newGarmentCategory,
      fabricName: newFabricName,
      fabricColorHex: newFabricColorHex,
      fabricColorName: newFabricColorName,
      orderDate: '2026-08-27',
      deliveryDate: new Date(Date.now() + newDaysLeft * 86400000).toISOString().split('T')[0],
      daysLeft: newDaysLeft,
      status: newIsUrgent ? 'Urgent' : 'Active',
      currentStage: 'consultation',
      totalAmountGHS: Number(newTotalAmount),
      depositPaidGHS: Number(newDeposit),
      balanceDueGHS: Number(newTotalAmount) - Number(newDeposit),
      assignedArtisanId: artisan.id,
      assignedArtisanName: artisan.name,
      assignedArtisanRole: artisan.roleTitle,
      isUrgent: newIsUrgent,
      urgentReason: newIsUrgent ? newUrgentReason || 'VIP Client Request' : undefined,
      itemsCount: 1
    };

    onAddNewOrder(newOrder);
    setShowAddModal(false);
    // Reset
    setNewCustomerName('');
    setNewCustomerPhone('');
  };

  return (
    <div className="flex flex-col space-y-4 pb-20">
      {/* --------------------------------------------------------------------- */}
      {/* 1. TODAY'S SHOP ACTIVITIES HERO CARD */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] rounded-2xl p-4 text-white shadow-lg border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Today's Shop Activities
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Thursday, 27 Aug 2026
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Deliveries Counter */}
          <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">
                Deliveries Due
              </span>
              <span className="text-2xl font-black text-white mt-0.5 block">
                {todayDeliveriesCount}
              </span>
              <span className="text-[10px] text-amber-400 font-semibold">
                Ready for dispatch
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Truck className="w-5 h-5" />
            </div>
          </div>

          {/* Trials Counter */}
          <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">
                Fittings & Trials
              </span>
              <span className="text-2xl font-black text-white mt-0.5 block">
                {todayTrialsCount}
              </span>
              <span className="text-[10px] text-indigo-400 font-semibold">
                VIP salon booked
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Scissors className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 2. SLIDING STATUS TABS BAR */}
      {/* --------------------------------------------------------------------- */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
        {statusTabs.map((tab) => {
          const isActive = activeStatusTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveStatusTab(tab.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shadow-xs ${
                isActive
                  ? 'bg-[#0F172A] text-white shadow-md'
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
      {/* 3. SEARCH & CATEGORY FILTER BAR */}
      {/* --------------------------------------------------------------------- */}
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search client, #ORD, fabric or style..."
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

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-slate-800 shadow-2xs font-medium"
        >
          <option value="all">All Silhouettes</option>
          <option value="Suits & Tuxedos">Suits & Tuxedos</option>
          <option value="Traditional Kaba & Slit">Kaba & Slit</option>
          <option value="Agbada & Kaftan">Agbada & Kaftan</option>
          <option value="Bridal & Corset">Bridal & Corset</option>
        </select>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 4. ORDER CARDS LIST */}
      {/* --------------------------------------------------------------------- */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-slate-300">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-2">
              <Scissors className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No {activeStatusTab} Orders Found</h4>
            <p className="text-xs text-slate-500 mt-1">Try changing filters or search terms</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-amber-300 rounded-xl text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>Create Bespoke Order</span>
            </button>
          </div>
        ) : (
          filteredOrders.map((order) => {
            // Status styling
            let statusBadge = 'bg-slate-100 text-slate-700 border-slate-200';
            if (order.status === 'Urgent') statusBadge = 'bg-rose-600 text-white font-bold animate-pulse';
            else if (order.status === 'Past Due') statusBadge = 'bg-rose-100 text-rose-800 border-rose-300 font-bold';
            else if (order.status === 'Completed') statusBadge = 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
            else if (order.status === 'Delivered') statusBadge = 'bg-blue-100 text-blue-800 border-blue-300 font-bold';
            else if (order.status === 'In Transit') statusBadge = 'bg-purple-100 text-purple-800 border-purple-300 font-bold';

            return (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs hover:shadow-md transition-all cursor-pointer relative overflow-hidden group"
              >
                {/* Urgent Accent Strip */}
                {order.isUrgent && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500" />
                )}

                {/* Top Row: Customer Name & Status Pill */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm tracking-tight truncate group-hover:text-amber-600 transition-colors">
                        {order.customerName}
                      </h3>
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        #{order.orderNumber}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5 truncate">
                      {order.garmentStyle}
                    </p>
                  </div>

                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-mono font-bold shrink-0 ${statusBadge}`}>
                    {order.isUrgent ? '⚡ URGENT' : order.status}
                  </span>
                </div>

                {/* Fabric & Swatch Row */}
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                  <span
                    className="w-3 h-3 rounded-full border border-slate-300 shrink-0 shadow-2xs"
                    style={{ backgroundColor: order.fabricColorHex }}
                    title={order.fabricColorName}
                  />
                  <span className="truncate">{order.fabricName}</span>
                </div>

                {/* Info Bar: Delivery Date, Assigned Artisan & Balance */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Delivery</span>
                    <span className={`font-bold font-mono text-[11px] ${order.daysLeft <= 1 ? 'text-rose-600' : 'text-slate-800'}`}>
                      {order.deliveryDate} ({order.daysLeft}d)
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Craftsman</span>
                    <span className="font-semibold text-slate-700 text-[11px] truncate block">
                      {order.assignedArtisanName.split(' ')[0]}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-medium">Balance Due</span>
                    <span className={`font-bold font-mono text-[11px] ${order.balanceDueGHS > 0 ? 'text-amber-700' : 'text-emerald-600'}`}>
                      {order.balanceDueGHS > 0 ? formatMoney(order.balanceDueGHS) : 'PAID IN FULL'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 5. FLOATING ACTION BUTTON: "+ ADD ORDER" */}
      {/* --------------------------------------------------------------------- */}
      <div className="fixed bottom-20 right-5 z-40">
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm rounded-full shadow-2xl transition-all active:scale-95 border-2 border-amber-300/40"
        >
          <Plus className="w-5 h-5 stroke-[3]" />
          <span>Add Order</span>
        </button>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 6. ORDER DETAIL & ACTIONS MODAL */}
      {/* --------------------------------------------------------------------- */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl text-slate-900 overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp">
            {/* Modal Top Header */}
            <div className="bg-[#0F172A] p-4 text-white flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-amber-400 font-bold text-xs">
                    #{selectedOrder.orderNumber}
                  </span>
                  {selectedOrder.isUrgent && (
                    <span className="text-[10px] bg-rose-600 text-white font-extrabold px-2 py-0.5 rounded">
                      ⚡ URGENT
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-black text-white mt-1">
                  {selectedOrder.customerName}
                </h3>
                <p className="text-xs text-slate-300">{selectedOrder.garmentStyle}</p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 overflow-y-auto space-y-4 text-xs">
              {/* Financial Summary */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] text-slate-500 block">Total Price</span>
                  <span className="font-mono font-black text-sm text-slate-900">
                    {formatMoney(selectedOrder.totalAmountGHS)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Deposit Paid</span>
                  <span className="font-mono font-bold text-sm text-emerald-600">
                    {formatMoney(selectedOrder.depositPaidGHS)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Balance Due</span>
                  <span className="font-mono font-black text-sm text-amber-700">
                    {formatMoney(selectedOrder.balanceDueGHS)}
                  </span>
                </div>
              </div>

              {/* Status Update Quick Toggles */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                  Change Order Status
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Active', 'Past Due', 'Upcoming', 'Completed', 'Delivered', 'In Transit'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => {
                        const updated = { ...selectedOrder, status: st };
                        onUpdateOrder(updated);
                        setSelectedOrder(updated);
                      }}
                      className={`p-2 rounded-lg font-bold text-xs border transition-all ${
                        selectedOrder.status === st
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Artisan Assignment */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Assigned Artisan
                </span>
                <select
                  value={selectedOrder.assignedArtisanId}
                  onChange={(e) => {
                    const worker = SEED_WORKERS.find((w) => w.id === e.target.value);
                    if (worker) {
                      const updated = {
                        ...selectedOrder,
                        assignedArtisanId: worker.id,
                        assignedArtisanName: worker.name,
                        assignedArtisanRole: worker.roleTitle
                      };
                      onUpdateOrder(updated);
                      setSelectedOrder(updated);
                    }
                  }}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800"
                >
                  {SEED_WORKERS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.roleTitle})
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons: WhatsApp & Measurement */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <a
                  href={`https://wa.me/${selectedOrder.customerPhone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(
                    selectedOrder.customerName
                  )},%20your%20bespoke%20order%20${selectedOrder.orderNumber}%20(${encodeURIComponent(
                    selectedOrder.garmentStyle
                  )})%20status%20is%20${selectedOrder.status}.%20Balance:%20${selectedOrder.balanceDueGHS}%20GHS.%20Savile%20Row%20Accra.`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Client</span>
                </a>

                <button
                  onClick={() => {
                    setSelectedOrder(null);
                    onOpenMeasurementStudio();
                  }}
                  className="flex items-center justify-center gap-1.5 p-2.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold rounded-xl text-xs"
                >
                  <Scissors className="w-4 h-4" />
                  <span>Edit Measurements</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 7. NEW ORDER CREATION MODAL */}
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
                  <h3 className="text-sm font-black text-white">Create Bespoke Order</h3>
                  <p className="text-[10px] text-slate-300">Savile Row Accra / Nkonya Atelier</p>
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
            <form onSubmit={handleCreateOrder} className="p-4 overflow-y-auto space-y-3 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nana Kwame Addo"
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold focus:bg-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  placeholder="+233 24 000 0000"
                  value={newCustomerPhone}
                  onChange={(e) => setNewCustomerPhone(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Garment Silhouette
                  </label>
                  <select
                    value={newGarmentStyle}
                    onChange={(e) => setNewGarmentStyle(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                  >
                    <option value="Ghanaian Kaba & Slit">Ghanaian Kaba & Slit</option>
                    <option value="Royal Agbada 3-Piece">Royal Agbada 3-Piece</option>
                    <option value="3-Piece Bespoke Tuxedo">3-Piece Tuxedo</option>
                    <option value="Corset Mermaid Gown">Corset Mermaid Gown</option>
                    <option value="Minimalist Senator Suit">Senator Suit</option>
                    <option value="Safari Jacket & Trousers">Safari Suit</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Category
                  </label>
                  <select
                    value={newGarmentCategory}
                    onChange={(e) => setNewGarmentCategory(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                  >
                    <option value="Traditional Kaba & Slit">Traditional Kaba</option>
                    <option value="Agbada & Kaftan">Agbada & Kaftan</option>
                    <option value="Suits & Tuxedos">Suits & Tuxedos</option>
                    <option value="Bridal & Corset">Bridal & Corset</option>
                    <option value="Senator & Casual">Senator & Casual</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Fabric & Swatch
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Scabal Super 150s Wool"
                    value={newFabricName}
                    onChange={(e) => setNewFabricName(e.target.value)}
                    className="flex-1 p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                  <input
                    type="color"
                    value={newFabricColorHex}
                    onChange={(e) => setNewFabricColorHex(e.target.value)}
                    className="w-9 h-9 rounded-lg border border-slate-300 p-0 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Total Price (₵ GHS)
                  </label>
                  <input
                    type="number"
                    value={newTotalAmount}
                    onChange={(e) => setNewTotalAmount(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Deposit Paid (₵ GHS)
                  </label>
                  <input
                    type="number"
                    value={newDeposit}
                    onChange={(e) => setNewDeposit(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold text-emerald-700"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-rose-600 fill-rose-600" />
                  <span className="font-bold text-xs text-rose-900">Mark as Rush / Urgent</span>
                </div>
                <input
                  type="checkbox"
                  checked={newIsUrgent}
                  onChange={(e) => setNewIsUrgent(e.target.checked)}
                  className="w-4 h-4 accent-rose-600 rounded"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-amber-300 font-black rounded-xl text-xs tracking-wide shadow-md transition-all active:scale-95"
              >
                CONFIRM & REGISTER ORDER
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
