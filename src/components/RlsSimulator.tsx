import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Building2,
  Lock,
  Unlock,
  Play,
  CheckCircle,
  XCircle,
  Layers,
  ArrowRight,
  Info,
  Terminal,
  Sparkles
} from 'lucide-react';
import { ENTITIES_DATA } from '../data/schemaData';

interface UserPersona {
  id: string;
  name: string;
  role: 'owner' | 'manager' | 'cutting_master' | 'tailor' | 'delivery' | 'anon';
  shopName: string;
  shopId: string;
  avatarColor: string;
  description: string;
}

const PERSONAS: UserPersona[] = [
  {
    id: 'b0000000-0000-0000-0000-000000000001',
    name: 'Kwame (Atelier Owner)',
    role: 'owner',
    shopName: 'Savile Row Bespoke Accra (Shop 1)',
    shopId: 'a0000000-0000-0000-0000-000000000001',
    avatarColor: 'from-amber-500 to-amber-700',
    description: 'Founder & Master Tailor in Accra. Has full administrative privileges in Shop 1.'
  },
  {
    id: 'b0000000-0000-0000-0000-000000000002',
    name: 'Ama (Cutting Master)',
    role: 'cutting_master',
    shopName: 'Savile Row Bespoke Accra (Shop 1)',
    shopId: 'a0000000-0000-0000-0000-000000000001',
    avatarColor: 'from-sky-500 to-blue-700',
    description: 'Senior Cutter in Accra. Can manage templates, measurements, and cutting job BOMs.'
  },
  {
    id: 'b0000000-0000-0000-0000-000000000003',
    name: 'Kofi (Junior Tailor / Artisan)',
    role: 'tailor',
    shopName: 'Savile Row Bespoke Accra (Shop 1)',
    shopId: 'a0000000-0000-0000-0000-000000000001',
    avatarColor: 'from-emerald-500 to-teal-700',
    description: 'Craftsman in Accra. Can view orders and measurements; cannot delete orders or change shop settings.'
  },
  {
    id: 'b0000000-0000-0000-0000-000000000004',
    name: 'Abena (Competitor Owner)',
    role: 'owner',
    shopName: 'Eko Sartorial Studio Lagos (Shop 2)',
    shopId: 'a0000000-0000-0000-0000-000000000002',
    avatarColor: 'from-purple-500 to-indigo-700',
    description: 'Competitor atelier owner in Lagos. Strictly isolated from all Shop 1 client & financial data.'
  },
  {
    id: '00000000-0000-0000-0000-000000000000',
    name: 'Anonymous Guest (Unauthenticated)',
    role: 'anon',
    shopName: 'None',
    shopId: '',
    avatarColor: 'from-slate-600 to-slate-800',
    description: 'Public visitor with no valid JWT token.'
  }
];

