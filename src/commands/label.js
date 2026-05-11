const { SlashCommandBuilder } = require('discord.js');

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

    const responses = {
      about:   '🐆 **Bunte Panther** is an independent Berlin-based record label focused on underground House & Techno.\n\nManaging artists, releases, bookings and A&R via LabelManager OS.\n\n🌐 https://buntepanther.doerd.de',
      demos:   '🎛️ **Demo Submissions**\n\nSubmit your demos via the website. All demos go through the LabelManager OS A&R pipeline.\n\n📩 https://buntepanther.doerd.de',
      contact: '📬 **Contact Bunte Panther**\n\nFor bookings, press and A&R inquiries visit:\n🌐 https://buntepanther.doerd.de',
      genres:  '🎵 **Bunte Panther Genres**\n\n• Deep House\n• Techno\n• Acid House\n• Minimal Techno\n• Dub Techno\n• Electro',
    };

    return interaction.reply({ content: responses[sub] || 'Unknown subcommand.' });
  }
};
