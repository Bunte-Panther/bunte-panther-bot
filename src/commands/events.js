const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getEvents } = require('../utils/tracks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('events')
    .setDescription('📅 Bunte Panther upcoming events')
    .addSubcommand(s => s.setName('upcoming').setDescription('Show upcoming events')),

  async execute(interaction) {
    const list = getEvents();

    if (!list || !list.length) {
      return interaction.reply({ content: '📅 No upcoming events right now. Stay tuned!' });
    }

    const lines = list.map(e =>
      `📅 **${e.title}** — ${e.venue}, ${e.city} — \`${e.date}\`\n🎤 ${e.artists.join(', ')}${e.tickets_url ? `\n🎟 ${e.tickets_url}` : ''}`
    ).join('\n\n');

    return interaction.reply({ content: `📅 **Upcoming Events**\n\n${lines}` });
  }
};