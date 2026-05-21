require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { initSheetsHeader } = require('./utils/sheets');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,   // Untuk fetch member saat kirim pesan
    GatewayIntentBits.DirectMessages, // Untuk kirim DM ke target
  ],
});

// ─── Load Commands ────────────────────────────────────────────────────────────
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const cmd = require(path.join(commandsPath, file));
  if (cmd.data && cmd.execute) {
    client.commands.set(cmd.data.name, cmd);
    console.log(`[Commands] ✅ Loaded: ${cmd.data.name}`);
  }
}

// ─── Load Button Interactions ─────────────────────────────────────────────────
client.buttons = new Collection();
const buttonsPath = path.join(__dirname, 'interactions', 'buttons');
if (fs.existsSync(buttonsPath)) {
  const buttonFiles = fs.readdirSync(buttonsPath).filter(f => f.endsWith('.js'));
  for (const file of buttonFiles) {
    const btn = require(path.join(buttonsPath, file));
    if (btn.customId && btn.execute) {
      client.buttons.set(btn.customId, btn);
      console.log(`[Buttons] ✅ Loaded: ${btn.customId}`);
    }
  }
}

// ─── Load Modal Interactions ──────────────────────────────────────────────────
client.modals = new Collection();
const modalsPath = path.join(__dirname, 'interactions', 'modals');
if (fs.existsSync(modalsPath)) {
  const modalFiles = fs.readdirSync(modalsPath).filter(f => f.endsWith('.js'));
  for (const file of modalFiles) {
    const modal = require(path.join(modalsPath, file));
    if (modal.customId && modal.execute) {
      client.modals.set(modal.customId, modal);
      console.log(`[Modals] ✅ Loaded: ${modal.customId}`);
    }
  }
}

// ─── Load Select Menu Interactions ────────────────────────────────────────────
client.selectMenus = new Collection();
const selectMenusPath = path.join(__dirname, 'interactions', 'selectMenus');
if (fs.existsSync(selectMenusPath)) {
  const selectMenuFiles = fs.readdirSync(selectMenusPath).filter(f => f.endsWith('.js'));
  for (const file of selectMenuFiles) {
    const selectMenu = require(path.join(selectMenusPath, file));
    if (selectMenu.customId && selectMenu.execute) {
      client.selectMenus.set(selectMenu.customId, selectMenu);
      console.log(`[SelectMenus] ✅ Loaded: ${selectMenu.customId}`);
    }
  }
}

// ─── Event: Ready ─────────────────────────────────────────────────────────────
client.once('clientReady', async (c) => {
  console.log('\n════════════════════════════════════');
  console.log(`  🤖 Bot Online: ${c.user.tag}`);
  console.log(`  📡 Guilds: ${c.guilds.cache.size}`);
  console.log('════════════════════════════════════\n');

  c.user.setPresence({
    activities: [{ name: '📩 Kirim Pesan Anonim', type: 3 }],
    status: 'online',
  });

  // Inisialisasi Google Sheets header
  await initSheetsHeader();
});

// ─── Event: Interaction ───────────────────────────────────────────────────────
client.on('interactionCreate', async (interaction) => {
  try {
    // Slash Commands
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      await command.execute(interaction);
      return;
    }

    // Button Interactions
    if (interaction.isButton()) {
      const button = client.buttons.get(interaction.customId);
      if (!button) return;
      await button.execute(interaction);
      return;
    }

    // Modal Submit
    if (interaction.isModalSubmit()) {
      const modal = client.modals.get(interaction.customId);
      if (!modal) return;
      await modal.execute(interaction);
      return;
    }

    // Select Menus
    if (interaction.isAnySelectMenu()) {
      const selectMenu = client.selectMenus.get(interaction.customId);
      if (!selectMenu) return;
      await selectMenu.execute(interaction);
      return;
    }

  } catch (err) {
    console.error('[Interaction Error]', err);

    const errorMsg = { content: '❌ Terjadi error internal. Silakan coba lagi.', ephemeral: true };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(errorMsg).catch(() => {});
    } else {
      await interaction.reply(errorMsg).catch(() => {});
    }
  }
});

// ─── Error Handler ────────────────────────────────────────────────────────────
client.on('error', (err) => console.error('[Client Error]', err));
process.on('unhandledRejection', (err) => console.error('[Unhandled Rejection]', err));

// ─── Login ────────────────────────────────────────────────────────────────────
client.login(process.env.DISCORD_TOKEN).catch((err) => {
  console.error('❌ Gagal login ke Discord:', err.message);
  process.exit(1);
});
