const chokidar = require('chokidar');
const { getSettings } = require('./settings');

let watcher = null;

function startWatcher() {
  const settings = getSettings();
  if (settings.paths.length === 0) return;

  // Close existing watcher if any
  if (watcher) {
    watcher.close();
  }

  let debounceTimer = null;

  watcher = chokidar.watch(settings.paths, {
    ignored: /(^|[\/\\])\../, // ignore dotfiles
    persistent: true,
    ignoreInitial: true,
    depth: 5,
  });

  const scheduleReindex = (event, filePath) => {
    // Only react to markdown/txt files
    if (!filePath.endsWith('.md') && !filePath.endsWith('.txt')) return;

    console.log(`[watcher] ${event}: ${filePath}`);

    // Debounce to avoid thrashing during batch operations
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(async () => {
      console.log('[watcher] Re-indexing...');
      const { initSearch } = require('./search');
      await initSearch();
    }, 1500);
  };

  watcher
    .on('add', (p) => scheduleReindex('added', p))
    .on('change', (p) => scheduleReindex('changed', p))
    .on('unlink', (p) => scheduleReindex('removed', p));

  console.log(`[watcher] Monitoring ${settings.paths.length} directories for changes.`);
}

function stopWatcher() {
  if (watcher) {
    watcher.close();
    watcher = null;
  }
}

module.exports = { startWatcher, stopWatcher };
