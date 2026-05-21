const { EmbedBuilder } = require('discord.js');

/**
 * Kirim log internal ke admin log channel
 */
async function logToAdminChannel(client, { senderId, senderUsername, targetId, targetUsername, category, message, messageId }) {
  const adminChannelId = process.env.ADMIN_LOG_CHANNEL_ID;
  if (!adminChannelId) return;

  try {
    const channel = await client.channels.fetch(adminChannelId);
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setTitle('📋 Internal Admin Log')
      .setColor(0x2b2d31)
      .addFields(
        { name: '🔍 Message ID', value: `\`${messageId}\``, inline: true },
        { name: '📅 Waktu', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true },
        { name: '\u200b', value: '\u200b', inline: false },
        { name: '👤 Pengirim', value: `<@${senderId}> (${senderUsername})`, inline: true },
        { name: '🎯 Target', value: `<@${targetId}> (${targetUsername})`, inline: true },
        { name: '🏷️ Kategori', value: category, inline: true },
        { name: '💬 Pesan', value: `> *[Pesan disamarkan untuk privasi 😋]*` },
      )
      .setFooter({ text: 'Log ini hanya terlihat oleh admin.' })
      .setTimestamp();

    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.error('[Logger] Gagal mengirim log ke admin channel:', err.message);
  }
}

module.exports = { logToAdminChannel };
