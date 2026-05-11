const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const SOUNDS = [
  { id: 'acid',     label: '🎛️ ACID!',       response: '🎛️ **TB-303 INTENSIFIES** — squeeeeelch 🐍' },
  { id: 'drop',     label: '💣 DROP!',        response: '💣 **BASS DROP IN 3... 2... 1...** 🔊💥' },
  { id: 'amen',     label: '🥁 AMEN BREAK',   response: '🥁 **amen amen amen amen** — the break never dies' },
  { id: '909',      label: '🤖 TR-909',       response: '🤖 Roland TR-909 kick at 128 BPM — BOOM BOOM BOOM BOOM' },
  { id: '808',      label: '🔊 TR-808',       response: '🔊 Roland TR-808 boom — that sub just rattled the walls 🏚️' },
  { id: 'loop',     label: '🔄 LOOP',         response: '🔄 **looping for 20 minutes and no one noticed**' },
  { id: 'vinyl',    label: '💿 VINYL',        response: '💿 places needle on record — crackle crackle ❤️' },
  { id: 'berghain', label: '🚪 BERGHAIN',     response: '🚪 **You are not on the list.** Come back in 4 hours. — bouncer stare' },
  { id: 'crate',    label: '📦 CRATE DIG',    response: '📦 digs through crates for 3 hours — finds a 1988 Larry Heard white label 😭' },
  { id: 'filter',   label: '🎚️ FILTER SWEEP', response: '🎚️ sweeps filter from 200Hz to 20kHz at exactly the right moment 🙌' },
  { id: 'detroit',  label: '🏭 DETROIT',      response: '🏭 **From the ruins of Detroit, a sound emerged that changed the world.** — Juan Atkins, 1985' },
  { id: 'producer', label: '🎹 PRODUCER',     response: '🎹 opens DAW — stares for 45 min — places one kick — calls it a day' },
  { id: 'clap',     label: '💥 CLAP!',        response: '💥 perfectly timed snare on beat 2 and 4 — the crowd loses it 🙌' },
  { id: 'raver',    label: '🕺 RAVER',        response: '🕺 still dancing at 9am — "one more hour" (said at 4am)' },
  { id: 'bp',       label: '🐆 BUNTE PANTHER',response: '🐆 **BUNTE PANTHER** — Berlin Underground. House. Techno. Always. 🔥' },
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('soundboard')
    .setDescription('🔊 Techno/House/Label Meme Soundboard'),

  async execute(interaction) {
    const rows = [];
    for (let i = 0; i < SOUNDS.length; i += 5) {
      rows.push(
        new ActionRowBuilder().addComponents(
          SOUNDS.slice(i, i + 5).map(s =>
            new ButtonBuilder()
              .setCustomId(`soundboard:${s.id}`)
              .setLabel(s.label)
              .setStyle(ButtonStyle.Secondary)
          )
        )
      );
    }
    return interaction.reply({ content: '🔊 **Bunte Panther Soundboard** — hit a button 🐆', components: rows });
  },

  handleSoundboardButton: async function(interaction, soundId) {
    const sound = SOUNDS.find(s => s.id === soundId);
    if (!sound) return interaction.reply({ content: 'Unknown sound.' });
    return interaction.reply({ content: sound.response });
  }
};