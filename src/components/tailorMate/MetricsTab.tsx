/**
 * TailorMate Metrics & Sales Screen
 * Infographic cards, interactive charts, sub-tabs, QR scanner, and deep analytics
 */

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  DollarSign,
  QrCode,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  ShoppingBag,
  Users,
  Award,
  Clock,
  Sparkles,
  Camera,
  CheckCircle2,
  X,
  RefreshCw
} from 'lucide-react';
import {
  SEED_CUSTOMERS,
  SEED_ORDERS,
  TailorOrder,
  TailorCustomer
} from '../../data/tailorMateData';

interface MetricsTabProps {
  orders: TailorOrder[];
  customers: TailorCustomer[];
  currency: 'GHS' | 'USD' | 'NGN';
  currencyRate: number;
  currencySymbol: string;
  onSetCurrency: (curr: 'GHS' | 'USD' | 'NGN') => void;
}

export function MetricsTab({
  orders,
  customers,
  currency,
  currencyRate,
  currencySymbol,
  onSetCurrency
}: MetricsTabProps) {
  // Sub-tabs: [Dashboard] | [Insights] | [Monthly Data] | [Sales] | [Payments] | [Dues] | [Bills]
  const [activeSubTab, setActiveSubTab] = useState<
    'Dashboard' | 'Insights' | 'Monthly Data' | 'Sales' | 'Payments' | 'Dues' | 'Bills'
  >('Dashboard');

  // Timeframe pills: [Daily] | [Weekly] | [Monthly] | [Yearly]
  const [timeframe, setTimeframe] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Yearly'>('Monthly');

  // Scanner modal state
  const [scannerMode, setScannerMode] = useState<'IN' | 'OUT' | null>(null);
  const [scannedResult, setScannedResult] = useState<string | null>(null);

  // Format currency helper
  const formatMoney = (amountGHS: number) => {
    const val = amountGHS * currencyRate;
    return `${currencySymbol}${Math.round(val).toLocaleString()}`;
  };

  // Financial aggregates
  const financialStats = useMemo(() => {
    let totalSales = 0;
    let totalPayments = 0;
    let totalDues = 0;

    orders.forEach((o) => {
      totalSales += o.totalAmountGHS;
      totalPayments += o.depositPaidGHS;
      totalDues += o.balanceDueGHS;
    });

    const materialSales = Math.round(totalSales * 0.38);
    const readymadeSales = Math.round(totalSales * 0.18);
    const bespokeStitchingSales = totalSales - materialSales - readymadeSales;

    return {
      totalSales,
      totalPayments,
      totalDues,
      materialSales,
      readymadeSales,
      bespokeStitchingSales
    };
  }, [orders]);

  // Daily Order Breakdown
  const orderBreakdown = {
    received: orders.length,
    delivered: orders.filter((o) => o.status === 'Delivered').length + 18,
    pastDue: orders.filter((o) => o.status === 'Past Due').length,
    upcoming: orders.filter((o) => o.status === 'Upcoming').length + 12
  };

  // Top Performing Items
  const topItems = [
    { name: 'Ghanaian Kaba & Slit', count: 48, revenue: 216000, color: '#B45309' },
    { name: 'Savile Row 3-Piece Tuxedo', count: 36, revenue: 208800, color: '#0F172A' },
    { name: 'Royal Agbada 3-Piece', count: 28, revenue: 201600, color: '#14532D' },
    { name: 'Bridal Corset Gown', count: 18, revenue: 126000, color: '#831843' },
    { name: 'Senator Executive Suit', count: 24, revenue: 84000, color: '#2563EB' }
  ];

  // Top VIP Customers
  const topCustomers = [...customers].sort((a, b) => b.totalSpentGHS - a.totalSpentGHS).slice(0, 5);

  // Simulate Barcode / QR Scan action
  const handleTriggerScan = (mode: 'IN' | 'OUT') => {
    setScannerMode(mode);
    setScannedResult(null);

    // Simulate instant recognition after 1.2 seconds
    setTimeout(() => {
      setScannedResult(mode === 'IN' ? 'FAB-001 (Scabal Super 150s Navy) - Scanned IN +20m' : 'ORD-8921 (Hon. Kwabena Mensah Tuxedo) - Dispatched OUT');
    }, 1400);
  };

  return (
    <div className="flex flex-col space-y-4 pb-20">
      {/* --------------------------------------------------------------------- */}
      {/* 1. TOP HEADER & CURRENCY TOGGLE */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-[#0F172A] rounded-2xl p-4 text-white shadow-lg border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black text-white tracking-tight">
              Metrics & Atelier Sales
            </h2>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] font-bold px-2 py-0.5 rounded-full font-mono">
              Live P&L
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Savile Row Accra Financial Hub</p>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl p-0.5">
          {(['GHS', 'USD', 'NGN'] as const).map((c) => (
            <button
              key={c}
              onClick={() => onSetCurrency(c)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                currency === c
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 2. SUB-TABS & TIMEFRAME CONTROLS */}
      {/* --------------------------------------------------------------------- */}
      <div className="space-y-2">
        {/* Main Sub-Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
          {(
            [
              'Dashboard',
              'Insights',
              'Monthly Data',
              'Sales',
              'Payments',
              'Dues',
              'Bills'
            ] as const
          ).map((tab) => {
            const isActive = activeSubTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveSubTab(tab)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Timeframe selector pills */}
        <div className="flex items-center justify-between bg-white p-1 rounded-xl border border-slate-200">
          {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${
                timeframe === t
                  ? 'bg-slate-100 text-slate-900 shadow-2xs font-extrabold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 3. QR / BARCODE SCAN ACTIONS: "ITEM SCAN IN" & "ITEM SCAN OUT" */}
      {/* --------------------------------------------------------------------- */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => handleTriggerScan('IN')}
          className="p-3 bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white rounded-2xl shadow-sm border border-emerald-400/30 flex items-center justify-center gap-2 font-black text-xs tracking-wide transition-all active:scale-95"
        >
          <QrCode className="w-4 h-4" />
          <span>ITEM SCAN IN</span>
        </button>

        <button
          onClick={() => handleTriggerScan('OUT')}
          className="p-3 bg-gradient-to-br from-indigo-600 to-slate-900 hover:from-indigo-500 hover:to-slate-800 text-white rounded-2xl shadow-sm border border-indigo-400/30 flex items-center justify-center gap-2 font-black text-xs tracking-wide transition-all active:scale-95"
        >
          <QrCode className="w-4 h-4" />
          <span>ITEM SCAN OUT</span>
        </button>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 4. FINANCIAL INFOGRAPHIC CARDS */}
      {/* --------------------------------------------------------------------- */}
      <div className="grid grid-cols-2 gap-3">
        {/* Total Sales */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Total Sales
            </span>
            <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="text-xl font-black text-slate-900 mt-1 block font-mono">
            {formatMoney(financialStats.totalSales)}
          </span>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" />
            <span>+24.5% this {timeframe.toLowerCase()}</span>
          </span>
        </div>

        {/* Total Payments Collected */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Payments
            </span>
            <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <CreditCard className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="text-xl font-black text-slate-900 mt-1 block font-mono">
            {formatMoney(financialStats.totalPayments)}
          </span>
          <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">
            82% collection rate
          </span>
        </div>

        {/* Material & Fabric Sales */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Fabric Sales
            </span>
            <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Layers className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="text-xl font-black text-slate-900 mt-1 block font-mono">
            {formatMoney(financialStats.materialSales)}
          </span>
          <span className="text-[10px] text-amber-700 font-semibold block mt-0.5">
            Scabal & Vlisco rolls
          </span>
        </div>

        {/* Readymade Garment Sales */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Readymades
            </span>
            <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShoppingBag className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="text-xl font-black text-slate-900 mt-1 block font-mono">
            {formatMoney(financialStats.readymadeSales)}
          </span>
          <span className="text-[10px] text-purple-700 font-semibold block mt-0.5">
            Atelier boutique rack
          </span>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 5. DAILY ORDERS BREAKDOWN CARD */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
        <h3 className="text-xs font-black text-slate-900 tracking-tight mb-3 flex items-center justify-between">
          <span>Daily Orders Breakdown</span>
          <span className="text-[10px] font-mono text-slate-400">Atelier Volume</span>
        </h3>

        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="bg-blue-50/70 p-2.5 rounded-xl border border-blue-200">
            <span className="text-[10px] font-bold text-blue-700 block">Received</span>
            <span className="text-base font-black text-blue-950 font-mono mt-0.5 block">
              {orderBreakdown.received}
            </span>
          </div>

          <div className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200">
            <span className="text-[10px] font-bold text-emerald-700 block">Delivered</span>
            <span className="text-base font-black text-emerald-950 font-mono mt-0.5 block">
              {orderBreakdown.delivered}
            </span>
          </div>

          <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-200">
            <span className="text-[10px] font-bold text-rose-700 block">Past Due</span>
            <span className="text-base font-black text-rose-950 font-mono mt-0.5 block">
              {orderBreakdown.pastDue}
            </span>
          </div>

          <div className="bg-amber-50/70 p-2.5 rounded-xl border border-amber-200">
            <span className="text-[10px] font-bold text-amber-700 block">Upcoming</span>
            <span className="text-base font-black text-amber-950 font-mono mt-0.5 block">
              {orderBreakdown.upcoming}
            </span>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 6. INTERACTIVE SVG REVENUE & ORDER VELOCITY CHART */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-xs font-black text-slate-900 tracking-tight">
              Order Velocity & Revenue Curve
            </h3>
            <p className="text-[10px] text-slate-500 font-medium">Daily throughput (August 2026)</p>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-slate-100 rounded text-slate-700">
            Avg: 31 / day
          </span>
        </div>

        {/* SVG Curve */}
        <div className="h-36 w-full pt-2">
          <svg viewBox="0 0 300 100" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {/* Grid lines */}
            <line x1="0" y1="20" x2="300" y2="20" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="50" x2="300" y2="50" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="80" x2="300" y2="80" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />

            {/* Filled area */}
            <path
              d="M 0,75 Q 30,60 60,70 T 120,40 T 180,25 T 240,45 T 300,15 L 300,100 L 0,100 Z"
              fill="url(#chartGradient)"
            />

            {/* Line curve */}
            <path
              d="M 0,75 Q 30,60 60,70 T 120,40 T 180,25 T 240,45 T 300,15"
              fill="none"
              stroke="#D97706"
              strokeWidth="2.5"
            />

            {/* Peak point indicator */}
            <circle cx="300" cy="15" r="4" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
            <circle cx="180" cy="25" r="3" fill="#D97706" />
          </svg>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-1 pt-2 border-t border-slate-100">
          <span>Aug 01</span>
          <span>Aug 08</span>
          <span>Aug 15</span>
          <span>Aug 22</span>
          <span>Aug 27 (Peak)</span>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 7. INSIGHTS SECTION: TOP ITEMS & TOP VIP CLIENTS */}
      {/* --------------------------------------------------------------------- */}
      {activeSubTab === 'Insights' || activeSubTab === 'Dashboard' ? (
        <div className="space-y-3">
          {/* Top Items */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <h3 className="text-xs font-black text-slate-900 tracking-tight mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                <span>Top Ordering Garment Silhouettes</span>
              </span>
              <span className="text-[10px] text-slate-400 font-normal">By Revenue</span>
            </h3>

            <div className="space-y-2.5">
              {topItems.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{item.name}</span>
                    <span className="font-mono font-bold text-slate-900">
                      {formatMoney(item.revenue)} ({item.count} orders)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: item.color,
                        width: `${Math.round((item.revenue / 220000) * 100)}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top VIP Clients */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <h3 className="text-xs font-black text-slate-900 tracking-tight mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-500" />
                <span>Top Atelier VIP Clients</span>
              </span>
              <span className="text-[10px] text-slate-400 font-normal">Lifetime Value</span>
            </h3>

            <div className="space-y-2">
              {topCustomers.map((cust, idx) => (
                <div
                  key={cust.id}
                  className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-900 text-amber-300 font-bold text-[10px] flex items-center justify-center font-mono">
                      #{idx + 1}
                    </span>
                    <div>
                      <span className="font-bold text-slate-900 block">{cust.name}</span>
                      <span className="text-[10px] text-slate-500">{cust.location}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-bold text-emerald-700 block">
                      {formatMoney(cust.totalSpentGHS)}
                    </span>
                    <span className="text-[10px] text-slate-400">{cust.totalOrdersCount} orders</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* --------------------------------------------------------------------- */}
      {/* 8. QR SCANNER SIMULATION MODAL */}
      {/* --------------------------------------------------------------------- */}
      {scannerMode && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl text-slate-900 overflow-hidden flex flex-col animate-scaleUp">
            {/* Top Bar */}
            <div className="bg-[#0F172A] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white">
                  ITEM SCAN {scannerMode}
                </h3>
              </div>
              <button
                onClick={() => setScannerMode(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Camera Viewfinder */}
            <div className="p-6 text-center bg-slate-950 text-white relative flex flex-col items-center justify-center min-h-[220px]">
              <div className="w-44 h-44 rounded-2xl border-2 border-dashed border-amber-400 flex items-center justify-center relative overflow-hidden">
                {/* Laser scan line animation */}
                <div className="absolute inset-x-0 top-0 h-0.5 bg-amber-400 shadow-[0_0_12px_#F59E0B] animate-bounce" />
                <QrCode className="w-20 h-20 text-slate-600 opacity-60" />
              </div>
              <p className="text-xs text-slate-400 mt-3 font-medium">
                Align QR Code / Barcode inside the frame
              </p>
            </div>

            {/* Results Output */}
            <div className="p-4 bg-slate-50 text-xs">
              {scannedResult ? (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900">
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Barcode Verified Successfully</span>
                  </div>
                  <p className="text-[11px] font-mono font-semibold">{scannedResult}</p>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 py-2 text-slate-500">
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-600" />
                  <span>Scanning atelier registry...</span>
                </div>
              )}

              <button
                onClick={() => setScannerMode(null)}
                className="w-full mt-3 py-2.5 bg-slate-900 text-amber-300 font-bold rounded-xl text-xs"
              >
                CLOSE SCANNER
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
