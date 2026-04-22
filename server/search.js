const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const MiniSearch = require('minisearch');
const matter = require('gray-matter');
const { asyncHandler } = require('./middleware/errors');

const searchApi = express.Router();

let miniSearch = null;
let isIndexing = false;
let indexedCount = 0;
let lastIndexedAt = null;
let allDocs = []; // Keep full docs in memory for detail lookups

function createIndex() {
  return new MiniSearch({
    fields: ['title', 'description', 'content', 'path', 'type', 'risk', 'source'],
    storeFields: ['title', 'description', 'content', 'path', 'type', 'risk', 'source', 'dateAdded', 'fileSize', 'lastModified', 'tags'],
    searchOptions: {
      boost: { title: 4, description: 2.5, tags: 2 },
      fuzzy: 0.2,
      prefix: true,
    },
  });
}

// Recursive directory scan
async function getFiles(dir) {
  let results = [];
  try {
    const list = await fs.readdir(dir, { withFileTypes: true });
    for (const dirent of list) {
      const res = path.resolve(dir, dirent.name);
      if (dirent.isDirectory()) {
        results = results.concat(await getFiles(res));
      } else if (res.endsWith('.md') || res.endsWith('.txt')) {
        results.push(res);
      }
    }
  } catch (err) {
    console.error(`[scanner] Error reading ${dir}: ${err.message}`);
  }
  return results;
}

