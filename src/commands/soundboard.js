const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

// Meme soundboard with text/embed responses (no voice dependency)
const SOUNDS = [
  { id: 'acid', label: '🎛️ ACID!', response: '🎛️ **TB-303 INTENSIFIES** — *squeeeeelch* 🐍', color: 0xFFFF00 },
  { id: 'drop',  label: '💣 DROP!', response: '💣 **BASS DROP IN 3... 2... 1...** 🔊💥', color: 0xFF5252 },
  { id: 'amen',  label: '🥁 AMEN!', response: '🥁 **amen amen amen amen** — the break never dies', color: 0xE040FB },
  { id: '909',   label: '🤖 909!', response: '🤖 *Roland TR-909 kick hits at 128 BPM* — BOOM BOOM BOOM BOOM', color: 0x00E5FF },
  { id: 'loop',  label: '🔄 LOOP', response: '🔄 **it\'s been looping for 20 minutes and no one has noticed**', color: 0x69F0AE },
  { id: 'vinyl', label: '💿 VINYL', response: '💿 *carefully places needle on record* — crackle crackle... ❤️', color: 0xFFD740 },
  { id: 'berghain', label: '🚪 BERGHAIN', response: '🚪 **You are not on the list. Come back in 4 hours.** — *bouncer stare*', color: 0x212121 },
  { id: 'crate', label: '📦 CRATE DIG', response: '📦 *digs through crates for 3 hours* — finds a 1988 Larry Heard white label* 😭', color: 0x8D6E63 },
  { id: 'laforge', label: '🎚️ FILTER', response: '🎚️ *sweeps filter from 200Hz to 20kHz at exactly the right moment* 🙌', color: 0xF48FB1 },
  { id: 'detroit', label: '🏭 DETROIT', response: '🏭 **From the ruins of Detroit, a sound emerged that changed the world.** — Juan Atkins, 1985', color: 0x78909C },
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('soundboard')
    .setDescription('🔊 Techno/House/Label Meme Soundboard'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0xE040FB)
      .setTitle('🔊 Bunte Panther Soundboard')
      .setDescription('Hit a button for some label vibes 🐆')
      .setFooter({ text: 'Bunte Panther Meme Board' });

    // Max 5 buttons per row, max 5 rows (25 buttons)
    const rows = [];
    for (let i = 0; i < SOUNDS.length; i += 5) {
      const chunk = SOUNDS.slice(i, i + 5);
      rows.push(
        new ActionRowBuilder().addComponents(
          chunk.map(s =>
            new ButtonBuilder()
              .setCustomId(`soundboard:${s.id}`)
              .setLabel(s.label)
              .setStyle(ButtonStyle.Secondary)
          )
        )
      );
    }

    return interaction.reply({ embeds: [embed], components: rows });
  },

  // Called from buttonHandler
  handleSoundboardButton: async function(interaction, soundId) {
    const sound = SOUNDS.find(s => s.id === soundId);
    if (!sound) return interaction.reply({ content: '❓ Unknown sound.', ephemeral: true });

    const embed = new EmbedBuilder()
      .setColor(sound.color)
      .setDescription(sound.response)
      .setFooter({ text: `Triggered by ${interaction.user.username}` });

    return interaction.reply({ embeds: [embed] });
  }
};