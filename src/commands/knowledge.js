const { SlashCommandBuilder } = require('discord.js');

const KB = {
  ar: {
    title: '🎛️ A&R — Artist & Repertoire',
    body: 'A&R (Artist & Repertoire) is the division responsible for talent scouting and artistic development.\n\n**Responsibilities:** Discover & sign artists, guide sound direction, oversee recording budgets, manage demo pipeline.\n\n**Pipeline:** Submitted → Reviewed → Shortlisted → Signed / Declined',
  },
  distribution: {
    title: '📦 Distribution',
    body: 'Music distribution gets your music onto stores and streaming platforms.\n\n**Digital aggregators:** DistroKid, TuneCore, CD Baby, AWAL, iMusician (EU)\n**Physical:** Vinyl/CD via Kompakt, Neuton, Word & Sound\n\n**Key concepts:** UPC (release barcode), ISRC (track ID), delivery window 2–4 weeks before release.',
  },
  techno_history: {
    title: '🏭 Techno History',
    body: 'Techno originated in Detroit, USA in the early 1980s.\n\n**Founders:** Juan Atkins, Derrick May, Kevin Saunderson (The Belleville Three)\n**Berlin scene:** Post-Wall 1989+, Tresor (1991), Berghain (2004)\n**Labels:** Ostgut Ton, Tresor Records, Basic Channel, Underground Resistance\n**Sub-genres:** Detroit Techno, Dub Techno, Minimal, Industrial, Hard Techno',
  },
  house_history: {
    title: '🏠 House History',
    body: 'House music was born in Chicago circa 1983–84 at The Warehouse and Music Box clubs.\n\n**Founders:** Frankie Knuckles, Larry Heard, Ron Hardy, Larry Levan\n**Labels:** Trax Records, DJ International, Strictly Rhythm\n**Sub-genres:** Deep House, Acid House, Chicago House, Tech House, Afro House\n\nAcid House came from the Roland TB-303 used in unintended ways.',
  },
  vinyl: {
    title: '💿 Vinyl & Pressing',
    body: 'Standard formats: 12" (33⅓ RPM) and 7" (45 RPM)\n\n**Pressing plants (EU):** Pallas Group (DE), GZ Vinyl (CZ), Record Industry (NL), Optimal (DE)\n**Lead times:** 12–20 weeks — book early!\n**Mastering tip:** RIAA curve, no extreme stereo bass, use a specialist cut engineer.',
  },
  isrc: {
    title: '🔢 ISRC & Metadata',
    body: 'ISRC = International Standard Recording Code. Unique ID per track.\nFormat: CC-XXX-YY-NNNNN\n\nUPC/EAN = barcode for the full release.\n\n**Essential metadata:** Artist, title, BPM, key, composer, ISRC, UPC, genre, release date, label name.\n\n**German PROs:** GEMA (composers/publishers), GVL (performers/labels)',
  },
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('knowledge')
    .setDescription('📚 Label & Music Industry Knowledge Base')
    .addSubcommand(s => s.setName('ar').setDescription('What is A&R?'))
    .addSubcommand(s => s.setName('distribution').setDescription('Music distribution explained'))
    .addSubcommand(s => s.setName('techno_history').setDescription('History of Techno'))
    .addSubcommand(s => s.setName('house_history').setDescription('History of House Music'))
    .addSubcommand(s => s.setName('vinyl').setDescription('Vinyl pressing guide'))
    .addSubcommand(s => s.setName('isrc').setDescription('ISRC, UPC & metadata')),

  async execute(interaction) {
    const sub  = interaction.options.getSubcommand();
    const info = KB[sub];
    if (!info) return interaction.reply({ content: 'Topic not found.' });
    return interaction.reply({ content: `**${info.title}**\n\n${info.body}` });
  }
};