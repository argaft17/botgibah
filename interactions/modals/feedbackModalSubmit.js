const { EmbedBuilder } = require('discord.js');
const { filterMessage } = require('../../utils/filter');
const { checkQuota, checkCooldown, incrementQuota, saveMessageLog, isBlacklisted } = require('../../utils/quota');
const { logToSheets } = require('../../utils/sheets');
const { logToAdminChannel } = require('../../utils/logger');
const { drafts } = require('../../utils/state');
const config = require('../../config/config.json');

// Map kategori ke emoji
const categoryEmoji = {
  kritik: '💡',
  saran: '💬',
  pujian: '🌟',
  apresiasi: '🎉',
};

const categoryColor = {
  kritik: 0xff6b6b,
  saran: 0x74b9ff,
  pujian: 0xffeaa7,
  apresiasi: 0x55efc4,
};

/**
 * Generate unique message ID
 */
function generateMessageId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `MSG-${timestamp}${random}`;
}

module.exports = {
  customId: 'feedback_modal_submit',

  async execute(interaction) {
    const userId = interaction.user.id;
    const userTag = interaction.user.tag;

    const isAdmin = interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID);

    let quota = { max: 2, used: 0, hasQuota: true }; // Default untuk admin
    if (!isAdmin) {
      // Double-check blacklist & quota (safety check)
      if (isBlacklisted(userId)) {
        return interaction.reply({ content: '🚫 Kamu telah diblokir dari sistem ini.', flags: 64 });
      }

      const cooldown = checkCooldown(userId);
      if (cooldown.onCooldown) {
        return interaction.reply({ content: '⏳ Kamu masih dalam cooldown.', flags: 64 });
      }

      quota = checkQuota(userId);
      if (!quota.hasQuota) {
        return interaction.reply({ content: `❌ Quota harianmu sudah habis (${quota.used}/${quota.max}).`, flags: 64 });
      }
    }

    // Ambil nilai dari state draft
    const draft = drafts.get(userId);
    if (!draft || !draft.targetId || !draft.category) {
      return interaction.reply({
        content: '❌ Sesi pengiriman feedback tidak valid atau sudah kedaluwarsa. Silakan ulangi dari awal.',
        flags: 64,
      });
    }

    const targetId = draft.targetId;
    const categoryRaw = draft.category;
    const messageText = interaction.fields.getTextInputValue('message_text').trim();

    // Validasi kategori
    const validCategories = ['kritik', 'saran', 'pujian', 'apresiasi'];
    if (!validCategories.includes(categoryRaw)) {
      return interaction.reply({
        content: `❌ Kategori tidak valid.`,
        flags: 64,
      });
    }

    // Filter pesan
    const filterResult = filterMessage(messageText);
    if (!filterResult.passed) {
      return interaction.reply({ content: filterResult.reason, flags: 64 });
    }

    await interaction.deferReply({ flags: 64 });

    // Cari target user di guild berdasarkan ID
    let targetMember = null;
    try {
      targetMember = await interaction.guild.members.fetch(targetId);
    } catch (err) {
      console.error('[Modal] Gagal fetch member:', err.message);
    }

    if (!targetMember) {
      return interaction.editReply({
        content: `❌ User tidak ditemukan di server ini. Mungkin user tersebut sudah keluar dari server.`,
      });
    }

    // Tidak bisa kirim ke diri sendiri (kecuali admin untuk testing)
    if (!isAdmin && targetMember.id === userId) {
      return interaction.editReply({ content: '❌ Kamu tidak bisa mengirim pesan kepada dirimu sendiri.' });
    }

    // Generate Message ID
    const messageId = generateMessageId();
    const emoji = categoryEmoji[categoryRaw] || '📌';
    const color = categoryColor[categoryRaw] || 0x5865f2;
    const categoryLabel = categoryRaw.charAt(0).toUpperCase() + categoryRaw.slice(1);

    // Buat embed untuk target user
    const targetEmbed = new EmbedBuilder()
      .setTitle('📩 Anonymous Message')
      .setColor(color)
      .setDescription(
        `Kamu menerima pesan anonim!\n\n` +
        `**Kategori:**\n${emoji} ${categoryLabel}\n\n` +
        `**Pesan:**\n> ${messageText}\n\n` +
        `**Message ID:** \`${messageId}\`\n` +
        `_Jika pesan ini melanggar aturan, gunakan \`/report ${messageId}\`_`
      )
      .setFooter({ text: 'Identitas pengirim tidak diketahui oleh penerima.' })
      .setTimestamp();

    // Kirim ke target melalui DM
    let deliveryStatus = 'delivered';
    try {
      await targetMember.send({ embeds: [targetEmbed] });
    } catch (err) {
      // DM mungkin tertutup, coba kirim di channel feedback
      deliveryStatus = 'dm_failed';
      console.warn(`[Modal] DM ke ${targetMember.user.tag} gagal, coba kirim via channel.`);

      const feedbackChannelId = process.env.FEEDBACK_CHANNEL_ID;
      if (feedbackChannelId) {
        try {
          const ch = await interaction.client.channels.fetch(feedbackChannelId);
          if (ch) {
            const mentionEmbed = new EmbedBuilder(targetEmbed.data)
              .setDescription(`<@${targetMember.id}> menerima pesan anonim!\n\n${targetEmbed.data.description}`);
            await ch.send({ content: `<@${targetMember.id}>`, embeds: [mentionEmbed] });
            deliveryStatus = 'delivered_via_channel';
          }
        } catch (e) {
          deliveryStatus = 'failed';
          console.error('[Modal] Gagal kirim via channel juga:', e.message);
        }
      }
    }

    // Increment quota (hanya untuk user biasa)
    if (!isAdmin) {
      incrementQuota(userId);
    }

    // Simpan log ke database
    saveMessageLog({
      messageId,
      senderId: userId,
      senderUsername: userTag,
      targetId: targetMember.id,
      targetUsername: targetMember.user.tag,
      category: categoryLabel,
      message: messageText,
      status: deliveryStatus,
    });

    // Log ke Google Sheets
    const now = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
    await logToSheets({
      timestamp: now,
      senderId: userId,
      senderName: userTag,
      targetId: targetMember.id,
      targetName: targetMember.user.tag,
      category: categoryLabel,
      message: messageText,
      messageId,
      status: deliveryStatus,
    });

    // Log ke admin channel
    await logToAdminChannel(interaction.client, {
      senderId: userId,
      senderUsername: userTag,
      targetId: targetMember.id,
      targetUsername: targetMember.user.tag,
      category: categoryLabel,
      message: messageText,
      messageId,
    });

    // Feedback ke pengirim
    const remainingQuota = isAdmin ? '∞ (Admin)' : `${quota.max - quota.used - (!isAdmin ? 1 : 0)}`;
    const quotaStr = isAdmin ? '∞ (Admin)' : `${remainingQuota}/${quota.max}`;
    const successEmbed = new EmbedBuilder()
      .setTitle('✅ Pesan Berhasil Dikirim!')
      .setColor(0x57f287)
      .setDescription(
        `Pesan anonimu telah ${deliveryStatus === 'failed' ? '⚠️ gagal terkirim' : 'berhasil dikirim'}!\n\n` +
        `**Message ID:** \`${messageId}\`\n` +
        `**Kategori:** ${emoji} ${categoryLabel}\n\n` +
        `Sisa quota hari ini: \`${quotaStr}\``
      )
      .setFooter({ text: 'Identitasmu tetap anonim bagi penerima pesan.' })
      .setTimestamp();

    await interaction.editReply({ embeds: [successEmbed] });

    // Hapus draft
    drafts.delete(userId);
  },
};
