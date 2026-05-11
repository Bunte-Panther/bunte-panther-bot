const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { sendDailyDigest } = require('../utils/digest');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('admin')
    .setDescription('🔧 Admin tools (Label Owner only)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(s => s.setName('digest').setDescription('Send the daily digest now'))
    .addSubcommand(s => s.setName('status').setDescription('Bot status overview'))
    .addSubcommand(s => s
      .setName('announce')
      .setDescription('Post an announcement')
      .addStringOption(o => o.setName('message').setDescription('Announcement text').setRequired(true))
    ),

  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'digest') {
      await interaction.deferReply({ ephemeral: true });
      await sendDailyDigest(client);
      return interaction.editReply({ content: '✅ Digest sent!' });
    }

    if (sub === 'status') {
      const embed = new EmbedBuilder()
        .setColor(0xE040FB)
        .setTitle('🐆 Bot Status')
        .addFields(
          { name: '⏱ Uptime',   value: `${Math.floor(client.uptime / 1000 / 60)} minutes`, inline: true },
          { name: '📡 Ping',    value: `${client.ws.ping}ms`, inline: true },
          { name: '🏠 Guilds',  value: `${client.guilds.cache.size}`, inline: true },
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === 'announce') {
      const msg  = interaction.options.getString('message');
      const chId = process.env.CHANNEL_ANNOUNCEMENTS;
      if (!chId) return interaction.reply({ content: '❌ CHANNEL_ANNOUNCEMENTS not set in .env', ephemeral: true });
      const ch = await client.channels.fetch(chId).catch(() => null);
      if (!ch) return interaction.reply({ content: '❌ Channel not found.', ephemeral: true });

      const embed = new EmbedBuilder()
        .setColor(0xE040FB)
        .setTitle('📢 Bunte Panther Announcement')
        .setDescription(msg)
        .setFooter({ text: `Posted by ${interaction.user.username}` })
        .setTimestamp();

      await ch.send({ embeds: [embed] });
      return interaction.reply({ content: '✅ Announcement posted!', ephemeral: true });
    }
  }
};