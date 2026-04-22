const express = require('express');
const cors = require('cors');
const path = require('path');
const { searchApi, initSearch } = require('./search');
const { settingsApi, loadSettings } = require('./settings');
const { skillsApi } = require('./routes/skills');
const { errorHandler } = require('./middleware/errors');
const { startWatcher } = require('./watcher');

const app = express();
const PORT = process.env.PORT || 12121;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/search', searchApi);
app.use('/api/settings', settingsApi);
app.use('/api/skills', skillsApi);

// Serve Static Frontend (in production)
const clientPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientPath));

// Fallback to React index (Express 5 syntax)
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

// Global Error Handler
app.use(errorHandler);

// Initialize and Start Server
async function startServer() {
  const startTime = Date.now();

  await loadSettings();

  // Wire settings → search re-index
  const { setOnSettingsChanged } = require('./settings');
  setOnSettingsChanged(async () => {
    await initSearch();
    // Restart watcher with new paths
    const { stopWatcher, startWatcher: restartWatcher } = require('./watcher');
    stopWatcher();
    restartWatcher();
  });

  await initSearch();

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  const { getIndexedCount } = require('./search');

  app.listen(PORT, () => {
    console.log(`\n  SSearch server running at http://localhost:${PORT}`);
    console.log(`  Indexed ${getIndexedCount()} documents in ${elapsed}s\n`);
  });

  // Start file watcher for live index updates
  startWatcher();
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down SSearch...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  process.exit(0);
});

startServer();
