require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if (command.data) {
    commands.push(command.data.toJSON());
    console.log(`✅ Loaded command: ${command.data.name}`);
  }
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`\n🚀 Mendaftarkan ${commands.length} slash command ke Discord...`);

    if (process.env.GUILD_ID) {
      // Deploy ke guild spesifik (lebih cepat untuk testing)
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands }
      );
      console.log(`✅ Slash commands berhasil didaftarkan ke guild: ${process.env.GUILD_ID}`);
    } else {
      // Deploy global
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands }
      );
      console.log('✅ Slash commands berhasil didaftarkan secara global.');
    }
  } catch (err) {
    console.error('❌ Gagal mendaftarkan commands:', err);
  }
})();
