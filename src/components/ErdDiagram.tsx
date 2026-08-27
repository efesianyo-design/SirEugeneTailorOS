import React, { useState } from 'react';
import { Network, Link2, ShieldCheck, Key, Layers, Info, Sparkles, Filter } from 'lucide-react';
import { ENTITIES_DATA, RELATIONSHIPS, RelationshipEdge } from '../data/schemaData';

export const ErdDiagram: React.FC = () => {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [selectedRel, setSelectedRel] = useState<RelationshipEdge | null>(null);
  const [filterTenantOnly, setFilterTenantOnly] = useState<boolean>(false);

  // Group entities by architectural role
  const filteredRels = filterTenantOnly
    ? RELATIONSHIPS.filter((r) => r.toTable === 'shops' || r.fromTable === 'shops')
    : RELATIONSHIPS;

  const handleTableClick = (tableId: string) => {
    setSelectedTable(selectedTable === tableId ? null : tableId);
    setSelectedRel(null);
  };

  const getRelatedTables = (tableId: string) => {
    const froms = RELATIONSHIPS.filter((r) => r.fromTable === tableId).map((r) => r.toTable);
    const tos = RELATIONSHIPS.filter((r) => r.toTable === tableId).map((r) => r.fromTable);
    return new Set([...froms, ...tos, tableId]);
  };

  const activeRelatedSet = selectedTable ? getRelatedTables(selectedTable) : null;

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl p-5 space-y-5 shadow-sm text-slate-800">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              TailorOS Entity-Relationship Diagram (ERD)
              <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-mono font-bold border border-amber-200 uppercase">
                8 Entities + Auth Scoped
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Interactive structural map detailing Primary Keys, Foreign Keys, Cascading Delete rules, and Multi-Tenant Isolation boundaries.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <button
            id="toggle-tenant-isolation"
            onClick={() => setFilterTenantOnly(!filterTenantOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-all shadow-xs ${
              filterTenantOnly
                ? 'bg-[#0F172A] text-white border-[#0F172A] font-bold'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
            {filterTenantOnly ? 'Showing Shop Isolation Only' : 'Highlight Shop Multi-Tenant FKs'}
          </button>
        </div>
      </div>

      {/* Grid of Entity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {ENTITIES_DATA.map((entity) => {
          const isSelected = selectedTable === entity.id;
          const isRelated = activeRelatedSet ? activeRelatedSet.has(entity.id) : true;
          const isDimmed = activeRelatedSet && !isRelated;

          const isTenantRoot = entity.id === 'shops';

          return (
            <div
              key={entity.id}
              onClick={() => handleTableClick(entity.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-amber-50/90 border-amber-400 shadow-sm ring-2 ring-amber-300/50'
                  : isTenantRoot
                  ? 'bg-slate-50 border-amber-300/80 shadow-2xs hover:border-amber-400'
                  : isDimmed
                  ? 'opacity-35 bg-slate-50/50 border-slate-200'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/80">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {entity.tableName}
                  </span>
                  {isTenantRoot && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-mono font-bold border border-amber-300">
                      TENANT ROOT
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono text-slate-400 uppercase font-semibold">
                  {entity.columns.length} cols
                </span>
              </div>

              {/* Columns Preview */}
              <div className="space-y-1 text-[11px] font-mono">
                {entity.columns.slice(0, 6).map((col) => (
                  <div key={col.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-slate-700">
                      {col.isPrimary && <Key className="w-2.5 h-2.5 text-amber-600 shrink-0" />}
                      {col.isForeign && <Link2 className="w-2.5 h-2.5 text-indigo-600 shrink-0" />}
                      <span className={col.isPrimary ? 'text-amber-800 font-bold' : col.isForeign ? 'text-indigo-700 font-semibold' : ''}>
                        {col.name}
                      </span>
                    </span>
                    <span className="text-slate-400 text-[10px]">{col.type}</span>
                  </div>
                ))}
                {entity.columns.length > 6 && (
                  <div className="text-[10px] text-slate-500 pt-1 text-center font-medium">
                    + {entity.columns.length - 6} more columns
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Relationships Table & Inspector */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-indigo-600" />
            Foreign Key Relationships & Cascade Semantics ({filteredRels.length})
          </h3>
          <span className="text-[11px] text-slate-500 font-medium">
            Click any row to inspect relationship constraint
          </span>
        </div>

        <div className="overflow-x-auto max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-2xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-mono text-[10px] uppercase font-bold border-b border-slate-200 sticky top-0">
              <tr>
                <th className="py-2.5 px-3">From (Child Entity)</th>
                <th className="py-2.5 px-3">Relation</th>
                <th className="py-2.5 px-3">To (Parent Entity)</th>
                <th className="py-2.5 px-3">On Delete</th>
                <th className="py-2.5 px-3">Architectural Semantics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filteredRels.map((rel, index) => {
                const isSelected =
                  selectedRel === rel ||
                  (selectedTable && (rel.fromTable === selectedTable || rel.toTable === selectedTable));

                return (
                  <tr
                    key={index}
                    onClick={() => setSelectedRel(rel)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-amber-50/90 text-slate-900 font-medium'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <td className="py-2 px-3 text-slate-900 font-bold">
                      {rel.fromTable}.{rel.fromColumn}
                    </td>
                    <td className="py-2 px-3 font-sans text-xs">
                      <span className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px] text-indigo-700 font-semibold">
                        {rel.type}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-indigo-700 font-bold">
                      {rel.toTable}.{rel.toColumn}
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                          rel.onDelete === 'CASCADE'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : rel.onDelete === 'RESTRICT'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {rel.onDelete}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-sans text-slate-600 text-xs">
                      {rel.description}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
