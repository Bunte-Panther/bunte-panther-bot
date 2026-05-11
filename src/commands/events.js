const { SlashCommandBuilder } = require('discord.js');
const { getEvents } = require('../utils/tracks');
const { eventEmbed, infoEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('events')
    .setDescription('📅 Bunte Panther Events')
    .addSubcommand(s => s.setName('upcoming').setDescription('Show upcoming events')),

  async execute(interaction) {
    const list = getEvents();
    if (!list.length) {
      return interaction.reply({ embeds: [infoEmbed('📅 Events', 'No upcoming events. Stay tuned!')] });
    }
    return interaction.reply({ embeds: list.map(e => eventEmbed(e)) });
  }
};