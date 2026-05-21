const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { checkQuota, checkCooldown } = require('../utils/quota');
const config = require('../config/config.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('quota')
    .setDescription('Lihat sisa quota pesan anonim harianmu.'),

  async execute(interaction) {
    const userId = interaction.user.id;
    const quotaInfo = checkQuota(userId);
    const cooldownInfo = checkCooldown(userId);

    const remaining = quotaInfo.max - quotaInfo.used;
    const progressBar = buildProgressBar(quotaInfo.used, quotaInfo.max);

    let cooldownText = '✅ Tidak ada cooldown';
    if (cooldownInfo.onCooldown) {
      const mins = Math.ceil(cooldownInfo.remainingMs / 60000);
      const secs = Math.ceil((cooldownInfo.remainingMs % 60000) / 1000);
      cooldownText = `⏳ ${mins > 0 ? `${mins} menit` : ''} ${secs} detik lagi`;
    }

    const embed = new EmbedBuilder()
      .setTitle('📊 Status Quota Kamu')
      .setColor(remaining > 0 ? 0x57f287 : 0xed4245)
      .setDescription(
        `**Quota Harian:** ${progressBar}\n` +
        `Terpakai: \`${quotaInfo.used}/${quotaInfo.max}\` pesan\n` +
        `Tersisa: \`${remaining}\` pesan\n\n` +
        `**Cooldown:** ${cooldownText}\n\n` +
        `_Quota direset setiap hari pukul 00:00 WIB_`
      )
      .setFooter({ text: `Cooldown antar pesan: ${config.COOLDOWN_MINUTES} menit` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};

function buildProgressBar(used, max) {
  const filled = '🟦';
  const empty = '⬜';
  let bar = '';
  for (let i = 0; i < max; i++) {
    bar += i < used ? filled : empty;
  }
  return bar;
}
