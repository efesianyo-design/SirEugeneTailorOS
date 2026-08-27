import React, { useState } from 'react';
import { Copy, Check, Download, Code2, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { TYPESCRIPT_TYPES } from '../data/migrationSql';

export const TypesGenerator: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(TYPESCRIPT_TYPES);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([TYPESCRIPT_TYPES], { type: 'text/typescript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'database.types.ts';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm text-slate-800">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 bg-white border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-200">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 tracking-tight font-mono">
                database.types.ts
              </h2>
              <span className="px-2 py-0.5 text-[11px] font-mono font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
                Supabase JS Client v2+
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Type-safe schemas matching all 8 TailorOS tables, custom Enums, JSONB structures, and relationships.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 shadow-xs transition-all"
          >
            {copied ? (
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
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0F172A] hover:bg-slate-800 text-white rounded-lg shadow-xs transition-all"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Download .ts</span>
          </button>
        </div>
      </div>

      {/* Code Body */}
      <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed bg-[#0F172A] selection:bg-indigo-500/30">
        <pre className="text-slate-300">
          <code>
            {TYPESCRIPT_TYPES.split('\n').map((line, idx) => (
              <div key={idx} className="flex items-start hover:bg-slate-800/60 px-2 py-0.5 rounded">
                <span className="w-10 text-right pr-4 select-none text-slate-500 text-[11px]">
                  {idx + 1}
                </span>
                <span className="flex-1 whitespace-pre text-indigo-200">{line}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>

      {/* Usage Sample */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs">
        <div className="flex items-center gap-2 mb-2 text-slate-800 font-bold">
          <Terminal className="w-4 h-4 text-indigo-600" /> How to use in your Frontend Application:
        </div>
        <pre className="bg-[#0F172A] p-3.5 rounded-lg border border-slate-800 font-mono text-xs text-sky-300 overflow-x-auto shadow-inner">
{`import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Fully type-checked query with RLS auto-enforced:
const { data: orders, error } = await supabase
  .from('orders')
  .select('*, customer:customers(*), bom:order_bom(*)')
  .order('created_at', { ascending: false });`}
        </pre>
      </div>
    </div>
  );
};
