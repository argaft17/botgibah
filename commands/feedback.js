const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('feedback')
    .setDescription('Tampilkan panel pengiriman pesan anonim di channel ini.'),

  async execute(interaction) {
    // Hanya admin yang bisa menggunakan command ini
    if (!interaction.member.permissions.has('ManageMessages')) {
      return interaction.reply({
        content: '❌ Kamu tidak memiliki izin untuk menggunakan command ini.',
        flags: 64,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle('📩 Pesan Gibah Anonim')
      .setDescription(
        '**Kirim pesan anonim kepada member server lainnya.**\n\n' +
        'Identitasmu **gabakalan keliatan ko** sama penerima pesan 🤫.\n\n' +
        '**Aturan:**\n' +
        '• Maksimal **2 pesan per hari**\n' +
        '• Cooldown **5 menit** antar pesan\n' +
        '• Maksimal **300 karakter** per pesan\n' +
        '• Dilarang menggunakan kata kasar ya gaes, link phising dll, atau mention\n\n' +
        '_Klik tombol di bawah untuk mulai mengirim pesan anonim._    ' +
        'Develop by © Gaft ~'
      )
      .setColor(0x5865f2)
      .setImage('https://c.tenor.com/0lSCbP6zWhYAAAAC/tenor.gif') // opsional, bisa dihapus
      .setFooter({ text: 'Sistem ini menjaga anonimitas namun tetap menyimpan log untuk keamanan.' })
      .setTimestamp();

    const button = new ButtonBuilder()
      .setCustomId('open_feedback_modal')
      .setLabel('📨 Kirim Pesan Anonim')
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder().addComponents(button);

    await interaction.reply({ content: '✅ Panel feedback berhasil dibuat!', flags: 64 });
    await interaction.channel.send({ embeds: [embed], components: [row] });
  },
};
