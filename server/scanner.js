/**
 * Skill Scanner — Static analysis engine for skill safety and quality assessment.
 * 
 * Analyzes skill content for:
 * - External URLs and their domains
 * - Dangerous shell/system commands
 * - File system mutations
 * - Network requests
 * - Code complexity
 * - Token consumption estimate
 * - Overall risk scoring
 */

// Dangerous command patterns with severity weights
const DANGEROUS_PATTERNS = [
  // Critical — can destroy data or compromise system
  { pattern: /\brm\s+-rf\b/gi, label: 'rm -rf (recursive force delete)', severity: 'critical', weight: 10 },
  { pattern: /\bsudo\b/gi, label: 'sudo (elevated privileges)', severity: 'critical', weight: 8 },
  { pattern: /\bchmod\s+777\b/gi, label: 'chmod 777 (world-writable)', severity: 'critical', weight: 8 },
  { pattern: /\beval\s*\(/gi, label: 'eval() (arbitrary code execution)', severity: 'critical', weight: 9 },
  { pattern: /\bexec\s*\(/gi, label: 'exec() (shell execution)', severity: 'high', weight: 7 },
  { pattern: /\bchild_process\b/gi, label: 'child_process (spawn shell)', severity: 'high', weight: 7 },
  { pattern: /\bFormat-Volume\b/gi, label: 'Format-Volume (disk format)', severity: 'critical', weight: 10 },
  { pattern: /\bRemove-Item\s.*-Recurse/gi, label: 'Remove-Item -Recurse (recursive delete)', severity: 'critical', weight: 9 },
  { pattern: /\bdel\s+\/[sfq]/gi, label: 'del /s (recursive file deletion)', severity: 'critical', weight: 9 },

  // High — can modify system state
  { pattern: /\bnpm\s+install\s+-g\b/gi, label: 'npm install -g (global install)', severity: 'high', weight: 5 },
  { pattern: /\bpip\s+install\b/gi, label: 'pip install (package install)', severity: 'medium', weight: 3 },
  { pattern: /\bcurl\b.*\|\s*(bash|sh)\b/gi, label: 'curl | bash (pipe to shell)', severity: 'critical', weight: 10 },
  { pattern: /\bwget\b.*\|\s*(bash|sh)\b/gi, label: 'wget | bash (pipe to shell)', severity: 'critical', weight: 10 },
  { pattern: /\bnpx\b/gi, label: 'npx (execute npm packages)', severity: 'medium', weight: 3 },
  { pattern: /\bdocker\s+run\b/gi, label: 'docker run (container execution)', severity: 'medium', weight: 4 },
  { pattern: /\bkubectl\s+(apply|delete)\b/gi, label: 'kubectl apply/delete (cluster mutation)', severity: 'high', weight: 6 },

  // Medium — network/file access
  { pattern: /\bfetch\s*\(/gi, label: 'fetch() (network request)', severity: 'low', weight: 2 },
  { pattern: /\bfs\.(write|unlink|rmdir|rm)\b/gi, label: 'fs.write/unlink (file mutation)', severity: 'medium', weight: 4 },
  { pattern: /\bfs\.readFile\b/gi, label: 'fs.readFile (file read)', severity: 'low', weight: 1 },
  { pattern: /\bprocess\.env\b/gi, label: 'process.env (environment access)', severity: 'low', weight: 2 },
  { pattern: /\bwindow\.location\b/gi, label: 'window.location (redirect)', severity: 'low', weight: 1 },
];

// File operation patterns
const FILE_OPERATION_PATTERNS = [
  { pattern: /\b(write|create|save|overwrite)\s*(file|to\s+disk)/gi, label: 'File write operation' },
  { pattern: /\b(delete|remove|unlink|rmdir)\s*(file|folder|directory)/gi, label: 'File delete operation' },
  { pattern: /\b(modify|edit|update|patch)\s*(file|config)/gi, label: 'File modification' },
  { pattern: /\bmkdir\b/gi, label: 'Directory creation' },
];

// Estimate tokens from text (approximation: ~1.3 tokens per word for English, ~2 for code-heavy)
function estimateTokens(text) {
  const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
  const codeBlockCount = (text.match(/```/g) || []).length / 2;
  const codeRatio = codeBlockCount > 0 ? Math.min(codeBlockCount * 0.05, 0.5) : 0;
  const multiplier = 1.3 + codeRatio;
  return Math.round(wordCount * multiplier);
}

// Extract all URLs from content
function extractUrls(content) {
  const urlRegex = /https?:\/\/[^\s\)\]\>"'`]+/gi;
  const matches = content.match(urlRegex) || [];

  const urls = matches.map(url => {
    // Clean trailing punctuation
    url = url.replace(/[.,;:!?\)]+$/, '');
    try {
      const parsed = new URL(url);
      return {
        url,
        domain: parsed.hostname,
        isHttps: parsed.protocol === 'https:',
        path: parsed.pathname,
      };
    } catch {
      return { url, domain: 'unknown', isHttps: false, path: '' };
    }
  });

  // Deduplicate by URL
  const seen = new Set();
  return urls.filter(u => {
    if (seen.has(u.url)) return false;
    seen.add(u.url);
    return true;
  });
}

// Classify domains
function classifyDomain(domain) {
  const trusted = [
    'github.com', 'raw.githubusercontent.com', 'gitlab.com',
    'npmjs.com', 'nodejs.org', 'developer.mozilla.org',
    'stackoverflow.com', 'docs.microsoft.com', 'learn.microsoft.com',
    'developer.apple.com', 'cloud.google.com', 'aws.amazon.com',
    'pypi.org', 'crates.io', 'hub.docker.com',
    'fonts.googleapis.com', 'cdnjs.cloudflare.com',
  ];
  const suspicious = [
    'pastebin.com', 'paste.ee', 'hastebin.com',
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl',
    'ngrok.io', 'webhook.site', 'requestbin.com',
  ];

  if (trusted.some(t => domain === t || domain.endsWith('.' + t))) return 'trusted';
  if (suspicious.some(s => domain === s || domain.endsWith('.' + s))) return 'suspicious';
  return 'unknown';
}

// Count code blocks and identify languages
function analyzeCodeBlocks(content) {
  const codeBlockRegex = /```(\w*)\n[\s\S]*?```/g;
  const blocks = [];
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const lang = match[1] || 'text';
    const code = match[0];
    const lines = code.split('\n').length - 2; // minus opening and closing ```
    blocks.push({ language: lang, lines });
  }

  const languages = {};
  blocks.forEach(b => {
    languages[b.language] = (languages[b.language] || 0) + b.lines;
  });

  return { blocks, languages, totalCodeLines: blocks.reduce((s, b) => s + b.lines, 0) };
}

// Main scan function
function scanSkill(content, metadata = {}) {
  const startTime = Date.now();

  // --- URLs Analysis ---
  const urls = extractUrls(content);
  const urlsByTrust = {
    trusted: urls.filter(u => classifyDomain(u.domain) === 'trusted'),
    unknown: urls.filter(u => classifyDomain(u.domain) === 'unknown'),
    suspicious: urls.filter(u => classifyDomain(u.domain) === 'suspicious'),
  };
  const uniqueDomains = [...new Set(urls.map(u => u.domain))];
  const httpOnly = urls.filter(u => !u.isHttps);

  // --- Dangerous Patterns ---
  const findings = [];
  for (const dp of DANGEROUS_PATTERNS) {
    const matches = content.match(dp.pattern);
    if (matches) {
      findings.push({
        label: dp.label,
        severity: dp.severity,
        weight: dp.weight,
        count: matches.length,
      });
    }
  }

  // --- File Operations ---
  const fileOps = [];
  for (const fp of FILE_OPERATION_PATTERNS) {
    const matches = content.match(fp.pattern);
    if (matches) {
      fileOps.push({ label: fp.label, count: matches.length });
    }
  }

  // --- Code Analysis ---
  const codeAnalysis = analyzeCodeBlocks(content);

  // --- Token Estimation ---
  const tokenEstimate = estimateTokens(content);
  const charCount = content.length;
  const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;
  const lineCount = content.split('\n').length;

  // --- Risk Score Calculation (0-100) ---
  let riskScore = 0;

  // Dangerous patterns (max 50 points)
  const patternScore = Math.min(50, findings.reduce((sum, f) => sum + f.weight * f.count, 0));
  riskScore += patternScore;

  // Suspicious URLs (max 20 points)
  riskScore += Math.min(20, urlsByTrust.suspicious.length * 10);

  // HTTP-only URLs (max 5 points)
  riskScore += Math.min(5, httpOnly.length * 2);

  // Too many external domains (max 10 points)
  if (uniqueDomains.length > 10) riskScore += 5;
  if (uniqueDomains.length > 20) riskScore += 5;

  // File operations (max 15 points)
  riskScore += Math.min(15, fileOps.reduce((s, f) => s + f.count * 3, 0));

  riskScore = Math.min(100, riskScore);

  // --- Safety Verdict ---
  let verdict, verdictColor, verdictReason;
  if (riskScore === 0) {
    verdict = 'Safe';
    verdictColor = 'green';
    verdictReason = 'No dangerous patterns, suspicious URLs, or risky operations detected.';
  } else if (riskScore <= 15) {
    verdict = 'Low Risk';
    verdictColor = 'green';
    verdictReason = 'Minor items detected but generally safe for use.';
  } else if (riskScore <= 40) {
    verdict = 'Medium Risk';
    verdictColor = 'yellow';
    verdictReason = 'Contains some patterns that could modify your system. Review the findings below before using.';
  } else if (riskScore <= 70) {
    verdict = 'High Risk';
    verdictColor = 'orange';
    verdictReason = 'Contains multiple dangerous patterns. Use with extreme caution and review the full content.';
  } else {
    verdict = 'Critical Risk';
    verdictColor = 'red';
    verdictReason = 'Contains highly dangerous operations that could damage your system or compromise security.';
  }

  // Why unsafe reasons
  const reasons = [];
  if (findings.some(f => f.severity === 'critical')) {
    reasons.push('Contains critical-severity commands that can destroy data or compromise your system');
  }
  if (findings.some(f => f.severity === 'high')) {
    reasons.push('Contains high-severity commands that modify system state');
  }
  if (urlsByTrust.suspicious.length > 0) {
    reasons.push(`Links to ${urlsByTrust.suspicious.length} suspicious domain(s): ${urlsByTrust.suspicious.map(u => u.domain).join(', ')}`);
  }
  if (httpOnly.length > 0) {
    reasons.push(`${httpOnly.length} URL(s) use insecure HTTP instead of HTTPS`);
  }
  if (fileOps.length > 0) {
    reasons.push(`Instructs file system operations: ${fileOps.map(f => f.label).join(', ')}`);
  }
  if (findings.some(f => f.label.includes('curl | bash') || f.label.includes('wget | bash'))) {
    reasons.push('Downloads and executes remote scripts — highest risk pattern');
  }

  const scanTime = Date.now() - startTime;

  return {
    verdict,
    verdictColor,
    verdictReason,
    riskScore,
    reasons,

    urls: {
      total: urls.length,
      byTrust: {
        trusted: urlsByTrust.trusted.length,
        unknown: urlsByTrust.unknown.length,
        suspicious: urlsByTrust.suspicious.length,
      },
      httpOnly: httpOnly.length,
      uniqueDomains: uniqueDomains.length,
      domains: uniqueDomains.map(d => ({ domain: d, trust: classifyDomain(d) })),
      suspiciousUrls: urlsByTrust.suspicious,
    },

    dangerousPatterns: {
      total: findings.length,
      bySeverity: {
        critical: findings.filter(f => f.severity === 'critical').length,
        high: findings.filter(f => f.severity === 'high').length,
        medium: findings.filter(f => f.severity === 'medium').length,
        low: findings.filter(f => f.severity === 'low').length,
      },
      findings,
    },

    fileOperations: fileOps,

    codeAnalysis: {
      totalBlocks: codeAnalysis.blocks.length,
      totalCodeLines: codeAnalysis.totalCodeLines,
      languages: codeAnalysis.languages,
    },

    metrics: {
      characters: charCount,
      words: wordCount,
      lines: lineCount,
      estimatedTokens: tokenEstimate,
      tokenCostEstimate: `~$${(tokenEstimate * 0.000003).toFixed(4)} per read (GPT-4 input)`,
    },

    scanTime: `${scanTime}ms`,
  };
}

module.exports = { scanSkill };
