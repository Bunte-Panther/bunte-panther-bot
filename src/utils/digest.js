const { EmbedBuilder } = require('discord.js');
const { getReleases, getEvents } = require('./tracks');
const { BRAND_COLOR } = require('./embeds');

async function sendDailyDigest(client) {
  const channelId = process.env.CHANNEL_ANNOUNCEMENTS;
  if (!channelId) return;
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel) return;

  const upcoming = getReleases('upcoming');
  const events   = getEvents();
  const today    = new Date().toISOString().split('T')[0];

  // Check for imminent releases (within 7 days)
  const imminent = [...upcoming, ...getReleases('released')]
    .filter(r => {
      const diff = (new Date(r.release_date) - new Date(today)) / 86400000;
      return diff >= 0 && diff <= 7;
    });

  if (!imminent.length && !events.length) return;

  const embed = new EmbedBuilder()
    .setColor(BRAND_COLOR)
    .setTitle('🐆 Bunte Panther — Daily Digest')
    .setTimestamp()
    .setFooter({ text: 'Bunte Panther Label Bot' });

  if (imminent.length) {
    embed.addFields({
      name: '🔥 Releases this week',
      value: imminent.map(r => `• **${r.title}** by ${r.artist} — \`${r.release_date}\``).join('\n')
    });
  }

  const nearEvents = events.filter(e => {
    const diff = (new Date(e.date) - new Date(today)) / 86400000;
    return diff >= 0 && diff <= 30;
  });
  if (nearEvents.length) {
    embed.addFields({
      name: '📅 Upcoming Events (next 30 days)',
      value: nearEvents.map(e => `• **${e.title}** @ ${e.venue}, ${e.city} — \`${e.date}\``).join('\n')
    });
  }

  await channel.send({ embeds: [embed] });
}

module.exports = { sendDailyDigest };