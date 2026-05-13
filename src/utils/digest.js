const { getLatestTracks, getMeta } = require('./api');

async function sendDailyDigest(client) {
  const channelId = process.env.CHANNEL_ANNOUNCEMENTS;
  if (!channelId) { console.warn('⚠️  CHANNEL_ANNOUNCEMENTS not set'); return; }

  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel) { console.error(`❌ Digest: channel ${channelId} not found`); return; }

  const meta   = await getMeta();
  const tracks = await getLatestTracks(5);
  if (!tracks.length) { console.log('📢 Digest: no tracks'); return; }

  const SITE_ICONS = { soundcloud: '🔊', deezer: '🎵', spotify: '💚', applemusic: '🍎', beatport: '🎧' };
  const lines = [
    `🐆 **Bunte Panther — Daily Digest**`,
    `📅 ${new Date().toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`,
    ``,
    `🎵 **Latest Tracks** _(${meta.total} total)_`,
    ...tracks.map(t => `${SITE_ICONS[t.site] || '🎶'} **${t.title}** — ${t.artist || '—'}\n   🔗 ${t.url}`),
    ``,
    `_API updated: ${meta.updatedAt ? new Date(meta.updatedAt).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' }) : '—'}_`,
  ];

  await channel.send({ content: lines.join('\n') });
  console.log('✅ Daily digest sent');
}

module.exports = { sendDailyDigest };