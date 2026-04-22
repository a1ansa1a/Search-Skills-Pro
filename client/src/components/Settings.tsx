import { useState, useEffect } from 'react';
import { getSettings, updateSettings, autoDiscover } from '../lib/api';
import { Folder, Search, Plus, Trash2, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings({ onUpdate }: { onUpdate: () => void }) {
  const [paths, setPaths] = useState<string[]>([]);
  const [newPath, setNewPath] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await getSettings();
      setPaths(data.paths || []);
    } catch {
      toast.error('Failed to load settings');
    }
  };

  const handleAddPath = () => {
    if (!newPath.trim() || paths.includes(newPath.trim())) return;
    setPaths([...paths, newPath.trim()]);
    setNewPath('');
  };

  const handleRemovePath = (pathToRemove: string) => {
    setPaths(paths.filter(p => p !== pathToRemove));
  };

  const handleSaveAll = async () => {
    setLoading(true);
    try {
      const res = await updateSettings(paths);
      if (res.warnings) {
        toast.warning(res.warnings);
      } else {
        toast.success('Settings saved & re-indexing started');
      }
      onUpdate();
    } catch {
      toast.error('Failed to save settings');
    }
    setLoading(false);
  };

  const handleAutoDiscover = async () => {
    setLoading(true);
    try {
      const res = await autoDiscover();
      if (res.discovered.length > 0) {
        setPaths(res.settings.paths);
        toast.success(`Discovered ${res.discovered.length} new paths!`);
        onUpdate();
      } else {
        toast('No new paths discovered');
      }
    } catch {
      toast.error('Auto-discovery failed');
    }
    setLoading(false);
  };

  return (
    <div className="bg-white dark:bg-slate-800/60 p-6 rounded-xl border border-gray-200 dark:border-slate-700/50">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-slate-700/50">
        <div className="flex items-center gap-2">
          <Folder className="text-indigo-500 w-5 h-5" />
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Directory Configuration</h2>
        </div>
        <button
          onClick={handleSaveAll}
          disabled={loading}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg font-semibold shadow-sm transition-all hover:scale-[1.02] disabled:opacity-50 text-sm"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
          Save Changes
        </button>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            Indexed Directories
          </label>
          <div className="space-y-2">
            {paths.map(p => (
              <div key={p} className="flex items-center justify-between bg-gray-50 dark:bg-slate-900/50 p-3 rounded-lg border border-gray-200 dark:border-slate-700/50 group">
                <code className="text-sm text-gray-600 dark:text-gray-400 truncate">{p}</code>
                <button
                  onClick={() => handleRemovePath(p)}
                  className="text-red-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {paths.length === 0 && (
              <div className="text-sm text-gray-500 dark:text-gray-400 italic p-4 text-center bg-gray-50 dark:bg-slate-900/30 rounded-lg border border-dashed border-gray-300 dark:border-slate-600">
                No paths configured. Add one or try Auto-Discover.
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newPath}
            onChange={e => setNewPath(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddPath()}
            placeholder="C:\Users\name\.gemini\antigravity\skills"
            className="flex-1 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900/50 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-gray-400 dark:placeholder:text-gray-600"
          />
          <button
            onClick={handleAddPath}
            disabled={!newPath.trim()}
            className="flex items-center gap-1.5 bg-gray-800 dark:bg-slate-600 hover:bg-gray-900 dark:hover:bg-slate-500 text-white px-3 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>

        <div className="pt-5 border-t border-gray-200 dark:border-slate-700/50">
          <button
            onClick={handleAutoDiscover}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Search className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Discovering...' : 'Auto-Discover Paths'}
          </button>
        </div>
      </div>
    </div>
  );
}
