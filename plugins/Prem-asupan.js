let handler = async(m, naze, { reply }) => {
  const asupan = [
    `https://api.betabotz.eu.org/api/asupan/rikagusriani?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/santuy?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/ukhty?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/bocil?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/gheayubi?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/natajadeh?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/euni?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/douyin?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/cecan?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/hijaber?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/asupan?apikey=${lann}`,
    `https://api.betabotz.eu.org/api/asupan/anony?apikey=${lann}`   
  ]
  try {
    const url = pickRandom(asupan);
    await naze.sendFileUrl(m.chat, url, null, '', m);
  } catch (e) {
    console.log(e);
    m.reply('Maaf, video asupan tidak ditemukan');
  }
}

handler.command = ["asupan"]
handler.premium = true

function pickRandom(list) {
  return list[Math.floor(list.length * Math.random())]
}

module.exports = handler;