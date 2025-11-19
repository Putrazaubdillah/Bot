const axios = require('axios');
const cheerio = require('cheerio');

async function handler(m, naze, { text, prefix, command }) {
  try {
    m.reply('📥 Sedang mencari video... tunggu sebentar~');

    const cr = await xhentai();
    const tan = cr[Math.floor(Math.random() * cr.length)];

    const caption = `
⭔ *Title* : ${tan.title}
⭔ *Category* : ${tan.category}
⭔ *Mimetype* : ${tan.type}
⭔ *Views* : ${tan.views_count}
⭔ *Shares* : ${tan.share_count}
⭔ *Source* : ${tan.link}
⭔ *Media Url* : ${tan.video_1}
`;

    await naze.sendMessage(
      m.sender,
      { video: { url: tan.video_1 }, caption },
      { quoted: m }
    );
  } catch (err) {
    console.error(err);
    m.reply('⚠️ Terjadi kesalahan saat mengambil video.');
  }
}

// 🧩 Perhatikan bagian ini — HARUS array:
handler.command = ["vidhentai"];

module.exports = handler;

async function xhentai() {
  return new Promise((resolve, reject) => {
    const randomPage = Math.floor(Math.random() * 1153);
    axios
      .get('https://sfmcompile.club/page/' + randomPage)
      .then((res) => {
        const $ = cheerio.load(res.data);
        const hasil = [];

        $('#primary > div > div > ul > li > article').each((a, b) => {
          hasil.push({
            title: $(b).find('header > h2').text(),
            link: $(b).find('header > h2 > a').attr('href'),
            category: $(b)
              .find('header > div.entry-before-title > span > span')
              .text()
              .replace('in ', ''),
            share_count: $(b)
              .find('header > div.entry-after-title > p > span.entry-shares')
              .text(),
            views_count: $(b)
              .find('header > div.entry-after-title > p > span.entry-views')
              .text(),
            type: $(b).find('source').attr('type') || 'image/jpeg',
            video_1:
              $(b).find('source').attr('src') ||
              $(b).find('img').attr('data-src'),
            video_2: $(b).find('video > a').attr('href') || '',
          });
        });

        resolve(hasil);
      })
      .catch(reject);
  });
}