/**
 * TailorMate Work Calendar Screen
 * Matches exact TailorMate interactive calendar grid, heatmap legend, and metrics cards
 */

import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Scissors,
  Truck,
  Zap,
  TrendingUp,
  Info,
  Layers
} from 'lucide-react';
import {
  CALENDAR_HEATMAP_LEGEND,
  getHeatmapStyle,
  TailorOrder,
  SEED_ORDERS
} from '../../data/tailorMateData';

interface CalendarTabProps {
  orders: TailorOrder[];
  onSelectOrder?: (order: TailorOrder) => void;
}

export function CalendarTab({ orders, onSelectOrder }: CalendarTabProps) {
  // Calendar month state: default August 2026
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(7); // 7 = August (0-indexed)
  const [selectedDay, setSelectedDay] = useState<number>(27); // Default August 27

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Navigate months
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Generate day data for August 2026 (or active month)
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun

  // Mock Realistic Daily Order Counts matrix for August 2026
  const monthOrderCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    // Seed realistic distribution
    const seedPattern: Record<number, number> = {
      1: 4, 2: 3, 3: 8, 4: 12, 5: 15, 6: 22, 7: 35, 8: 48,
      9: 18, 10: 14, 11: 25, 12: 31, 13: 40, 14: 52, 15: 58,
      16: 20, 17: 16, 18: 28, 19: 34, 20: 42, 21: 50, 22: 45,
      23: 15, 24: 29, 25: 38, 26: 44, 27: 54, 28: 48, 29: 32,
      30: 19, 31: 27
    };

    for (let day = 1; day <= daysInMonth; day++) {
      counts[day] = seedPattern[day] || Math.floor(5 + ((day * 7) % 35));
    }
    return counts;
  }, [currentYear, currentMonth, daysInMonth]);

  // Aggregate statistics for the month
  const calendarMetrics = useMemo(() => {
    let total = 0;
    let maxOrders = 0;
    let busiestDayNum = 1;

    Object.entries(monthOrderCounts).forEach(([day, count]) => {
      const numCount = Number(count);
      total += numCount;
      if (numCount > maxOrders) {
        maxOrders = numCount;
        busiestDayNum = Number(day);
      }
    });

    const avg = (total / daysInMonth).toFixed(1);
    const busiestDayDate = `${monthNames[currentMonth].slice(0, 3)} ${busiestDayNum}, ${currentYear}`;

    return {
      totalOrders: total,
      avgOrdersPerDay: avg,
      busiestDay: busiestDayDate,
      maxOrdersPerDay: maxOrders
    };
  }, [monthOrderCounts, daysInMonth, currentMonth, currentYear]);

  // Scheduled events on selected day
  const selectedDateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
  
  const dayOrders = useMemo(() => {
    return orders.filter((o) => o.deliveryDate === selectedDateStr || o.trialDate === selectedDateStr);
  }, [orders, selectedDateStr]);

  const selectedDayCount = monthOrderCounts[selectedDay] || 0;

  return (
    <div className="flex flex-col space-y-4 pb-20">
      {/* --------------------------------------------------------------------- */}
      {/* 1. CALENDAR HEADER & MONTH SELECTOR */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-[#0F172A] rounded-2xl p-4 text-white shadow-lg border border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white tracking-tight">
                {monthNames[currentMonth]} {currentYear}
              </h2>
              <p className="text-xs text-slate-400">Bespoke Workshop Schedule</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-xl p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setCurrentMonth(7);
                setCurrentYear(2026);
                setSelectedDay(27);
              }}
              className="px-2.5 py-1 text-[10px] font-bold text-amber-400 hover:bg-slate-800 rounded-lg uppercase font-mono"
            >
              Today
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 2. INTERACTIVE MONTHLY CALENDAR GRID */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
        {/* Day of Week Headers */}
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="text-[11px] font-bold text-slate-400 font-mono py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid Cells */}
        <div className="grid grid-cols-7 gap-1.5">
          {/* Empty prefix cells */}
          {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-11 rounded-xl bg-slate-50/50" />
          ))}

          {/* Actual days */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const count = monthOrderCounts[dayNum] || 0;
            const style = getHeatmapStyle(count);
            const isSelected = selectedDay === dayNum;
            const isToday = dayNum === 27 && currentMonth === 7 && currentYear === 2026;

            return (
              <button
                key={`day-${dayNum}`}
                onClick={() => setSelectedDay(dayNum)}
                className={`h-12 rounded-xl flex flex-col items-center justify-between p-1 transition-all relative ${
                  style.bgClass
                } ${
                  isSelected
                    ? 'ring-3 ring-slate-900 shadow-md scale-105 z-10'
                    : 'hover:scale-102'
                }`}
              >
                {isToday && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
                )}
                <span className="text-[10px] font-bold font-mono opacity-80">{dayNum}</span>
                <span className="text-xs font-black font-mono leading-none tracking-tight">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 3. HEATMAP LEGEND: "Colour Code for your Orders" */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
        <h3 className="text-xs font-black text-slate-900 tracking-tight mb-2.5 flex items-center justify-between">
          <span>Colour Code for your Orders</span>
          <span className="text-[10px] text-slate-400 font-normal">Daily Volume</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CALENDAR_HEATMAP_LEGEND.map((legend, idx) => (
            <div
              key={idx}
              className={`p-2 rounded-xl border flex items-center gap-2 ${legend.colorBg}`}
            >
              <span
                className="w-3.5 h-3.5 rounded-md shrink-0 border border-black/10 shadow-2xs"
                style={{ backgroundColor: legend.hex }}
              />
              <span className="text-[11px] font-bold truncate">{legend.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 4. SELECTED DAY WORKSHOP EVENTS */}
      {/* --------------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              {monthNames[currentMonth]} {selectedDay}, {currentYear}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              {selectedDayCount} total orders in workshop pipeline
            </p>
          </div>

          <span className="text-xs font-mono font-bold px-2.5 py-1 bg-amber-100 text-amber-900 rounded-full border border-amber-300">
            {dayOrders.length} Key Deadlines
          </span>
        </div>

        {dayOrders.length === 0 ? (
          <div className="p-4 bg-slate-50 rounded-xl text-center border border-dashed border-slate-200">
            <p className="text-xs text-slate-500 font-medium">
              No direct VIP fitting/delivery conflicts on this date.
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Production queue processing {selectedDayCount} active garments.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {dayOrders.map((ord) => (
              <div
                key={ord.id}
                onClick={() => onSelectOrder?.(ord)}
                className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: ord.fabricColorHex || '#0F172A' }}
                  >
                    {ord.isUrgent ? '⚡' : '✂️'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-slate-900">{ord.customerName}</span>
                      <span className="text-[10px] font-mono text-slate-400">#{ord.orderNumber}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 truncate">{ord.garmentStyle}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      ord.isUrgent
                        ? 'bg-rose-600 text-white'
                        : ord.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {ord.isUrgent ? 'URGENT' : ord.status}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {ord.assignedArtisanName.split(' ')[0]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 5. SUMMARY METRIC CARDS BELOW CALENDAR */}
      {/* --------------------------------------------------------------------- */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Total Orders */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Orders
          </span>
          <span className="text-xl font-black text-slate-900 mt-1 block">
            {calendarMetrics.totalOrders}
          </span>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-0.5">
            <TrendingUp className="w-3 h-3" />
            <span>+18% vs last month</span>
          </span>
        </div>

        {/* Avg Orders / Day */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Avg Orders / Day
          </span>
          <span className="text-xl font-black text-slate-900 mt-1 block">
            {calendarMetrics.avgOrdersPerDay}
          </span>
          <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
            Capacity: 45 / day
          </span>
        </div>

        {/* Busiest Day */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Busiest Day
          </span>
          <span className="text-sm font-black text-slate-900 mt-1 block truncate">
            {calendarMetrics.busiestDay}
          </span>
          <span className="text-[10px] text-amber-600 font-bold block mt-0.5">
            Peak Atelier Intake
          </span>
        </div>

        {/* Max Orders / Day */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Max Orders / Day
          </span>
          <span className="text-xl font-black text-rose-600 mt-1 block">
            {calendarMetrics.maxOrdersPerDay}
          </span>
          <span className="text-[10px] text-rose-700 font-medium block mt-0.5">
            Full shift output
          </span>
        </div>
      </div>
    </div>
  );
}
