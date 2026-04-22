import { List, LayoutGrid, AlignJustify, X, ShieldCheck, ShieldQuestion, ShieldAlert, Bot, Book, ArrowUpDown } from 'lucide-react';

type ViewMode = 'list' | 'grid' | 'compact';

interface SearchFiltersProps {
  typeFilter: string;
  riskFilter: string;
  sortBy: string;
  viewMode: ViewMode;
  onTypeChange: (type: string) => void;
  onRiskChange: (risk: string) => void;
  onSortChange: (sort: string) => void;
  onViewModeChange: (mode: ViewMode) => void;
  resultCount?: number;
  query?: string;
}

const viewModes: { key: ViewMode; icon: typeof List; label: string }[] = [
  { key: 'list', icon: List, label: 'List' },
  { key: 'grid', icon: LayoutGrid, label: 'Grid' },
  { key: 'compact', icon: AlignJustify, label: 'Compact' },
];

const riskOptions = [
  { value: '', label: 'Any Risk', icon: null },
  { value: 'safe', label: 'Safe', icon: ShieldCheck, color: 'text-emerald-500' },
  { value: 'unknown', label: 'Unknown', icon: ShieldQuestion, color: 'text-amber-500' },
  { value: 'critical', label: 'Critical', icon: ShieldAlert, color: 'text-red-500' },
];

const sortOptions = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'name', label: 'Name A-Z' },
  { value: 'date', label: 'Newest' },
  { value: 'size', label: 'Largest' },
];

export default function SearchFilters({
  typeFilter, riskFilter, sortBy, viewMode,
  onTypeChange, onRiskChange, onSortChange, onViewModeChange,
  resultCount, query
}: SearchFiltersProps) {
  const hasActiveFilters = typeFilter || riskFilter || sortBy !== 'relevance';

  const clearAllFilters = () => {
    onTypeChange('');
    onRiskChange('');
    onSortChange('relevance');
  };

  return (
    <div className="space-y-2">
      {/* Main filter bar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Type toggle */}
          <div className="flex items-center bg-gray-100 dark:bg-slate-800 rounded-lg p-0.5">
            <button
              onClick={() => onTypeChange('')}
              className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${
                !typeFilter
                  ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-gray-100 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              All
            </button>
            <button
              onClick={() => onTypeChange('Skill')}
              className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${
                typeFilter === 'Skill'
                  ? 'bg-white dark:bg-slate-600 text-indigo-700 dark:text-indigo-300 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Book className="w-3 h-3" /> Skills
            </button>
            <button
              onClick={() => onTypeChange('Agent')}
              className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${
                typeFilter === 'Agent'
                  ? 'bg-white dark:bg-slate-600 text-emerald-700 dark:text-emerald-300 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Bot className="w-3 h-3" /> Agents
            </button>
          </div>

          {/* Risk pills */}
          <div className="flex items-center bg-gray-100 dark:bg-slate-800 rounded-lg p-0.5">
            {riskOptions.map(opt => {
              const Icon = opt.icon;
              const isActive = riskFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => onRiskChange(opt.value)}
                  className={`text-xs font-medium px-2.5 py-1.5 rounded-md transition-all flex items-center gap-1 ${
                    isActive
                      ? 'bg-white dark:bg-slate-600 shadow-sm ' + (opt.color || 'text-gray-900 dark:text-gray-100')
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  {Icon && <Icon className="w-3 h-3" />}
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sort dropdown */}
          <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-slate-800 rounded-lg px-2.5 py-1.5">
            <ArrowUpDown className="w-3 h-3 text-gray-400" />
            <select
              value={sortBy}
              onChange={e => onSortChange(e.target.value)}
              className="text-xs font-medium bg-transparent border-0 text-gray-600 dark:text-gray-300 focus:ring-0 focus:outline-none cursor-pointer p-0"
            >
              {sortOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors"
            >
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Result count */}
          {query && resultCount !== undefined && (
            <span className="text-xs text-gray-400 dark:text-gray-500 tabular-nums">
              <span className="font-semibold text-gray-600 dark:text-gray-300">{resultCount}</span> results
            </span>
          )}

          {/* View mode toggle */}
          <div className="flex items-center bg-gray-100 dark:bg-slate-800 rounded-lg p-0.5">
            {viewModes.map(mode => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.key}
                  onClick={() => onViewModeChange(mode.key)}
                  title={mode.label}
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === mode.key
                      ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-gray-100 shadow-sm'
                      : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active filters tags */}
      {hasActiveFilters && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {typeFilter && (
            <FilterTag label={`Type: ${typeFilter}`} onRemove={() => onTypeChange('')} />
          )}
          {riskFilter && (
            <FilterTag label={`Risk: ${riskFilter}`} onRemove={() => onRiskChange('')} />
          )}
          {sortBy !== 'relevance' && (
            <FilterTag label={`Sort: ${sortOptions.find(o => o.value === sortBy)?.label}`} onRemove={() => onSortChange('relevance')} />
          )}
        </div>
      )}
    </div>
  );
}

function FilterTag({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/20">
      {label}
      <button onClick={onRemove} className="hover:text-red-500 transition-colors">
        <X className="w-2.5 h-2.5" />
      </button>
    </span>
  );
}
