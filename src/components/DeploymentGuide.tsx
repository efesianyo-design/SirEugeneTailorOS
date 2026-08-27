import React, { useState } from 'react';
import {
  Terminal,
  CheckSquare,
  ShieldCheck,
  Zap,
  AlertTriangle,
  Copy,
  Check,
  FileCode,
  Sparkles,
  BookOpen
} from 'lucide-react';

export const DeploymentGuide: React.FC = () => {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const steps = [
    {
      title: 'Option A: Apply via Supabase CLI (Recommended for Production)',
      command: `# 1. Initialize Supabase project (if not done)
supabase init

# 2. Link your remote Supabase project
supabase link --project-ref your-project-id

# 3. Create a new migration file
supabase migration new tailor_os_initial_schema

# 4. Copy the migration SQL into supabase/migrations/<timestamp>_tailor_os_initial_schema.sql

# 5. Push migration to your remote database
supabase db push`,
      id: 'cmd-cli'
    },
    {
      title: 'Option B: Run in Supabase Web Dashboard SQL Editor',
      command: `-- 1. Open Supabase Project Dashboard -> SQL Editor
-- 2. Click "New Query"
-- 3. Paste the entire content of "00001_tailor_os_initial_schema.sql"
-- 4. Click "Run" (Command + Enter)
-- 5. Check Output for "Success. No rows returned"`,
      id: 'cmd-dashboard'
    },
    {
      title: 'Option C: Verify Multi-Tenant RLS Policies with SQL Test Suite',
      command: `-- Verify RLS is active on all 8 tables:
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('shops', 'profiles', 'garment_templates', 'customers', 'customer_measurements', 'orders', 'inventory_items', 'order_bom');

-- Test Security Definer Helper:
SELECT public.get_current_user_shop_id();
SELECT public.get_current_user_role();`,
      id: 'cmd-verify'
    }
  ];

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl p-5 space-y-6 shadow-sm text-slate-800">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
        <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Senior Database Engineer Deployment & Architecture Guide
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Production checklist, zero-downtime execution, and security considerations for Supabase PostgreSQL.
          </p>
        </div>
      </div>

      {/* Engineering Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 shadow-2xs">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-amber-600" /> 1. No Recursive RLS Loop
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            The helper function <code className="text-amber-900 bg-white border border-slate-200 px-1 py-0.5 rounded font-mono text-[11px]">public.get_current_user_shop_id()</code> is marked <code className="text-indigo-800 bg-white border border-slate-200 px-1 py-0.5 rounded font-mono text-[11px]">SECURITY DEFINER STABLE</code>. This prevents infinite query recursions during policy checks on <code className="text-slate-700 bg-white border border-slate-200 px-1 py-0.5 rounded font-mono text-[11px]">profiles</code>.
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 shadow-2xs">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
            <Zap className="w-4 h-4 text-emerald-600" /> 2. Partial & Compound Indexes
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Includes multi-tenant compound indexes on <code className="text-emerald-900 bg-white border border-slate-200 px-1 py-0.5 rounded font-mono text-[11px]">(shop_id, status)</code> and partial index for inventory alerts <code className="text-emerald-900 bg-white border border-slate-200 px-1 py-0.5 rounded font-mono text-[11px]">WHERE quantity_in_stock &lt;= reorder_level</code>.
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 shadow-2xs">
          <div className="flex items-center gap-2 text-indigo-800 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-indigo-600" /> 3. Generated Financial Column
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            <code className="text-indigo-900 bg-white border border-slate-200 px-1 py-0.5 rounded font-mono text-[11px]">orders.balance_due</code> uses PostgreSQL native <code className="text-amber-900 bg-white border border-slate-200 px-1 py-0.5 rounded font-mono text-[11px]">GENERATED ALWAYS AS (total_amount - deposit_paid) STORED</code> to guarantee 100% mathematical integrity across clients.
          </p>
        </div>
      </div>

      {/* Deployment Commands */}
      <div className="space-y-4">
        {steps.map((step) => (
          <div key={step.id} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">{step.title}</span>
              <button
                onClick={() => copyToClipboard(step.command, step.id)}
                className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 shadow-xs transition-all"
              >
                {copiedCmd === step.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy Commands</span>
                  </>
                )}
              </button>
            </div>
            <pre className="bg-[#0F172A] p-3.5 rounded-lg border border-slate-800 font-mono text-xs text-sky-300 overflow-x-auto shadow-inner">
              <code>{step.command}</code>
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
};
