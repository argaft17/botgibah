const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require('discord.js');
const { drafts } = require('../../utils/state');

module.exports = {
  customId: 'open_message_modal',

  async execute(interaction) {
    const userId = interaction.user.id;
    const draft = drafts.get(userId);

    // Pastikan user sudah memilih target dan kategori
    if (!draft || !draft.targetId || !draft.category) {
      return interaction.reply({
        content: '⚠️ Harap pilih **Target User** dan **Kategori** pada menu di atas sebelum menulis pesan!',
        flags: 64,
      });
    }

    // Buka modal untuk mengisi pesan
    const modal = new ModalBuilder()
      .setCustomId('feedback_modal_submit')
      .setTitle('📩 Tulis Pesan Anonim');

    const messageInput = new TextInputBuilder()
      .setCustomId('message_text')
      .setLabel('Pesan (maks 300 karakter)')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('Tulis pesanmu di sini...')
      .setRequired(true)
      .setMaxLength(300);

    modal.addComponents(new ActionRowBuilder().addComponents(messageInput));

    await interaction.showModal(modal);
  },
};
