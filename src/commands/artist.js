const { SlashCommandBuilder } = require('discord.js');
const { getArtists, getReleases } = require('../utils/tracks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('artist')
    .setDescription('🎤 Bunte Panther Artists')
    .addSubcommand(s => s.setName('list').setDescription('Show all artists on the roster'))
    .addSubcommand(s => s
      .setName('info')
      .setDescription('Artist profile')
      .addStringOption(o => o.setName('name').setDescription('Artist name').setRequired(true).setAutocomplete(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'list') {
      const artists = getArtists();
      if (!artists.length) return interaction.reply({ content: '🎤 No artists on roster yet.' });
      const lines = artists.map(a => `🎤 **${a.name}** — ${a.genres.join(', ')} — ${a.location}`);
      return interaction.reply({ content: `🎤 **Bunte Panther Roster**\n\n${lines.join('\n')}` });
    }

    if (sub === 'info') {
      const name = interaction.options.getString('name').toLowerCase();
      const a    = getArtists().find(a => a.name.toLowerCase() === name);
      if (!a) return interaction.reply({ content: `❌ Artist "${name}" not found.` });

      const releases = getReleases().filter(r =>
        r.artist.toLowerCase() === a.name.toLowerCase() ||
        (r.feat && r.feat.toLowerCase() === a.name.toLowerCase())
      );

      const lines = [
        `🎤 **${a.name}**`,
        `📍 ${a.location} | 🎶 ${a.genres.join(', ')}`,
        a.bio ? `\n${a.bio}` : null,
        a.soundcloud ? `[SoundCloud](${a.soundcloud})` : null,
        a.instagram  ? `[Instagram](${a.instagram})`  : null,
      ].filter(Boolean);

      if (releases.length) {
        lines.push(`\n📀 **Releases:**`);
        releases.forEach(r => lines.push(`• ${r.title} \`${r.catalog_nr || r.id}\` — ${r.release_date}`));
      }

      return interaction.reply({ content: lines.join('\n') });
    }
  },

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused().toLowerCase();
    const choices = getArtists()
      .filter(a => a.name.toLowerCase().includes(focused))
      .slice(0, 25)
      .map(a => ({ name: a.name, value: a.name }));
    await interaction.respond(choices);
  }
};