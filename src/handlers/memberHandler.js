const { EmbedBuilder } = require('discord.js');

module.exports = (client) => {
  client.on('guildMemberAdd', async (member) => {
    const channelId = process.env.CHANNEL_ANNOUNCEMENTS
      || member.guild.systemChannelId;
    if (!channelId) return;
    const channel = await member.guild.channels.fetch(channelId).catch(() => null);
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setColor(0xE040FB)
      .setTitle('🐆 Neues Mitglied!')
      .setDescription(`Willkommen auf dem Bunte Panther Discord, <@${member.id}>!\n\nSchau in <#${channelId}> für Regeln und Infos. Viel Spaß! 🎵`)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: 'Bunte Panther Records' })
      .setTimestamp();

    await channel.send({ embeds: [embed] }).catch(() => {});
  });
};
