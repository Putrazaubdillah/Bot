const handler = async (m, naze, { isRegis }) => {
await naze.sendContact(m.chat, [global.owner], global.namaOwner, "Developer Bot", m)
await m.reply(`Hai kak *${m.pushName}*, ini adalah kontak pembuat ku ✨`)
}

handler.command = ["owner", "own"]
module.exports = handler