require('dotenv').config();
const express = require('express');
const crypto  = require('crypto');
const { Client, GatewayIntentBits } = require('discord.js');

const app    = express();
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

app.use(express.json());

const CHANNEL_MAP = {
  'demo.submitted':    'CHANNEL_DEMOS_INBOX',
  'demo.shortlisted':  'CHANNEL_AR_FEED',
  'demo.declined':     'CHANNEL_AR_FEED',
  'demo.signed':       'CHANNEL_AR_FEED',
  'release.created':   'CHANNEL_RELEASES',
  'release.updated':   'CHANNEL_RELEASES',
  'release.published': 'CHANNEL_ANNOUNCEMENTS',
  'payout.created':    'CHANNEL_INTERNAL_WEBHOOKS',
  'contract.signed':   'CHANNEL_INTERNAL_WEBHOOKS',
  'event.confirmed':   'CHANNEL_ANNOUNCEMENTS',
  'task.due':          'CHANNEL_AR_FEED',
  'integration.error': 'CHANNEL_INTERNAL_WEBHOOKS',
};

const EVENT_ICONS = {
  'demo.submitted':    '🎛️',
  'demo.shortlisted':  '⭐',
  'demo.declined':     '❌',
  'demo.signed':       '✍️',
  'release.created':   '📀',
  'release.updated':   '🔄',
  'release.published': '🎉',
  'payout.created':    '💸',
  'contract.signed':   '✍️',
  'event.confirmed':   '📅',
  'task.due':          '⏰',
  'integration.error': '🔥',
};

app.get('/health', (_, res) => {
  res.json({
    status: 'ok',
    bot:    client.user?.tag || 'not ready',
    uptime: Math.floor(process.uptime()),
    guilds: client.guilds?.cache?.size || 0,
  });
});

app.post('/webhook/labelmanager', async (req, res) => {
  const secret = process.env.WEBHOOK_SECRET;
  if (secret) {
    const sig      = req.headers['x-labelmanager-signature'] || '';
    const expected = 'sha256=' + crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(req.body))
      .digest('hex');
    if (sig !== expected) {
      console.warn('⚠️  Webhook signature mismatch — rejected');
      return res.status(401).json({ error: 'Invalid signature' });
    }
  }

  const { event, data } = req.body;
  if (!event || !data) return res.status(400).json({ error: 'Missing event or data' });

  console.log(`🔔 Webhook received: ${event}`, data);

  try {
    await handleLabelManagerEvent(event, data);
    res.status(200).json({ ok: true, event });
  } catch (err) {
    console.error(`❌ Webhook handler error:`, err.message);
    res.status(500).json({ error: err.message });
  }
});

async function handleLabelManagerEvent(event, data) {
  const envKey    = CHANNEL_MAP[event];
  const channelId = envKey ? process.env[envKey] : null;
  if (!channelId) {
    console.warn(`⚠️  No channel configured for: ${event}`);
    return;
  }
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel) {
    console.error(`❌ Channel not found: ${channelId}`);
    return;
  }

  const icon  = EVENT_ICONS[event] || '🔔';
  const lines = [`${icon} **${event.replace('.', ' ').toUpperCase()}**`];

  if (data.message) lines.push(`\n${data.message}`);
  if (data.title)   lines.push(`📌 Title: **${data.title}**`);
  if (data.artist)  lines.push(`🎤 Artist: **${data.artist}**`);
  if (data.status)  lines.push(`📊 Status: \`${data.status}\``);
  if (data.amount)  lines.push(`💰 Amount: ${data.amount}`);
  if (data.date)    lines.push(`📅 Date: ${data.date}`);
  if (data.genre)   lines.push(`🎶 Genre: ${data.genre}`);
  if (data.url)     lines.push(`🔗 ${data.url}`);

  lines.push(`\n_via LabelManager OS • ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}_`);

  await channel.send({ content: lines.join('\n') });
  console.log(`✅ Posted "${event}" → channel ${channelId}`);
}

client.once('clientReady', c => {
  console.log(`🐆 Webhook bridge ready as ${c.user.tag}`);
  const PORT = parseInt(process.env.WEBHOOK_PORT || '3301', 10);
  app.listen(PORT, () => {
    console.log(`🌐 Listening on :${PORT}`);
    console.log(`   POST http://localhost:${PORT}/webhook/labelmanager`);
    console.log(`   GET  http://localhost:${PORT}/health`);
  });
});

client.on('error', err => console.error('❌ Discord client error:', err));
client.login(process.env.DISCORD_TOKEN);