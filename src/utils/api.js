const https = require('https');

const API_URL   = process.env.MUSICOLLECTOR_API || 'https://musicollector.doerd.de/api/tracks';
const CACHE_TTL = parseInt(process.env.API_CACHE_TTL || '300', 10) * 1000;

let cache       = null;
let lastFetched = 0;

function fetchAPI() {
  return new Promise((resolve, reject) => {
    https.get(API_URL, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error(`JSON parse error: ${e.message}`)); }
      });
    }).on('error', reject);
  });
}

async function loadTracks(force = false) {
  const now = Date.now();
  if (!force && cache && (now - lastFetched) < CACHE_TTL) return cache;
  try {
    console.log(`🌐 Fetching tracks from API...`);
    const raw   = await fetchAPI();
    cache       = raw;
    lastFetched = now;
    console.log(`✅ API loaded: ${raw.tracks?.length || 0} tracks (updated: ${raw.updatedAt})`);
  } catch (e) {
    console.error(`❌ API fetch failed: ${e.message}`);
    if (!cache) cache = { updatedAt: null, tracks: [] };
  }
  return cache;
}

async function getArtists() {
  const { tracks } = await loadTracks();
  const map = new Map();
  for (const t of tracks) {
    if (!t.artist) continue;
    if (!map.has(t.artist)) {
      map.set(t.artist, { name: t.artist, tracks: [], sites: new Set(), labels: new Set(), cover: t.cover || null });
    }
    const a = map.get(t.artist);
    a.tracks.push(t);
    if (t.site)              a.sites.add(t.site);
    if (t.label)             a.labels.add(t.label);
    if (!a.cover && t.cover) a.cover = t.cover;
  }
  return [...map.values()];
}

async function getTracks(site = null) {
  const { tracks } = await loadTracks();
  if (!site) return tracks;
  return tracks.filter(t => t.site === site);
}

async function getTracksByArtist(artistName) {
  const { tracks } = await loadTracks();
  const q = artistName.toLowerCase();
  return tracks.filter(t => t.artist?.toLowerCase().includes(q));
}

async function getLatestTracks(n = 5) {
  const { tracks } = await loadTracks();
  return [...tracks]
    .sort((a, b) => new Date(b.collectedAt) - new Date(a.collectedAt))
    .slice(0, n);
}

async function getSites() {
  const { tracks } = await loadTracks();
  return [...new Set(tracks.map(t => t.site).filter(Boolean))];
}

async function getMeta() {
  const { updatedAt, tracks } = await loadTracks();
  return { updatedAt, total: tracks?.length || 0, apiUrl: API_URL };
}

async function syncTracks() {
  return loadTracks(true);
}

module.exports = { loadTracks, getTracks, getTracksByArtist, getLatestTracks, getArtists, getSites, getMeta, syncTracks };