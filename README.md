# 🐆 Bunte Panther Discord Bot

> Official Discord bot for the **Bunte Panther** record label — Berlin Underground House & Techno.

![Version](https://img.shields.io/badge/version-1.0.0-gold)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Stack](https://img.shields.io/badge/stack-discord.js%20v14-5865F2)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎵 **Releases** | Browse latest, upcoming and full catalog from `tracks.json` |
| 🎤 **Artists** | Roster with profiles, bio, links and discography |
| 📅 **Events** | Upcoming gigs, showcases and release parties |
| 📚 **Knowledge Base** | A&R, distribution, techno/house history, vinyl pressing, ISRC |
| 🎮 **Quiz** | 5-question randomized Techno/House quiz with button interactions |
| 🔊 **Soundboard** | 15 interactive techno/label meme buttons |
| 🛡️ **Spam Filter** | Auto-delete spam links + progressive warn/timeout system |
| 👋 **Welcome** | Auto-welcome new members |
| 📢 **Daily Digest** | Cron at 10:00 CET — imminent releases & events posted to announcements |
| 🔔 **LabelManager OS** | Webhook bridge for demo, release, payout, contract events |
| 🔧 **Admin Tools** | Announce, trigger digest, bot status — admin-only |
| 🔄 **Hot Reload** | `/sync` reloads `tracks.json` without restarting the bot |

---

## 📁 Project Structure

```
bunte-panther-bot/
├── src/
│   ├── index.js                  ← Bot entry point, command/event routing
│   ├── deploy-commands.js        ← One-time slash command registration
│   ├── webhookServer.js          ← Express bridge for LabelManager OS events
│   ├── commands/
│   │   ├── admin.js              ← /admin (digest, announce, status)
│   │   ├── artist.js             ← /artist (list, info)
│   │   ├── events.js             ← /events (upcoming)
│   │   ├── help.js               ← /help
│   │   ├── knowledge.js          ← /knowledge (ar, distribution, history...)
│   │   ├── label.js              ← /label (about, demos, genres, contact)
│   │   ├── ping.js               ← /ping
│   │   ├── quiz.js               ← /quiz
│   │   ├── releases.js           ← /releases (latest, upcoming, all, info)
│   │   ├── soundboard.js         ← /soundboard
│   │   ├── support.js            ← /support
│   │   └── sync.js               ← /sync
│   ├── handlers/
│   │   ├── messageHandler.js     ← Spam filter + keyword auto-responses
│   │   └── memberHandler.js      ← Welcome new members
│   └── utils/
│       ├── tracks.js             ← tracks.json hot-cache loader
│       ├── embeds.js             ← Branded embed builders (utility)
│       ├── digest.js             ← Daily digest logic
│       ├── buttonHandler.js      ← Button interaction router
│       └── selectHandler.js      ← Select menu router
├── tracks.json                   ← Label data: releases, artists, events
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
cd bunte-panther-bot
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
nano .env
```

Fill in all values — see [Environment Variables](#-environment-variables) below.

### 3. Enable Privileged Intents

In [discord.com/developers/applications](https://discord.com/developers/applications):
- Select your app → **Bot**
- Enable ✅ **SERVER MEMBERS INTENT**
- Enable ✅ **MESSAGE CONTENT INTENT**

### 4. Register slash commands (once)

```bash
npm run deploy
```

### 5. Start the bot

```bash
npm start
# or with live reload during development:
npm run dev
```

---

## 🖥️ Deploy on Plesk VPS (Production)

### Install Node.js if not present

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs
```

### Upload project & install

```bash
cd /var/www/vhosts/yourdomain/bunte-panther-bot
npm install
cp .env.example .env
nano .env          # fill in token + channel IDs
npm run deploy     # register slash commands once
```

### Run with PM2 (persistent, auto-restart)

```bash
npm install -g pm2

# Main bot
pm2 start src/index.js --name bunte-panther-bot

# Optional: LabelManager OS webhook bridge
pm2 start src/webhookServer.js --name bp-webhook-bridge

pm2 save
pm2 startup        # auto-start on server reboot
```

### PM2 commands

```bash
pm2 list                        # show all processes
pm2 logs bunte-panther-bot      # live log stream
pm2 restart bunte-panther-bot   # restart after file changes
pm2 stop bunte-panther-bot      # stop
pm2 delete bp-webhook-bridge    # remove process
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# ── Required ──────────────────────────────────────────────────────────────────
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=1124383589530878056
GUILD_ID=771413240126636063

# ── Data source ───────────────────────────────────────────────────────────────
# Path to tracks.json — defaults to ./tracks.json if not set
LABELMANAGER_JSON_PATH=./tracks.json

# ── Channel IDs ───────────────────────────────────────────────────────────────
# Right-click any channel in Discord → Copy ID (requires Developer Mode)
CHANNEL_RELEASES=
CHANNEL_DEMOS_INBOX=
CHANNEL_ANNOUNCEMENTS=
CHANNEL_INTERNAL_WEBHOOKS=
CHANNEL_AR_FEED=

# ── Webhook bridge (optional) ─────────────────────────────────────────────────
WEBHOOK_PORT=3001
# Set this to validate incoming LabelManager OS webhook signatures
WEBHOOK_SECRET=
```

---

## 🎛️ All Slash Commands

| Command | Description | Permission |
|---|---|---|
| `/ping` | Bot latency check | Everyone |
| `/help` | All commands overview | Everyone |
| `/support` | Website, demo link, contact | Everyone |
| `/releases latest` | 3 most recent releases | Everyone |
| `/releases upcoming` | Upcoming releases | Everyone |
| `/releases all` | Full catalog list | Everyone |
| `/releases info <catalog>` | Detailed release (autocomplete) | Everyone |
| `/artist list` | Full roster | Everyone |
| `/artist info <name>` | Artist profile + discography (autocomplete) | Everyone |
| `/events upcoming` | Upcoming gigs & events | Everyone |
| `/label about` | About Bunte Panther | Everyone |
| `/label demos` | How to submit demos | Everyone |
| `/label genres` | Label genre focus | Everyone |
| `/label contact` | Contact & links | Everyone |
| `/knowledge ar` | What is A&R? | Everyone |
| `/knowledge techno_history` | History of Techno | Everyone |
| `/knowledge house_history` | History of House Music | Everyone |
| `/knowledge distribution` | Music distribution explained | Everyone |
| `/knowledge vinyl` | Vinyl pressing guide | Everyone |
| `/knowledge isrc` | ISRC, UPC & metadata | Everyone |
| `/quiz` | 5-question randomized quiz | Everyone |
| `/soundboard` | 15-button techno meme board | Everyone |
| `/sync` | Hot-reload tracks.json | ManageGuild |
| `/admin digest` | Trigger daily digest now | Administrator |
| `/admin announce <msg>` | Post to announcements channel | Administrator |
| `/admin status` | Bot uptime & ping | Administrator |

---

## 📊 tracks.json Schema

This file is the single source of truth for all label data. Update it from LabelManager OS exports and run `/sync` — no restart needed.

```json
{
  "label": "Bunte Panther",
  "updated": "YYYY-MM-DD",
  "releases": [
    {
      "id": "BP-001",
      "title": "Track Title",
      "artist": "Artist Name",
      "feat": null,
      "genre": "Deep House",
      "bpm": 124,
      "key": "Fm",
      "release_date": "2026-01-15",
      "status": "released",
      "isrc": "DE-Z02-26-00001",
      "catalog_nr": "BP001",
      "cover_url": "https://...",
      "preview_url": "https://...",
      "beatport_url": "https://...",
      "spotify_url": "https://...",
      "soundcloud_url": "https://...",
      "description": "Short description of the release.",
      "tags": ["deep house", "berlin"]
    }
  ],
  "artists": [
    {
      "id": "A-001",
      "name": "Artist Name",
      "genres": ["Deep House"],
      "location": "Berlin",
      "bio": "Short bio.",
      "soundcloud": "https://soundcloud.com/...",
      "instagram": "https://instagram.com/..."
    }
  ],
  "upcoming_events": [
    {
      "id": "E-001",
      "title": "Event Name",
      "date": "2026-06-07",
      "venue": "Tresor",
      "city": "Berlin",
      "artists": ["Artist Name"],
      "tickets_url": "https://...",
      "description": "Short description."
    }
  ]
}
```

**Workflow:** LabelManager OS → Export JSON → replace `tracks.json` → `/sync` in Discord ✅

---

## 🔔 LabelManager OS Webhook Bridge

The optional `webhookServer.js` runs as a separate Express process alongside the main bot. It receives HTTP POST events from LabelManager OS and routes them to the correct Discord channel.

### Start the bridge

```bash
pm2 start src/webhookServer.js --name bp-webhook-bridge
```

### Configure LabelManager OS

In LabelManager OS → **Integrations → Webhooks**, set the webhook URL to:

```
http://your-server-ip:3001/webhook/labelmanager
```

### Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Returns bot status, uptime, guild count |
| `POST` | `/webhook/labelmanager` | Receives LabelManager OS events |

### Supported events & channel routing

| Event | Env var | Icon |
|---|---|---|
| `demo.submitted` | `CHANNEL_DEMOS_INBOX` | 🎛️ |
| `demo.shortlisted` | `CHANNEL_AR_FEED` | ⭐ |
| `demo.declined` | `CHANNEL_AR_FEED` | ❌ |
| `demo.signed` | `CHANNEL_AR_FEED` | ✍️ |
| `release.created` | `CHANNEL_RELEASES` | 📀 |
| `release.updated` | `CHANNEL_RELEASES` | 🔄 |
| `release.published` | `CHANNEL_ANNOUNCEMENTS` | 🎉 |
| `payout.created` | `CHANNEL_INTERNAL_WEBHOOKS` | 💸 |
| `contract.signed` | `CHANNEL_INTERNAL_WEBHOOKS` | ✍️ |
| `event.confirmed` | `CHANNEL_ANNOUNCEMENTS` | 📅 |
| `task.due` | `CHANNEL_AR_FEED` | ⏰ |
| `integration.error` | `CHANNEL_INTERNAL_WEBHOOKS` | 🔥 |

### Payload format

```json
{
  "event": "demo.submitted",
  "data": {
    "title": "Track Name",
    "artist": "Artist Name",
    "genre": "Deep House",
    "status": "new",
    "message": "New demo submitted via website",
    "url": "https://labelmanager.yourdomain.de/#demos/123",
    "date": "2026-05-11"
  }
}
```

### Optional signature verification

Set `WEBHOOK_SECRET` in `.env`. LabelManager OS must then send the header:

```
x-labelmanager-signature: sha256=<hmac-sha256-of-body>
```

### Test with curl

```bash
# Health check
curl http://localhost:3001/health

# Test event
curl -X POST http://localhost:3001/webhook/labelmanager \
  -H "Content-Type: application/json" \
  -d '{"event":"demo.submitted","data":{"artist":"Test Artist","title":"My Demo","message":"New demo arrived!","genre":"Techno"}}'
```

---

## 🛡️ Spam Protection

The bot automatically monitors all messages and:

- Deletes messages with Discord invite links (non-server), "free nitro" scams, and Telegram/WhatsApp group links
- Issues a **warning embed** on 1st and 2nd offense
- On **3rd offense**: applies a **10-minute Discord timeout** via native API
- Warn counter resets after timeout is served

---

## 👋 Welcome System

When a new member joins the server, the bot posts a branded welcome message in the configured `CHANNEL_ANNOUNCEMENTS` channel (or the server's default system channel as fallback).

---

## 📢 Daily Digest

A cron job runs every day at **10:00 CET** and posts to `CHANNEL_ANNOUNCEMENTS` if:

- Any release is scheduled within the next **7 days**
- Any event is scheduled within the next **30 days**

Trigger manually anytime with `/admin digest`.

---

## 🔧 Server Role Setup

Recommended role hierarchy for bot permissions to work correctly:

| Role | Level | Key Permissions |
|---|---|---|
| `Labelowner` | 1 (top) | Administrator |
| `Staff / A&R` | 2 | ManageGuild, ManageChannels |
| `artist` | 3 | SendMessages, ReadHistory |
| `dj` | 4 | SendMessages, ReadHistory |
| `supporter` | 5 | SendMessages, ReadHistory |
| `bot` | 6 | SendMessages, EmbedLinks, ReadHistory — **no Admin** |

The `bot` role should have only the minimum permissions it needs per channel. Never grant Administrator to the bot role.

---

## 🗺️ Recommended Discord Channel → ENV Mapping

| Discord Channel | `.env` variable |
|---|---|
| `#announcements` | `CHANNEL_ANNOUNCEMENTS` |
| `#demos-inbox` | `CHANNEL_DEMOS_INBOX` |
| `#release-chat` | `CHANNEL_RELEASES` |
| `#a-and-r-feed` | `CHANNEL_AR_FEED` |
| `#internal-webhooks` | `CHANNEL_INTERNAL_WEBHOOKS` |

---

## 📦 Dependencies

```json
{
  "discord.js": "^14.16.3",
  "dotenv":     "^16.4.7",
  "node-cron":  "^3.0.3",
  "express":    "^4.x"
}
```

Install: `npm install`

---

## 📄 License

MIT — do whatever you want with it. 🐆