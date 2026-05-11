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
| 🎵 **Releases** | Browse, search, and display label releases from `tracks.json` |
| 🎤 **Artists** | Full roster with profiles, bio, links and discography |
| 📅 **Events** | Upcoming gigs, showcases, and release parties |
| 📚 **Knowledge Base** | A&R, distribution, techno/house history, vinyl, ISRC |
| 🎮 **Quiz** | 5-question randomized Techno/House quiz with scoring |
| 🔊 **Soundboard** | 15 interactive techno/label meme responses |
| 🛡️ **Spam Filter** | Auto-delete spam links + progressive warn/timeout system |
| 👋 **Welcome** | Auto-welcome new members with branded embed |
| 📢 **Daily Digest** | Daily cron at 10:00 CET with imminent releases & events |
| 🔔 **LabelManager OS** | Webhook receiver for demo, release, payout, contract events |
| 🔧 **Admin Tools** | Announce, trigger digest, bot status — admin-only |
| 🔄 **Hot Reload** | `/sync` reloads `tracks.json` without bot restart |

---

## 📁 Project Structure

bunte-panther-bot/
├── src/
│ ├── index.js ← Bot entry point, event routing
│ ├── deploy-commands.js ← Register slash commands to Discord
│ ├── webhookServer.js ← Optional Express bridge for LabelManager OS
│ ├── commands/
│ │ ├── releases.js ← /releases
│ │ ├── artist.js ← /artist
│ │ ├── events.js ← /events
│ │ ├── label.js ← /label
│ │ ├── knowledge.js ← /knowledge
│ │ ├── quiz.js ← /quiz
│ │ ├── soundboard.js ← /soundboard
│ │ ├── sync.js ← /sync
│ │ └── admin.js ← /admin
│ ├── handlers/
│ │ ├── messageHandler.js ← Spam filter, auto-responses
│ │ └── memberHandler.js ← Welcome new members
│ └── utils/
│ ├── tracks.js ← tracks.json loader with hot cache
│ ├── embeds.js ← Branded embed builders
│ ├── digest.js ← Daily digest logic
│ ├── buttonHandler.js ← Button interaction router
│ └── selectHandler.js ← Select menu router
├── tracks.json ← Label data: releases, artists, events
├── package.json
├── .env.example
├── .gitignore
└── README.md

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/gemichelst/bunte-panther-bot.git
cd bunte-panther-bot
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
nano .env
```

Fill in:
- `DISCORD_TOKEN` — from Discord Developer Portal → Bot → Reset Token
- `CLIENT_ID` — `1124383589530878056`
- `GUILD_ID` — `771413240126636063`
- Channel IDs (right-click a channel in Discord → Copy ID — requires Developer Mode on)

### 3. Enable Privileged Intents

In [discord.com/developers/applications](https://discord.com/developers/applications):
- Select your app → **Bot**
- Enable: ✅ **SERVER MEMBERS INTENT**
- Enable: ✅ **MESSAGE CONTENT INTENT**

### 4. Register Slash Commands

```bash
npm run deploy
```

### 5. Start the Bot

```bash
npm start
# or with live reload:
npm run dev
```

---

## 🖥️ Deploy on Plesk VPS (Production)

### Install Node.js (if not present)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs
```

### Upload & Run with PM2

```bash
cd /var/www/vhosts/yourdomain/bunte-panther-bot
npm install
cp .env.example .env && nano .env
npm run deploy          # register slash commands once
npm install -g pm2
pm2 start src/index.js --name bunte-panther-bot
pm2 save
pm2 startup             # auto-start on reboot
```

### Optional: LabelManager OS Webhook Bridge

```bash
pm2 start src/webhookServer.js --name bp-webhook-bridge
# Then point LabelManager → Integrations → Webhook URL to:
# http://your-server-ip:3001/webhook/labelmanager
```

### PM2 Useful Commands

```bash
pm2 logs bunte-panther-bot     # live logs
pm2 restart bunte-panther-bot  # restart
pm2 stop bunte-panther-bot     # stop
pm2 list                       # all processes
```

