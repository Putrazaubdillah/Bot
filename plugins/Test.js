const { downloadMediaMessage } = require('@whiskeysockets/baileys')

let handler = async (m, naze, { reply }) => {
  if (!m.quoted) return m.reply('⚠️ Balas pesan audio dulu!')
  let quoted = m.quoted

  try {
    // Download media dari pesan yang di-quote
    let media = await downloadMediaMessage(quoted, 'buffer', {}, { reuploadRequest: naze.waUploadToServer })
    
    // Kirim ulang audionya
    await naze.sendMessage(my.ch, { audio: media, mimetype: 'audio/mpeg', ptt: true })
    await m.reply('✅ Audio berhasil dikirim ulang!')
  } catch (err) {
    console.error(err)
    m.reply(`⚠️ Terjadi error: ${err.message}`)
  }
}

handler.command = ['testaudio']
module.exports = handler