const { SlashCommandBuilder } = require('discord.js');
const { getArtists, getTracksByArtist } = require('../utils/api');

const SITE_ICONS = {
  soundcloud: '🔊', deezer: '🎵', spotify: '💚', applemusic: '🍎', beatport: '🎧',
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('artist')
    .setDescription('🎤 Bunte Panther Artists')
    .addSubcommand(s => s.setName('list').setDescription('Show all artists'))
    .addSubcommand(s => s
      .setName('info')
      .setDescription('Artist profile + tracks')
      .addStringOption(o =>
        o.setName('name').setDescription('Artist name').setRequired(true).setAutocomplete(true)
      )
    ),

  async execute(interaction) {
    await interaction.deferReply();
    const sub = interaction.options.getSubcommand();

    if (sub === 'list') {
      const artists = await getArtists();
      if (!artists.length) return interaction.editReply('🎤 No artists found.');
      const lines = artists.map(a => {
        const sites  = [...a.sites].map(s => SITE_ICONS[s] || s).join(' ');
        const labels = [...a.labels].filter(Boolean).join(', ');
        return `🎤 **${a.name}** ${sites} — ${a.tracks.length} track${a.tracks.length !== 1 ? 's' : ''}${labels ? ` | ${labels}` : ''}`;
      });
      return interaction.editReply(`🎤 **Roster** _(${artists.length} artists)_\n\n${lines.join('\n')}`);
    }

    if (sub === 'info') {
      const name   = interaction.options.getString('name');
      const tracks = await getTracksByArtist(name);
      if (!tracks.length) return interaction.editReply(`❌ No data found for "${name}".`);

      const sites  = [...new Set(tracks.map(t => t.site).filter(Boolean))];
      const labels = [...new Set(tracks.map(t => t.label).filter(Boolean))];
      const cover  = tracks.find(t => t.cover)?.cover;

      const lines = [
        `🎤 **${name}**`,
        `📀 ${tracks.length} track${tracks.length !== 1 ? 's' : ''} collected`,
        sites.length  ? `🌐 Platforms: ${sites.map(s => `${SITE_ICONS[s] || ''} ${s}`).join(' | ')}` : null,
        labels.length ? `🏷️ Labels: ${labels.join(', ')}` : null,
        cover         ? `🖼️ ${cover}` : null,
        '', '**Tracks:**',
      ].filter(v => v !== null);

      const trackLines = tracks.slice(0, 12).map((t, i) =>
        `${i + 1}. **${t.title}**${t.duration && t.duration !== '0:00' ? ` \`${t.duration}\`` : ''}\n   🔗 ${t.url}`
      );
      if (tracks.length > 12) trackLines.push(`_…and ${tracks.length - 12} more_`);

      const content = lines.join('\n') + '\n' + trackLines.join('\n');
      return interaction.editReply(content.length > 1900 ? content.slice(0, 1900) + '\n…' : content);
    }
  },

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused().toLowerCase();
    const artists = await getArtists();
    await interaction.respond(
      artists.filter(a => a.name.toLowerCase().includes(focused))
        .slice(0, 25)
        .map(a => ({ name: a.name, value: a.name }))
    );
  }
};