const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('🏓 Check bot latency'),

  async execute(interaction) {
    const before = Date.now();
    await interaction.reply({ content: '🏓 Pinging...' });
    return interaction.editReply(`🏓 Pong! Roundtrip: **${Date.now() - before}ms** | WS: **${interaction.client.ws.ping}ms**`);
  }
};