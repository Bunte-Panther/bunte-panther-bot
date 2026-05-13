
Cached in-memory for 5 minutes. Force refresh with `/sync`.

### `src/utils/api.js` exports

| Function | Returns |
|---|---|
| `loadTracks(force?)` | Raw `{ updatedAt, tracks[] }` |
| `getTracks(site?)` | All tracks, optionally by platform |
| `getTracksByArtist(name)` | Partial case-insensitive match |
| `getLatestTracks(n)` | Latest N by `collectedAt` |
| `getArtists()` | Grouped with tracks, sites, labels, cover |
| `getSites()` | Unique platforms |
| `getMeta()` | `{ updatedAt, total, apiUrl }` |
| `syncTracks()` | Force re-fetch |

---

## 🔔 LabelManager OS Webhook Bridge

```bash
pm2 start src/webhookServer.js --name bp-webhook-bridge
```

POST endpoint: `http://your-server:3001/webhook/labelmanager`
Health check: `GET http://your-server:3001/health`

**Supported events:** `demo.submitted` · `demo.shortlisted` · `demo.declined` · `demo.signed` · `release.created` · `release.updated` · `release.published` · `payout.created` · `contract.signed` · `event.confirmed` · `task.due` · `integration.error`

---

## 📦 Dependencies

```bash
npm install  # discord.js, dotenv, node-cron, express
```

> `src/utils/api.js` uses Node's built-in `https` — no extra HTTP lib needed.

---

## 📄 License

MIT 🐆