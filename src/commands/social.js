const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const {
  getLatestPosts, getPostsBySite, getPostsByArtist,
  getSites, getArtists, getMeta, triggerCollect, syncPosts,
} = require('../utils/social');

const SITE_ICONS = {
  instagram: '📸', twitter: '🐦', x: '🐦', facebook: '📘',
  tiktok: '🎵', youtube: '▶️', soundcloud: '🔊',
  mastodon: '🐘', bluesky: '🦋', threads: '🧵',
};
const siteIcon = s => SITE_ICONS[s?.toLowerCase()] || '🌐';

function formatPost(p, i = null) {
  const num    = i !== null ? `**${i + 1}.** ` : '';
  const icon   = siteIcon(p.site);
  const artist = p.artist  ? ` · 🎤 ${p.artist}` : '';
  const label  = p.label   ? ` · 🏷️ ${p.label}`  : '';
  const ts     = p.collectedAt || p.createdAt || p.date;
  const date   = ts ? ` · 🕒 ${new Date(ts).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' })}` : '';

  const lines = [`${num}${icon} **${p.site || '—'}**${artist}${label}${date}`];
  if (p.title)                            lines.push(`📌 **${p.title}**`);
  if (p.content || p.text || p.caption)  lines.push(`> ${(p.content || p.text || p.caption).slice(0, 280).replace(/\n/g, '\n> ')}`);
  if (p.likes !== undefined)             lines.push(`❤️ ${p.likes}  🔁 ${p.shares ?? p.retweets ?? 0}  💬 ${p.comments ?? p.replies ?? 0}`);
  if (p.url)                             lines.push(`🔗 ${p.url}`);
  if (p.image || p.cover || p.thumbnail) lines.push(`🖼️ ${p.image || p.cover || p.thumbnail}`);
  return lines.join('\n');
}

function truncate(text, max = 1900) {
  return text.length > max ? text.slice(0, max) + '\n_…more not shown_' : text;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('social')
    .setDescription('📱 Social media posts from Bunte Panther artists')
    .addSubcommand(s => s.setName('latest').setDescription('Latest social posts')
      .addIntegerOption(o => o.setName('count').setDescription('1–10, default 5').setMinValue(1).setMaxValue(10)))
    .addSubcommand(s => s.setName('site').setDescription('Filter by platform')
      .addStringOption(o => o.setName('platform').setDescription('Platform').setRequired(true)
        .addChoices(
          { name: '📸 Instagram', value: 'instagram' },
          { name: '🐦 X / Twitter', value: 'twitter' },
          { name: '📘 Facebook', value: 'facebook' },
          { name: '🎵 TikTok', value: 'tiktok' },
          { name: '▶️ YouTube', value: 'youtube' },
          { name: '🔊 SoundCloud', value: 'soundcloud' },
          { name: '🦋 Bluesky', value: 'bluesky' },
          { name: '🧵 Threads', value: 'threads' },
          { name: '🐘 Mastodon', value: 'mastodon' },
        ))
      .addIntegerOption(o => o.setName('count').setDescription('1–10, default 5').setMinValue(1).setMaxValue(10)))
    .addSubcommand(s => s.setName('artist').setDescription('Posts by artist')
      .addStringOption(o => o.setName('name').setDescription('Artist name').setRequired(true).setAutocomplete(true))
      .addIntegerOption(o => o.setName('count').setDescription('1–10, default 5').setMinValue(1).setMaxValue(10)))
    .addSubcommand(s => s.setName('stats').setDescription('Total posts, platforms, artists'))
    .addSubcommand(s => s.setName('collect').setDescription('🚀 Trigger new collection run (Admin)')
      .addBooleanOption(o => o.setName('refresh').setDescription('Refresh cache after collecting'))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'collect' && !interaction.member.permissions.has(PermissionFlagsBits.Administrator))
      return interaction.reply({ content: '❌ **Administrator** permission required.' });

    await interaction.deferReply();

    if (sub === 'latest') {
      const posts = await getLatestPosts(interaction.options.getInteger('count') || 5);
      if (!posts.length) return interaction.editReply('📱 No posts found. Try `/social collect` first.');
      return interaction.editReply(truncate(`📱 **Latest ${posts.length} Posts**\n\n${posts.map((p,i) => formatPost(p,i)).join('\n\n─────────────────\n\n')}`));
    }

    if (sub === 'site') {
      const platform = interaction.options.getString('platform');
      const n = interaction.options.getInteger('count') || 5;
      const all = await getPostsBySite(platform);
      if (!all.length) return interaction.editReply(`${siteIcon(platform)} No posts found for **${platform}**.`);
      const slice = all.slice(0, n);
      return interaction.editReply(truncate(`${siteIcon(platform)} **${platform}** — ${slice.length} of ${all.length} posts\n\n${slice.map((p,i) => formatPost(p,i)).join('\n\n─────────────────\n\n')}`));
    }

    if (sub === 'artist') {
      const name = interaction.options.getString('name');
      const n = interaction.options.getInteger('count') || 5;
      const all = await getPostsByArtist(name);
      if (!all.length) return interaction.editReply(`❌ No posts found for **"${name}"**.`);
      const slice = all.slice(0, n);
      return interaction.editReply(truncate(`🎤 **${name}** — ${slice.length} of ${all.length} posts\n\n${slice.map((p,i) => formatPost(p,i)).join('\n\n─────────────────\n\n')}`));
    }

    if (sub === 'stats') {
      const meta = await getMeta();
      const sites = await getSites();
      const artists = await getArtists();
      const latest = await getLatestPosts(1);
      const lastTs = latest[0]?.collectedAt || latest[0]?.createdAt;
      return interaction.editReply([
        `📊 **Social Media Stats**`, ``,
        `📝 Total posts: **${meta.total}**`,
        `🌐 Platforms:   **${sites.length}**  →  ${sites.map(s => `${siteIcon(s)} ${s}`).join('  ·  ') || '—'}`,
        `🎤 Artists:     **${artists.length}**  →  ${artists.slice(0, 5).join(', ')}${artists.length > 5 ? ' …' : ''}`, ``,
        `🕒 Newest post: ${lastTs ? new Date(lastTs).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' }) : '—'}`,
        `🔗 Source: ${meta.apiUrl}`,
      ].join('\n'));
    }

    if (sub === 'collect') {
      await interaction.editReply('🚀 Triggering social media collection run…');
      let msg = '';
      try {
        const r = await triggerCollect();
        msg = r.status >= 200 && r.status < 300
          ? `✅ Triggered _(HTTP ${r.status})_${r.body?.message ? `\n📡 ${r.body.message}` : ''}`
          : `⚠️ HTTP **${r.status}**${r.body?.error ? `\n❌ ${r.body.error}` : ''}`;
      } catch (e) { msg = `❌ Request failed: ${e.message}`; }

      if (interaction.options.getBoolean('refresh') ?? true) {
        try { await syncPosts(); const m = await getMeta(); msg += `\n🔄 Cache refreshed — **${m.total}** posts`; }
        catch (e) { msg += `\n⚠️ Cache refresh failed: ${e.message}`; }
      }
      return interaction.editReply(`🚀 **Social Collect**\n\n${msg}`);
    }
  },

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused().toLowerCase();
    const artists = await getArtists();
    await interaction.respond(artists.filter(a => a.toLowerCase().includes(focused)).slice(0, 25).map(a => ({ name: a, value: a })));
  },
};