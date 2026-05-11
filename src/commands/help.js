const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('📖 Show all available bot commands'),

  async execute(interaction) {
    return interaction.reply({
      content: [
        '🐆 **Bunte Panther Bot — Commands**',
        '',
        '🎵 `/tracks`',
        '📅 `/events upcoming`',
        '🎮 `/quiz`',
        '🎮 `/soundboard`',
        '',
        '📚 `**KNOWLEDGE**`',
        '`/knowledge ar`',
        '`/knowledge techno_histor`',
        '`/knowledge house_history`',
        '`/knowledge distribution`',
        '`/knowledge vinyl`',
        '`/knowledge isrc`',
        '',
        '🐆 `**LABEL**`',
        '`/label about`',
        '`/label demos`',
        '`/label genres`',
        '`/label contact`',
        '',
        '📀  `**RELEASES**`',
        '`/releases latest`',
        '`/releases upcoming`',
        '`/releases all`',
        '`/releases info`',
        '',
        '🎤 `**ARTISTS**`',
        '`/artist list`',
        '`/artist info`',
        '',
        '🔧 `**TOOLS**`',
        '`/sync`',
        '`/admin digest`',
        '`/admin announce`',
        '`/admin status`',
        '',
        '❓ `**SUPPORT**`',
        '`/help`',
        '`/ping`',
        '`/support`',
        '',
      ].join('\n'),
    });
  }
};