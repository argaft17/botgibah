const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  UserSelectMenuBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { drafts } = require('../../utils/state');
const { checkQuota, checkCooldown, isBlacklisted } = require('../../utils/quota');

module.exports = {
  customId: 'open_feedback_modal',

  async execute(interaction) {
    const userId = interaction.user.id;

    const isAdmin = interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID);

    if (!isAdmin) {
      // Cek blacklist
      if (isBlacklisted(userId)) {
        return interaction.reply({
          content: '🚫 Kamu telah diblokir dari penggunaan sistem feedback ini.',
          flags: 64,
        });
      }

      // Cek cooldown
      const cooldown = checkCooldown(userId);
      if (cooldown.onCooldown) {
        const mins = Math.floor(cooldown.remainingMs / 60000);
        const secs = Math.ceil((cooldown.remainingMs % 60000) / 1000);
        const timeStr = mins > 0 ? `${mins} menit ${secs} detik` : `${secs} detik`;
        return interaction.reply({
          content: `⏳ Tunggu **${timeStr}** lagi sebelum mengirim pesan baru.\n_Gunakan /quota untuk melihat status cooldown-mu._`,
          flags: 64,
        });
      }

      // Cek quota
      const quota = checkQuota(userId);
      if (!quota.hasQuota) {
        return interaction.reply({
          content: `❌ Kamu sudah menggunakan **${quota.used}/${quota.max}** quota hari ini.\nSilakan coba lagi besok. 🌙`,
          flags: 64,
        });
      }
    }

    // Inisialisasi draft kosong
    drafts.set(userId, { targetId: null, category: null });

    const userSelect = new UserSelectMenuBuilder()
      .setCustomId('select_target_user')
      .setPlaceholder('Pilih Target User...');

    const categorySelect = new StringSelectMenuBuilder()
      .setCustomId('select_category')
      .setPlaceholder('Pilih Kategori...')
      .addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel('Kritik')
          .setValue('kritik')
          .setEmoji('💡'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Saran')
          .setValue('saran')
          .setEmoji('💬'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Pujian')
          .setValue('pujian')
          .setEmoji('🌟'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Apresiasi')
          .setValue('apresiasi')
          .setEmoji('🎉')
      );

    const proceedBtn = new ButtonBuilder()
      .setCustomId('open_message_modal')
      .setLabel('Tulis Pesan')
      .setStyle(ButtonStyle.Primary)
      .setEmoji('📝');

    const row1 = new ActionRowBuilder().addComponents(userSelect);
    const row2 = new ActionRowBuilder().addComponents(categorySelect);
    const row3 = new ActionRowBuilder().addComponents(proceedBtn);

    await interaction.reply({
      content: 'Silakan pilih **Target User** dan **Kategori** terlebih dahulu, lalu klik **Tulis Pesan**.',
      components: [row1, row2, row3],
      flags: 64,
    });
  },
};
