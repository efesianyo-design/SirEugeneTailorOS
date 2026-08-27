/**
 * TailorOS Slide-Out Drawer Navigation Menu & Atelier Control Panel
 * Multi-Tenant Role Isolation, Stores Switcher, Super Admin Mode, and Bespoke Studios
 */

import React, { useState } from 'react';
import {
  X,
  Store,
  Users,
  UserCheck,
  Image as ImageIcon,
  Package,
  Receipt,
  Settings,
  HelpCircle,
  Scissors,
  Layers,
  Sparkles,
  Database,
  ChevronRight,
  ShieldCheck,
  Sliders,
  DollarSign,
  Phone,
  FileText,
  Plus,
  Search,
  CheckCircle2,
  ExternalLink,
  Crown,
  LogOut,
  ShieldAlert,
  ToggleLeft,
  ToggleRight,
  Building2
} from 'lucide-react';
import {
  SEED_CUSTOMERS,
  SEED_WORKERS,
  SEED_GALLERY_FOLDERS,
  SEED_INVENTORY,
  SEED_EXPENSES,
  TailorCustomer,
  WorkerProfile,
  InventoryItem,
  ShopExpense
} from '../../data/tailorMateData';
import { TenantStore, UserRole } from '../../types/authTenantTypes';

interface DrawerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  stores: TenantStore[];
  activeStoreId: string;
  onSelectStore: (storeId: string) => void;
  onOpenAddStore: () => void;
  userRole: UserRole;
  onToggleRole: () => void;
  onOpenSuperAdmin: () => void;
  onLogout: () => void;
  onOpenMeasurementStudio: () => void;
  onOpenProductionBoard: () => void;
  onOpenSchemaStudio: () => void;
  measurementUnit: 'inch' | 'cm';
  onToggleUnit: () => void;
  currency: 'GHS' | 'USD' | 'NGN' | 'KES' | 'GBP' | 'EUR';
  onSetCurrency: (c: any) => void;
}

