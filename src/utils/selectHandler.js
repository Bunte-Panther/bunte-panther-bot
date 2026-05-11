const { getArtists } = require('./tracks');
const { artistEmbed } = require('./embeds');

async function handleSelect(interaction, client) {
  const [menu] = interaction.customId.split(':');
  if (menu === 'artist_select') {
    const id = interaction.values[0];
    const artists = getArtists();
    const a = artists.find(a => a.id === id);
    if (!a) return interaction.reply({ content: 'Artist not found.', ephemeral: true });
    return interaction.reply({ embeds: [artistEmbed(a)], ephemeral: true });
  }
}

module.exports = { handleSelect };