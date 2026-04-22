const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const { asyncHandler, ApiError } = require('../middleware/errors');
const { getDocById, getAllDocs, initSearch } = require('../search');
const { getSettings } = require('../settings');
const { scanSkill } = require('../scanner');

const skillsApi = express.Router();

// GET /api/skills/stats — Aggregate statistics
skillsApi.get('/stats', (req, res) => {
  const docs = getAllDocs();
  const byType = {};
  const byRisk = {};

  for (const doc of docs) {
    byType[doc.type] = (byType[doc.type] || 0) + 1;
    byRisk[doc.risk] = (byRisk[doc.risk] || 0) + 1;
  }

  res.json({
    total: docs.length,
    byType,
    byRisk,
  });
});

// GET /api/skills/browse — Paginated browse of all skills
skillsApi.get('/browse', (req, res) => {
  const docs = getAllDocs();
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 30;
  const typeFilter = req.query.type;
  const sortBy = req.query.sort || 'name';

  let filtered = docs;
  if (typeFilter) {
    filtered = filtered.filter(d => d.type === typeFilter);
  }

  // Sort
  if (sortBy === 'name') {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === 'date') {
    filtered.sort((a, b) => (b.dateAdded || '').localeCompare(a.dateAdded || ''));
  } else if (sortBy === 'size') {
    filtered.sort((a, b) => (b.fileSize || 0) - (a.fileSize || 0));
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const paged = filtered.slice(offset, offset + limit);

  const results = paged.map(d => ({
    id: d.id,
    title: d.title,
    description: d.description,
    path: d.path,
    type: d.type,
    risk: d.risk,
    source: d.source,
    dateAdded: d.dateAdded,
    tags: d.tags,
    fileSize: d.fileSize,
  }));

  res.json({ results, total, page, totalPages });
});

// GET /api/skills/:id/scan — Scan a skill for safety analysis
// NOTE: This MUST be registered before /:id to avoid /:id catching "scan" as an id
skillsApi.get('/:id/scan', asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const doc = getDocById(id);

  if (!doc) {
    throw new ApiError(404, 'Skill not found');
  }

  // Read fresh content from disk
  let rawContent = '';
  try {
    rawContent = await fs.readFile(doc.path, 'utf-8');
  } catch (e) {
    throw new ApiError(404, 'Skill file no longer exists on disk');
  }

  const scanResult = scanSkill(rawContent, {
    title: doc.title,
    type: doc.type,
    risk: doc.risk,
  });

  res.json({
    skillId: id,
    skillTitle: doc.title,
    ...scanResult,
  });
}));

// GET /api/skills/:id — Full skill content
skillsApi.get('/:id', asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const doc = getDocById(id);

  if (!doc) {
    throw new ApiError(404, 'Skill not found');
  }

  // Re-read the file for freshest content
  let rawContent = '';
  try {
    rawContent = await fs.readFile(doc.path, 'utf-8');
  } catch (e) {
    throw new ApiError(404, 'Skill file no longer exists on disk');
  }

  res.json({
    id: doc.id,
    title: doc.title,
    description: doc.description,
    content: doc.content,
    rawContent,
    path: doc.path,
    type: doc.type,
    risk: doc.risk,
    source: doc.source,
    dateAdded: doc.dateAdded,
    tags: doc.tags,
    fileSize: doc.fileSize,
    lastModified: doc.lastModified,
  });
}));

// POST /api/skills/upload — Upload a .md skill file
skillsApi.post('/upload', asyncHandler(async (req, res) => {
  const { content, filename, targetPath } = req.body;

  if (!content || !filename) {
    throw new ApiError(400, 'content and filename are required');
  }

  // Determine target directory
  const settings = getSettings();
  const targetDir = targetPath || settings.paths[0];

  if (!targetDir) {
    throw new ApiError(400, 'No target directory configured. Add a path in Settings first.');
  }

  // Sanitize filename
  const safeName = filename.replace(/[^a-zA-Z0-9_\-\.]/g, '-');
  const skillDir = path.join(targetDir, safeName.replace(/\.md$/i, ''));

  // Create directory and write file
  await fs.mkdir(skillDir, { recursive: true });
  const filePath = path.join(skillDir, 'SKILL.md');
  await fs.writeFile(filePath, content, 'utf-8');

  // Re-index
  await initSearch();

  res.json({
    success: true,
    message: `Skill saved to ${filePath}`,
    path: filePath,
  });
}));

// POST /api/skills/import — Import from URL
skillsApi.post('/import', asyncHandler(async (req, res) => {
  const { url, targetPath } = req.body;

  if (!url) {
    throw new ApiError(400, 'url is required');
  }

  // Fetch the content
  let content;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    content = await response.text();
  } catch (e) {
    throw new ApiError(400, `Failed to fetch URL: ${e.message}`);
  }

  // Determine filename from URL
  const urlPath = new URL(url).pathname;
  const rawName = path.basename(urlPath, '.md') || 'imported-skill';
  const safeName = rawName.replace(/[^a-zA-Z0-9_\-]/g, '-');

  // Save to disk
  const settings = getSettings();
  const targetDir = targetPath || settings.paths[0];

  if (!targetDir) {
    throw new ApiError(400, 'No target directory configured.');
  }

  const skillDir = path.join(targetDir, safeName);
  await fs.mkdir(skillDir, { recursive: true });
  const filePath = path.join(skillDir, 'SKILL.md');
  await fs.writeFile(filePath, content, 'utf-8');

  // Re-index
  await initSearch();

  res.json({
    success: true,
    message: `Skill imported from URL and saved to ${filePath}`,
    path: filePath,
  });
}));

module.exports = { skillsApi };
