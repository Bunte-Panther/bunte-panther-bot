const fs   = require('fs');
const path = require('path');
// ⚠️  DEPRECATED — kept for backwards compatibility only.
// All data is now fetched from the musicollector API via src/utils/api.js
const api = require('./api');
module.exports = api;

const tracksPath = process.env.LABELMANAGER_JSON_PATH
  ? path.resolve(process.env.LABELMANAGER_JSON_PATH)
  : path.join(__dirname, '../../tracks.json');

const EMPTY = { label: 'Bunte Panther', updated: '—', releases: [], artists: [], upcoming_events: [] };

let cache    = null;
let lastMtime = 0;

function loadTracks() {
  try {
    if (!fs.existsSync(tracksPath)) {
      console.warn(`⚠️  tracks.json not found at: ${tracksPath}`);
      return cache || EMPTY;
    }
    const stat = fs.statSync(tracksPath);
    if (stat.mtimeMs !== lastMtime) {
      const raw = fs.readFileSync(tracksPath, 'utf8');
      cache    = JSON.parse(raw);
      lastMtime = stat.mtimeMs;
      console.log(`🔄 tracks.json loaded (${cache.releases?.length || 0} releases)`);
    }
  } catch (e) {
    console.error('❌ Failed to load tracks.json:', e.message);
    cache = cache || EMPTY;
  }
  return cache;
}

function getReleases(status) {
  const data = loadTracks();
  const list = data.releases || [];
  return status ? list.filter(r => r.status === status) : list;
}

function getArtists()  { return loadTracks().artists         || []; }
function getEvents()   { return loadTracks().upcoming_events || []; }
function getMeta()     { const d = loadTracks(); return { label: d.label, updated: d.updated }; }

module.exports = { loadTracks, getReleases, getArtists, getEvents, getMeta };