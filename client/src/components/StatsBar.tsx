import { useState, useEffect } from 'react';
import { getStats, reindex } from '../lib/api';
import { Database, Bot, Book, RefreshCw, Clock } from 'lucide-react';
import type { Stats, IndexStatus } from '../types';
import { toast } from 'sonner';

interface StatsBarProps {
  status: IndexStatus;
  onReindexed: () => void;
}

export default function StatsBar({ status, onReindexed }: StatsBarProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [reindexing, setReindexing] = useState(false);

  useEffect(() => {
    getStats().then(setStats).catch(() => {});
  }, [status.indexedCount]);

  const handleReindex = async () => {
    setReindexing(true);
    try {
      await reindex();
      toast.success('Re-indexing complete');
      onReindexed();
      getStats().then(setStats);
    } catch {
      toast.error('Re-indexing failed');
    }
    setReindexing(false);
  };

  const timeAgo = status.lastIndexedAt
    ? formatTimeAgo(new Date(status.lastIndexedAt))
    : 'never';

  return (
    <div className="flex items-center justify-center gap-6 text-xs text-gray-400 dark:text-gray-500 py-3">
      <span className="flex items-center gap-1.5">
        <Database className="w-3.5 h-3.5" />
        <strong className="text-gray-600 dark:text-gray-300 font-semibold">{status.indexedCount.toLocaleString()}</strong> indexed
      </span>

      {stats && (
        <>
          <span className="flex items-center gap-1.5">
            <Book className="w-3.5 h-3.5 text-indigo-400" />
            {stats.byType['Skill'] || 0} Skills
          </span>
          <span className="flex items-center gap-1.5">
            <Bot className="w-3.5 h-3.5 text-emerald-400" />
            {stats.byType['Agent'] || 0} Agents
          </span>
        </>
      )}

      <span className="flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5" />
        {timeAgo}
      </span>

      <button
        onClick={handleReindex}
        disabled={reindexing || status.isIndexing}
        className="flex items-center gap-1 text-indigo-500 hover:text-indigo-400 transition-colors disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${reindexing ? 'animate-spin' : ''}`} />
        {reindexing ? 'Re-indexing...' : 'Refresh'}
      </button>
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
