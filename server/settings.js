const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const os = require('os');
const { asyncHandler, ApiError } = require('./middleware/errors');

const settingsApi = express.Router();
const SETTINGS_FILE = path.join(__dirname, '../settings.json');

// Event emitter pattern to avoid circular deps
let onSettingsChanged = null;

function setOnSettingsChanged(cb) {
  onSettingsChanged = cb;
}

let settings = {
  paths: [],
};

async function loadSettings() {
  try {
    const data = await fs.readFile(SETTINGS_FILE, 'utf-8');
    settings = JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await autoDiscover();
    }
  }
  return settings;
}

async function saveSettings() {
  await fs.writeFile(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf-8');
  if (onSettingsChanged) {
    await onSettingsChanged();
  }
}

async function autoDiscover() {
  const homeDir = os.homedir();
  const potentialPaths = [
    path.join(homeDir, '.gemini', 'antigravity', 'skills'),
    path.join(homeDir, '.gemini', 'antigravity', 'agents'),
    path.join(homeDir, '.kiro', 'skills'),
    path.join(homeDir, '.kiro', 'agents'),
    path.join(homeDir, 'Desktop', 'skills'),
    path.join(process.cwd(), '.agents', 'skills'),
  ];

  let discoveredPaths = [];
  for (const p of potentialPaths) {
    try {
      const stat = await fs.stat(p);
      if (stat.isDirectory() && !settings.paths.includes(p)) {
        discoveredPaths.push(p);
      }
    } catch (e) {
      // Path doesn't exist
    }
  }

  if (discoveredPaths.length > 0) {
    settings.paths = [...new Set([...settings.paths, ...discoveredPaths])];
    await saveSettings();
  }
  return discoveredPaths;
}

// Validate that paths actually exist
async function validatePaths(paths) {
  const results = [];
  for (const p of paths) {
    try {
      const stat = await fs.stat(p);
      results.push({ path: p, valid: stat.isDirectory(), error: stat.isDirectory() ? null : 'Not a directory' });
    } catch (e) {
      results.push({ path: p, valid: false, error: 'Path does not exist' });
    }
  }
  return results;
}

// Routes
settingsApi.get('/', (req, res) => {
  res.json(settings);
});

settingsApi.post('/', asyncHandler(async (req, res) => {
  const { paths } = req.body;
  if (!Array.isArray(paths)) {
    throw new ApiError(400, 'Paths must be an array');
  }

  // Validate paths
  const validation = await validatePaths(paths);
  const invalidPaths = validation.filter(v => !v.valid);

  // Save all paths (even invalid ones – user might be pre-configuring)
  settings.paths = paths;
  await saveSettings();

  res.json({
    success: true,
    settings,
    validation,
    warnings: invalidPaths.length > 0 ? `${invalidPaths.length} path(s) could not be verified` : null,
  });
}));

settingsApi.post('/autodiscover', asyncHandler(async (req, res) => {
  const newPaths = await autoDiscover();
  res.json({ success: true, discovered: newPaths, settings });
}));

settingsApi.post('/validate', asyncHandler(async (req, res) => {
  const validation = await validatePaths(settings.paths);
  res.json({ validation });
}));

module.exports = { settingsApi, loadSettings, getSettings: () => settings, setOnSettingsChanged };
