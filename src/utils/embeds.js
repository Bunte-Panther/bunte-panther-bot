const { EmbedBuilder } = require('discord.js');

const BRAND_COLOR = 0xE040FB; // Bunte Panther purple
const SUCCESS     = 0x00E676;
const WARNING     = 0xFFD740;
const DANGER      = 0xFF5252;

function releaseEmbed(release) {
  const e = new EmbedBuilder()
    .setColor(release.status === 'upcoming' ? WARNING : BRAND_COLOR)
    .setTitle(`${release.status === 'upcoming' ? '🔜' : '🎵'} ${release.title}`)
    .setDescription(release.description || '')
    .addFields(
      { name: '👤 Artist',  value: release.feat ? `${release.artist} ft. ${release.feat}` : release.artist, inline: true },
      { name: '🎶 Genre',   value: release.genre,  inline: true },
      { name: '📅 Date',    value: release.release_date, inline: true },
      { name: '⚡ BPM',     value: release.bpm   ? `${release.bpm}` : '—', inline: true },
      { name: '🎼 Key',     value: release.key   ? release.key : '—', inline: true },
      { name: '📀 Cat#',    value: release.catalog_nr || '—', inline: true },
    )
    .setFooter({ text: `Bunte Panther • ${release.isrc || 'N/A'}` })
    .setTimestamp();

  if (release.cover_url) e.setThumbnail(release.cover_url);

  const links = [];
  if (release.beatport_url)   links.push(`[Beatport](${release.beatport_url})`);
  if (release.spotify_url)    links.push(`[Spotify](${release.spotify_url})`);
  if (release.soundcloud_url) links.push(`[SoundCloud](${release.soundcloud_url})`);
  if (release.preview_url)    links.push(`[Preview](${release.preview_url})`);
  if (links.length) e.addFields({ name: '🔗 Links', value: links.join(' • ') });
  if (release.tags?.length)   e.addFields({ name: '🏷 Tags', value: release.tags.map(t => `\`${t}\``).join(', ') });

  return e;
}

function artistEmbed(artist) {
  const e = new EmbedBuilder()
    .setColor(BRAND_COLOR)
    .setTitle(`🎤 ${artist.name}`)
    .setDescription(artist.bio || '')
    .addFields(
      { name: '🎶 Genres',   value: artist.genres?.join(', ') || '—', inline: true },
      { name: '📍 Location', value: artist.location || '—',            inline: true },
    )
    .setFooter({ text: 'Bunte Panther Artists' });

  const links = [];
  if (artist.soundcloud) links.push(`[SoundCloud](${artist.soundcloud})`);
  if (artist.instagram)  links.push(`[Instagram](${artist.instagram})`);
  if (links.length) e.addFields({ name: '🔗 Links', value: links.join(' • ') });

  return e;
}

function eventEmbed(event) {
  return new EmbedBuilder()
    .setColor(SUCCESS)
    .setTitle(`📅 ${event.title}`)
    .setDescription(event.description || '')
    .addFields(
      { name: '🗓 Date',   value: event.date,         inline: true },
      { name: '🏛 Venue',  value: event.venue,         inline: true },
      { name: '🌆 City',   value: event.city,          inline: true },
      { name: '🎤 Artists', value: event.artists.join(', ') },
    )
    .addFields({ name: '🎟 Tickets', value: event.tickets_url ? `[Buy Tickets](${event.tickets_url})` : 'TBA' })
    .setFooter({ text: 'Bunte Panther Events' });
}

function errorEmbed(msg) {
  return new EmbedBuilder().setColor(DANGER).setDescription(`❌ ${msg}`);
}

function infoEmbed(title, desc) {
  return new EmbedBuilder().setColor(BRAND_COLOR).setTitle(title).setDescription(desc).setTimestamp();
}

module.exports = { releaseEmbed, artistEmbed, eventEmbed, errorEmbed, infoEmbed, BRAND_COLOR };