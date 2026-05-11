const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { loadTracks, getMeta } = require('../utils/tracks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sync')
    .setDescription('🔄 Reload data from tracks.json (Admin only)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    await interaction.deferReply();
    try {
      const data = loadTracks();
      const meta = getMeta();
      return interaction.editReply(
        `✅ **Sync complete!**\n📀 ${data.releases.length} releases | 🎤 ${data.artists.length} artists | 📅 ${data.upcoming_events.length} events\n🕒 Updated: ${meta.updated || 'unknown'}`
      );
    } catch (e) {
      return interaction.editReply(`❌ Sync failed: ${e.message}`);
    }
  }
};
