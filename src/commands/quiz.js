const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const QUESTIONS = [
  {
    q: '🏭 In which city did Techno music originate?',
    options: ['Berlin', 'Detroit', 'Chicago', 'New York'],
    correct: 1,
    fact: 'Techno was born in Detroit in the early 1980s by Juan Atkins, Derrick May & Kevin Saunderson.'
  },
  {
    q: '🏠 Which club is considered the birthplace of House music in Chicago?',
    options: ['Tresor', 'Berghain', 'The Warehouse', 'Paradise Garage'],
    correct: 2,
    fact: 'The Warehouse in Chicago, where DJ Frankie Knuckles played, gave House music its name.'
  },
  {
    q: '🎛️ What Roland synth defined Acid House?',
    options: ['Roland TR-909', 'Roland TB-303', 'Roland Juno-106', 'Roland SH-101'],
    correct: 1,
    fact: 'The Roland TB-303 Bass Line, used "wrongly", created the signature squelchy acid sound.'
  },
  {
    q: '📅 In which year did Tresor Berlin open?',
    options: ['1989', '1991', '1993', '1995'],
    correct: 1,
    fact: 'Tresor opened in 1991 in the vaults of the former Wertheim department store in Berlin.'
  },
  {
    q: '🥁 Which drum machine is the "heartbeat of House"?',
    options: ['Linn LM-1', 'Roland TR-808', 'Roland TR-909', 'Oberheim DMX'],
    correct: 1,
    fact: 'The Roland TR-808 is iconic in House, Hip-Hop and many other genres. Its boom is legendary.'
  },
  {
    q: '🎤 Who are known as "The Belleville Three"?',
    options: [
      'Richie Hawtin, Plastikman, F.U.S.E.',
      'Juan Atkins, Derrick May, Kevin Saunderson',
      'Larry Heard, Ron Hardy, Frankie Knuckles',
      'Sven Väth, Rolf Ellmer, Talla 2XLC'
    ],
    correct: 1,
    fact: 'Juan Atkins, Derrick May and Kevin Saunderson from Belleville, Michigan are the founding fathers of Detroit Techno.'
  },
  {
    q: '🏷️ What does A&R stand for in the music industry?',
    options: [
      'Audio & Recording',
      'Artists & Revenue',
      'Artists & Repertoire',
      'Analytics & Research'
    ],
    correct: 2,
    fact: 'A&R = Artists & Repertoire. They scout talent, sign artists, and guide artistic development.'
  },
  {
    q: '💿 What does ISRC stand for?',
    options: [
      'International Sound Registration Code',
      'International Standard Recording Code',
      'Industry Sound Release Catalog',
      'Independent Song Rights Code'
    ],
    correct: 1,
    fact: 'ISRC = International Standard Recording Code. Every track gets a unique ISRC identifier.'
  },
  {
    q: '🎧 What BPM range is typical for Techno?',
    options: ['100–115 BPM', '120–135 BPM', '128–145 BPM', '80–100 BPM'],
    correct: 2,
    fact: 'Techno typically runs between 128–145 BPM. Hard techno can push even higher.'
  },
  {
    q: '🐆 What genres does Bunte Panther focus on?',
    options: [
      'Pop & R&B',
      'House & Techno',
      'Drum & Bass & Jungle',
      'Hip-Hop & Soul'
    ],
    correct: 1,
    fact: 'Bunte Panther is a Berlin-based label rooted in House & Techno underground culture.'
  },
];

const activeSessions = new Map(); // userId => { questionIndex, score, questions }

module.exports = {
  data: new SlashCommandBuilder()
    .setName('quiz')
    .setDescription('🎮 Test your Techno & House knowledge!'),

  async execute(interaction) {
    const userId = interaction.user.id;
    const shuffled = [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 5);

    activeSessions.set(userId, { questions: shuffled, index: 0, score: 0 });
    await sendQuestion(interaction, userId, false);
  },
};

async function sendQuestion(interaction, userId, followUp = true) {
  const session = activeSessions.get(userId);
  if (!session) return;

  const q = session.questions[session.index];
  const embed = new EmbedBuilder()
    .setColor(0xE040FB)
    .setTitle(`🎮 Quiz — Question ${session.index + 1} / ${session.questions.length}`)
    .setDescription(`**${q.q}**`)
    .setFooter({ text: `Score so far: ${session.score} pts` });

  const row = new ActionRowBuilder().addComponents(
    q.options.map((opt, i) =>
      new ButtonBuilder()
        .setCustomId(`quiz:${userId}:${i}`)
        .setLabel(`${['🅐','🅑','🅒','🅓'][i]} ${opt}`)
        .setStyle(ButtonStyle.Secondary)
    )
  );

  const payload = { embeds: [embed], components: [row], ephemeral: false };
  if (followUp) {
    await interaction.followUp(payload);
  } else {
    await interaction.reply(payload);
  }
}

// Export session handler for buttonHandler.js to call
module.exports.handleQuizButton = async function(interaction) {
  const [, userId, answerStr] = interaction.customId.split(':');
  if (interaction.user.id !== userId) {
    return interaction.reply({ content: "❌ This isn't your quiz session!", ephemeral: true });
  }

  const session = activeSessions.get(userId);
  if (!session) return interaction.reply({ content: '❌ No active quiz session.', ephemeral: true });

  const q = session.questions[session.index];
  const answer = parseInt(answerStr);
  const correct = answer === q.correct;

  if (correct) session.score += 1;
  session.index += 1;

  const resultEmbed = new EmbedBuilder()
    .setColor(correct ? 0x00E676 : 0xFF5252)
    .setTitle(correct ? '✅ Correct!' : '❌ Wrong!')
    .setDescription(`**${q.options[q.correct]}** is the right answer.\n\n📖 *${q.fact}*`)
    .setFooter({ text: `Score: ${session.score} / ${session.index}` });

  await interaction.update({ embeds: [resultEmbed], components: [] });

  if (session.index < session.questions.length) {
    await sendQuestion(interaction, userId, true);
  } else {
    const finalEmbed = new EmbedBuilder()
      .setColor(0xE040FB)
      .setTitle('🏁 Quiz Complete!')
      .setDescription(`You scored **${session.score} / ${session.questions.length}** 🎯\n\n${scoreMessage(session.score, session.questions.length)}`)
      .setFooter({ text: 'Bunte Panther Quiz — use /quiz to play again' });
    await interaction.followUp({ embeds: [finalEmbed] });
    activeSessions.delete(userId);
  }
};

function scoreMessage(score, total) {
  const pct = score / total;
  if (pct === 1)    return '🐆 PERFECT! You are a true techno legend!';
  if (pct >= 0.8)   return '🎛️ Impressive! The bassline is strong with you.';
  if (pct >= 0.6)   return '🎵 Solid effort! Keep digging those crates.';
  if (pct >= 0.4)   return '🥁 Not bad! Time to study your 303 history.';
  return '📻 Keep listening, the knowledge will come. 4/4 always!';
}