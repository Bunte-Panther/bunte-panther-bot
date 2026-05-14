const https = require('https');

const API_POSTS   = process.env.SOCIALCOLLECTOR_API     || 'https://socialcollector.doerd.de/api/posts';
const API_COLLECT = process.env.SOCIALCOLLECTOR_COLLECT || 'https://socialcollector.doerd.de/collect';
const SECRET      = process.env.SOCIALCOLLECTOR_TOKEN   || 'your-secret-token-here';
const CACHE_TTL   = parseInt(process.env.SOCIAL_CACHE_TTL || '120', 10) * 1000;

let cache = null, lastFetched = 0;

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

function postJSON(url, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const u = new URL(url);
    const req = https.request({
      hostname: u.hostname, port: u.port || 443, path: u.pathname, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) },
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { try { resolve({ status: res.statusCode, body: JSON.parse(data) }); } catch { resolve({ status: res.statusCode, body: data }); } });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function loadPosts(force = false) {
  const now = Date.now();
  if (!force && cache && (now - lastFetched) < CACHE_TTL) return cache;
  try {
    const raw = await fetchJSON(API_POSTS);
    cache = raw; lastFetched = now;
    const count = Array.isArray(raw) ? raw.length : raw.posts?.length || 0;
    console.log(`✅ Social API: ${count} posts loaded`);
  } catch (e) {
    console.error(`❌ Social API failed: ${e.message}`);
    if (!cache) cache = [];
  }
  return cache;
}

async function getPosts()             { const r = await loadPosts(); return Array.isArray(r) ? r : (r.posts || []); }
async function getLatestPosts(n = 8)  { return [...await getPosts()].sort((a,b) => new Date(b.collectedAt||0) - new Date(a.collectedAt||0)).slice(0, n); }
async function getPostsBySite(site)   { return (await getPosts()).filter(p => p.site?.toLowerCase() === site.toLowerCase()); }
async function getPostsByArtist(name) { const q = name.toLowerCase(); return (await getPosts()).filter(p => p.artist?.toLowerCase().includes(q)); }
async function getSites()             { return [...new Set((await getPosts()).map(p => p.site).filter(Boolean))]; }
async function getArtists()           { return [...new Set((await getPosts()).map(p => p.artist).filter(Boolean))]; }
async function getMeta()              { const r = await loadPosts(); const posts = Array.isArray(r) ? r : (r.posts||[]); return { total: posts.length, updatedAt: r.updatedAt||null, apiUrl: API_POSTS }; }
async function triggerCollect()       { return postJSON(API_COLLECT, { token: SECRET }); }
async function syncPosts()            { return loadPosts(true); }

module.exports = { getPosts, getLatestPosts, getPostsBySite, getPostsByArtist, getSites, getArtists, getMeta, triggerCollect, syncPosts };