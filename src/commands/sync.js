const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { loadTracks, getMeta } = require('../utils/tracks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sync')
    .setDescription('🔄 Reload data from tracks.json (Admin only)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    try {
      const data = loadTracks(); // forces cache refresh
      const meta = getMeta();
      const embed = new EmbedBuilder()
        .setColor(0x00E676)
        .setTitle('✅ Sync Complete')
        .setDescription(`Loaded **${data.releases.length}** releases, **${data.artists.length}** artists, **${data.upcoming_events.length}** events.`)
        .addFields({ name: '🕒 Data timestamp', value: meta.updated || 'unknown' })
        .setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch (e) {
      await interaction.editReply({ content: `❌ Sync failed: ${e.message}` });
    }
  }
};