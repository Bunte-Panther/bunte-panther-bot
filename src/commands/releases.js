const { SlashCommandBuilder } = require('discord.js');
const { getTracks, getLatestTracks, getTracksByArtist } = require('../utils/api');

const SITE_ICONS = {
  soundcloud: '🔊', deezer: '🎵', spotify: '💚', applemusic: '🍎', beatport: '🎧',
};

function trackLine(t) {
  const icon  = SITE_ICONS[t.site] || '🎶';
  const label = t.label ? ` | ${t.label}` : '';
  const dur   = t.duration && t.duration !== '0:00' ? ` \`${t.duration}\`` : '';
  return `${icon} **${t.title}** — ${t.artist || '—'}${label}${dur}\n   🔗 ${t.url}`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('releases')
    .setDescription('🎵 Bunte Panther Tracks & Releases')
    .addSubcommand(s => s.setName('latest').setDescription('Show latest collected tracks'))
    .addSubcommand(s => s.setName('all').setDescription('List all tracks (first 10)'))
    .addSubcommand(s => s
      .setName('by')
      .setDescription('Tracks by a specific artist')
      .addStringOption(o => o.setName('artist').setDescription('Artist name').setRequired(true))
    )
    .addSubcommand(s => s
      .setName('site')
      .setDescription('Filter tracks by platform')
      .addStringOption(o =>
        o.setName('platform').setDescription('Platform name').setRequired(true)
          .addChoices(
            { name: '🔊 SoundCloud',  value: 'soundcloud'  },
            { name: '🎵 Deezer',      value: 'deezer'      },
            { name: '💚 Spotify',     value: 'spotify'     },
            { name: '🍎 Apple Music', value: 'applemusic'  },
            { name: '🎧 Beatport',    value: 'beatport'    },
          )
      )
    ),

  async execute(interaction) {
    await interaction.deferReply();
    const sub = interaction.options.getSubcommand();

    if (sub === 'latest') {
      const tracks = await getLatestTracks(8);
      if (!tracks.length) return interaction.editReply('🎵 No tracks found.');
      return interaction.editReply(`🎵 **Latest Tracks** _(${tracks.length})_\n\n${tracks.map(trackLine).join('\n\n')}`);
    }

    if (sub === 'all') {
      const tracks = await getTracks();
      if (!tracks.length) return interaction.editReply('🎵 No tracks found.');
      const slice = tracks.slice(0, 10);
      return interaction.editReply(`📀 **All Tracks** _(showing 10 of ${tracks.length})_\n\n${slice.map(trackLine).join('\n\n')}`);
    }

    if (sub === 'by') {
      const name   = interaction.options.getString('artist');
      const tracks = await getTracksByArtist(name);
      if (!tracks.length) return interaction.editReply(`❌ No tracks found for "${name}".`);
      const lines   = tracks.map(trackLine).join('\n\n');
      const preview = lines.length > 1800 ? lines.slice(0, 1800) + '\n…_(more)_' : lines;
      return interaction.editReply(`🎤 **Tracks by ${name}** _(${tracks.length})_\n\n${preview}`);
    }

    if (sub === 'site') {
      const platform = interaction.options.getString('platform');
      const tracks   = await getTracks(platform);
      if (!tracks.length) return interaction.editReply(`❌ No tracks found on ${platform}.`);
      const slice = tracks.slice(0, 10);
      return interaction.editReply(
        `${SITE_ICONS[platform] || '🎶'} **Tracks on ${platform}** _(${slice.length} of ${tracks.length})_\n\n${slice.map(trackLine).join('\n\n')}`
      );
    }
  }
};