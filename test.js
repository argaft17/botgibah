require('dotenv').config();
const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

console.log('DISCORD_TOKEN :', token ? 'ADA (panjang: ' + token.length + ')' : 'KOSONG - isi di .env!');
console.log('CLIENT_ID     :', clientId ? 'ADA' : 'KOSONG - isi di .env!');
console.log('GUILD_ID      :', guildId ? 'ADA' : 'KOSONG - isi di .env!');
