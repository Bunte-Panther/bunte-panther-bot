const fs   = require('fs');
const path = require('path');

const tracksPath = process.env.LABELMANAGER_JSON_PATH
  ? path.resolve(process.env.LABELMANAGER_JSON_PATH)
  : path.join(__dirname, '../../tracks.json');

let cache = null;
let lastMtime = 0;

function loadTracks() {
  try {
    const stat = fs.statSync(tracksPath);
    if (stat.mtimeMs !== lastMtime) {
      cache = JSON.parse(fs.readFileSync(tracksPath, 'utf8'));
      lastMtime = stat.mtimeMs;
    }
  } catch (e) {
    console.error('Failed to load tracks.json:', e.message);
    cache = cache || { releases: [], artists: [], upcoming_events: [] };
  }
  return cache;
}

function getReleases(status = null) {
  const data = loadTracks();
  if (!status) return data.releases;
  return data.releases.filter(r => r.status === status);
}

function getArtists() { return loadTracks().artists; }
function getEvents()  { return loadTracks().upcoming_events; }
function getMeta()    { const d = loadTracks(); return { label: d.label, updated: d.updated }; }

module.exports = { loadTracks, getReleases, getArtists, getEvents, getMeta };