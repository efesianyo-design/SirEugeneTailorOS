/**
 * TailorOS - Mobile Offline-First Architecture & Sync Studio
 * Flutter (Drift SQLite) & React Native (WatermelonDB) with Supabase
 * Theme: Professional Polish
 */

import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Wifi,
  WifiOff,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  Database,
  ArrowDownUp,
  Layers,
  Sparkles,
  ShieldCheck,
  Copy,
  Check,
  Download,
  Terminal,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
  Zap,
  Radio,
  FileCode,
  Sliders
} from 'lucide-react';

import {
  FLUTTER_DRIFT_SCHEMA_CODE,
  FLUTTER_OPTIMISTIC_REPOSITORY_CODE,
  FLUTTER_SYNC_ENGINE_CODE,
  REACT_NATIVE_WATERMELON_SCHEMA_CODE,
  REACT_NATIVE_SYNC_ADAPTER_CODE,
} from '../data/mobileOfflineCode';

interface LocalRecord {
  id: string;
  type: 'measurement' | 'order' | 'customer';
  title: string;
  details: string;
  updatedAt: string;
  isSynced: boolean;
  shopId: string;
  values?: Record<string, any>;
}

interface QueueItem {
  queueId: number;
  recordId: string;
  tableName: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  timestamp: string;
  payload: Record<string, any>;
  status: 'pending' | 'syncing' | 'synced' | 'conflict_resolved';
}

