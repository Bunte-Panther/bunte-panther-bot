require('dotenv').config();
const express = require('express');
const crypto  = require('crypto');
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const app    = express();
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

app.use(express.json());

// LabelManager OS webhook receiver
app.post('/webhook/labelmanager', (req, res) => {
  const sig    = req.headers['x-labelmanager-signature'];
  const secret = process.env.WEBHOOK_SECRET;

  if (secret && sig) {
    const expected = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(req.body))
      .digest('hex');
    if (sig !== `sha256=${expected}`) return res.status(401).send('Invalid signature');
  }

  const { event, data } = req.body;
  handleLabelManagerEvent(event, data);
  res.status(200).send('OK');
});

async function handleLabelManagerEvent(event, data) {
  const channelMap = {
    'demo.submitted':     process.env.CHANNEL_DEMOS_INBOX,
    'demo.shortlisted':   process.env.CHANNEL_AR_FEED,
    'release.created':    process.env.CHANNEL_RELEASES,
    'release.published':  process.env.CHANNEL_ANNOUNCEMENTS,
    'payout.created':     process.env.CHANNEL_INTERNAL_WEBHOOKS,
    'contract.signed':    process.env.CHANNEL_INTERNAL_WEBHOOKS,
  };

  const channelId = channelMap[event];
  if (!channelId) return;
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel) return;

  const colors = {
    'demo.submitted':    0xFFD740,
    'demo.shortlisted':  0x00E676,
    'release.published': 0xE040FB,
    'payout.created':    0x00BCD4,
    'contract.signed':   0xFF9800,
  };

  const embed = new EmbedBuilder()
    .setColor(colors[event] || 0xE040FB)
    .setTitle(`🔔 ${event.replace('.', ' ').toUpperCase()}`)
    .setDescription(data?.message || JSON.stringify(data, null, 2).slice(0, 500))
    .setTimestamp()
    .setFooter({ text: 'LabelManager OS → Bunte Panther Bot' });

  if (data?.title)  embed.addFields({ name: 'Title',  value: data.title,  inline: true });
  if (data?.artist) embed.addFields({ name: 'Artist', value: data.artist, inline: true });
  if (data?.status) embed.addFields({ name: 'Status', value: data.status, inline: true });

  await channel.send({ embeds: [embed] });
}

client.once('clientReady', () => {
  console.log(`🐆 Webhook bridge ready. Bot: ${client.user.tag}`);
  app.listen(3001, () => console.log('🌐 Webhook server listening on :3001'));
});

client.login(process.env.DISCORD_TOKEN);