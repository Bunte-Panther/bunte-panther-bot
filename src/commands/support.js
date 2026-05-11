const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('support')
    .setDescription('❓ Get help, links and contact info'),

  async execute(interaction) {
    return interaction.reply({
      content: [
        '❓ **Bunte Panther — Support**',
        '',
        '🌐 Website: https://buntepanther.doerd.de',
        '🎛️ Demo submissions: https://buntepanther.doerd.de',
        '📖 Commands: use `/help`',
        '🔄 Data outdated? Admins run `/sync`',
      ].join('\n'),
    });
  }
};