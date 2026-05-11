const { EmbedBuilder } = require('discord.js');

// Spam keywords (simplified)
const SPAM_PATTERNS = [
  /discord\.gg\/(?!buntepanther)/i,
  /free\s*nitro/i,
  /click\s*(here|this)/i,
  /\b(telegram|whatsapp)\s*(group|link|channel)\b/i,
];

const WARN_COUNTS = new Map(); // userId => count

const TECHNO_RESPONSES = [
  "🎛️ amen bruder! keep the bassline rollin'",
  "🐆 Bunte Panther hört mit — was geht ab?",
  "🎵 alles im 4/4 takt hier!",
  "🎚️ ich schiebe den filter gerade, kurz warten...",
  "🥁 808 gang weiß bescheid.",
  "🎶 das klingt nach einer guten track-idee!",
];

module.exports = (client) => {
  client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    // ─── Spam detection ────────────────────────────────────────────────────
    const isSpam = SPAM_PATTERNS.some(p => p.test(message.content));
    if (isSpam) {
      const userId = message.author.id;
      const warns  = (WARN_COUNTS.get(userId) || 0) + 1;
      WARN_COUNTS.set(userId, warns);

      await message.delete().catch(() => {});

      if (warns >= 3) {
        // Timeout user for 10 min
        const member = message.guild.members.cache.get(userId);
        if (member) {
          await member.timeout(600_000, 'Repeated spam').catch(() => {});
          await message.channel.send({
            embeds: [new EmbedBuilder()
              .setColor(0xFF5252)
              .setDescription(`🚫 <@${userId}> wurde für 10 Minuten getimed out. Wiederholter Spam.`)
            ]
          }).catch(() => {});
          WARN_COUNTS.delete(userId);
        }
      } else {
        await message.channel.send({
          embeds: [new EmbedBuilder()
            .setColor(0xFFD740)
            .setDescription(`⚠️ <@${userId}> Bitte keine Spam-Links posten! (Verwarnung ${warns}/3)`)
          ],
        }).catch(e => {});
      }
      return;
    }

    // ─── Keyword auto-responses ────────────────────────────────────────────
    const content = message.content.toLowerCase();

    if (content.includes('bunte panther') && !message.mentions.everyone) {
      const reply = TECHNO_RESPONSES[Math.floor(Math.random() * TECHNO_RESPONSES.length)];
      await message.reply(reply).catch(() => {});
      return;
    }

    // ─── Welcome pattern ──────────────────────────────────────────────────
    if (/\b(hallo|hi|hey|yo|moin)\b/i.test(content) && message.channel.name.includes('general')) {
      const greetings = [
        `🐆 Willkommen, <@${message.author.id}>! Schön dass du hier bist. Alles im 4/4 Takt!`,
        `🎵 Yo <@${message.author.id}>! Bunte Panther heißt dich willkommen 🙌`,
        `🎛️ <@${message.author.id}> — the vibe is strong with this one. Willkommen!`,
      ];
      await message.reply(greetings[Math.floor(Math.random() * greetings.length)]).catch(() => {});
    }
  });
};
