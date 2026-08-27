import React, { useState } from 'react';
import {
  Table2,
  Key,
  Shield,
  Zap,
  ListTree,
  FileJson,
  Sparkles,
  Info,
  CheckCircle2,
  Layers,
  ChevronRight,
  Database,
  Search
} from 'lucide-react';
import { ENTITIES_DATA, ENUMS_DATA, EntityMeta } from '../data/schemaData';

export const SchemaExplorer: React.FC = () => {
  const [selectedEntityId, setSelectedEntityId] = useState<string>('orders');
  const [activeTab, setActiveTab] = useState<'columns' | 'policies' | 'indexes' | 'jsonb'>('columns');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredEntities = ENTITIES_DATA.filter((entity) => {
    const matchesCat = filterCategory === 'all' || entity.category === filterCategory;
    const matchesSearch =
      entity.tableName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entity.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entity.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const selectedEntity: EntityMeta =
    ENTITIES_DATA.find((e) => e.id === selectedEntityId) || ENTITIES_DATA[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* Left Sidebar: Entity Navigation List */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-[760px] shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-600" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              TailorOS Entities (8)
            </h3>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono font-semibold border border-slate-200">
            public.*
          </span>
        </div>

        {/* Search & Category Filter */}
        <div className="space-y-2 mb-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter tables..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 text-slate-800 text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500 placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] no-scrollbar">
            {['all', 'core', 'crm', 'catalog', 'production', 'inventory'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-2 py-1 rounded-md capitalize font-medium transition-all ${
                  filterCategory === cat
                    ? 'bg-[#0F172A] text-white font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Entities List */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredEntities.map((entity) => {
            const isSelected = entity.id === selectedEntity.id;
            return (
              <button
                key={entity.id}
                id={`entity-item-${entity.id}`}
                onClick={() => setSelectedEntityId(entity.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all flex items-start justify-between group ${
                  isSelected
                    ? 'bg-amber-50/80 border-amber-300 shadow-xs'
                    : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-200'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-xs font-bold ${
                        isSelected ? 'text-amber-800' : 'text-slate-800'
                      }`}
                    >
                      {entity.tableName}
                    </span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200 font-semibold">
                      {entity.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1 leading-snug">
                    {entity.description}
                  </p>
                </div>
                <ChevronRight
                  className={`w-4 h-4 mt-0.5 transition-transform ${
                    isSelected
                      ? 'text-amber-600 translate-x-0.5'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Custom Enums Mini Card */}
        <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-slate-700 font-bold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-600" /> 4 Custom Enums
            </span>
          </div>
          <div className="flex flex-wrap gap-1 text-[10px]">
            {ENUMS_DATA.map((enumItem) => (
              <span
                key={enumItem.name}
                title={enumItem.values.join(', ')}
                className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-slate-700 font-medium shadow-2xs"
              >
                {enumItem.name.replace('public.', '')}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Selected Entity Detail Inspector */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-[760px] overflow-hidden shadow-sm">
        {/* Header of Table */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
                <Table2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 font-mono">
                    public.{selectedEntity.tableName}
                  </h2>
                  <span className="px-2 py-0.5 text-xs font-bold rounded bg-green-50 text-green-700 border border-green-200 uppercase">
                    RLS Enabled
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{selectedEntity.description}</p>
              </div>
            </div>

            {selectedEntity.bespokeNotes && (
              <div className="mt-2.5 flex items-start gap-1.5 text-xs text-amber-900 bg-amber-50/80 p-2.5 rounded-lg border border-amber-200">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-amber-800 font-bold">Bespoke Context:</strong>{' '}
                  {selectedEntity.bespokeNotes}
                </span>
              </div>
            )}
          </div>

          {/* Tab Selector */}
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              id="tab-entity-columns"
              onClick={() => setActiveTab('columns')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'columns'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Columns ({selectedEntity.columns.length})
            </button>
            <button
              id="tab-entity-policies"
              onClick={() => setActiveTab('policies')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'policies'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              RLS Policies ({selectedEntity.policies.length})
            </button>
            <button
              id="tab-entity-indexes"
              onClick={() => setActiveTab('indexes')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'indexes'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Indexes & Triggers ({selectedEntity.indexes.length})
            </button>
            {(selectedEntity.id === 'garment_templates' ||
              selectedEntity.id === 'customer_measurements') && (
              <button
                id="tab-entity-jsonb"
                onClick={() => setActiveTab('jsonb')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === 'jsonb'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileJson className="w-3.5 h-3.5" />
                JSONB Schema
              </button>
            )}
          </div>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto pt-4 pr-1">
          {/* 1. Columns View */}
          {activeTab === 'columns' && (
            <div className="space-y-3">
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs text-slate-800">
                  <thead className="bg-slate-50 text-slate-500 font-bold text-[11px] uppercase border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Column Name</th>
                      <th className="py-2.5 px-3">Data Type</th>
                      <th className="py-2.5 px-3">Attributes / Keys</th>
                      <th className="py-2.5 px-3">Default</th>
                      <th className="py-2.5 px-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-sans">
                    {selectedEntity.columns.map((col) => (
                      <tr key={col.name} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900 flex items-center gap-1.5">
                          {col.name}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-indigo-700 font-medium">
                          {col.type}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap gap-1">
                            {col.isPrimary && (
                              <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-300 rounded flex items-center gap-0.5">
                                <Key className="w-2.5 h-2.5" /> PK
                              </span>
                            )}
                            {col.isForeign && (
                              <span
                                title={`References ${col.foreignTarget}`}
                                className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-blue-100 text-blue-800 border border-blue-200 rounded"
                              >
                                FK → {col.foreignTarget}
                              </span>
                            )}
                            {col.isGenerated && (
                              <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 rounded">
                                GENERATED
                              </span>
                            )}
                            {col.isNullable === false && !col.isPrimary && (
                              <span className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-100 text-slate-600 border border-slate-200 rounded">
                                NOT NULL
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">
                          {col.defaultValue || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 text-xs">
                          {col.description}
                          {col.constraints && col.constraints.length > 0 && (
                            <div className="text-[10px] text-amber-700 font-mono font-medium mt-0.5">
                              {col.constraints.join(', ')}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. RLS Policies View */}
          {activeTab === 'policies' && (
            <div className="space-y-4">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-start gap-2">
                <Shield className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-emerald-900 font-bold">Strict Tenant Isolation:</strong> Every row
                  access checks against{' '}
                  <code className="bg-white border border-emerald-200 px-1 py-0.5 rounded text-emerald-800 font-mono font-bold">
                    public.get_current_user_shop_id()
                  </code>{' '}
                  to guarantee zero cross-tenant leakage between competing ateliers.
                </div>
              </div>

              <div className="space-y-3">
                {selectedEntity.policies.map((pol) => {
                  const cmdColor =
                    pol.command === 'SELECT'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : pol.command === 'INSERT'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : pol.command === 'UPDATE'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-rose-100 text-rose-800 border-rose-200';

                  return (
                    <div
                      key={pol.name}
                      className="p-4 bg-slate-50/60 rounded-xl border border-slate-200 space-y-2.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold border ${cmdColor}`}
                          >
                            {pol.command}
                          </span>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 font-mono">
                            "{pol.name}"
                          </h4>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500 font-medium">
                          TO {pol.roles}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">{pol.description}</p>

                      {pol.using && (
                        <div className="bg-[#0F172A] p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300">
                          <span className="text-amber-400 font-bold">USING (</span>
                          <span className="text-sky-300">{pol.using}</span>
                          <span className="text-amber-400 font-bold">)</span>
                        </div>
                      )}

                      {pol.withCheck && (
                        <div className="bg-[#0F172A] p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300">
                          <span className="text-emerald-400 font-bold">WITH CHECK (</span>
                          <span className="text-emerald-300">{pol.withCheck}</span>
                          <span className="text-emerald-400 font-bold">)</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Indexes & Triggers View */}
          {activeTab === 'indexes' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-600" /> Foreign Key & Performance Indexes
                </h4>
                {selectedEntity.indexes.length === 0 ? (
                  <p className="text-xs text-slate-500 p-3 bg-slate-50 rounded-lg border border-slate-200">
                    Primary key index on <code className="text-amber-700 font-bold font-mono">id</code> handles lookups.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedEntity.indexes.map((idx) => (
                      <div
                        key={idx.name}
                        className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {idx.name}
                            </span>
                            <span className="text-[11px] font-mono px-2 py-0.5 bg-white text-indigo-700 rounded border border-slate-200 font-semibold">
                              ({idx.columns.join(', ')})
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{idx.description}</p>
                        </div>
                        {idx.predicate && (
                          <span className="text-[10px] font-mono px-2 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded font-semibold">
                            {idx.predicate}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Attached Triggers
                </h4>
                <div className="space-y-2">
                  {selectedEntity.triggers.map((trg) => (
                    <div
                      key={trg}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <span className="font-mono text-slate-800 font-bold">{trg}</span>
                      <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                        EXECUTE FUNCTION public.set_updated_at()
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. JSONB Schema Showcase */}
          {activeTab === 'jsonb' && (
            <div className="space-y-4">
              {selectedEntity.id === 'garment_templates' && (
                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 mb-1">
                      Required Measurement Keys Blueprint (JSONB Array)
                    </h4>
                    <p className="text-xs text-slate-500 mb-3">
                      Each custom garment template specifies required anatomical points for
                      cutters:
                    </p>
                    <div className="bg-[#0F172A] p-3 rounded-lg border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto">
                      <pre>
{`// Sample: Agbada Royale
[
  "chest",
  "neck",
  "shoulder",
  "agbada_length",
  "sleeve_span",
  "trouser_waist",
  "trouser_length",
  "thigh"
]

// Sample: Super 150s Bespoke 2-Piece Suit
[
  "chest",
  "stomach",
  "waist",
  "hips",
  "shoulder_width",
  "sleeve_length",
  "jacket_length",
  "bicep",
  "wrist",
  "inseam",
  "outseam",
  "crotch_depth"
]`}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {selectedEntity.id === 'customer_measurements' && (
                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 mb-1">
                      Customer Measurement Values (JSONB Key-Value)
                    </h4>
                    <p className="text-xs text-slate-500 mb-3">
                      Stores precise anatomical figures in either inches or centimeters:
                    </p>
                    <div className="bg-[#0F172A] p-3 rounded-lg border border-slate-800 font-mono text-xs text-sky-300 overflow-x-auto">
                      <pre>
{`{
  "chest": 44.5,
  "neck": 17.5,
  "shoulder": 19.5,
  "agbada_length": 56.0,
  "sleeve_span": 64.0,
  "trouser_waist": 38.0,
  "trouser_length": 42.5,
  "thigh": 27.0,
  "bicep": 16.0,
  "wrist": 7.5
}`}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
