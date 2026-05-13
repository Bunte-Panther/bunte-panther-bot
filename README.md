# 🐆 Bunte Panther Discord Bot

![buntepantherbot](httpdocs/buntepantherBOT.png)

> Official Discord bot for the **Bunte Panther** record label — Berlin Underground House & Techno.

![Version](https://img.shields.io/badge/version-1.1.0-gold)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Stack](https://img.shields.io/badge/stack-discord.js%20v14-5865F2)
![API](https://img.shields.io/badge/data-musicollector%20API-purple)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎶 **Tracks** | Search, browse and filter the full musicollector catalog live from the API |
| 🎵 **Releases** | Browse by platform, artist or get the latest collected tracks |
| 🎤 **Artists** | Roster from API — profiles, platform links, full discography |
| 📅 **Events** | Upcoming gigs, showcases and release parties |
| 📚 **Knowledge Base** | A&R, distribution, techno/house history, vinyl pressing, ISRC |
| 🎮 **Quiz** | 5-question randomized Techno/House quiz with button interactions |
| 🔊 **Soundboard** | 15 interactive techno/label meme buttons |
| 🛡️ **Spam Filter** | Auto-delete spam links + progressive warn/timeout system |
| 👋 **Welcome** | Auto-welcome new members |
| 📢 **Daily Digest** | Cron at 10:00 CET — latest API tracks posted to announcements |
| 🔔 **LabelManager OS** | Webhook bridge for demo, release, payout, contract events |
| 🔧 **Admin Tools** | Announce, trigger digest, bot status — admin-only |
| 🔄 **Hot Sync** | `/sync` force-refetches the API without restarting the bot |

---

## 📁 Project Structure
```
bunte-panther-bot/
├── src/
│ ├── index.js
│ ├── deploy-commands.js
│ ├── webhookServer.js
│ ├── commands/
│ │ ├── admin.js
│ │ ├── artist.js
│ │ ├── events.js
│ │ ├── help.js
│ │ ├── knowledge.js
│ │ ├── label.js
│ │ ├── ping.js
│ │ ├── quiz.js
│ │ ├── releases.js
│ │ ├── soundboard.js
│ │ ├── support.js
│ │ ├── sync.js
│ │ └── tracks.js ← /tracks (latest, search, by, platform, stats)
│ ├── handlers/
│ │ ├── messageHandler.js
│ │ └── memberHandler.js
│ └── utils/
│ ├── api.js ← musicollector API client with 5-min cache
│ ├── tracks.js ← Compat shim → re-exports api.js
│ ├── digest.js
│ ├── buttonHandler.js
│ └── selectHandler.js
├── tracks.json
├── package.json
├── .env.example
└── README.md
```

---

## 🚀 Quick Start

```bash
npm install
cp .env.example .env && nano .env
npm run deploy    # once
npm start
```

---

## ⚙️ Environment Variables

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=1124383589530878056
GUILD_ID=771413240126636063

MUSICOLLECTOR_API=https://musicollector.doerd.de/api/tracks
API_CACHE_TTL=300

CHANNEL_RELEASES=
CHANNEL_DEMOS_INBOX=
CHANNEL_ANNOUNCEMENTS=
CHANNEL_INTERNAL_WEBHOOKS=
CHANNEL_AR_FEED=

WEBHOOK_PORT=3001
WEBHOOK_SECRET=
```

---

## 🎛️ All Slash Commands

### 🎶 /tracks
| Command | Description |
|---|---|
| `/tracks latest [count]` | Latest 1–15 tracks, default 8 |
| `/tracks search <query>` | Search title + artist |
| `/tracks by <artist>` | All tracks by artist (autocomplete) |
| `/tracks platform <site>` | Filter by platform |
| `/tracks stats` | Total counts, per-platform breakdown, top 5 artists |

### 🎵 /releases
| Command | Description |
|---|---|
| `/releases latest` | Latest 8 tracks |
| `/releases all` | First 10 of full catalog |
| `/releases by <artist>` | Tracks by artist |
| `/releases site <platform>` | Filter by platform |

### 🎤 /artist
| Command | Description |
|---|---|
| `/artist list` | Roster with icons + track counts |
| `/artist info <name>` | Profile + discography (autocomplete) |

### Other commands
| Command | Permission |
|---|---|
| `/events upcoming` | Everyone |
| `/label about/demos/genres/contact` | Everyone |
| `/knowledge ar/techno_history/house_history/distribution/vinyl/isrc` | Everyone |
| `/quiz` | Everyone |
| `/soundboard` | Everyone |
| `/help` | Everyone |
| `/support` | Everyone |
| `/ping` | Everyone |
| `/sync` | ManageGuild |
| `/admin digest/announce/status` | Administrator |

---

## 🌐 Data Source

```
GET https://musicollector.doerd.de/api/tracks
```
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