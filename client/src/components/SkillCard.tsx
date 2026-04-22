import type { Skill } from '../types';
import { Book, Bot, ShieldCheck, ShieldAlert, ShieldQuestion, Eye, Copy, HardDrive, ScanSearch } from 'lucide-react';
import { toast } from 'sonner';

type ViewMode = 'list' | 'grid' | 'compact';

interface SkillCardProps {
  skill: Skill;
  onView: (skill: Skill) => void;
  viewMode: ViewMode;
}

const riskConfig: Record<string, { color: string; bgClass: string; icon: typeof ShieldCheck; label: string }> = {
  safe: { color: 'text-emerald-500', bgClass: 'bg-emerald-400/10 border-emerald-400/20', icon: ShieldCheck, label: 'Safe' },
  unknown: { color: 'text-amber-500', bgClass: 'bg-amber-400/10 border-amber-400/20', icon: ShieldQuestion, label: 'Unknown' },
  risky: { color: 'text-red-500', bgClass: 'bg-red-400/10 border-red-400/20', icon: ShieldAlert, label: 'Risky' },
  critical: { color: 'text-red-600', bgClass: 'bg-red-500/15 border-red-500/30', icon: ShieldAlert, label: 'Critical' },
  offensive: { color: 'text-orange-500', bgClass: 'bg-orange-400/10 border-orange-400/20', icon: ShieldAlert, label: 'Offensive' },
};

