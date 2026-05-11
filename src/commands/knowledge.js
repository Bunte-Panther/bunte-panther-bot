const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const KNOWLEDGE = {
  ar: {
    title: '🎛️ A&R — Artist & Repertoire',
    body: `**A&R (Artist & Repertoire)** is the division of a record label responsible for **talent scouting and overseeing artistic development** of recording artists and songwriters.

**Key A&R responsibilities:**
• Discover and sign new artists/demos
• Guide artist development and sound direction
• Oversee recording sessions and production budgets
• Bridge between artist and label management
• Manage demo pipelines and decisions

**A&R pipeline stages:** Submitted → Reviewed → Shortlisted → Signed / Declined`
  },
  distribution: {
    title: '📦 Distribution',
    body: `**Music distribution** gets your music onto stores and streaming platforms.

**Types:**
• **Physical** — vinyl, CD pressing and delivery to shops (e.g. Kompakt, Neuton, Word & Sound)
• **Digital** — DSP delivery (Beatport, Spotify, Apple Music, Bandcamp) via aggregators

**Popular digital distributors:**
• DistroKid, TuneCore, CD Baby (indie-friendly)
• AWAL, Amuse, Stem (label services)
• iMusician (EU-based, good for Berlin labels)

**Key concepts:** UPC (album barcode), ISRC (track ID), metadata quality, delivery window (typically 2-4 weeks before release date).`
  },
  techno_history: {
    title: '🏭 Techno History',
    body: `**Techno** originated in **Detroit, USA** in the early-to-mid 1980s.

**Key pioneers:** Juan Atkins, Derrick May, Kevin Saunderson ("The Belleville Three"), Eddie Fowlkes, Blake Baxter.

**Berlin Techno** emerged post-Wall (1989+). Venues like Tresor (1991), Berghain (2004), and Womb shaped its identity.

**Key Berlin artists/labels:** Berghain/Ostgut Ton, Basic Channel / Chain Reaction (dub techno), Tresor Records, Underground Resistance, Plastikman (Richie Hawtin).

**Sub-genres:** Detroit Techno, Industrial Techno, Dub Techno, Minimal Techno, Hard Techno, Dark Techno, EBM-influenced.`
  },
  house_history: {
    title: '🏠 House History',
    body: `**House music** was born in **Chicago** circa 1983-1984 at The Warehouse and Music Box clubs.

**Founders:** Frankie Knuckles, Larry Heard (Mr. Fingers), Jesse Saunders, Ron Hardy, Larry Levan (NYC/Paradise Garage).

**Key labels:** Trax Records, DJ International Records (Chicago), Def Mix Productions, Strictly Rhythm (NYC).

**Sub-genres:** Deep House, Acid House (TB-303 driven), Chicago House, UK Garage, Tech House, Afro House, Lo-Fi House, Organic House.

**Acid House** came from Larry Heard and DJ Pierre using the **Roland TB-303** in ways it wasn't designed for.`
  },
  vinyl: {
    title: '💿 Vinyl & Pressing',
    body: `**Vinyl pressing** for electronic music:

**Standard formats:** 12" (33⅓ RPM, ~20min/side), 7" (45 RPM, ~5min/side)

**Why 12" for club music:** Louder cutting level, ideal for DJ use.

**Mastering for vinyl:** Requires specific EQ (RIAA curve), cut engineer, no extreme low-frequency stereo content.

**Pressing plants (EU):** GZ Vinyl (CZ), Record Industry (NL), Pallas Group (DE), Deepgrooves (NL), Optimal (DE).

**Lead times:** Typically 12-20 weeks due to high demand. Book early!

**Cut options:** Standard, half-speed mastered (audiophile), 45 RPM 12" (louder, shorter runtime).`
  },
  isrc: {
    title: '🔢 ISRC & Metadata',
    body: `**ISRC (International Standard Recording Code)** uniquely identifies a sound recording.

**Format:** CC-XXX-YY-NNNNN (country, registrant, year, designation)

**UPC/EAN:** Barcode for the release as a whole (album/EP/single).

**Essential metadata for releases:**
• Artist name (exactly as registered)
• Track titles, duration, BPM, key
• Composer, lyricist, publisher (for PRO registration)
• ISRC per track, UPC for release
• Genre, sub-genre, release date, label name

**PROs in Germany:** GEMA (composers/publishers), GVL (performers/labels).`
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
    const info = KNOWLEDGE[sub];
    if (!info) return interaction.reply({ content: 'Topic not found.', ephemeral: true });

    const embed = new EmbedBuilder()
      .setColor(0xE040FB)
      .setTitle(info.title)
      .setDescription(info.body)
      .setFooter({ text: 'Bunte Panther Knowledge Base' })
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  }
};