export function DrawerMenu({
  isOpen,
  onClose,
  stores,
  activeStoreId,
  onSelectStore,
  onOpenAddStore,
  userRole,
  onToggleRole,
  onOpenSuperAdmin,
  onLogout,
  onOpenMeasurementStudio,
  onOpenProductionBoard,
  onOpenSchemaStudio,
  measurementUnit,
  onToggleUnit,
  currency,
  onSetCurrency
}: DrawerMenuProps) {
  // Active Sub-Modal View within Drawer
  const [activeModal, setActiveModal] = useState<
    | null
    | 'stores'
    | 'customers'
    | 'workers'
    | 'gallery'
    | 'inventory'
    | 'expenses'
    | 'admin'
    | 'settings'
  >(null);

  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState<TailorCustomer | null>(null);

  const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0] || {
    id: 'store-1',
    name: 'SirEugeneStitches',
    code: 'SES-HQ',
    address: 'Airport Residential, Accra',
    phone: '+233 24 555 1000',
    isPrimary: true,
    ordersCount: 38,
    activeStaffCount: 7,
    subscriptionPlan: 'Pro Atelier'
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Dark Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs transition-opacity animate-fadeIn"
      />

      {/* Slide-Out Drawer Panel */}
      <div className="fixed inset-y-0 left-0 z-50 w-full max-w-[320px] sm:max-w-sm bg-white text-slate-900 shadow-2xl flex flex-col overflow-hidden animate-slideInRight">
        {/* ------------------------------------------------------------------- */}
        {/* 1. SHOP PROFILE HEADER */}
        {/* ------------------------------------------------------------------- */}
        <div className="bg-[#0B1120] p-5 text-white border-b border-slate-800">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg border border-amber-300">
                {activeStore.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-black text-base tracking-tight text-white flex items-center gap-1.5">
                  <span>{activeStore.name}</span>
                  <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                </h3>
                <p className="text-xs text-amber-300 font-semibold font-mono">{activeStore.code}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{activeStore.address.split(',')[0]}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Membership Badge & Role Indicator */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
            <span className="font-mono text-emerald-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {activeStore.subscriptionPlan || 'Pro Atelier (Free 4 Ever)'}
            </span>
            <span className="font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30 font-bold">
              {userRole === 'super_admin' ? 'Super Admin' : 'Store Owner'}
            </span>
          </div>

          {/* Super Admin Switcher Pill */}
          <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between bg-slate-900/80 -mx-2 px-3 py-1.5 rounded-xl">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[10px] font-bold text-slate-300">
                {userRole === 'super_admin' ? 'Super Admin Mode' : 'Tenant Mode'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {userRole === 'super_admin' && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenSuperAdmin();
                  }}
                  className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded font-black hover:bg-amber-400"
                >
                  Fleet View
                </button>
              )}
              <button
                onClick={onToggleRole}
                title="Toggle Super Admin / Tenant mode"
                className="text-[10px] text-amber-400 hover:text-white underline font-mono"
              >
                {userRole === 'super_admin' ? 'Exit to Tenant' : 'Dev Admin'}
              </button>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------- */}
        {/* 2. DRAWER MENU NAVIGATION ITEMS */}
        {/* ------------------------------------------------------------------- */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
          {/* Group 1: Primary Management */}
          <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Atelier Management</span>
            <span className="text-[9px] text-amber-600 font-mono font-bold">Isolated Tenant</span>
          </div>

          <button
            onClick={() => setActiveModal('stores')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Store className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Stores & Tenants</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  {stores.length} Registered Atelier{stores.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => setActiveModal('customers')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Customers</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  {SEED_CUSTOMERS.length} VIP Clients & Profiles
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => setActiveModal('workers')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Workers & Craftsmen</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  {SEED_WORKERS.length} Masters & Payouts
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => setActiveModal('gallery')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Gallery & Lookbook</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  Kaba, Agbada, Suits, Bridal
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => setActiveModal('inventory')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Inventory & Notions</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  Scabal, Vlisco, Cupro, Buttons
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => setActiveModal('expenses')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Shop Expenses</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  Shop Level & Item Level P&L
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          {/* Group 2: Advanced Bespoke Engineering */}
          <div className="pt-3 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
            Bespoke Engineering Studios
          </div>

          <button
            onClick={() => {
              onClose();
              onOpenMeasurementStudio();
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-xl bg-amber-50/80 hover:bg-amber-100/80 text-amber-950 font-black border border-amber-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center">
                <Scissors className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Bespoke Measurement Studio</span>
                <span className="text-[10px] text-amber-800 font-semibold block">
                  Dynamic Forms + Gemini Voice
                </span>
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-amber-600" />
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenProductionBoard();
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Production Board (Kanban)</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  7-Stage Drag-and-Drop
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenSchemaStudio();
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <Database className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Database Schema Studio</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  PostgreSQL, ERD, RLS Rules
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          {/* Group 3: Setup & Settings */}
          <div className="pt-3 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
            Configuration
          </div>

          <button
            onClick={() => setActiveModal('admin')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <Sliders className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Administration</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  Stitch Features, Necklines, Bills
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => setActiveModal('settings')}
            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 font-bold text-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <Settings className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span>Settings</span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  Units ({measurementUnit.toUpperCase()}), Currency ({currency})
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          {/* Log Out Button */}
          <div className="pt-3">
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to log out of TailorOS? You can re-authenticate or start the welcome onboarding flow anytime.')) {
                  onClose();
                  onLogout();
                }
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-rose-50 text-rose-700 font-bold transition-colors border border-rose-100"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                  <LogOut className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span>Log Out</span>
                  <span className="text-[10px] text-rose-500 block font-normal">
                    Reset session & test onboarding
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-rose-400" />
            </button>
          </div>
        </div>

        {/* ------------------------------------------------------------------- */}
        {/* 3. DRAWER FOOTER */}
        {/* ------------------------------------------------------------------- */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-bold">Unit:</span>
            <button
              onClick={onToggleUnit}
              className="px-2 py-1 bg-white border border-slate-300 rounded-lg font-mono font-bold text-[10px] text-slate-800"
            >
              {measurementUnit.toUpperCase()}
            </button>
          </div>

          <a
            href="https://wa.me/233240000000?text=TailorOS%20Support%20Request"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>TailorOS Help</span>
          </a>
        </div>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* 4. SUB-MODALS (CUSTOMERS, STORES, WORKERS, INVENTORY, GALLERY, ETC.) */}
      {/* ------------------------------------------------------------------- */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl text-slate-900 overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp">
            {/* Sub-modal header */}
            <div className="bg-[#0F172A] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white capitalize">
                  {activeModal === 'stores' && 'Multi-Store Tenants & Studios'}
                  {activeModal === 'customers' && 'Atelier Customer Database'}
                  {activeModal === 'workers' && 'Artisans & Commission Dues'}
                  {activeModal === 'gallery' && 'Lookbook & Style Catalog'}
                  {activeModal === 'inventory' && 'Materials & Fabric Rolls'}
                  {activeModal === 'expenses' && 'Shop Expenses & P&L'}
                  {activeModal === 'admin' && 'Administration & Stitch Features'}
                  {activeModal === 'settings' && 'App & Measurement Settings'}
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-modal body content */}
            <div className="p-4 overflow-y-auto space-y-3 text-xs">
              {/* STORES MODAL */}
              {activeModal === 'stores' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-slate-500 font-medium">
                      Select active atelier to switch tenant isolation
                    </span>
                    <button
                      onClick={() => {
                        setActiveModal(null);
                        onClose();
                        onOpenAddStore();
                      }}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs inline-flex items-center gap-1 shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add New Shop</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {stores.map((st) => (
                      <div
                        key={st.id}
                        onClick={() => {
                          onSelectStore(st.id);
                          setActiveModal(null);
                          onClose();
                        }}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          activeStoreId === st.id
                            ? 'border-amber-400 bg-amber-50/60 shadow-sm ring-1 ring-amber-400'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{st.name}</span>
                            {st.isPrimary && (
                              <span className="text-[9px] bg-slate-900 text-amber-300 px-1.5 py-0.5 rounded font-bold">
                                HQ
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 block">{st.address}</span>
                          <span className="text-[10px] text-amber-800 font-mono font-bold mt-0.5 block">
                            Code: {st.code} • {st.ordersCount || 0} Orders • {st.currency}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {activeStoreId === st.id && (
                            <span className="text-[10px] bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full">
                              Active
                            </span>
                          )}
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CUSTOMERS MODAL */}
              {activeModal === 'customers' && (
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Search VIP customer by name, phone or style..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 text-slate-900"
                    />
                  </div>

                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {SEED_CUSTOMERS.filter(
                      (c) =>
                        c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                        c.phone.includes(customerSearch) ||
                        c.vipTier.toLowerCase().includes(customerSearch.toLowerCase())
                    ).map((cust) => (
                      <div
                        key={cust.id}
                        onClick={() => setSelectedCustomerDetail(cust)}
                        className="p-3 rounded-xl border border-slate-200 hover:border-amber-300 hover:bg-amber-50/30 transition-all flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-xs"
                            style={{ backgroundColor: cust.avatarColor }}
                          >
                            {cust.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900">{cust.name}</span>
                              <span className="text-[9px] bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-semibold">
                                {cust.vipTier}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 font-mono block">
                              {cust.phone} • {cust.location.split(',')[0]}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-mono font-bold text-slate-900 block">
                            ₵{cust.totalSpentGHS.toLocaleString()}
                          </span>
                          <span className="text-[9px] text-slate-400 font-semibold">
                            {cust.totalOrdersCount} Orders
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WORKERS MODAL */}
              {activeModal === 'workers' && (
                <div className="space-y-2">
                  {SEED_WORKERS.map((worker) => (
                    <div
                      key={worker.id}
                      className="p-3 rounded-xl border border-slate-200 flex items-center justify-between bg-slate-50"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs"
                          style={{ backgroundColor: worker.avatarColor }}
                        >
                          {worker.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{worker.name}</span>
                          <span className="text-[10px] text-slate-500 font-semibold">
                            {worker.roleTitle} • {worker.specialization}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] font-mono text-emerald-700 font-bold block">
                          Paid: ₵{worker.paidThisMonthGHS.toLocaleString()}
                        </span>
                        <span className="text-[9px] text-amber-700 font-mono font-semibold">
                          Due: ₵{worker.pendingDuesGHS.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* GALLERY MODAL */}
              {activeModal === 'gallery' && (
                <div className="grid grid-cols-2 gap-2">
                  {SEED_GALLERY_FOLDERS.map((folder) => (
                    <div
                      key={folder.id}
                      className="group relative rounded-xl overflow-hidden border border-slate-200 aspect-square cursor-pointer shadow-xs"
                    >
                      <img
                        src={folder.coverImage}
                        alt={folder.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-2.5 text-white">
                        <span className="font-bold text-[11px] leading-tight block">{folder.name}</span>
                        <span className="text-[9px] text-amber-300 font-mono mt-0.5">
                          {folder.itemCount} Designs & Silhouettes
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* INVENTORY MODAL */}
              {activeModal === 'inventory' && (
                <div className="space-y-2">
                  {SEED_INVENTORY.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        {inv.fabricColorHex && (
                          <div
                            className="w-6 h-6 rounded-lg border border-black/20 shrink-0"
                            style={{ backgroundColor: inv.fabricColorHex }}
                          />
                        )}
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs">{inv.name}</h4>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {inv.code} • {inv.supplierName}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-mono font-bold text-slate-900 block">
                          {inv.quantity} {inv.unit}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-bold">
                          {inv.sellingPriceGHS} GHS/{inv.unit.slice(0, 1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* EXPENSES MODAL */}
              {activeModal === 'expenses' && (
                <div className="space-y-2">
                  {SEED_EXPENSES.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between"
                    >
                      <div>
                        <h4 className="font-bold text-slate-900 text-xs">{exp.title}</h4>
                        <span className="text-[10px] text-slate-500">
                          {exp.category} • {exp.date} • {exp.paymentMethod}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-rose-700 text-xs">
                        -{exp.amountGHS.toLocaleString()} GHS
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* ADMINISTRATION MODAL */}
              {activeModal === 'admin' && (
                <div className="space-y-3">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <h4 className="font-bold text-slate-900 text-xs mb-2">
                      Stitch Features Pickers (Collars, Necklines, Pockets)
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="font-bold text-amber-700 block">Necklines</span>
                        <span className="text-slate-500">Mandarin, Sweetheart, V-Neck, Cowl</span>
                      </div>
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="font-bold text-amber-700 block">Collars</span>
                        <span className="text-slate-500">Peak Lapel, Notch, Shawl, Band</span>
                      </div>
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="font-bold text-amber-700 block">Pockets</span>
                        <span className="text-slate-500">Flap, Jetted, Patch, Ticket Pocket</span>
                      </div>
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="font-bold text-amber-700 block">Cuffs</span>
                        <span className="text-slate-500">French Double Cuff, Barrel, Milanese</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SETTINGS MODAL */}
              {activeModal === 'settings' && (
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">Measurement Unit</h4>
                      <p className="text-[10px] text-slate-500">Toggle default measurement system</p>
                    </div>
                    <button
                      onClick={onToggleUnit}
                      className="px-3 py-1.5 bg-slate-900 text-amber-300 font-bold rounded-lg text-xs font-mono"
                    >
                      {measurementUnit.toUpperCase()}
                    </button>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">Default Currency</h4>
                      <p className="text-[10px] text-slate-500">Atelier bill settlement currency</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(['GHS', 'USD', 'NGN', 'KES', 'GBP', 'EUR'] as const).map((c) => (
                        <button
                          key={c}
                          onClick={() => onSetCurrency(c)}
                          className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${
                            currency === c ? 'bg-slate-900 text-white' : 'bg-white border text-slate-600'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 5. CUSTOMER DETAIL INSPECTION MODAL */}
      {/* ------------------------------------------------------------------- */}
      {selectedCustomerDetail && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl text-slate-900 overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp">
            <div className="bg-[#0F172A] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: selectedCustomerDetail.avatarColor }}
                >
                  {selectedCustomerDetail.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">{selectedCustomerDetail.name}</h3>
                  <p className="text-[10px] text-amber-300 font-semibold">{selectedCustomerDetail.vipTier}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomerDetail(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3 overflow-y-auto text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <p><strong>Phone:</strong> {selectedCustomerDetail.phone}</p>
                <p><strong>Location:</strong> {selectedCustomerDetail.location}</p>
                <p><strong>Total Orders:</strong> {selectedCustomerDetail.totalOrdersCount}</p>
                <p><strong>Total Spent:</strong> {selectedCustomerDetail.totalSpentGHS.toLocaleString()} GHS</p>
                {selectedCustomerDetail.notes && (
                  <p className="text-amber-800 text-[11px] pt-1">💡 {selectedCustomerDetail.notes}</p>
                )}
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-xs mb-2">Saved Bespoke Measurements ({measurementUnit})</h4>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(selectedCustomerDetail.measurements).map(([key, val]) => (
                    <div key={key} className="p-2 bg-slate-50 rounded border border-slate-200 flex justify-between">
                      <span className="capitalize text-slate-600">{key.replace('_', ' ')}:</span>
                      <span className="font-mono font-bold text-slate-900">{val} {measurementUnit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