---

## 🎛️ All Slash Commands

| Command | Description |
|---|---|
| `/releases latest` | 3 most recent released tracks |
| `/releases upcoming` | All upcoming releases |
| `/releases all` | Full catalog list |
| `/releases info <catalog>` | Detailed release card (autocomplete) |
| `/artist list` | Full roster overview |
| `/artist info <name>` | Artist profile + discography (autocomplete) |
| `/events upcoming` | All upcoming gigs & events |
| `/label about` | About Bunte Panther |
| `/label demos` | How to submit demos |
| `/label genres` | Label genre focus |
| `/label contact` | Contact & links |
| `/knowledge ar` | What is A&R? |
| `/knowledge techno_history` | History of Techno |
| `/knowledge house_history` | History of House Music |
| `/knowledge distribution` | Music distribution explained |
| `/knowledge vinyl` | Vinyl pressing guide |
| `/knowledge isrc` | ISRC, UPC & metadata |
| `/quiz` | 5-question randomized quiz game |
| `/soundboard` | 15-button techno meme soundboard |
| `/sync` | Hot-reload tracks.json *(ManageGuild)* |
| `/admin digest` | Trigger daily digest *(Admin)* |
| `/admin announce <msg>` | Post to announcements *(Admin)* |
| `/admin status` | Bot uptime & ping *(Admin)* |

---

## 📊 tracks.json Schema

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
      "description": "...",
      "tags": ["deep house", "berlin"]
    }
  ],
  "artists": [
    {
      "id": "A-001",
      "name": "Artist Name",
      "genres": ["Deep House"],
      "location": "Berlin",
      "bio": "...",
      "soundcloud": "https://...",
      "instagram": "https://..."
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
      "description": "..."
    }
  ]
}
```

> **Tip:** Export data from LabelManager OS as JSON → replace `tracks.json` → run `/sync` in Discord. No restart needed.

---

## 🔔 LabelManager OS Webhook Events

Point LabelManager OS webhook URL to: `http://your-server:3001/webhook/labelmanager`

| Event | Channel env var | Icon |
|---|---|---|
| `demo.submitted` | `CHANNEL_DEMOS_INBOX` | 🎛️ |
| `demo.shortlisted` | `CHANNEL_AR_FEED` | ⭐ |
| `demo.declined` | `CHANNEL_AR_FEED` | ❌ |
| `release.created` | `CHANNEL_RELEASES` | 📀 |
| `release.published` | `CHANNEL_ANNOUNCEMENTS` | 🎉 |
| `payout.created` | `CHANNEL_INTERNAL_WEBHOOKS` | 💸 |
| `contract.signed` | `CHANNEL_INTERNAL_WEBHOOKS` | ✍️ |
| `event.confirmed` | `CHANNEL_ANNOUNCEMENTS` | 📅 |
| `task.due` | `CHANNEL_AR_FEED` | ⏰ |

**Payload format expected from LabelManager OS:**
```json
{
  "event": "demo.submitted",
  "data": {
    "title": "Track Name",
    "artist": "Artist",
    "status": "new",
    "message": "New demo submitted via website",
    "url": "https://labelmanager.yourdomain.de/#demos/123"
  }
}
```

---

## 🛡️ Spam Protection

The bot automatically:
- Deletes messages containing invite links, "free nitro" scams, and Telegram/WhatsApp group links
- Issues progressive warnings (1st, 2nd offense: warning embed in channel)
- On **3rd offense**: 10-minute Discord timeout applied
- Warn counter resets after timeout is served

---

## 🔧 Server Role Setup

Recommended role hierarchy for permissions to work correctly:

1. `Labelowner` — Administrator
2. `Staff / A&R` — ManageGuild
3. `artist`
4. `dj`
5. `supporter`
6. `bot` — specific permissions only, no Admin

---

## 📄 License

MIT — do whatever you want with it. 🐆
