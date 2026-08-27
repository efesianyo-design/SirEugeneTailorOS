/**
 * TailorOS Super Admin Platform Governance & Multi-Tenant Management
 * Global visibility for platform management, cross-tenant stats, and health metrics
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Store,
  Users,
  Activity,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Layers,
  Server,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Crown,
  Database,
  Radio,
  Search,
  RefreshCw,
  X
} from 'lucide-react';
import { TenantStore, SuperAdminGlobalMetrics } from '../../types/authTenantTypes';

interface SuperAdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  stores: TenantStore[];
  activeStoreId: string;
  onImpersonateStore: (storeId: string) => void;
  onToggleTenantMode: () => void;
}

export function SuperAdminDashboard({
  isOpen,
  onClose,
  stores,
  activeStoreId,
  onImpersonateStore,
  onToggleTenantMode
}: SuperAdminDashboardProps) {
  const [searchFilter, setSearchFilter] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!isOpen) return null;

  // Mock global telemetry
  const metrics: SuperAdminGlobalMetrics = {
    totalRegisteredShops: stores.length + 84,
    activePaidSubscriptions: stores.length + 68,
    totalGlobalOrders: 1482,
    globalGrossMerchandiseVolumeGHS: 6245000,
    systemHealth: {
      geminiVoiceApi: 'operational',
      databasePostgres: 'operational',
      whatsAppNotifications: 'operational',
      offlineSyncEngine: 'operational'
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const filteredStores = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.code.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.address.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 text-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[90vh] animate-scaleUp">
        
        {/* Top Header */}
        <div className="bg-[#0B1120] p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white font-black shadow-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white">Super Admin Control Center</h2>
                <span className="text-[10px] bg-rose-500/20 text-rose-300 font-mono font-bold px-2 py-0.5 rounded-full border border-rose-500/30">
                  Global Fleet View
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Multi-tenant isolation governor & enterprise telemetry for TailorOS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all"
              title="Refresh Telemetry"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-xs">
          
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider block">
                Total Ateliers
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-mono font-bold text-white">
                  {metrics.totalRegisteredShops}
                </span>
                <span className="text-[10px] text-emerald-400 font-bold">+12% mo</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Multi-region active</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider block">
                Paid Subscriptions
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-mono font-bold text-amber-400">
                  {metrics.activePaidSubscriptions}
                </span>
                <span className="text-[10px] text-amber-300 font-bold">Pro Atelier</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">98.2% Retention</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider block">
                Global Orders
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-mono font-bold text-emerald-400">
                  {metrics.totalGlobalOrders.toLocaleString()}
                </span>
                <span className="text-[10px] text-emerald-400 font-bold">Live</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Across 7 Kanban stages</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider block">
                Global GMV Volume
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-mono font-bold text-amber-300">
                  ₵{(metrics.globalGrossMerchandiseVolumeGHS / 1000000).toFixed(2)}M
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">GHS Cedi Turnover</span>
            </div>
          </div>

          {/* System Health Status Bar */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                TailorOS Core Infrastructure Health
              </h3>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                100% Uptime SLA
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">Gemini Voice API</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1 font-mono text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> 99.9%
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">PostgreSQL DB</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1 font-mono text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Synced
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">WhatsApp Webhook</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1 font-mono text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> 24ms
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">Offline Sync Engine</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1 font-mono text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> IndexedDB
                </span>
              </div>
            </div>
          </div>

          {/* Tenant Shops Management Table */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-black text-sm text-white">Registered Atelier Tenants</h3>
                <p className="text-[11px] text-slate-400">
                  Select any tenant to impersonate their atelier view or inspect data isolation
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Search tenant or code..."
                    className="pl-8 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
              </div>
            </div>

            <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-900 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
                  <tr>
                    <th className="p-3">Tenant Atelier</th>
                    <th className="p-3">Type & Stitches</th>
                    <th className="p-3">Location & Phone</th>
                    <th className="p-3">Currency</th>
                    <th className="p-3">Plan</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {filteredStores.map((store) => (
                    <tr
                      key={store.id}
                      className={`hover:bg-slate-900/60 transition-colors ${
                        activeStoreId === store.id ? 'bg-amber-500/10' : ''
                      }`}
                    >
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 font-black flex items-center justify-center text-xs">
                            {store.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-white block">{store.name}</span>
                            <span className="text-[10px] text-amber-300 font-mono">
                              {store.code} {store.isPrimary && '• HQ'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="text-slate-300 block">{store.shopType}</span>
                        <span className="text-[10px] text-slate-500">{store.stitchingFor}</span>
                      </td>

                      <td className="p-3">
                        <span className="text-slate-300 block">{store.address.split(',')[0]}</span>
                        <span className="text-[10px] font-mono text-slate-500">{store.phone}</span>
                      </td>

                      <td className="p-3 font-mono font-bold text-amber-300">
                        {store.currency}
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[9px] border border-emerald-500/30">
                          {store.subscriptionPlan || 'Pro Atelier'}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        {activeStoreId === store.id ? (
                          <span className="text-[10px] font-bold text-amber-400 bg-amber-400/20 px-2 py-1 rounded-lg">
                            Current Active
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              onImpersonateStore(store.id);
                              onClose();
                            }}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-[10px] transition-all inline-flex items-center gap-1"
                          >
                            <span>Impersonate</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Exit Super Admin Mode */}
          <div className="pt-2 flex items-center justify-between border-t border-slate-800">
            <span className="text-slate-400 text-[11px]">
              Ready to return to individual store view?
            </span>
            <button
              onClick={() => {
                onToggleTenantMode();
                onClose();
              }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all text-xs"
            >
              Switch to Standard Atelier Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
