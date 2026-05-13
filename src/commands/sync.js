const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { syncTracks, getMeta } = require('../utils/api');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sync')
    .setDescription('🔄 Re-fetch latest data from musicollector API')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    await interaction.deferReply();
    try {
      await syncTracks();
      const meta = await getMeta();
      const ts   = meta.updatedAt
        ? new Date(meta.updatedAt).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })
        : 'unknown';
      return interaction.editReply(
        `✅ **Sync complete!**\n📀 ${meta.total} tracks loaded\n🕒 API updated: ${ts}\n🌐 ${meta.apiUrl}`
      );
    } catch (e) {
      return interaction.editReply(`❌ Sync failed: ${e.message}`);
    }
  }
};