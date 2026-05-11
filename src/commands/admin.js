const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { sendDailyDigest } = require('../utils/digest');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('admin')
    .setDescription('🔧 Admin tools')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(s => s.setName('digest').setDescription('Send daily digest now'))
    .addSubcommand(s => s.setName('status').setDescription('Bot status'))
    .addSubcommand(s => s
      .setName('announce')
      .setDescription('Post announcement')
      .addStringOption(o => o.setName('message').setDescription('Text').setRequired(true))
    ),

  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'status') {
      return interaction.reply({
        content: `🐆 **Bot Status**\n⏱ Uptime: ${Math.floor(client.uptime/60000)} min\n📡 Ping: ${client.ws.ping}ms\n📋 Commands: ${client.commands.size}`
      });
    }

    if (sub === 'digest') {
      await interaction.deferReply();
      await sendDailyDigest(client);
      return interaction.editReply('✅ Digest sent!');
    }

    if (sub === 'announce') {
      const msg  = interaction.options.getString('message');
      const chId = process.env.CHANNEL_ANNOUNCEMENTS;
      if (!chId) return interaction.reply({ content: 'CHANNEL_ANNOUNCEMENTS not set in .env' });
      const ch = await client.channels.fetch(chId).catch(() => null);
      if (!ch)  return interaction.reply({ content: 'Channel not found.' });
      await ch.send(`📢 **Bunte Panther Announcement**\n\n${msg}`);
      return interaction.reply({ content: '✅ Announcement posted!' });
    }
  }
};