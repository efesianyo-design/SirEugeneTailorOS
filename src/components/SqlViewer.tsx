import React, { useState, useMemo } from 'react';
import { Copy, Check, Download, Search, FileCode, ArrowDownRight, Layers, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { MIGRATION_SQL, DOWN_MIGRATION_SQL, SEED_SQL } from '../data/migrationSql';

interface SqlViewerProps {
  initialTab?: 'up' | 'down' | 'seed';
}

export const SqlViewer: React.FC<SqlViewerProps> = ({ initialTab = 'up' }) => {
  const [activeTab, setActiveTab] = useState<'up' | 'down' | 'seed'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string>('all');

  const currentSql = useMemo(() => {
    switch (activeTab) {
      case 'up':
        return MIGRATION_SQL;
      case 'down':
        return DOWN_MIGRATION_SQL;
      case 'seed':
        return SEED_SQL;
    }
  }, [activeTab]);

  const sections = useMemo(() => {
    if (activeTab !== 'up') return [];
    return [
      { id: 'all', label: 'Complete Script', lines: '1-420' },
      { id: 'enums', label: 'Step 1: ENUM Types', keyword: 'CREATE TYPE' },
      { id: 'helpers', label: 'Step 2: Security & Triggers', keyword: 'get_current_user_shop_id' },
      { id: 'tables', label: 'Step 3: 8 Core Tables', keyword: 'CREATE TABLE' },
      { id: 'indexes', label: 'Step 4: FK & Performance Indexes', keyword: 'CREATE INDEX' },
      { id: 'triggers', label: 'Step 5: updated_at Triggers', keyword: 'CREATE TRIGGER' },
      { id: 'rls', label: 'Step 6-7: Strict RLS & Policies', keyword: 'CREATE POLICY' },
      { id: 'auth_hook', label: 'Step 8: Auth Provisioning Hook', keyword: 'handle_new_user' },
    ];
  }, [activeTab]);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename =
      activeTab === 'up'
        ? '20260826000001_tailor_os_initial_schema.sql'
        : activeTab === 'down'
        ? '20260826000001_tailor_os_down.sql'
        : 'tailor_os_seed_data.sql';

    const blob = new Blob([currentSql], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const lines = useMemo(() => {
    return currentSql.split('\n');
  }, [currentSql]);

  const filteredLines = useMemo(() => {
    if (!searchQuery.trim()) return lines;
    const q = searchQuery.toLowerCase();
    return lines.map((line) => (line.toLowerCase().includes(q) ? line : line));
  }, [lines, searchQuery]);

  return (
    <div className="flex flex-col h-full bg-white text-slate-800 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 bg-white border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
            <FileCode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                {activeTab === 'up' && '00001_tailor_os_initial_schema.sql'}
                {activeTab === 'down' && '00001_tailor_os_down.sql'}
                {activeTab === 'seed' && '00002_tailor_os_seed_data.sql'}
              </h2>
              <span className="px-2 py-0.5 text-[11px] font-mono font-bold rounded bg-green-50 text-green-700 border border-green-200 uppercase">
                PostgreSQL 15+ / Supabase
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              {activeTab === 'up' && '8 Tables • 4 Custom Enums • 12 Indexes • 8 updated_at Triggers • Full Shop-Isolated RLS'}
              {activeTab === 'down' && 'Clean drop and rollback script for migrations'}
              {activeTab === 'seed' && 'Sample multi-tenant atelier data with Agbada, Kaftan & 2-Piece Suit blueprints'}
            </p>
          </div>
        </div>

        {/* Tab Switcher & Buttons */}
        <div className="flex items-center flex-wrap gap-2.5">
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              id="tab-migration-up"
              onClick={() => setActiveTab('up')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'up'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Up Migration (.sql)
            </button>
            <button
              id="tab-migration-seed"
              onClick={() => setActiveTab('seed')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'seed'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Seed Data (.sql)
            </button>
            <button
              id="tab-migration-down"
              onClick={() => setActiveTab('down')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'down'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rollback / Down
            </button>
          </div>

          <button
            id="btn-copy-sql"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 shadow-sm transition-all"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-600">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Copy SQL</span>
              </>
            )}
          </button>

          <button
            id="btn-download-sql"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Download .sql</span>
          </button>
        </div>
      </div>

      {/* Sub-toolbar: Sections Quick Jump & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 text-xs">
        {activeTab === 'up' && (
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 max-w-2xl no-scrollbar">
            <span className="text-slate-500 flex items-center gap-1 font-mono text-[11px] font-bold mr-1">
              <ArrowDownRight className="w-3.5 h-3.5 text-amber-600" /> Quick Jump:
            </span>
            {sections.map((sec) => (
              <button
                key={sec.id}
                onClick={() => {
                  setSelectedSection(sec.id);
                  if (sec.keyword) {
                    setSearchQuery(sec.keyword);
                  } else {
                    setSearchQuery('');
                  }
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-all ${
                  selectedSection === sec.id
                    ? 'bg-[#0F172A] text-white font-semibold shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        )}

        <div className="relative ml-auto min-w-[220px]">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search SQL (e.g. RLS, BOM, constraint)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white text-slate-800 text-xs pl-8 pr-8 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500 shadow-xs transition-colors placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedSection('all');
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Code Body */}
      <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed bg-[#0F172A] selection:bg-amber-500/30">
        <pre className="text-slate-300">
          <code>
            {filteredLines.map((line, idx) => {
              const isComment = line.trim().startsWith('--');
              const isKeyword = /^(CREATE|ALTER|DROP|TABLE|INSERT|SELECT|UPDATE|DELETE|FUNCTION|TRIGGER|POLICY|INDEX|TYPE|DO|RETURNS|LANGUAGE|SECURITY|SET|AS|BEGIN|END|ENABLE|ROW|LEVEL|SECURITY|PRIMARY|KEY|REFERENCES|CASCADE|DEFAULT|NOT|NULL|CHECK|UNIQUE|GENERATED|ALWAYS|STORED)/.test(
                line.trim()
              );
              const isStepHeading = line.trim().startsWith('-- Step') || line.trim().startsWith('-- ===');

              let lineClass = 'text-slate-300';
              if (isStepHeading) {
                lineClass = 'text-amber-400 font-bold bg-amber-500/10 block py-0.5 px-1 rounded';
              } else if (isComment) {
                lineClass = 'text-slate-500 italic';
              } else if (isKeyword) {
                lineClass = 'text-sky-300 font-semibold';
              }

              const isMatch = searchQuery && line.toLowerCase().includes(searchQuery.toLowerCase());

              return (
                <div
                  key={idx}
                  className={`flex items-start hover:bg-slate-800/60 px-2 py-0.5 rounded ${
                    isMatch ? 'bg-amber-500/20 text-amber-200 font-semibold' : ''
                  }`}
                >
                  <span className="w-12 text-right pr-4 select-none text-slate-500 text-[11px]">
                    {idx + 1}
                  </span>
                  <span className={`flex-1 break-all whitespace-pre ${lineClass}`}>
                    {line}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>

      {/* Footer Info Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 font-medium">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-bold text-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Supabase Multi-Tenant Architecture
          </span>
          <span className="text-slate-400">•</span>
          <span>Lines: {lines.length}</span>
          <span className="text-slate-400">•</span>
          <span>Size: ~{(currentSql.length / 1024).toFixed(1)} KB</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-500">RLS Helper:</span>
          <code className="text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-mono text-[11px] font-bold">
            public.get_current_user_shop_id()
          </code>
        </div>
      </div>
    </div>
  );
};
