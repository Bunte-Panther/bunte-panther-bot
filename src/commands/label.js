const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const LABEL_KNOWLEDGE = {
  history: `**Bunte Panther** is an independent Berlin-based record label focused on **House & Techno**. Founded with a passion for underground electronic music, it manages artists, releases, bookings, and A&R from a single platform — LabelManager OS.`,
  genres: ['Deep House', 'Techno', 'Acid House', 'Minimal Techno', 'Dub Techno', 'Electro'],
  website: 'https://buntepanther.doerd.de',
  demos: 'Submit demos via the website or ask a team member. All demos are reviewed through LabelManager OS A&R pipeline.',
  contact: 'For bookings, press, and A&R inquiries: visit buntepanther.doerd.de',
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('label')
    .setDescription('🐆 Bunte Panther Label Info')
    .addSubcommand(s => s.setName('about').setDescription('About Bunte Panther'))
    .addSubcommand(s => s.setName('demos').setDescription('How to submit demos'))
    .addSubcommand(s => s.setName('contact').setDescription('Label contact info'))
    .addSubcommand(s => s.setName('genres').setDescription('Label genres & style')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const e   = new EmbedBuilder().setColor(0xE040FB).setFooter({ text: 'Bunte Panther Records' }).setTimestamp();

    if (sub === 'about') {
      e.setTitle('🐆 About Bunte Panther')
        .setDescription(LABEL_KNOWLEDGE.history)
        .addFields({ name: '🌐 Website', value: LABEL_KNOWLEDGE.website });
    }
    if (sub === 'demos') {
      e.setTitle('🎛️ Demo Submissions')
        .setDescription(LABEL_KNOWLEDGE.demos)
        .addFields({ name: '📩 Submit here', value: `[buntepanther.doerd.de](${LABEL_KNOWLEDGE.website})` });
    }
    if (sub === 'contact') {
      e.setTitle('📬 Contact').setDescription(LABEL_KNOWLEDGE.contact)
        .addFields({ name: '🌐 Website', value: `[buntepanther.doerd.de](${LABEL_KNOWLEDGE.website})` });
    }
    if (sub === 'genres') {
      e.setTitle('🎵 Our Genres')
        .setDescription(LABEL_KNOWLEDGE.genres.map(g => `• ${g}`).join('\n'));
    }

    return interaction.reply({ embeds: [e] });
  }
};