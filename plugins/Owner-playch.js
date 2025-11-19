const axios = require('axios');

let handler = async (m, naze, { text, command, prefix, reply }) => {
  if (!text) return m.reply(`Contoh:\n${prefix + command} https://youtube.com/watch?v=xxx\n${prefix + command} mellow vibes`);

  m.reply('🚀 Proses...');

  try {
    let title, author, audioUrl, thumbnail, videoUrl, duration;

    if (/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(text)) {
      const res = await axios.get(`https://fastrestapis.fasturl.cloud/downup/ytmp3?url=${encodeURIComponent(text)}&quality=128kbps&server=auto`);
      const result = res.data?.result;
      if (!result?.media) return m.reply('❌ Gagal ambil audio dari URL.');

      title = result.title;
      author = result.author?.name || 'Unknown';
      thumbnail = result.metadata?.thumbnail;
      duration = result.metadata?.duration;
      videoUrl = result.url;
      audioUrl = result.media;
    } else {
      const search = await axios.get(`https://api.kimkiro.my.id/search/youtube?q=${encodeURIComponent(text)}`);
      const list = search.data.result;
      if (!list?.length) return m.reply('❌ Video tidak ditemukan.');

      const video = list[0];
      const res = await axios.get(`https://fastrestapis.fasturl.cloud/downup/ytmp3?url=${encodeURIComponent(video.link)}&quality=128kbps&server=auto`);
      const result = res.data?.result;
      if (!result?.media) return m.reply('❌ Gagal ambil audio dari hasil pencarian.');

      title = result.title;
      author = result.author?.name || video.channel || 'Unknown';
      thumbnail = result.metadata?.thumbnail || video.imageUrl;
      duration = result.metadata?.duration || video.duration;
      videoUrl = result.url || video.link;
      audioUrl = result.media;
    }

    const channelName = 'Saluran Bot';

    const contextInfo = {
      forwardingScore: 1,
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: my.ch,
        serverMessageId: null,
        newsletterName: channelName
      },
      externalAdReply: {
        title,
        body: author,
        thumbnailUrl: thumbnail || global.thumbmenu,
        mediaType: 1,
        sourceUrl: videoUrl,
        renderLargerThumbnail: false
      }
    };

    const audioRes = await axios.get(audioUrl, { responseType: 'arraybuffer' });
    const audioBuffer = Buffer.from(audioRes.data, 'binary');

    await naze.sendMessage(channelId, {
      audio: audioBuffer,
      mimetype: 'audio/mp4',
      ptt: true,
      contextInfo
    });

    m.reply(`✔ Sukses kirim *${title}* ke channel.`);
  } catch (err) {
    console.error('❌ Gagal PlayCH:', err);
    m.reply('❌ Gagal kirim audio ke channel.\n\nError: ' + (err?.message || 'Tidak diketahui'));
  }
};

handler.command = ['playch']; // <== sesuai format loader kamu
module.exports = handler;