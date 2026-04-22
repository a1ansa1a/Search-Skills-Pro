import { useState, useEffect } from 'react';
import { X, Copy, FolderOpen, ShieldCheck, ShieldAlert, ShieldQuestion, Book, Bot, Calendar, HardDrive, FileText, ScanSearch, Loader2, AlertTriangle, Globe, Code, Hash, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { getSkillById, scanSkillById } from '../lib/api';
import type { Skill } from '../types';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { toast } from 'sonner';

interface SkillDetailProps {
  skillId: number;
  onClose: () => void;
}

const verdictStyles: Record<string, string> = {
  green: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300',
  yellow: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300',
  orange: 'bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/30 text-orange-800 dark:text-orange-300',
  red: 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30 text-red-800 dark:text-red-300',
};

const severityColors: Record<string, string> = {
  critical: 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300',
  high: 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300',
  medium: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300',
  low: 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300',
};

export default function SkillDetail({ skillId, onClose }: SkillDetailProps) {
  const [skill, setSkill] = useState<Skill | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanResult, setScanResult] = useState<any>(null);
  const [scanning, setScanning] = useState(false);
  const [showScan, setShowScan] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setLoading(true);
    setScanResult(null);
    setShowScan(false);
    getSkillById(skillId)
      .then((data) => setSkill(data))
      .catch(() => toast.error('Failed to load skill details'))
      .finally(() => setLoading(false));
  }, [skillId]);

  const handleScan = async () => {
    setScanning(true);
    try {
      const result = await scanSkillById(skillId);
      setScanResult(result);
      setShowScan(true);
    } catch {
      toast.error('Scan failed');
    }
    setScanning(false);
  };

  const toggleSection = (key: string) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const copyContent = () => {
    if (skill?.rawContent) {
      navigator.clipboard.writeText(skill.rawContent);
      toast.success('Full content copied to clipboard');
    }
  };

  const copyPath = () => {
    if (skill?.path) {
      navigator.clipboard.writeText(skill.path);
      toast.success('Path copied to clipboard');
    }
  };

  const riskConfig: Record<string, { color: string; icon: typeof ShieldCheck; label: string }> = {
    safe: { color: 'text-emerald-400', icon: ShieldCheck, label: 'Safe' },
    unknown: { color: 'text-amber-400', icon: ShieldQuestion, label: 'Unknown' },
    risky: { color: 'text-red-400', icon: ShieldAlert, label: 'Risky' },
  };

  const riskInfo = riskConfig[skill?.risk || 'unknown'] || riskConfig.unknown;
  const RiskIcon = riskInfo.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 pb-8 px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-slate-700 shrink-0">
          {loading ? (
            <div className="h-6 w-48 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
          ) : (
            <div className="flex items-center gap-3 min-w-0">
              {skill?.type === 'Agent' ? (
                <Bot className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <Book className="w-5 h-5 text-indigo-500 shrink-0" />
              )}
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 truncate">{skill?.title}</h2>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600 shrink-0">
                {skill?.type}
              </span>
              <span className={`text-xs font-medium flex items-center gap-1 ${riskInfo.color} shrink-0`}>
                <RiskIcon className="w-3.5 h-3.5" /> {riskInfo.label}
              </span>
            </div>
          )}
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors shrink-0 ml-4">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Action bar */}
        {!loading && skill && (
          <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-100 dark:border-slate-700/50 bg-gray-50 dark:bg-slate-800/80 shrink-0 flex-wrap">
            <button onClick={copyContent} className="flex items-center gap-1.5 text-xs font-medium bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors text-gray-700 dark:text-gray-300">
              <Copy className="w-3.5 h-3.5" /> Copy Content
            </button>
            <button onClick={copyPath} className="flex items-center gap-1.5 text-xs font-medium bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors text-gray-700 dark:text-gray-300">
              <FolderOpen className="w-3.5 h-3.5" /> Copy Path
            </button>

            {/* Scan Button */}
            <button
              onClick={handleScan}
              disabled={scanning}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all border ${
                scanResult
                  ? showScan
                    ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                    : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/20'
                  : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 hover:scale-[1.02]'
              }`}
            >
              {scanning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ScanSearch className="w-3.5 h-3.5" />
              )}
              {scanning ? 'Scanning...' : scanResult ? (showScan ? 'Hide Scan' : 'Show Scan') : 'Scan This Skill'}
            </button>

            {scanResult && (
              <button
                onClick={() => setShowScan(!showScan)}
                className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showScan ? 'Show Content' : 'Show Scan'}
              </button>
            )}

            <div className="ml-auto flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500">
              {skill.dateAdded && (
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {skill.dateAdded}</span>
              )}
              {skill.fileSize && (
                <span className="flex items-center gap-1"><HardDrive className="w-3 h-3" /> {(skill.fileSize / 1024).toFixed(1)}KB</span>
              )}
              {skill.source && skill.source !== 'local' && (
                <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {skill.source}</span>
              )}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 dark:bg-slate-700 rounded" style={{ width: `${60 + Math.random() * 40}%` }} />
              ))}
            </div>
          ) : showScan && scanResult ? (
            /* ===== SCAN RESULTS VIEW ===== */
            <div className="space-y-5">
              {/* Verdict Banner */}
              <div className={`p-5 rounded-xl border-2 ${verdictStyles[scanResult.verdictColor] || verdictStyles.yellow}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {scanResult.riskScore === 0 ? (
                      <ShieldCheck className="w-7 h-7" />
                    ) : scanResult.riskScore <= 40 ? (
                      <ShieldQuestion className="w-7 h-7" />
                    ) : (
                      <ShieldAlert className="w-7 h-7" />
                    )}
                    <div>
                      <h3 className="text-lg font-bold">{scanResult.verdict}</h3>
                      <p className="text-sm opacity-80">{scanResult.verdictReason}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black">{scanResult.riskScore}</div>
                    <div className="text-xs opacity-60">/ 100</div>
                  </div>
                </div>

                {/* Risk Score Bar */}
                <div className="w-full h-2.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${
                      scanResult.riskScore <= 15 ? 'bg-emerald-500' :
                      scanResult.riskScore <= 40 ? 'bg-amber-500' :
                      scanResult.riskScore <= 70 ? 'bg-orange-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${scanResult.riskScore}%` }}
                  />
                </div>
              </div>

              {/* Reasons */}
              {scanResult.reasons.length > 0 && (
                <div className="bg-red-50 dark:bg-red-500/5 border border-red-200 dark:border-red-500/20 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Why this is flagged
                  </h4>
                  <ul className="space-y-1.5">
                    {scanResult.reasons.map((r: string, i: number) => (
                      <li key={i} className="text-sm text-red-600 dark:text-red-300 flex items-start gap-2">
                        <span className="text-red-400 mt-0.5">-</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MetricCard icon={<Hash className="w-4 h-4 text-indigo-500" />} label="Est. Tokens" value={scanResult.metrics.estimatedTokens.toLocaleString()} />
                <MetricCard icon={<Code className="w-4 h-4 text-emerald-500" />} label="Code Lines" value={scanResult.codeAnalysis.totalCodeLines.toLocaleString()} />
                <MetricCard icon={<Globe className="w-4 h-4 text-blue-500" />} label="External URLs" value={scanResult.urls.total} />
                <MetricCard icon={<FileText className="w-4 h-4 text-amber-500" />} label="Total Lines" value={scanResult.metrics.lines.toLocaleString()} />
              </div>

              {/* Token Cost */}
              <div className="bg-gray-50 dark:bg-slate-900/50 rounded-xl p-4 border border-gray-100 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Token Usage Estimate</span>
                  <span className="text-sm font-mono font-semibold text-gray-700 dark:text-gray-300">{scanResult.metrics.estimatedTokens.toLocaleString()} tokens</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-400 dark:text-gray-500">{scanResult.metrics.words.toLocaleString()} words / {scanResult.metrics.characters.toLocaleString()} chars</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500">{scanResult.metrics.tokenCostEstimate}</span>
                </div>
              </div>

              {/* Dangerous Patterns */}
              {scanResult.dangerousPatterns.total > 0 && (
                <CollapsibleSection
                  title={`Dangerous Patterns (${scanResult.dangerousPatterns.total})`}
                  icon={<AlertTriangle className="w-4 h-4 text-red-500" />}
                  expanded={expandedSections['patterns'] !== false}
                  onToggle={() => toggleSection('patterns')}
                >
                  <div className="space-y-2">
                    {scanResult.dangerousPatterns.findings.map((f: any, i: number) => (
                      <div key={i} className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-lg p-3 border border-gray-100 dark:border-slate-700/50">
                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${severityColors[f.severity]}`}>
                            {f.severity}
                          </span>
                          <span className="text-sm text-gray-700 dark:text-gray-300 font-mono">{f.label}</span>
                        </div>
                        <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">x{f.count}</span>
                      </div>
                    ))}
                  </div>
                </CollapsibleSection>
              )}

              {/* URLs Analysis */}
              {scanResult.urls.total > 0 && (
                <CollapsibleSection
                  title={`External Links (${scanResult.urls.total})`}
                  icon={<Globe className="w-4 h-4 text-blue-500" />}
                  expanded={expandedSections['urls'] !== false}
                  onToggle={() => toggleSection('urls')}
                >
                  <div className="space-y-2">
                    <div className="flex gap-3 text-xs mb-3">
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">Trusted: {scanResult.urls.byTrust.trusted}</span>
                      <span className="text-gray-500">Unknown: {scanResult.urls.byTrust.unknown}</span>
                      <span className="text-red-500 font-medium">Suspicious: {scanResult.urls.byTrust.suspicious}</span>
                      {scanResult.urls.httpOnly > 0 && (
                        <span className="text-amber-500 font-medium">HTTP-only: {scanResult.urls.httpOnly}</span>
                      )}
                    </div>
                    {scanResult.urls.domains.map((d: any, i: number) => (
                      <div key={i} className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-lg px-3 py-2 border border-gray-100 dark:border-slate-700/50">
                        <span className="text-sm text-gray-700 dark:text-gray-300 font-mono flex items-center gap-2">
                          <ExternalLink className="w-3 h-3 text-gray-400" /> {d.domain}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          d.trust === 'trusted' ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' :
                          d.trust === 'suspicious' ? 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300' :
                          'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'
                        }`}>
                          {d.trust}
                        </span>
                      </div>
                    ))}
                  </div>
                </CollapsibleSection>
              )}

              {/* Code Analysis */}
              {scanResult.codeAnalysis.totalBlocks > 0 && (
                <CollapsibleSection
                  title={`Code Blocks (${scanResult.codeAnalysis.totalBlocks})`}
                  icon={<Code className="w-4 h-4 text-emerald-500" />}
                  expanded={expandedSections['code'] ?? false}
                  onToggle={() => toggleSection('code')}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.entries(scanResult.codeAnalysis.languages as Record<string, number>).map(([lang, lines]) => (
                      <div key={lang} className="bg-white dark:bg-slate-800 rounded-lg px-3 py-2 border border-gray-100 dark:border-slate-700/50 text-center">
                        <div className="text-sm font-mono font-semibold text-gray-700 dark:text-gray-300">{lang}</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">{lines} lines</div>
                      </div>
                    ))}
                  </div>
                </CollapsibleSection>
              )}

              {/* File Operations */}
              {scanResult.fileOperations.length > 0 && (
                <CollapsibleSection
                  title={`File Operations (${scanResult.fileOperations.length})`}
                  icon={<FileText className="w-4 h-4 text-amber-500" />}
                  expanded={expandedSections['fileops'] ?? false}
                  onToggle={() => toggleSection('fileops')}
                >
                  <div className="space-y-1">
                    {scanResult.fileOperations.map((op: any, i: number) => (
                      <div key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-center justify-between">
                        <span>{op.label}</span>
                        <span className="text-xs text-gray-400 font-mono">x{op.count}</span>
                      </div>
                    ))}
                  </div>
                </CollapsibleSection>
              )}

              <div className="text-xs text-gray-400 dark:text-gray-500 text-right">
                Scanned in {scanResult.scanTime}
              </div>
            </div>
          ) : skill ? (
            /* ===== MARKDOWN CONTENT VIEW ===== */
            <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:text-gray-900 dark:prose-headings:text-gray-100 prose-p:text-gray-600 dark:prose-p:text-gray-300 prose-a:text-indigo-600 dark:prose-a:text-indigo-400 prose-code:text-pink-600 dark:prose-code:text-pink-400 prose-code:bg-gray-100 dark:prose-code:bg-slate-900 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-700">
              <Markdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const inline = !match;
                    return inline ? (
                      <code className={className} {...props}>{children}</code>
                    ) : (
                      <SyntaxHighlighter
                        style={oneDark}
                        language={match[1]}
                        PreTag="div"
                        customStyle={{ borderRadius: '0.75rem', fontSize: '0.8rem' }}
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    );
                  },
                }}
              >
                {skill.content || ''}
              </Markdown>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-12">Skill not found.</p>
          )}
        </div>

        {/* Footer */}
        {skill && (
          <div className="px-6 py-3 border-t border-gray-100 dark:border-slate-700/50 bg-gray-50 dark:bg-slate-800/80 shrink-0">
            <code className="text-xs text-gray-400 dark:text-gray-500">{skill.path}</code>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Sub-components ---

function MetricCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-gray-50 dark:bg-slate-900/50 rounded-xl p-3 border border-gray-100 dark:border-slate-700/50 text-center">
      <div className="flex items-center justify-center gap-1.5 mb-1">{icon}</div>
      <div className="text-lg font-bold text-gray-800 dark:text-gray-200">{value}</div>
      <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wide">{label}</div>
    </div>
  );
}

function CollapsibleSection({ title, icon, expanded, onToggle, children }: {
  title: string; icon: React.ReactNode; expanded: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <div className="bg-gray-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-700/50 overflow-hidden">
      <button onClick={onToggle} className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-100 dark:hover:bg-slate-800/50 transition-colors">
        <span className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          {icon} {title}
        </span>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {expanded && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}