function fileSize(bytes: number | undefined): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes}B`;
  return `${(bytes / 1024).toFixed(1)}KB`;
}

function shortPath(p: string): string {
  const parts = p.replace(/\\/g, '/').split('/');
  return parts.slice(-2).join('/');
}

export default function SkillCard({ skill, onView, viewMode }: SkillCardProps) {
  const riskInfo = riskConfig[skill.risk] || riskConfig.unknown;
  const RiskIcon = riskInfo.icon;

  const copyPath = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(skill.path);
    toast.success('Path copied');
  };

  // ====================== COMPACT VIEW ======================
  if (viewMode === 'compact') {
    return (
      <div
        onClick={() => onView(skill)}
        className="group flex items-center gap-3 px-4 py-2.5 bg-white dark:bg-slate-800/40 hover:bg-indigo-50 dark:hover:bg-slate-800 border-b border-gray-100 dark:border-slate-800/50 cursor-pointer transition-colors"
      >
        {/* Icon */}
        {skill.type === 'Agent' ? (
          <Bot className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        ) : (
          <Book className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
        )}

        {/* Title */}
        <span
          className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate min-w-0 flex-1 [&_mark]:bg-yellow-200 dark:[&_mark]:bg-yellow-500/30 [&_mark]:text-yellow-900 dark:[&_mark]:text-yellow-200 [&_mark]:px-0.5 [&_mark]:rounded-sm"
          dangerouslySetInnerHTML={{ __html: skill.titleHighlighted || skill.title }}
        />

        {/* Risk badge */}
        <span className={`shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded border ${riskInfo.color} ${riskInfo.bgClass}`}>
          {riskInfo.label}
        </span>

        {/* Size */}
        {skill.fileSize && (
          <span className="shrink-0 text-[10px] text-gray-400 dark:text-gray-500 font-mono w-12 text-right">
            {fileSize(skill.fileSize)}
          </span>
        )}

        {/* Score */}
        {skill.score !== undefined && (
          <span className="shrink-0 text-[10px] text-gray-400 dark:text-gray-500 font-mono w-8 text-right">
            {skill.score}
          </span>
        )}

        {/* Path */}
        <code className="shrink-0 text-[10px] text-gray-400 dark:text-gray-600 truncate max-w-[150px] hidden lg:inline">
          {shortPath(skill.path)}
        </code>

        {/* Actions */}
        <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={copyPath} className="p-1 hover:text-indigo-500 text-gray-400 transition-colors">
            <Copy className="w-3 h-3" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onView(skill); }} className="p-1 text-indigo-500">
            <Eye className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  // ====================== GRID VIEW ======================
  if (viewMode === 'grid') {
    return (
      <div
        onClick={() => onView(skill)}
        className="group bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700/50 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:shadow-xl dark:hover:shadow-indigo-500/5 transition-all cursor-pointer backdrop-blur-sm overflow-hidden flex flex-col"
      >
        {/* Top colored bar */}
        <div className={`h-1 w-full ${
          skill.risk === 'safe' ? 'bg-emerald-500' :
          skill.risk === 'critical' || skill.risk === 'offensive' ? 'bg-red-500' :
          'bg-amber-500'
        }`} />

        <div className="p-4 flex flex-col flex-1">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              {skill.type === 'Agent' ? (
                <Bot className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <Book className="w-4 h-4 text-indigo-500 shrink-0" />
              )}
              <h3
                className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate [&_mark]:bg-yellow-200 dark:[&_mark]:bg-yellow-500/30 [&_mark]:text-yellow-900 dark:[&_mark]:text-yellow-200 [&_mark]:px-0.5 [&_mark]:rounded-sm"
                dangerouslySetInnerHTML={{ __html: skill.titleHighlighted || skill.title }}
              />
            </div>
            <span className={`shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded border ${riskInfo.color} ${riskInfo.bgClass}`}>
              <RiskIcon className="w-2.5 h-2.5 inline mr-0.5" />
              {riskInfo.label}
            </span>
          </div>

          {/* Description */}
          {skill.description && (
            <p
              className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 [&_mark]:bg-yellow-200 dark:[&_mark]:bg-yellow-500/30 [&_mark]:text-yellow-900 dark:[&_mark]:text-yellow-200"
              dangerouslySetInnerHTML={{ __html: skill.descriptionHighlighted || skill.description }}
            />
          )}

          {/* Snippet preview */}
          {(skill.snippetHighlighted || skill.snippet) && (
            <div
              className="text-[11px] text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-slate-900/50 p-2.5 rounded-lg border border-gray-100 dark:border-slate-700/50 font-mono line-clamp-3 flex-1 [&_mark]:bg-yellow-200 dark:[&_mark]:bg-yellow-500/30 [&_mark]:text-yellow-900 dark:[&_mark]:text-yellow-200 [&_mark]:px-0.5 [&_mark]:rounded-sm"
              dangerouslySetInnerHTML={{ __html: skill.snippetHighlighted || skill.snippet || '' }}
            />
          )}

          {/* Footer */}
          <div className="mt-3 flex items-center justify-between pt-2 border-t border-gray-100 dark:border-slate-700/30">
            <div className="flex items-center gap-2 text-[10px] text-gray-400 dark:text-gray-500">
              {skill.fileSize && (
                <span className="flex items-center gap-0.5"><HardDrive className="w-2.5 h-2.5" /> {fileSize(skill.fileSize)}</span>
              )}
              {skill.score !== undefined && (
                <span className="flex items-center gap-0.5"><ScanSearch className="w-2.5 h-2.5" /> {skill.score}</span>
              )}
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={copyPath} className="text-[10px] text-gray-400 hover:text-indigo-500 transition-colors">
                <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ====================== LIST VIEW (Default) ======================
  return (
    <div
      onClick={() => onView(skill)}
      className="bg-white dark:bg-slate-800/60 p-5 rounded-xl border border-gray-200 dark:border-slate-700/50 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:shadow-lg dark:hover:shadow-indigo-500/5 transition-all cursor-pointer group backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            {skill.type === 'Agent' ? (
              <Bot className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : (
              <Book className="w-4 h-4 text-indigo-500 shrink-0" />
            )}
            <span
              className="truncate [&_mark]:bg-yellow-200 dark:[&_mark]:bg-yellow-500/30 [&_mark]:text-yellow-900 dark:[&_mark]:text-yellow-200 [&_mark]:px-0.5 [&_mark]:rounded-sm"
              dangerouslySetInnerHTML={{ __html: skill.titleHighlighted || skill.title }}
            />
          </h3>
          {skill.description && (
            <p
              className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 [&_mark]:bg-yellow-200 dark:[&_mark]:bg-yellow-500/30 [&_mark]:text-yellow-900 dark:[&_mark]:text-yellow-200"
              dangerouslySetInnerHTML={{ __html: skill.descriptionHighlighted || skill.description }}
            />
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${riskInfo.color} ${riskInfo.bgClass}`}>
            <RiskIcon className="w-3 h-3 inline mr-1" />
            {riskInfo.label}
          </span>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600">
            {skill.type}
          </span>
        </div>
      </div>

      {(skill.snippetHighlighted || skill.snippet) && (
        <p
          className="mt-3 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-slate-900/50 p-3 rounded-lg border border-gray-100 dark:border-slate-700/50 font-mono line-clamp-3 [&_mark]:bg-yellow-200 dark:[&_mark]:bg-yellow-500/30 [&_mark]:text-yellow-900 dark:[&_mark]:text-yellow-200 [&_mark]:px-0.5 [&_mark]:rounded-sm"
          dangerouslySetInnerHTML={{ __html: skill.snippetHighlighted || skill.snippet || '' }}
        />
      )}

      <div className="mt-3 flex items-center justify-between">
        <code className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-slate-900/50 px-2 py-1 rounded truncate max-w-md">
          {skill.path}
        </code>
        <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
          {skill.fileSize && (
            <span className="text-[10px] text-gray-400 font-mono">{fileSize(skill.fileSize)}</span>
          )}
          {skill.score !== undefined && (
            <span className="text-[10px] text-gray-400 font-mono">Score: {skill.score}</span>
          )}
          <button onClick={copyPath} className="text-xs font-medium text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Copy Path
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onView(skill); }}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors"
          >
            <Eye className="w-3 h-3" /> View
          </button>
        </div>
      </div>
    </div>
  );
}
