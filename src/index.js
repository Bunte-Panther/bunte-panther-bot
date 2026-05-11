require('dotenv').config();
const { Client, Collection, GatewayIntentBits, Partials, ActivityType } = require('discord.js');
const fs   = require('fs');
const path = require('path');
const cron = require('node-cron');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

client.commands = new Collection();

// Load all command files
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
  const cmd = require(path.join(commandsPath, file));
  if (cmd.data && cmd.execute) client.commands.set(cmd.data.name, cmd);
}

// Load event handlers
const handlersPath = path.join(__dirname, 'handlers');
const handlerFiles = fs.readdirSync(handlersPath).filter(f => f.endsWith('.js'));
for (const file of handlerFiles) {
  require(path.join(handlersPath, file))(client);
}

// ─── Slash command interaction routing ────────────────────────────────────────
client.on('interactionCreate', async interaction => {
  if (interaction.isChatInputCommand()) {
    const cmd = client.commands.get(interaction.commandName);
    if (!cmd) return;
    try {
      await cmd.execute(interaction, client);
    } catch (err) {
      console.error(`Command error [${interaction.commandName}]:`, err);
      const msg = { content: '⚠️ Something went wrong. Please try again.', ephemeral: true };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(msg);
      } else {
        await interaction.reply(msg);
      }
    }
  }
  if (interaction.isAutocomplete()) {
    const cmd = client.commands.get(interaction.commandName);
    if (cmd && cmd.autocomplete) await cmd.autocomplete(interaction);
  }
  if (interaction.isButton()) {
    const { handleButton } = require('./utils/buttonHandler');
    await handleButton(interaction, client);
  }
  if (interaction.isStringSelectMenu()) {
    const { handleSelect } = require('./utils/selectHandler');
    await handleSelect(interaction, client);
  }
});

// ─── Cron: daily digest at 10:00 CET ─────────────────────────────────────────
cron.schedule('0 9 * * *', async () => {
  const { sendDailyDigest } = require('./utils/digest');
  await sendDailyDigest(client);
});

// ─── Ready ────────────────────────────────────────────────────────────────────
client.once('ready', () => {
  console.log(`🐆 Bunte Panther Bot ready as ${client.user.tag}`);
  client.user.setActivity('🎵 Bunte Panther', { type: ActivityType.Listening });
});

client.login(process.env.DISCORD_TOKEN);