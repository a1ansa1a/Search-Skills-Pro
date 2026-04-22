import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Settings as SettingsIcon, Upload, Sun, Moon, Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import { searchSkills, getStatus, autoDiscover } from './lib/api';
import type { Skill, IndexStatus } from './types';
import Settings from './components/Settings';
import SkillCard from './components/SkillCard';
import SkillDetail from './components/SkillDetail';
import SkillUpload from './components/SkillUpload';
import SearchFilters from './components/SearchFilters';
import StatsBar from './components/StatsBar';
import { useTheme } from './hooks/useTheme';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { Toaster } from 'sonner';

type View = 'search' | 'browse' | 'upload' | 'settings';
type ViewMode = 'list' | 'grid' | 'compact';

export default function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Skill[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [status, setStatus] = useState<IndexStatus>({ isIndexing: false, indexedCount: 0, lastIndexedAt: null });
  const [view, setView] = useState<View>('search');
  const [selectedSkillId, setSelectedSkillId] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return (localStorage.getItem('ssearch-view-mode') as ViewMode) || 'list';
  });

  const { isDark, toggle: toggleTheme } = useTheme();
  const searchRef = useRef<HTMLInputElement>(null);

  // Persist view mode
  useEffect(() => {
    localStorage.setItem('ssearch-view-mode', viewMode);
  }, [viewMode]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onFocusSearch: () => {
      setView('search');
      searchRef.current?.focus();
    },
    onClearSearch: () => {
      setQuery('');
      setResults([]);
    },
    onCloseModal: () => setSelectedSkillId(null),
  });

  useEffect(() => {
    fetchStatus();
    autoDiscover().then(() => fetchStatus()).catch(() => {});
  }, []);

  const fetchStatus = async () => {
    try {
      const data = await getStatus();
      setStatus(data);
    } catch {
      // Server not ready yet
    }
  };

  // Debounced search
  useEffect(() => {
    if (view !== 'search') return;

    const timer = setTimeout(() => {
      if (query.trim()) {
        setSearching(true);
        searchSkills(query, { type: typeFilter || undefined, risk: riskFilter || undefined, sort: sortBy, page })
          .then(data => {
            setResults(data.results);
            setTotal(data.total);
            setTotalPages(data.totalPages);
            if (data.status) setStatus(data.status);
          })
          .catch(() => {})
          .finally(() => setSearching(false));
      } else {
        setResults([]);
        setTotal(0);
        setTotalPages(0);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query, typeFilter, riskFilter, sortBy, page, view]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [typeFilter, riskFilter, sortBy, query]);

  const handleViewSkill = useCallback((skill: Skill) => {
    setSelectedSkillId(skill.id);
  }, []);

  const navItems = [
    { key: 'search' as View, label: 'Search', icon: Search },
    { key: 'upload' as View, label: 'Add Skill', icon: Upload },
    { key: 'settings' as View, label: 'Settings', icon: SettingsIcon },
  ];

  // Grid layout class based on view mode
  const resultsContainerClass = viewMode === 'grid'
    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
    : viewMode === 'compact'
    ? 'bg-white dark:bg-slate-800/40 rounded-xl border border-gray-200 dark:border-slate-700/50 overflow-hidden divide-y divide-gray-100 dark:divide-slate-800/50'
    : 'space-y-3';

  // Skeleton variant based on view mode
  const renderSkeletons = () => {
    if (viewMode === 'compact') {
      return (
        <div className="bg-white dark:bg-slate-800/40 rounded-xl border border-gray-200 dark:border-slate-700/50 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-slate-800/50 animate-pulse">
              <div className="w-3.5 h-3.5 bg-gray-200 dark:bg-slate-700 rounded" />
              <div className="h-3.5 bg-gray-200 dark:bg-slate-700 rounded flex-1" style={{ maxWidth: `${40 + Math.random() * 30}%` }} />
              <div className="w-12 h-3.5 bg-gray-200 dark:bg-slate-700 rounded" />
            </div>
          ))}
        </div>
      );
    }

    if (viewMode === 'grid') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700/50 overflow-hidden animate-pulse">
              <div className="h-1 bg-gray-200 dark:bg-slate-700" />
              <div className="p-4">
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3 mb-3" />
                <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-full mb-2" />
                <div className="h-16 bg-gray-100 dark:bg-slate-900/50 rounded" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-800/60 p-5 rounded-xl border border-gray-200 dark:border-slate-700/50 animate-pulse">
            <div className="h-5 bg-gray-200 dark:bg-slate-700 rounded w-1/3 mb-3" />
            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3 mb-4" />
            <div className="h-16 bg-gray-100 dark:bg-slate-900/50 rounded" />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-gray-100 flex transition-colors duration-300">
      <Toaster
        position="bottom-right"
        theme={isDark ? 'dark' : 'light'}
        toastOptions={{
          style: { borderRadius: '0.75rem' },
        }}
      />

      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-56' : 'w-16'} shrink-0 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col transition-all duration-300 sticky top-0 h-screen`}>
        {/* Logo */}
        <div className="px-4 h-14 flex items-center gap-2.5 border-b border-gray-100 dark:border-slate-800 shrink-0">
          <Activity className="w-5 h-5 text-indigo-500 shrink-0" />
          {sidebarOpen && <span className="font-bold text-sm tracking-tight text-gray-900 dark:text-gray-100">SSearch</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = view === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setView(item.key)}
                title={item.label}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {sidebarOpen && item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom controls */}
        <div className="px-2 pb-3 space-y-1 border-t border-gray-100 dark:border-slate-800 pt-3">
          <button
            onClick={toggleTheme}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {sidebarOpen && (isDark ? 'Light Mode' : 'Dark Mode')}
          </button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {sidebarOpen && 'Collapse'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {view === 'search' && (
          <div className={`mx-auto px-6 py-8 ${viewMode === 'grid' ? 'max-w-6xl' : 'max-w-4xl'} transition-all duration-300`}>
            {/* Search Input */}
            <div className="relative mb-5">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className={`h-5 w-5 transition-colors ${searching ? 'text-indigo-500 animate-pulse' : 'text-gray-400 dark:text-gray-500'}`} />
              </div>
              <input
                ref={searchRef}
                type="text"
                className="w-full pl-11 pr-20 py-3.5 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-base transition-shadow placeholder:text-gray-400 dark:placeholder:text-gray-600 text-gray-900 dark:text-gray-100"
                placeholder="Search skills, agents, commands..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center gap-2">
                {query && (
                  <button
                    onClick={() => { setQuery(''); setResults([]); }}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <span className="text-xs">Clear</span>
                  </button>
                )}
                <kbd className="hidden sm:inline-flex text-[10px] font-mono bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-gray-500 px-1.5 py-0.5 rounded border border-gray-200 dark:border-slate-700">/</kbd>
              </div>
            </div>

            {/* Filters */}
            {query.trim() && (
              <div className="mb-5">
                <SearchFilters
                  typeFilter={typeFilter}
                  riskFilter={riskFilter}
                  sortBy={sortBy}
                  viewMode={viewMode}
                  onTypeChange={setTypeFilter}
                  onRiskChange={setRiskFilter}
                  onSortChange={setSortBy}
                  onViewModeChange={setViewMode}
                  resultCount={total}
                  query={query}
                />
              </div>
            )}

            {/* Results */}
            {searching ? (
              renderSkeletons()
            ) : results.length > 0 ? (
              <>
                <div className={resultsContainerClass}>
                  {results.map(item => (
                    <SkillCard key={item.id} skill={item} onView={handleViewSkill} viewMode={viewMode} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-6">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-3 py-1.5 text-sm rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300"
                    >
                      Previous
                    </button>

                    {/* Page numbers */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                        let pageNum: number;
                        if (totalPages <= 7) {
                          pageNum = i + 1;
                        } else if (page <= 4) {
                          pageNum = i + 1;
                        } else if (page >= totalPages - 3) {
                          pageNum = totalPages - 6 + i;
                        } else {
                          pageNum = page - 3 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setPage(pageNum)}
                            className={`w-8 h-8 text-xs rounded-lg transition-all ${
                              pageNum === page
                                ? 'bg-indigo-600 text-white font-bold shadow-sm'
                                : 'bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-3 py-1.5 text-sm rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : query.trim() ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-16">
                <Search className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm">No results found for "<strong>{query}</strong>"</p>
                <p className="text-xs mt-1 text-gray-400 dark:text-gray-500">Try different keywords or check your filters</p>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                    <Search className="w-8 h-8 text-indigo-400 dark:text-indigo-500 opacity-60" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Search across your local AI skills & agents</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Press <kbd className="bg-gray-100 dark:bg-slate-800 px-1 rounded text-[10px] font-mono border border-gray-200 dark:border-slate-700">/</kbd> to focus</p>
                  </div>
                </div>
                <StatsBar status={status} onReindexed={fetchStatus} />
              </div>
            )}
          </div>
        )}

        {view === 'upload' && (
          <div className="max-w-2xl mx-auto px-6 py-8">
            <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-5 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-500" /> Add New Skill
            </h1>
            <SkillUpload onUploaded={fetchStatus} />
          </div>
        )}

        {view === 'settings' && (
          <div className="max-w-2xl mx-auto px-6 py-8">
            <Settings onUpdate={fetchStatus} />
          </div>
        )}
      </main>

      {/* Skill Detail Modal */}
      {selectedSkillId && (
        <SkillDetail skillId={selectedSkillId} onClose={() => setSelectedSkillId(null)} />
      )}
    </div>
  );
}