export const RlsSimulator: React.FC = () => {
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(PERSONAS[0].id);
  const [selectedTable, setSelectedTable] = useState<string>('customers');
  const [selectedAction, setSelectedAction] = useState<'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE'>('SELECT');
  const [targetShopId, setTargetShopId] = useState<string>('a0000000-0000-0000-0000-000000000001');

  const currentPersona = PERSONAS.find((p) => p.id === selectedPersonaId) || PERSONAS[0];

  const entity = ENTITIES_DATA.find((e) => e.tableName === selectedTable) || ENTITIES_DATA[0];

  // Evaluate RLS simulation outcome
  const simulationResult = useMemo(() => {
    const isAnon = currentPersona.role === 'anon';
    const isSameShop = currentPersona.shopId === targetShopId;
    const isOwner = currentPersona.role === 'owner';
    const isManager = currentPersona.role === 'manager';
    const isCuttingMaster = currentPersona.role === 'cutting_master';
    const isTailor = currentPersona.role === 'tailor';

    if (isAnon) {
      return {
        allowed: false,
        reason: 'DENIED by PostgreSQL RLS: User role is "anon". All policies require "TO authenticated" JWT claims.',
        policyApplied: 'DEFAULT DENY (RLS ENABLED)',
        codeSnippet: `ALTER TABLE public.${selectedTable} ENABLE ROW LEVEL SECURITY;`
      };
    }

    if (!isSameShop) {
      return {
        allowed: false,
        reason: `DENIED by PostgreSQL RLS: Cross-tenant boundary breach blocked! Request targets shop '${targetShopId.slice(0, 8)}...', but auth profile belongs to shop '${currentPersona.shopId.slice(0, 8)}...'.`,
        policyApplied: `shop_id = public.get_current_user_shop_id()`,
        codeSnippet: `USING (shop_id = '${currentPersona.shopId}') -- Evaluates to FALSE`
      };
    }

    // Same shop checks by table & action
    if (selectedTable === 'shops') {
      if (selectedAction === 'SELECT') {
        return {
          allowed: true,
          reason: 'PERMITTED: Users can view their assigned shop metadata.',
          policyApplied: 'Users can view their own shop',
          codeSnippet: `USING (id = public.get_current_user_shop_id())`
        };
      }
      if (selectedAction === 'UPDATE') {
        if (isOwner || isManager) {
          return {
            allowed: true,
            reason: `PERMITTED: User role '${currentPersona.role}' has permission to modify shop configuration.`,
            policyApplied: 'Owners and managers can update their shop',
            codeSnippet: `USING (id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager'))`
          };
        }
        return {
          allowed: false,
          reason: `DENIED: Staff role '${currentPersona.role}' cannot update shop settings. Only owners and managers are permitted.`,
          policyApplied: 'Owners and managers can update their shop',
          codeSnippet: `public.get_current_user_role() IN ('owner', 'manager') -- Evaluates to FALSE for '${currentPersona.role}'`
        };
      }
    }

    if (selectedTable === 'orders') {
      if (selectedAction === 'SELECT' || selectedAction === 'UPDATE') {
        return {
          allowed: true,
          reason: `PERMITTED: Workshop staff in this shop can ${selectedAction.toLowerCase()} orders.`,
          policyApplied: `Shop staff can ${selectedAction.toLowerCase()} orders`,
          codeSnippet: `USING (shop_id = public.get_current_user_shop_id())`
        };
      }
      if (selectedAction === 'INSERT') {
        if (isOwner || isManager || isCuttingMaster) {
          return {
            allowed: true,
            reason: `PERMITTED: '${currentPersona.role}' has authority to create bespoke orders.`,
            policyApplied: 'Shop staff can insert orders',
            codeSnippet: `WITH CHECK (shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master'))`
          };
        }
        return {
          allowed: false,
          reason: `DENIED: Tailor/Delivery role cannot create new order entries without cutting master or manager approval.`,
          policyApplied: 'Shop staff can insert orders',
          codeSnippet: `public.get_current_user_role() IN ('owner', 'manager', 'cutting_master') -- Evaluates to FALSE`
        };
      }
      if (selectedAction === 'DELETE') {
        if (isOwner || isManager) {
          return {
            allowed: true,
            reason: `PERMITTED: '${currentPersona.role}' can purge or cancel orders.`,
            policyApplied: 'Owners and managers can delete orders',
            codeSnippet: `USING (shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager'))`
          };
        }
        return {
          allowed: false,
          reason: `DENIED: Artisans cannot delete orders to prevent accidental revenue loss.`,
          policyApplied: 'Owners and managers can delete orders',
          codeSnippet: `public.get_current_user_role() IN ('owner', 'manager') -- Evaluates to FALSE`
        };
      }
    }

    // Default table rule for others (customers, customer_measurements, inventory, templates)
    if (selectedAction === 'DELETE') {
      if (isOwner || isManager) {
        return {
          allowed: true,
          reason: `PERMITTED: Management role '${currentPersona.role}' can delete records from ${selectedTable}.`,
          policyApplied: `Managers and owners can delete ${selectedTable}`,
          codeSnippet: `USING (shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager'))`
        };
      }
      return {
        allowed: false,
        reason: `DENIED: Staff role '${currentPersona.role}' cannot execute DELETE on ${selectedTable}.`,
        policyApplied: `Restricted DELETE policy`,
        codeSnippet: `public.get_current_user_role() IN ('owner', 'manager') -- Evaluates to FALSE`
      };
    }

    return {
      allowed: true,
      reason: `PERMITTED: Row belongs to user's shop (${currentPersona.shopName}).`,
      policyApplied: `Shop staff can ${selectedAction.toLowerCase()} ${selectedTable}`,
      codeSnippet: `USING / WITH CHECK (shop_id = public.get_current_user_shop_id())`
    };
  }, [currentPersona, selectedTable, selectedAction, targetShopId]);

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl p-5 space-y-6 shadow-sm text-slate-800">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Supabase RLS Policy Sandbox & Security Simulator
              <span className="text-[11px] px-2 py-0.5 rounded bg-green-50 text-green-700 font-mono font-bold border border-green-200 uppercase">
                Live Evaluator
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulate PostgreSQL policy execution across different workshop personas, roles, and target tenant shops.
            </p>
          </div>
        </div>
      </div>

      {/* Step 1: Select Persona */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <UserCheck className="w-4 h-4 text-amber-600" />
          1. Select Authenticated User Persona
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {PERSONAS.map((p) => {
            const isSelected = p.id === selectedPersonaId;
            return (
              <button
                key={p.id}
                id={`persona-btn-${p.role}`}
                onClick={() => setSelectedPersonaId(p.id)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-amber-50/90 border-amber-400 shadow-sm ring-2 ring-amber-300/50'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <div
                    className={`w-3 h-3 rounded-full bg-gradient-to-tr ${p.avatarColor}`}
                  />
                  <span className="text-xs font-bold text-slate-900 truncate">{p.name}</span>
                </div>
                <div className="text-[10px] font-mono uppercase font-bold px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200 inline-block mb-1">
                  Role: {p.role}
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-tight">
                  {p.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Query Parameters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div>
          <label className="text-xs font-bold text-slate-700 mb-1.5 block">
            Target PostgreSQL Table
          </label>
          <select
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            className="w-full bg-white text-slate-800 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500 font-mono shadow-xs"
          >
            {ENTITIES_DATA.map((e) => (
              <option key={e.tableName} value={e.tableName}>
                public.{e.tableName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 mb-1.5 block">
            SQL Operation (Command)
          </label>
          <div className="grid grid-cols-4 gap-1">
            {(['SELECT', 'INSERT', 'UPDATE', 'DELETE'] as const).map((act) => (
              <button
                key={act}
                onClick={() => setSelectedAction(act)}
                className={`py-2 text-xs font-mono font-bold rounded-lg transition-all shadow-xs ${
                  selectedAction === act
                    ? 'bg-[#0F172A] text-white border border-[#0F172A]'
                    : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 mb-1.5 block">
            Target Data Record Belongs To
          </label>
          <select
            value={targetShopId}
            onChange={(e) => setTargetShopId(e.target.value)}
            className="w-full bg-white text-slate-800 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500 font-mono shadow-xs"
          >
            <option value="a0000000-0000-0000-0000-000000000001">
              Shop 1 (Savile Row Accra)
            </option>
            <option value="a0000000-0000-0000-0000-000000000002">
              Shop 2 (Eko Sartorial Lagos)
            </option>
          </select>
        </div>
      </div>

      {/* Step 3: Simulation Outcome */}
      <div
        className={`p-5 rounded-xl border transition-all ${
          simulationResult.allowed
            ? 'bg-emerald-50/60 border-emerald-300 shadow-xs'
            : 'bg-rose-50/60 border-rose-300 shadow-xs'
        }`}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            {simulationResult.allowed ? (
              <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl border border-emerald-300">
                <CheckCircle className="w-6 h-6" />
              </div>
            ) : (
              <div className="p-2 bg-rose-100 text-rose-700 rounded-xl border border-rose-300">
                <XCircle className="w-6 h-6" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h3
                  className={`text-base font-bold font-mono uppercase tracking-wide ${
                    simulationResult.allowed ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {simulationResult.allowed ? 'ALLOWED BY RLS' : 'BLOCKED / DENIED BY RLS'}
                </h3>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200">
                  {selectedAction} ON public.{selectedTable}
                </span>
              </div>
              <p className="text-xs text-slate-700 mt-1 font-medium">{simulationResult.reason}</p>
            </div>
          </div>

          <div className="text-right font-mono text-xs">
            <span className="text-slate-500 text-[11px] block font-sans">Triggered Policy Rule</span>
            <span className="text-amber-800 font-bold">"{simulationResult.policyApplied}"</span>
          </div>
        </div>

        {/* PostgreSQL Query Plan / Evaluation Trace */}
        <div className="mt-4 pt-4 border-t border-slate-200/80 space-y-2 font-mono text-xs">
          <span className="text-slate-600 flex items-center gap-1.5 text-[11px] font-bold">
            <Terminal className="w-3.5 h-3.5 text-indigo-600" /> PostgreSQL RLS Evaluation Trace:
          </span>
          <div className="bg-[#0F172A] p-3.5 rounded-lg border border-slate-800 text-slate-300 space-y-1.5 overflow-x-auto shadow-inner">
            <div className="text-slate-400">
              1. auth.uid() &rarr; <span className="text-amber-300">{currentPersona.id}</span>
            </div>
            <div className="text-slate-400">
              2. public.get_current_user_shop_id() &rarr;{' '}
              <span className="text-sky-300">{currentPersona.shopId || 'NULL'}</span>
            </div>
            <div className="text-slate-400">
              3. public.get_current_user_role() &rarr;{' '}
              <span className="text-emerald-300">'{currentPersona.role}'</span>
            </div>
            <div className="text-slate-400">
              4. Clause check: <span className="text-amber-200">{simulationResult.codeSnippet}</span>
            </div>
            <div
              className={`font-bold pt-1 border-t border-slate-800 ${
                simulationResult.allowed ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              5. Result: {simulationResult.allowed ? 'PERMIT (Row Returned/Modified)' : 'DENIED (Empty Result / Permission Denied)'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
