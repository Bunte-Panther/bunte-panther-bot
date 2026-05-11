require('dotenv').config();
const {
  Client, Collection, GatewayIntentBits, Partials,
  ActivityType, MessageFlags
} = require('discord.js');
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

// Load commands
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
  try {
    const cmd = require(path.join(commandsPath, file));
    if (cmd.data && cmd.execute) {
      client.commands.set(cmd.data.name, cmd);
    } else {
      console.warn(`⚠️  Skipping ${file} — missing data or execute`);
    }
  } catch (e) {
    console.error(`❌ Failed to load command ${file}:`, e);
  }
}
console.log(`✅ Loaded commands: ${[...client.commands.keys()].join(', ')}`);

// Load handlers
const handlersPath = path.join(__dirname, 'handlers');
const handlerFiles = fs.readdirSync(handlersPath).filter(f => f.endsWith('.js'));
for (const file of handlerFiles) {
  try {
    require(path.join(handlersPath, file))(client);
  } catch (e) {
    console.error(`❌ Failed to load handler ${file}:`, e);
  }
}

// Slash command interactions
client.on('interactionCreate', async interaction => {
  if (interaction.isChatInputCommand()) {
    console.log(`⚡ Command received: /${interaction.commandName}`);

    const cmd = client.commands.get(interaction.commandName);
    if (!cmd) {
      console.warn(`⚠️  No handler found for /${interaction.commandName}`);
      return interaction.reply({ content: '❌ Unknown command.', flags: MessageFlags.Ephemeral });
    }

    try {
      await cmd.execute(interaction, client);
    } catch (err) {
      console.error(`❌ Error in /${interaction.commandName}:`, err);
      const errMsg = { content: `⚠️ Error: ${err.message}`, flags: MessageFlags.Ephemeral };
      try {
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(errMsg);
        } else {
          await interaction.reply(errMsg);
        }
      } catch (e2) {
        console.error('❌ Failed to send error reply:', e2);
      }
    }
    return;
  }

  if (interaction.isAutocomplete()) {
    const cmd = client.commands.get(interaction.commandName);
    if (cmd?.autocomplete) {
      try { await cmd.autocomplete(interaction); }
      catch (e) { console.error(`❌ Autocomplete error [${interaction.commandName}]:`, e); }
    }
    return;
  }

  if (interaction.isButton()) {
    try {
      const { handleButton } = require('./utils/buttonHandler');
      await handleButton(interaction, client);
    } catch (e) {
      console.error('❌ Button handler error:', e);
    }
    return;
  }

  if (interaction.isStringSelectMenu()) {
    try {
      const { handleSelect } = require('./utils/selectHandler');
      await handleSelect(interaction, client);
    } catch (e) {
      console.error('❌ Select handler error:', e);
    }
    return;
  }
});

// Daily digest cron at 10:00 CET
cron.schedule('0 9 * * *', async () => {
  try {
    const { sendDailyDigest } = require('./utils/digest');
    await sendDailyDigest(client);
  } catch (e) {
    console.error('❌ Digest cron error:', e);
  }
});

client.once('clientReady', () => {
  console.log(`🐆 Bunte Panther Bot ready as ${client.user.tag}`);
  client.user.setActivity('🎵 Bunte Panther', { type: ActivityType.Listening });
});

client.login(process.env.DISCORD_TOKEN);