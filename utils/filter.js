const config = require('../config/config.json');

const TOXIC_WORDS = config.TOXIC_WORDS || [];

/**
 * Filter pesan dari konten berbahaya
 * @param {string} message
 * @returns {{ passed: boolean, reason: string|null }}
 */
function filterMessage(message) {
  if (!message || message.trim().length === 0) {
    return { passed: false, reason: '❌ Pesan tidak boleh kosong.' };
  }

  if (message.length > config.MAX_MESSAGE_LENGTH) {
    return { passed: false, reason: `❌ Pesan terlalu panjang. Maksimal ${config.MAX_MESSAGE_LENGTH} karakter.` };
  }

  // Cek mention @everyone / @here
  if (/@everyone|@here/.test(message)) {
    return { passed: false, reason: '❌ Pesan tidak boleh mengandung @everyone atau @here.' };
  }

  // Cek mention user Discord
  if (/<@[!&]?\d+>/.test(message)) {
    return { passed: false, reason: '❌ Pesan tidak boleh mengandung mention ke user lain.' };
  }

  // Cek link / URL
  const urlRegex = /(https?:\/\/|www\.)[^\s]+/gi;
  if (urlRegex.test(message)) {
    return { passed: false, reason: '❌ Pesan tidak boleh mengandung link atau URL.' };
  }

  // Cek toxic words
  const lowerMsg = message.toLowerCase();
  for (const word of TOXIC_WORDS) {
    // Word boundary check
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    if (regex.test(lowerMsg)) {
      return { passed: false, reason: '❌ Pesan mengandung kata yang tidak diperbolehkan.' };
    }
  }

  return { passed: true, reason: null };
}

module.exports = { filterMessage };
