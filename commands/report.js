const { SlashCommandBuilder } = require('discord.js');
const { getMessageLog } = require('../utils/quota');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('report')
    .setDescription('Laporkan pesan anonim yang melanggar aturan.')
    .addStringOption(option =>
      option.setName('message_id')
        .setDescription('ID pesan anonim yang ingin dilaporkan (contoh: MSG-1044)')
        .setRequired(true)
    ),

  async execute(interaction) {
    const messageId = interaction.options.getString('message_id').toUpperCase();
    const log = getMessageLog(messageId);

    if (!log) {
      return interaction.reply({
        content: `❌ Pesan dengan ID \`${messageId}\` tidak ditemukan.`,
        ephemeral: true,
      });
    }

    // Cek apakah user adalah target pesan
    if (log.target_id !== interaction.user.id && !interaction.member.permissions.has('ManageMessages')) {
      return interaction.reply({
        content: '❌ Kamu hanya dapat melaporkan pesan yang ditujukan kepadamu.',
        ephemeral: true,
      });
    }

    // Kirim konfirmasi report
    await interaction.reply({
      content: `✅ Laporan untuk pesan \`${messageId}\` telah diterima.\n` +
                `Admin akan segera meninjau laporan ini.\n\n` +
                `_Identitas pengirim akan ditampilkan kepada admin untuk keperluan audit._`,
      ephemeral: true,
    });

    // Kirim notif ke admin channel
    const adminChannelId = process.env.ADMIN_LOG_CHANNEL_ID;
    if (adminChannelId) {
      try {
        const channel = await interaction.client.channels.fetch(adminChannelId);
        if (channel) {
          const { EmbedBuilder } = require('discord.js');
          const embed = new EmbedBuilder()
            .setTitle('⚠️ Report Diterima')
            .setColor(0xff4444)
            .addFields(
              { name: '📋 Message ID', value: `\`${messageId}\``, inline: true },
              { name: '🚨 Pelapor', value: `<@${interaction.user.id}> (${interaction.user.tag})`, inline: true },
              { name: '👤 Pengirim Asli', value: `<@${log.sender_id}> (${log.sender_username})`, inline: false },
              { name: '🎯 Target', value: `<@${log.target_id}> (${log.target_username})`, inline: true },
              { name: '🏷️ Kategori', value: log.category, inline: true },
              { name: '💬 Isi Pesan', value: `> ${log.message}` },
              { name: '⏰ Waktu Kirim', value: log.sent_at },
            )
            .setTimestamp();

          await channel.send({ embeds: [embed] });
        }
      } catch (err) {
        console.error('[Report] Gagal kirim ke admin channel:', err.message);
      }
    }
  },
};
