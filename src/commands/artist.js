const { SlashCommandBuilder } = require('discord.js');
const { getArtists, getReleases } = require('../utils/tracks');
const { artistEmbed, infoEmbed, errorEmbed } = require('../utils/embeds');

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
      const desc = artists.map(a =>
        `🎤 **${a.name}** — ${a.genres.join(', ')} — ${a.location}`
      ).join('\n');
      return interaction.reply({ embeds: [infoEmbed('🐆 Bunte Panther Roster', desc || 'No artists yet.')] });
    }

    if (sub === 'info') {
      const name = interaction.options.getString('name').toLowerCase();
      const a    = getArtists().find(a => a.name.toLowerCase() === name);
      if (!a) return interaction.reply({ embeds: [errorEmbed(`Artist "${name}" not found.`)], ephemeral: true });

      const releases = getReleases().filter(r =>
        r.artist.toLowerCase() === a.name.toLowerCase() || (r.feat && r.feat.toLowerCase() === a.name.toLowerCase())
      );
      const embed = artistEmbed(a);
      if (releases.length) {
        embed.addFields({
          name: `📀 Releases (${releases.length})`,
          value: releases.map(r => `• ${r.title} \`${r.catalog_nr || r.id}\` — ${r.release_date}`).join('\n')
        });
      }
      return interaction.reply({ embeds: [embed] });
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