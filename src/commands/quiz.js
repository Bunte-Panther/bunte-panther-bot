const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const QUESTIONS = [
  { q: 'In which city did Techno originate?', options: ['Berlin','Detroit','Chicago','New York'], correct: 1, fact: 'Techno was born in Detroit by Juan Atkins, Derrick May & Kevin Saunderson.' },
  { q: 'Which club is the birthplace of House music in Chicago?', options: ['Tresor','Berghain','The Warehouse','Paradise Garage'], correct: 2, fact: 'The Warehouse in Chicago gave House music its name.' },
  { q: 'What Roland synth defined Acid House?', options: ['TR-909','TB-303','Juno-106','SH-101'], correct: 1, fact: 'The Roland TB-303 created the iconic acid squelch.' },
  { q: 'In which year did Tresor Berlin open?', options: ['1989','1991','1993','1995'], correct: 1, fact: 'Tresor opened in 1991 in the vaults of the former Wertheim store.' },
  { q: 'Which drum machine is the "heartbeat of House"?', options: ['Linn LM-1','TR-808','TR-909','Oberheim DMX'], correct: 1, fact: 'The Roland TR-808 boom is legendary in House and Hip-Hop.' },
  { q: 'Who are "The Belleville Three"?', options: ['Hawtin/Plastikman/FUSE','Atkins/May/Saunderson','Heard/Hardy/Knuckles','Vaeth/Ellmer/Talla'], correct: 1, fact: 'Juan Atkins, Derrick May, Kevin Saunderson are the founding fathers of Detroit Techno.' },
  { q: 'What does A&R stand for?', options: ['Audio & Recording','Artists & Revenue','Artists & Repertoire','Analytics & Research'], correct: 2, fact: 'A&R = Artists & Repertoire.' },
  { q: 'What does ISRC stand for?', options: ['International Sound Registration Code','International Standard Recording Code','Industry Sound Release Catalog','Independent Song Rights Code'], correct: 1, fact: 'ISRC = International Standard Recording Code, unique ID per track.' },
  { q: 'Typical BPM range for Techno?', options: ['100-115','120-135','128-145','80-100'], correct: 2, fact: 'Techno runs between 128-145 BPM typically.' },
  { q: 'What genres does Bunte Panther focus on?', options: ['Pop & R&B','House & Techno','Drum & Bass','Hip-Hop & Soul'], correct: 1, fact: 'Bunte Panther is a Berlin label rooted in House & Techno.' },
];

const sessions = new Map();

module.exports = {
  data: new SlashCommandBuilder()
    .setName('quiz')
    .setDescription('🎮 Test your Techno & House knowledge!'),

  async execute(interaction) {
    const userId   = interaction.user.id;
    const shuffled = [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 5);
    sessions.set(userId, { questions: shuffled, index: 0, score: 0 });
    await sendQuestion(interaction, userId, false);
  },

  handleQuizButton: async function(interaction) {
    const [, userId, answerStr] = interaction.customId.split(':');
    if (interaction.user.id !== userId)
      return interaction.reply({ content: "This is not your quiz session!" });

    const session = sessions.get(userId);
    if (!session) return interaction.reply({ content: 'No active quiz. Use /quiz to start.' });

    const q       = session.questions[session.index];
    const correct = parseInt(answerStr) === q.correct;
    if (correct) session.score++;
    session.index++;

    const icon = correct ? '✅ Correct!' : '❌ Wrong!';
    const result = `${icon}\n\nRight answer: **${q.options[q.correct]}**\n📖 ${q.fact}\n\nScore: ${session.score}/${session.index}`;

    await interaction.update({ content: result, components: [] });

    if (session.index < session.questions.length) {
      await sendQuestion(interaction, userId, true);
    } else {
      const pct = session.score / session.questions.length;
      const msg = pct === 1 ? '🐆 PERFECT! True techno legend!' :
                  pct >= 0.8 ? '🎛️ Impressive! Strong bassline knowledge.' :
                  pct >= 0.6 ? '🎵 Solid! Keep digging crates.' :
                  '📻 Keep listening. 4/4 always!';
      await interaction.followUp({ content: `🏁 **Quiz Complete!** Score: **${session.score}/${session.questions.length}**\n\n${msg}` });
      sessions.delete(userId);
    }
  }
};

async function sendQuestion(interaction, userId, followUp) {
  const session = sessions.get(userId);
  if (!session) return;
  const q = session.questions[session.index];

  const row = new ActionRowBuilder().addComponents(
    q.options.map((opt, i) =>
      new ButtonBuilder()
        .setCustomId(`quiz:${userId}:${i}`)
        .setLabel(`${['A','B','C','D'][i]}: ${opt}`)
        .setStyle(ButtonStyle.Secondary)
    )
  );

  const content = `🎮 **Question ${session.index + 1}/5**\n\n${q.q}`;
  const payload = { content, components: [row] };
  if (followUp) await interaction.followUp(payload);
  else          await interaction.reply(payload);
}