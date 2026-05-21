const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getLeaderboardStats } = require('../utils/quota');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Tampilkan Top 10 Member yang paling banyak menerima feedback.'),

  async execute(interaction) {
    const stats = getLeaderboardStats();

    if (stats.length === 0) {
      return interaction.reply({
        content: 'Belum ada data feedback yang masuk untuk ditampilkan di leaderboard.',
        flags: 64,
      });
    }

    const top10 = stats.slice(0, 10);
    const embed = new EmbedBuilder()
      .setTitle('🏆 TOP 10 FEEDBACK RECEIVERS')
      .setDescription('Berikut adalah member dengan jumlah penerimaan feedback terbanyak di server ini.')
      .setColor(0xffd700)
      .setTimestamp();

    let description = '';
    const medals = ['🥇', '🥈', '🥉'];

    top10.forEach((user, index) => {
      const medal = index < 3 ? medals[index] : `**${index + 1}.**`;
      
      description += `${medal} <@${user.target_id}> — Total: **${user.total}** Pesan\n`;
      description += `↳ 🌟 \`${user.pujian}\` Pujian | 🎉 \`${user.apresiasi}\` Apresiasi | 💬 \`${user.saran}\` Saran | 💡 \`${user.kritik}\` Kritik\n\n`;
    });

    embed.setDescription(description);

    await interaction.reply({ embeds: [embed] });
  },
};