// Extract H2 headings as tags
function extractTags(content) {
  const matches = content.match(/^##\s+(.+)$/gm);
  if (!matches) return [];
  return matches.map(m => m.replace(/^##\s+/, '').trim()).slice(0, 10);
}

// Determine type intelligently
function determineType(filePath, frontmatter) {
  if (frontmatter.type) return frontmatter.type;
  // Check if it's inside an /agents/ directory
  const normalized = filePath.replace(/\\/g, '/').toLowerCase();
  if (normalized.includes('/agents/')) return 'Agent';
  return 'Skill';
}

// Generate a smart snippet around matched terms
function generateSmartSnippet(content, queryTerms, windowSize = 300) {
  if (!content || !queryTerms || queryTerms.length === 0) {
    return content ? content.substring(0, windowSize) + '...' : '';
  }

  const lowerContent = content.toLowerCase();
  let bestPos = -1;

  // Find the first occurrence of any query term
  for (const term of queryTerms) {
    const pos = lowerContent.indexOf(term.toLowerCase());
    if (pos !== -1 && (bestPos === -1 || pos < bestPos)) {
      bestPos = pos;
    }
  }

  if (bestPos === -1) {
    return content.substring(0, windowSize) + '...';
  }

  // Extract window around match
  const start = Math.max(0, bestPos - 80);
  const end = Math.min(content.length, bestPos + windowSize - 80);
  let snippet = content.substring(start, end);

  if (start > 0) snippet = '...' + snippet;
  if (end < content.length) snippet += '...';

  return snippet;
}

// Highlight matched terms by wrapping in <mark> tags
function highlightTerms(text, queryTerms) {
  if (!text || !queryTerms || queryTerms.length === 0) return text;

  let result = text;
  for (const term of queryTerms) {
    if (term.length < 2) continue;
    const regex = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    result = result.replace(regex, '<mark>$1</mark>');
  }
  return result;
}

async function initSearch() {
  if (isIndexing) return;
  isIndexing = true;

  const { getSettings } = require('./settings');
  const settings = getSettings();

  miniSearch = createIndex();
  allDocs = [];
  let idCounter = 1;

  for (const basePath of settings.paths) {
    const files = await getFiles(basePath);
    for (const file of files) {
      try {
        const rawContent = await fs.readFile(file, 'utf-8');
        const stat = await fs.stat(file);
        const parsed = matter(rawContent);

        const fallbackTitle = path.basename(file, path.extname(file));
        const title = parsed.data.name || parsed.data.title || fallbackTitle;
        const description = parsed.data.description || '';
        const type = determineType(file, parsed.data);
        const risk = parsed.data.risk || 'unknown';
        const source = parsed.data.source || 'local';
        const dateAdded = parsed.data.date_added || '';
        const tags = extractTags(parsed.content);

        const doc = {
          id: idCounter++,
          title,
          description,
          content: parsed.content,
          path: file,
          type,
          risk,
          source,
          dateAdded,
          tags: tags.join(', '),
          fileSize: stat.size,
          lastModified: stat.mtime.toISOString(),
        };

        allDocs.push(doc);
      } catch (e) {
        console.error(`[scanner] Error parsing ${file}: ${e.message}`);
      }
    }
  }

  miniSearch.addAll(allDocs);
  indexedCount = allDocs.length;
  lastIndexedAt = new Date().toISOString();
  isIndexing = false;
  console.log(`[index] ${indexedCount} documents indexed.`);
}

// ---- API Routes ----

// Main search endpoint
searchApi.get('/', asyncHandler(async (req, res) => {
  const query = req.query.q;
  const typeFilter = req.query.type;    // 'Skill' | 'Agent'
  const riskFilter = req.query.risk;    // 'safe' | 'unknown' | 'risky'
  const sortBy = req.query.sort || 'relevance';  // 'relevance' | 'name' | 'date'
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 30;

  if (!query) {
    return res.json({
      results: [],
      total: 0,
      page: 1,
      totalPages: 0,
      status: { isIndexing, indexedCount, lastIndexedAt },
    });
  }

  if (!miniSearch) {
    return res.json({ results: [], total: 0, page: 1, totalPages: 0, status: { isIndexing, indexedCount, lastIndexedAt } });
  }

  let results = miniSearch.search(query);

  // Extract query terms for highlighting
  const queryTerms = query.toLowerCase().split(/\s+/).filter(t => t.length >= 2);

  // Apply filters
  if (typeFilter) {
    results = results.filter(r => r.type === typeFilter);
  }
  if (riskFilter) {
    results = results.filter(r => r.risk === riskFilter);
  }

  // Apply sorting
  if (sortBy === 'name') {
    results.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  } else if (sortBy === 'date') {
    results.sort((a, b) => (b.dateAdded || '').localeCompare(a.dateAdded || ''));
  } else if (sortBy === 'size') {
    results.sort((a, b) => (b.fileSize || 0) - (a.fileSize || 0));
  }
  // 'relevance' is default MiniSearch order

  const total = results.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const paged = results.slice(offset, offset + limit);

  // Format results with smart snippets and highlighting
  const formattedResults = paged.map(r => ({
    id: r.id,
    title: r.title,
    titleHighlighted: highlightTerms(r.title, queryTerms),
    description: r.description,
    descriptionHighlighted: highlightTerms(r.description, queryTerms),
    snippet: generateSmartSnippet(r.content, queryTerms),
    snippetHighlighted: highlightTerms(generateSmartSnippet(r.content, queryTerms), queryTerms),
    path: r.path,
    type: r.type,
    risk: r.risk,
    source: r.source,
    dateAdded: r.dateAdded,
    tags: r.tags,
    fileSize: r.fileSize,
    score: Math.round(r.score * 100) / 100,
  }));

  res.json({
    results: formattedResults,
    total,
    page,
    totalPages,
    status: { isIndexing, indexedCount, lastIndexedAt },
  });
}));

searchApi.post('/reindex', asyncHandler(async (req, res) => {
  await initSearch();
  res.json({ success: true, indexedCount, lastIndexedAt });
}));

searchApi.get('/status', (req, res) => {
  res.json({ isIndexing, indexedCount, lastIndexedAt });
});

function getIndexedCount() {
  return indexedCount;
}

function getDocById(id) {
  return allDocs.find(d => d.id === id) || null;
}

function getAllDocs() {
  return allDocs;
}

module.exports = { searchApi, initSearch, getIndexedCount, getDocById, getAllDocs };