export function OfflineSyncStudio() {
  // Navigation & Framework choice
  const [activeTab, setActiveTab] = useState<'simulator' | 'flutter' | 'react_native'>('simulator');
  const [codeSubTab, setCodeSubTab] = useState<'schema' | 'repository' | 'sync_engine'>('schema');

  // Network State
  const [networkMode, setNetworkMode] = useState<'online' | 'offline' | 'slow'>('online');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string>('Local SQLite storage synced with Supabase.');
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString());

  // Interactive Live SQLite State
  const [localRecords, setLocalRecords] = useState<LocalRecord[]>([
    {
      id: 'm-001',
      type: 'measurement',
      title: 'Kofi Annan - Agbada Profile',
      details: 'Chest: 44.0" | Shoulder: 19.5" | Sleeve: 26.0" | Length: 58.0"',
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
      isSynced: true,
      shopId: 'a0000000-0000-0000-0000-000000000001',
      values: { chest: 44.0, shoulder: 19.5, sleeve: 26.0, length: 58.0 },
    },
    {
      id: 'ord-101',
      type: 'order',
      title: 'ORD-2026-042 (Senator Kaftan)',
      details: 'Total: ₵1,800 | Deposit: ₵1,000 | Balance Due: ₵800 (Fitting: Friday)',
      updatedAt: new Date(Date.now() - 7200000).toISOString(),
      isSynced: true,
      shopId: 'a0000000-0000-0000-0000-000000000001',
      values: { total: 1800, deposit: 1000, balance: 800, status: 'cutting' },
    },
  ]);

  // Mutation Sync Queue
  const [syncQueue, setSyncQueue] = useState<QueueItem[]>([]);
  const [syncLogs, setSyncLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] SQLite storage initialized. 0 pending offline mutations.`,
  ]);

  // Conflict Resolution Playground state
  const [conflictRecordId, setConflictRecordId] = useState('ord-101');
  const [remoteEditTimestampDelta, setRemoteEditTimestampDelta] = useState<'newer' | 'older'>('newer');
  const [conflictResult, setConflictResult] = useState<{
    localTime: string;
    remoteTime: string;
    winner: 'LOCAL' | 'REMOTE';
    explanation: string;
  } | null>(null);

  // Copy state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const addLog = (msg: string) => {
    setSyncLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 1. Optimistic Write: Create Measurement
  const handleCreateOptimisticMeasurement = () => {
    const newId = `m-${Math.floor(100 + Math.random() * 900)}`;
    const nowIso = new Date().toISOString();
    const chestVal = (42 + Math.random() * 4).toFixed(1);
    const shoulderVal = (18.5 + Math.random() * 2).toFixed(1);

    const newRecord: LocalRecord = {
      id: newId,
      type: 'measurement',
      title: `Client #${newId.toUpperCase()} - Custom Suit`,
      details: `Chest: ${chestVal}" | Shoulder: ${shoulderVal}" | Sleeve: 25.5" (0ms Local SQLite Commit)`,
      updatedAt: nowIso,
      isSynced: networkMode === 'online',
      shopId: 'a0000000-0000-0000-0000-000000000001',
      values: { chest: parseFloat(chestVal), shoulder: parseFloat(shoulderVal) },
    };

    // Instant local write
    setLocalRecords((prev) => [newRecord, ...prev]);

    // Queue mutation
    const queueItem: QueueItem = {
      queueId: Date.now(),
      recordId: newId,
      tableName: 'customer_measurements',
      operation: 'INSERT',
      timestamp: nowIso,
      payload: {
        id: newId,
        shop_id: 'a0000000-0000-0000-0000-000000000001',
        measurements: newRecord.values,
        updated_at: nowIso,
      },
      status: networkMode === 'online' ? 'syncing' : 'pending',
    };

    setSyncQueue((prev) => [...prev, queueItem]);
    addLog(`OPTIMISTIC WRITE: Inserted measurement [${newId}] into local SQLite in 0.4ms.`);

    if (networkMode === 'online') {
      triggerBackgroundSync([queueItem]);
    } else {
      addLog(`OFFLINE: Mutation queued for upstream Supabase push when connectivity resumes.`);
    }
  };

  // 2. Optimistic Write: Update Order Payment / Status
  const handleUpdateOptimisticOrder = (orderId: string) => {
    const nowIso = new Date().toISOString();
    setLocalRecords((prev) =>
      prev.map((rec) => {
        if (rec.id === orderId) {
          const newDeposit = (rec.values?.deposit || 1000) + 400;
          const newBalance = Math.max(0, (rec.values?.total || 1800) - newDeposit);
          return {
            ...rec,
            details: `Total: ₵${rec.values?.total || 1800} | Deposit: ₵${newDeposit} | Balance Due: ₵${newBalance} (Payment Logged)`,
            updatedAt: nowIso,
            isSynced: networkMode === 'online',
            values: { ...rec.values, deposit: newDeposit, balance: newBalance },
          };
        }
        return rec;
      })
    );

    const queueItem: QueueItem = {
      queueId: Date.now(),
      recordId: orderId,
      tableName: 'orders',
      operation: 'UPDATE',
      timestamp: nowIso,
      payload: { id: orderId, deposit_paid: 1400, balance_due: 400, updated_at: nowIso },
      status: networkMode === 'online' ? 'syncing' : 'pending',
    };

    setSyncQueue((prev) => [...prev, queueItem]);
    addLog(`OPTIMISTIC UPDATE: Updated order [${orderId}] balance in local SQLite.`);

    if (networkMode === 'online') {
      triggerBackgroundSync([queueItem]);
    }
  };

  // Trigger Sync
  const triggerBackgroundSync = (itemsToSync = syncQueue) => {
    if (networkMode === 'offline') {
      addLog(`Sync skipped: Device is currently OFFLINE.`);
      return;
    }

    setIsSyncing(true);
    const delay = networkMode === 'slow' ? 1800 : 400;

    setTimeout(() => {
      // 1. Mark local records as synced
      setLocalRecords((prev) => prev.map((r) => ({ ...r, isSynced: true })));

      // 2. Flush sync queue
      setSyncQueue([]);
      setIsSyncing(false);
      const nowTime = new Date().toLocaleTimeString();
      setLastSyncTime(nowTime);
      setSyncMessage('All local mutations flushed and reconciled with Supabase.');
      addLog(`SYNC COMPLETED: Flushed ${itemsToSync.length} mutations to Supabase with Last-Write-Wins.`);
    }, delay);
  };

  // Evaluate Conflict in Lab
  const handleTestConflictResolution = () => {
    const localRec = localRecords.find((r) => r.id === conflictRecordId) || localRecords[0];
    const localDate = new Date(localRec.updatedAt);
    
    // Simulate remote timestamp
    let remoteDate: Date;
    if (remoteEditTimestampDelta === 'newer') {
      remoteDate = new Date(localDate.getTime() + 120000); // 2 minutes newer
    } else {
      remoteDate = new Date(localDate.getTime() - 120000); // 2 minutes older
    }

    const localIsNewer = localDate.getTime() >= remoteDate.getTime();

    setConflictResult({
      localTime: localDate.toISOString(),
      remoteTime: remoteDate.toISOString(),
      winner: localIsNewer ? 'LOCAL' : 'REMOTE',
      explanation: localIsNewer
        ? `Local client edit timestamp (${localDate.toISOString()}) is NEWER than remote (${remoteDate.toISOString()}). The local SQLite state will be PUSHED to Supabase and overwrite the stale server row.`
        : `Supabase server timestamp (${remoteDate.toISOString()}) is NEWER than local (${localDate.toISOString()}). The SyncEngine drops the stale local mutation and PULLS the remote row into local SQLite.`,
    });

    addLog(
      `CONFLICT RESOLVED: Table [${localRec.type}] ID [${localRec.id}] -> ${
        localIsNewer ? 'LOCAL WINS (Newer)' : 'REMOTE WINS (Newer)'
      }`
    );
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl p-5 space-y-6 shadow-sm text-slate-800">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Mobile Offline-First Data Layer & Bidirectional Sync Engine
              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono font-bold border border-emerald-200 uppercase">
                Flutter & React Native
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Zero-latency optimistic writes to SQLite / WatermelonDB, background queueing, and 'Last-Write-Wins' conflict resolution with Supabase.
            </p>
          </div>
        </div>

        {/* Studio Top Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
          <button
            id="tab-btn-simulator"
            onClick={() => setActiveTab('simulator')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'simulator'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Interactive Sync Sandbox
          </button>
          <button
            id="tab-btn-flutter"
            onClick={() => setActiveTab('flutter')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'flutter'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Flutter (Drift / sqflite)
          </button>
          <button
            id="tab-btn-rn"
            onClick={() => setActiveTab('react_native')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'react_native'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            React Native (WatermelonDB)
          </button>
        </div>
      </div>

      {/* VIEW 1: INTERACTIVE SYNC SIMULATOR & PLAYGROUND */}
      {activeTab === 'simulator' && (
        <div className="space-y-6">
          {/* Network State Controls & Status Bar */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-indigo-600" /> Network Environment:
              </div>
              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                <button
                  id="net-btn-online"
                  onClick={() => {
                    setNetworkMode('online');
                    addLog('Network switched to ONLINE (Supabase connected).');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    networkMode === 'online'
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Wifi className="w-3.5 h-3.5" /> Online (Fast)
                </button>
                <button
                  id="net-btn-slow"
                  onClick={() => {
                    setNetworkMode('slow');
                    addLog('Network switched to SLOW 3G (Simulated Latency).');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    networkMode === 'slow'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" /> Slow 3G
                </button>
                <button
                  id="net-btn-offline"
                  onClick={() => {
                    setNetworkMode('offline');
                    addLog('Network switched to OFFLINE (Airplane / Workshop Basement Mode).');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    networkMode === 'offline'
                      ? 'bg-rose-500 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <WifiOff className="w-3.5 h-3.5" /> Offline Mode
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Queue Backlog</span>
                <span className="font-mono font-bold text-slate-900">
                  {syncQueue.length} pending mutations
                </span>
              </div>

              <button
                id="btn-trigger-sync"
                onClick={() => triggerBackgroundSync()}
                disabled={isSyncing || networkMode === 'offline'}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg shadow-xs transition-all ${
                  networkMode === 'offline'
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-[#0F172A] hover:bg-slate-800 text-white'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Supabase Now'}</span>
              </button>
            </div>
          </div>

          {/* 2-Column Grid: Left (Optimistic Actions & Local SQLite), Right (Sync Queue & Conflict Lab) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Column 1: Local SQLite State & Optimistic Write Actions */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-amber-600" />
                  Local SQLite / WatermelonDB Storage ({localRecords.length} Records)
                </h3>
                <span className="text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  0ms Read/Write
                </span>
              </div>

              {/* Optimistic Action Triggers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  id="btn-add-measurement"
                  onClick={handleCreateOptimisticMeasurement}
                  className="flex items-center justify-center gap-2 p-3 bg-amber-50 hover:bg-amber-100/80 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold transition-all shadow-2xs text-left"
                >
                  <Plus className="w-4 h-4 text-amber-700 shrink-0" />
                  <div>
                    <div>+ Log Customer Measurement</div>
                    <div className="text-[10px] text-amber-700 font-normal mt-0.5">
                      Instant Local SQLite Insert
                    </div>
                  </div>
                </button>

                <button
                  id="btn-update-order"
                  onClick={() => handleUpdateOptimisticOrder('ord-101')}
                  className="flex items-center justify-center gap-2 p-3 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-900 border border-indigo-200 rounded-xl text-xs font-bold transition-all shadow-2xs text-left"
                >
                  <Zap className="w-4 h-4 text-indigo-700 shrink-0" />
                  <div>
                    <div>Record Deposit on ORD-101</div>
                    <div className="text-[10px] text-indigo-700 font-normal mt-0.5">
                      +₵400 Deposit & Recalculate
                    </div>
                  </div>
                </button>
              </div>

              {/* Local Records List */}
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {localRecords.map((record) => (
                  <div
                    key={record.id}
                    className="p-3.5 bg-slate-50 hover:bg-white rounded-xl border border-slate-200 transition-all shadow-2xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 flex items-center gap-2">
                        {record.title}
                        <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded uppercase">
                          {record.type}
                        </span>
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                          record.isSynced
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-300 animate-pulse'
                        }`}
                      >
                        {record.isSynced ? 'Synced (Cloud)' : 'Local Optimistic (Pending)'}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-600">{record.details}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-200/60">
                      <span>ID: {record.id}</span>
                      <span>Updated: {new Date(record.updatedAt).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Offline Mutation Queue & Last-Write-Wins Conflict Lab */}
            <div className="space-y-4">
              {/* Queue Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <ArrowDownUp className="w-4 h-4 text-indigo-600" />
                  Offline Sync Queue Table (_sync_queue)
                </h3>
                <span className="text-[11px] font-mono text-slate-500 font-medium">
                  {syncQueue.length} pending operations
                </span>
              </div>

              {/* Sync Queue Table / Empty State */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 max-h-44 overflow-y-auto">
                {syncQueue.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500 space-y-1">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                    <p className="font-semibold text-slate-700">Sync Queue is Clean</p>
                    <p className="text-[11px] text-slate-400">
                      All local writes are persisted in Supabase with zero lag.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {syncQueue.map((item) => (
                      <div
                        key={item.queueId}
                        className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs font-mono flex items-center justify-between shadow-2xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span className="text-indigo-700">{item.operation}</span>
                            <span>{item.tableName}</span>
                            <span className="text-slate-400">({item.recordId})</span>
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Queued: {new Date(item.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 rounded">
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Conflict Resolution Simulator Lab */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    Conflict Resolution Lab ('Last-Write-Wins')
                  </h4>
                  <span className="text-[10px] font-mono bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold">
                    updated_at comparison
                  </span>
                </div>

                <p className="text-xs text-slate-600">
                  Simulate what happens when another cutter edits the same record on Supabase while this mobile device was offline:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Target Record</label>
                    <select
                      value={conflictRecordId}
                      onChange={(e) => setConflictRecordId(e.target.value)}
                      className="w-full bg-white border border-slate-200 text-slate-800 text-xs px-2.5 py-1.5 rounded-lg font-mono"
                    >
                      {localRecords.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} ({r.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Simulated Remote Timestamp</label>
                    <select
                      value={remoteEditTimestampDelta}
                      onChange={(e) => setRemoteEditTimestampDelta(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 text-slate-800 text-xs px-2.5 py-1.5 rounded-lg font-mono"
                    >
                      <option value="newer">Remote is +2 min NEWER than Local</option>
                      <option value="older">Remote is -2 min OLDER than Local</option>
                    </select>
                  </div>
                </div>

                <button
                  id="btn-evaluate-conflict"
                  onClick={handleTestConflictResolution}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all shadow-xs flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Evaluate Bidirectional Conflict
                </button>

                {conflictResult && (
                  <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-1.5 animate-fadeIn">
                    <div className="flex items-center justify-between font-mono font-bold">
                      <span>Conflict Resolution:</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] uppercase ${
                          conflictResult.winner === 'LOCAL'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                        }`}
                      >
                        Winner: {conflictResult.winner}
                      </span>
                    </div>
                    <p className="text-slate-700 text-[11px] leading-relaxed">
                      {conflictResult.explanation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live Sync Engine Execution Trace */}
          <div className="bg-[#0F172A] p-4 rounded-xl border border-slate-800 text-slate-300 space-y-2 font-mono text-xs shadow-inner">
            <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
              <span className="flex items-center gap-2 font-bold text-slate-200 text-[11px]">
                <Terminal className="w-3.5 h-3.5 text-amber-400" /> SyncEngine Reactive Event Stream
              </span>
              <span className="text-[10px] text-slate-400">Last Sync: {lastSyncTime}</span>
            </div>
            <div className="space-y-1 max-h-28 overflow-y-auto pr-2 text-[11px]">
              {syncLogs.map((log, idx) => (
                <div key={idx} className="hover:text-amber-300 transition-colors">
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: FLUTTER (DRIFT / SQLITE) ARCHITECTURE CODE */}
      {activeTab === 'flutter' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Flutter Module:
              </span>
              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                <button
                  onClick={() => setCodeSubTab('schema')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    codeSubTab === 'schema'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  1. Drift SQLite Schema
                </button>
                <button
                  onClick={() => setCodeSubTab('repository')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    codeSubTab === 'repository'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  2. Optimistic Repositories
                </button>
                <button
                  onClick={() => setCodeSubTab('sync_engine')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    codeSubTab === 'sync_engine'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  3. Bidirectional SyncEngine
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const code =
                    codeSubTab === 'schema'
                      ? FLUTTER_DRIFT_SCHEMA_CODE
                      : codeSubTab === 'repository'
                      ? FLUTTER_OPTIMISTIC_REPOSITORY_CODE
                      : FLUTTER_SYNC_ENGINE_CODE;
                  copyToClipboard(code, `flutter-${codeSubTab}`);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 shadow-xs transition-all"
              >
                {copiedKey === `flutter-${codeSubTab}` ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy Dart Code</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  const code =
                    codeSubTab === 'schema'
                      ? FLUTTER_DRIFT_SCHEMA_CODE
                      : codeSubTab === 'repository'
                      ? FLUTTER_OPTIMISTIC_REPOSITORY_CODE
                      : FLUTTER_SYNC_ENGINE_CODE;
                  const filename =
                    codeSubTab === 'schema'
                      ? 'local_database.dart'
                      : codeSubTab === 'repository'
                      ? 'optimistic_repositories.dart'
                      : 'sync_engine.dart';
                  downloadFile(code, filename);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0F172A] hover:bg-slate-800 text-white rounded-lg shadow-xs transition-all"
              >
                <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Download .dart</span>
              </button>
            </div>
          </div>

          <div className="bg-[#0F172A] p-4 rounded-xl border border-slate-800 overflow-x-auto max-h-[520px] font-mono text-xs leading-relaxed text-sky-200 shadow-inner">
            <pre>
              <code>
                {codeSubTab === 'schema' && FLUTTER_DRIFT_SCHEMA_CODE}
                {codeSubTab === 'repository' && FLUTTER_OPTIMISTIC_REPOSITORY_CODE}
                {codeSubTab === 'sync_engine' && FLUTTER_SYNC_ENGINE_CODE}
              </code>
            </pre>
          </div>
        </div>
      )}

      {/* VIEW 3: REACT NATIVE (WATERMELONDB / EXPO) ARCHITECTURE CODE */}
      {activeTab === 'react_native' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                React Native Module:
              </span>
              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                <button
                  onClick={() => setCodeSubTab('schema')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    codeSubTab === 'schema'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  1. WatermelonDB Schema & Models
                </button>
                <button
                  onClick={() => setCodeSubTab('sync_engine')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    codeSubTab === 'sync_engine'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  2. Supabase Sync Adapter
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const code =
                    codeSubTab === 'schema'
                      ? REACT_NATIVE_WATERMELON_SCHEMA_CODE
                      : REACT_NATIVE_SYNC_ADAPTER_CODE;
                  copyToClipboard(code, `rn-${codeSubTab}`);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 shadow-xs transition-all"
              >
                {copiedKey === `rn-${codeSubTab}` ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy TypeScript</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  const code =
                    codeSubTab === 'schema'
                      ? REACT_NATIVE_WATERMELON_SCHEMA_CODE
                      : REACT_NATIVE_SYNC_ADAPTER_CODE;
                  const filename =
                    codeSubTab === 'schema' ? 'watermelon_schema.ts' : 'supabase_sync_adapter.ts';
                  downloadFile(code, filename);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0F172A] hover:bg-slate-800 text-white rounded-lg shadow-xs transition-all"
              >
                <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Download .ts</span>
              </button>
            </div>
          </div>

          <div className="bg-[#0F172A] p-4 rounded-xl border border-slate-800 overflow-x-auto max-h-[520px] font-mono text-xs leading-relaxed text-indigo-200 shadow-inner">
            <pre>
              <code>
                {codeSubTab === 'schema' && REACT_NATIVE_WATERMELON_SCHEMA_CODE}
                {codeSubTab === 'sync_engine' && REACT_NATIVE_SYNC_ADAPTER_CODE}
              </code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
