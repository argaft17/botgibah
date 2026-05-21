const { drafts } = require('../../utils/state');

module.exports = {
  customId: 'select_category',

  async execute(interaction) {
    const userId = interaction.user.id;
    const selectedCategory = interaction.values[0];

    let draft = drafts.get(userId) || { targetId: null, category: null };
    draft.category = selectedCategory;
    drafts.set(userId, draft);

    await interaction.deferUpdate(); // Memperbarui state secara senyap (tanpa memuat ulang pesan)
  },
};
