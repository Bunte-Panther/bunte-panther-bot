const { SlashCommandBuilder } = require('discord.js');
const { getTracks, getTracksByArtist, getLatestTracks, getArtists, getSites, getMeta } = require('../utils/api');

const SITE_ICONS = {
  soundcloud: '🔊', deezer: '🎵', spotify: '💚', applemusic: '🍎', beatport: '🎧',
};

function trackLine(t, i = null) {
  const icon  = SITE_ICONS[t.site] || '🎶';
  const label = t.label ? ` | _${t.label}_` : '';
  const dur   = t.duration && t.duration !== '0:00' ? ` \`${t.duration}\`` : '';
  const num   = i !== null ? `${i + 1}. ` : '';
  return `${num}${icon} **${t.title}** — ${t.artist || '—'}${label}${dur}\n   🔗 ${t.url}`;
}

function truncate(text, max = 1900) {
  return text.length > max ? text.slice(0, max) + '\n_…more results not shown_' : text;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tracks')
    .setDescription('🎶 Browse all tracks from the musicollector catalog')
    .addSubcommand(s =>
      s.setName('latest')
       .setDescription('Show the latest collected tracks')
       .addIntegerOption(o =>
         o.setName('count').setDescription('How many to show (1–15, default 8)')
          .setMinValue(1).setMaxValue(15)
       )
    )
    .addSubcommand(s =>
      s.setName('search')
       .setDescription('Search tracks by title keyword')
       .addStringOption(o => o.setName('query').setDescription('Search term').setRequired(true))
    )
    .addSubcommand(s =>
      s.setName('by')
       .setDescription('All tracks by a specific artist')
       .addStringOption(o =>
         o.setName('artist').setDescription('Artist name').setRequired(true).setAutocomplete(true)
       )
    )
    .addSubcommand(s =>
      s.setName('platform')
       .setDescription('Browse tracks by streaming platform')
       .addStringOption(o =>
         o.setName('site').setDescription('Choose a platform').setRequired(true)
          .addChoices(
            { name: '🔊 SoundCloud',  value: 'soundcloud'  },
            { name: '🎵 Deezer',      value: 'deezer'      },
            { name: '💚 Spotify',     value: 'spotify'     },
            { name: '🍎 Apple Music', value: 'applemusic'  },
            { name: '🎧 Beatport',    value: 'beatport'    },
          )
       )
       .addIntegerOption(o =>
         o.setName('count').setDescription('How many to show (1–15, default 10)')
          .setMinValue(1).setMaxValue(15)
       )
    )
    .addSubcommand(s =>
      s.setName('stats')
       .setDescription('Catalog stats — totals, platforms, top artists')
    ),

  async execute(interaction) {
    await interaction.deferReply();
    const sub = interaction.options.getSubcommand();

    if (sub === 'latest') {
      const n      = interaction.options.getInteger('count') || 8;
      const tracks = await getLatestTracks(n);
      if (!tracks.length) return interaction.editReply('🎶 No tracks found.');
      return interaction.editReply(truncate(`🎶 **Latest ${tracks.length} Tracks**\n\n${tracks.map((t, i) => trackLine(t, i)).join('\n\n')}`));
    }

    if (sub === 'search') {
      const q      = interaction.options.getString('query').toLowerCase();
      const all    = await getTracks();
      const result = all.filter(t =>
        t.title?.toLowerCase().includes(q) || t.artist?.toLowerCase().includes(q)
      );
      if (!result.length) return interaction.editReply(`🔍 No tracks found matching **"${q}"**.`);
      const lines = result.slice(0, 10).map((t, i) => trackLine(t, i)).join('\n\n');
      return interaction.editReply(truncate(`🔍 **"${q}"** — ${result.length} result${result.length !== 1 ? 's' : ''}\n\n${lines}`));
    }

    if (sub === 'by') {
      const name   = interaction.options.getString('artist');
      const tracks = await getTracksByArtist(name);
      if (!tracks.length) return interaction.editReply(`❌ No tracks found for **"${name}"**.`);
      return interaction.editReply(truncate(`🎤 **${name}** — ${tracks.length} track${tracks.length !== 1 ? 's' : ''}\n\n${tracks.map((t, i) => trackLine(t, i)).join('\n\n')}`));
    }

    if (sub === 'platform') {
      const site   = interaction.options.getString('site');
      const n      = interaction.options.getInteger('count') || 10;
      const tracks = await getTracks(site);
      if (!tracks.length) return interaction.editReply(`❌ No tracks found on **${site}**.`);
      const slice = tracks.slice(0, n);
      return interaction.editReply(truncate(`${SITE_ICONS[site] || '🎶'} **${site}** — ${slice.length} of ${tracks.length}\n\n${slice.map((t, i) => trackLine(t, i)).join('\n\n')}`));
    }

    if (sub === 'stats') {
      const meta    = await getMeta();
      const artists = await getArtists();
      const sites   = await getSites();
      const all     = await getTracks();

      const platformCounts = sites.map(s => {
        const count = all.filter(t => t.site === s).length;
        return `${SITE_ICONS[s] || '🎶'} ${s}: **${count}**`;
      }).join('\n');

      const topArtists = [...artists]
        .sort((a, b) => b.tracks.length - a.tracks.length)
        .slice(0, 5)
        .map((a, i) => `${i + 1}. **${a.name}** — ${a.tracks.length} tracks`)
        .join('\n');

      const ts = meta.updatedAt
        ? new Date(meta.updatedAt).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })
        : '—';

      return interaction.editReply([
        `📊 **Catalog Stats**`,
        ``,
        `📀 Total tracks:  **${meta.total}**`,
        `🎤 Total artists: **${artists.length}**`,
        `🌐 Platforms:     **${sites.length}**`,
        ``,
        `**By Platform:**`,
        platformCounts,
        ``,
        `**Top Artists by Track Count:**`,
        topArtists,
        ``,
        `_Last API update: ${ts}_`,
      ].join('\n'));
    }
  },

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused().toLowerCase();
    const artists = await getArtists();
    await interaction.respond(
      artists
        .filter(a => a.name.toLowerCase().includes(focused))
        .slice(0, 25)
        .map(a => ({ name: `${a.name} (${a.tracks.length} tracks)`, value: a.name }))
    );
  }
};