const axios = require('axios')
const fs = require('fs')
const { prepareWAMessageMedia } = require('@whiskeysockets/baileys')

async function uploadImage(bufferOrUrl, sock) {
  try {
    let buffer
    if (Buffer.isBuffer(bufferOrUrl)) buffer = bufferOrUrl
    else if (/^https?:\/\//.test(bufferOrUrl)) {
      const res = await axios.get(bufferOrUrl, { responseType: 'arraybuffer' })
      buffer = res.data
    } else if (fs.existsSync(bufferOrUrl)) {
      buffer = fs.readFileSync(bufferOrUrl)
    } else {
      throw new Error("Invalid image source")
    }

    const media = await prepareWAMessageMedia({ image: buffer }, { upload: sock.waUploadToServer })
    return media.imageMessage
  } catch (e) {
    console.error('❌ uploadImage error:', e)
    throw e
  }
}

module.exports = uploadImage