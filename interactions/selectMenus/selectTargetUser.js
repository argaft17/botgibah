const { drafts } = require('../../utils/state');

module.exports = {
  customId: 'select_target_user',

  async execute(interaction) {
    const userId = interaction.user.id;
    const selectedTargetId = interaction.values[0];

    let draft = drafts.get(userId) || { targetId: null, category: null };
    draft.targetId = selectedTargetId;
    drafts.set(userId, draft);

    await interaction.deferUpdate(); // Memperbarui state secara senyap (tanpa memuat ulang pesan)
  },
};
