const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const { getReleases } = require('../utils/tracks');
const { releaseEmbed, infoEmbed, errorEmbed } = require('../utils/embeds');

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
      .addStringOption(o => o.setName('catalog').setDescription('Catalog number (e.g. BP001)').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'latest') {
      const list = getReleases('released').sort((a, b) => b.release_date.localeCompare(a.release_date));
      if (!list.length) return interaction.reply({ embeds: [errorEmbed('No released tracks found.')] });
      const latest = list.slice(0, 3);
      return interaction.reply({ embeds: latest.map(r => releaseEmbed(r)) });
    }

    if (sub === 'upcoming') {
      const list = getReleases('upcoming');
      if (!list.length) return interaction.reply({ embeds: [infoEmbed('📅 Upcoming', 'No upcoming releases at the moment. Stay tuned!')] });
      return interaction.reply({ embeds: list.map(r => releaseEmbed(r)) });
    }

    if (sub === 'all') {
      const all = getReleases();
      if (!all.length) return interaction.reply({ embeds: [errorEmbed('No releases found.')] });
      const desc = all.map(r => 
        `${r.status === 'upcoming' ? '🔜' : '✅'} **${r.catalog_nr}** — ${r.title} by **${r.artist}** \`${r.release_date}\``
      ).join('\n');
      return interaction.reply({ embeds: [infoEmbed('📀 Bunte Panther — All Releases', desc)] });
    }

    if (sub === 'info') {
      const cat = interaction.options.getString('catalog').toUpperCase();
      const r   = getReleases().find(r => r.catalog_nr?.toUpperCase() === cat);
      if (!r) return interaction.reply({ embeds: [errorEmbed(`Release "${cat}" not found.`)], ephemeral: true });
      return interaction.reply({ embeds: [releaseEmbed(r)] });
    }
  },

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused().toLowerCase();
    const choices = getReleases()
      .filter(r => r.catalog_nr?.toLowerCase().includes(focused) || r.title.toLowerCase().includes(focused))
      .slice(0, 25)
      .map(r => ({ name: `${r.catalog_nr} — ${r.title}`, value: r.catalog_nr }));
    await interaction.respond(choices);
  }
};