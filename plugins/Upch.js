let handler = async (m, naze, { prefix, command, text }) => {
    // Mengecek apakah `text` kosong
    if (!m.quoted) {
        return m.reply(`[❗] Reply audio dengan command /${prefix + command} <text>`);
    }
    try {
        m.react('⏱️');
        m.react('✅');
        let tujuan = text;
await naze.sendMessage(my.ch, {audio: await m.quoted.download(), mimetype: "audio/mpeg", ptt: true, contextInfo: {
isForwarded: true, 
mentionedJid: [m.sender],
businessMessageForwardInfo: { 
businessOwnerJid: "6285624768121@s.whatsapp.net" 
}, 
forwardedNewsletterMessageInfo: {
newsletterName: `${text}`,
newsletterJid: my.ch}
}},{quoted: null})
        m.reply(`D o n e ✔️\n> Audio Berhasil Dikirm Ke Channel dengan WM : ${text}`);
    } catch (err) {
        m.reply('Error: ' + err.message);
        m.react('❌');
    }
};

handler.help = ['upchvn'];
handler.command = ['upchvn'];
handler.tags = ['tools'];
handler.owner = true
module.exports = handler;