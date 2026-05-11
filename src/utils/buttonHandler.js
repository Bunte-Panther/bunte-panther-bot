const { getReleases } = require('./tracks');
const { releaseEmbed } = require('./embeds');

async function handleButton(interaction, client) {
  const parts  = interaction.customId.split(':');
  const action = parts[0];

  if (action === 'release_detail') {
    const id = parts[1];
    const r  = getReleases().find(r => r.id === id);
    if (!r) return interaction.reply({ content: 'Release not found.', flags: MessageFlags.Ephemeral });
    return interaction.reply({ embeds: [releaseEmbed(r)], flags: MessageFlags.Ephemeral });
  }

  if (action === 'quiz') {
    const { handleQuizButton } = require('../commands/quiz');
    return handleQuizButton(interaction);
  }

  if (action === 'soundboard') {
    const { handleSoundboardButton } = require('../commands/soundboard');
    return handleSoundboardButton(interaction, parts[1]);
  }

  if (action === 'dismiss') {
    return interaction.message.delete().catch(() => {});
  }
}

module.exports = { handleButton };