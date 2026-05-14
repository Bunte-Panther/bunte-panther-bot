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
        '📱 **Social Media** _(live from socialcollector API)_',
        '`/social latest [count]` — Latest social posts (all platforms)',
        '`/social site <platform>` — Filter by Instagram, X, TikTok, YouTube…',
        '`/social artist <name>` — Posts by a specific artist (autocomplete)',
        '`/social stats` — Total posts, platforms, artists overview',
        '`/social collect` — 🚀 Trigger new collection run _(Admin only)_',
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