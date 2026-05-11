const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getReleases } = require('../utils/tracks');

function releaseText(r) {
  const lines = [
    `${r.status === 'upcoming' ? '🔜' : '🎵'} **${r.title}** by **${r.artist}${r.feat ? ` ft. ${r.feat}` : ''}**`,
    `Genre: ${r.genre || '—'} | BPM: ${r.bpm || '—'} | Key: ${r.key || '—'} | Date: ${r.release_date}`,
    r.description ? `> ${r.description}` : null,
  ];
  const links = [];
  if (r.beatport_url)   links.push(`[Beatport](${r.beatport_url})`);
  if (r.spotify_url)    links.push(`[Spotify](${r.spotify_url})`);
  if (r.soundcloud_url) links.push(`[SoundCloud](${r.soundcloud_url})`);
  if (r.preview_url)    links.push(`[Preview](${r.preview_url})`);
  if (links.length)     lines.push(links.join(' • '));
  return lines.filter(Boolean).join('\n');
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('releases')
    .setDescription('🎵 Bunte Panther Releases')
    .addSubcommand(s => s.setName('latest').setDescription('Show latest releases'))
    .addSubcommand(s => s.setName('upcoming').setDescription('Show upcoming releases'))
    .addSubcommand(s => s.setName('all').setDescription('List all releases'))
    .addSubcommand(s => s
      .setName('info')
      .setDescription('Details about a specific release')
      .addStringOption(o => o.setName('catalog').setDescription('Catalog number e.g. BP001').setRequired(true).setAutocomplete(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'latest') {
      const list = getReleases('released').sort((a, b) => b.release_date.localeCompare(a.release_date)).slice(0, 3);
      if (!list.length) return interaction.reply({ content: '🎵 No released tracks found yet.' });
      return interaction.reply({ content: `🎵 **Latest Releases**\n\n${list.map(releaseText).join('\n\n')}` });
    }

    if (sub === 'upcoming') {
      const list = getReleases('upcoming');
      if (!list.length) return interaction.reply({ content: '🔜 No upcoming releases right now. Stay tuned!' });
      return interaction.reply({ content: `🔜 **Upcoming Releases**\n\n${list.map(releaseText).join('\n\n')}` });
    }

    if (sub === 'all') {
      const all = getReleases();
      if (!all.length) return interaction.reply({ content: '📀 No releases found.' });
      const lines = all.map(r => `${r.status === 'upcoming' ? '🔜' : '✅'} **${r.catalog_nr || r.id}** — ${r.title} by ${r.artist} \`${r.release_date}\``);
      return interaction.reply({ content: `📀 **All Releases**\n\n${lines.join('\n')}` });
    }

    if (sub === 'info') {
      const cat = interaction.options.getString('catalog').toUpperCase();
      const r   = getReleases().find(r => (r.catalog_nr || '').toUpperCase() === cat);
      if (!r) return interaction.reply({ content: `❌ Release "${cat}" not found.` });
      return interaction.reply({ content: releaseText(r) });
    }
  },

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused().toLowerCase();
    const choices = getReleases()
      .filter(r => (r.catalog_nr || '').toLowerCase().includes(focused) || r.title.toLowerCase().includes(focused))
      .slice(0, 25)
      .map(r => ({ name: `${r.catalog_nr} — ${r.title}`, value: r.catalog_nr }));
    await interaction.respond(choices);
  }
};