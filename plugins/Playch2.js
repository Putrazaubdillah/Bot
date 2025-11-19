const axios = require("axios")

const CLIENT_ID = "053ded725b99419ea6f2e1b57f5bfe6f"
const CLIENT_SECRET = "bf73f0352aad44849e5d74f682bbc848"

class Spotdl {
  constructor(url) {
    if (!url) return m.reply("Mana URL nya min")
    this.url = url
    this.baseURL = "https://spotmate.online"
    this.userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
  }

  async getToken() {
    const res = await axios.get(this.baseURL, { headers: { "User-Agent": this.userAgent } })
    const html = res.data
    const match = html.match(/<meta[^>]+(csrf[-_]?token|csrf|csrf_token)[^>]+content=["']([^"']+)["']/)
    if (!match) return m.reply("Token CSRF tidak ditemukan")
    const token = match[2]
    const cookie = (res.headers["set-cookie"] || []).map((c) => c.split(";")[0]).join("; ")
    return { token, cookie }
  }

  async run() {
    const { token, cookie } = await this.getToken()
    const headers = {
      "Content-Type": "application/json",
      "X-CSRF-TOKEN": token,
      Cookie: cookie,
      Referer: this.baseURL + "/",
      "X-Requested-With": "XMLHttpRequest",
      "User-Agent": this.userAgent
    }
    let r = await axios.post(this.baseURL + "/getTrackData", { spotify_url: this.url }, { headers }).catch((e) => e.response)
    if (r.status !== 200) return m.reply("Gagal ambil data metadata")
    const meta = r.data
    r = await axios.post(this.baseURL + "/convert", { urls: this.url }, { headers }).catch((e) => e.response)
    if (r.status !== 200) throw new Error("Gagal ambil link download")
    const buffer = await axios.get(r.data.url, { responseType: "arraybuffer" }).catch((e) => e.response)
    return { metadata: meta, download: Buffer.from(buffer.data) || r.data }
  }
}

const searchSpotify = async (q) => {
  const body = new URLSearchParams({ grant_type: "client_credentials" }).toString()
  const auth = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64")
  const token = await axios.post("https://accounts.spotify.com/api/token", body, {
    headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Basic ${auth}` },
    timeout: 10000
  }).then(r => r.data.access_token)
  const r = await axios.get("https://api.spotify.com/v1/search", {
    headers: { Authorization: `Bearer ${token}` },
    params: { q, type: "track", limit: 1 },
    timeout: 10000
  })
  const t = r.data.tracks?.items?.[0]
  if (!t) return m.reply("Lagu tidak ditemukan")
  return t.external_urls?.spotify
}

let handler = async (m, naze, { args }) => {
  try {
    if (!args[0]) return m.reply("Mana judul lagunya")
    m.reply("Wait...")
    const link = await searchSpotify(args.join(" "))
    const data = new Spotdl(link)
    const result = await data.run()
    const meta = result.metadata
    const durMs = meta.duration_ms || 0
    const durMin = Math.floor(durMs / 60000)
    const durSec = Math.floor((durMs % 60000) / 1000)
    const durasi = `${durMin}.${String(durSec).padStart(2, "0")}`
    const title = `${meta.name} | ${durasi}`
    const artist = (meta.artists || []).map(a => a.name).join(", ") || "Unknown Artist"
    const thumb = meta.album?.images?.[0]?.url || ""
    await naze.sendMessage(m.chat, {
      audio: result.download,
      mimetype: "audio/mpeg",
      contextInfo: {
        externalAdReply: {
          title,
          body: artist,
          thumbnailUrl: thumb,
          sourceUrl: meta.external_urls?.spotify || link,
          mediaType: 1,
          renderLargerThumbnail: true
        }
      }
    }, { quoted: m })
  } catch (e) {
    m.reply(e.message)
  }
}

handler.help = ["play"]
handler.command = ["play23"]
handler.tags = ["downloader"]

module.exports = handler