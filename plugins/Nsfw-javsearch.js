const axios = require("axios")
const cheerio = require("cheerio")
const fs = require("fs")

let handler = async (m, naze, { conn, text }) => {
    if (!text) return m.reply(`⚠️ Masukkan kata kunci!\n\nContoh:\n.javsearch Yua Mikami\n.javsearch SSIS-001`)

    try {
        // ======= FETCH JAVDB =======
        const query = encodeURIComponent(text)
        const url = `https://javdb.com/search?q=${query}&f=all`

        const res = await axios.get(url, {
            headers: {
                "User-Agent": "Mozilla/5.0",
                "Accept-Language": "en-US,en;q=0.9",
            }
        })

        const $ = cheerio.load(res.data)
        let results = []

        $('.item').each((i, el) => {
            const title = $(el).find('.video-title').text().trim()
            const code = $(el).find('.uid').text().trim()
            const img = $(el).find('img').attr('src')
            const link = 'https://javdb.com' + $(el).find('a').attr('href')

            if (title && link) results.push({ title, code, img, link })
        })

        if (results.length === 0) return m.reply('❌ Tidak ada hasil ditemukan.')

        // ====== BUAT HTML ======
        let html = `
<!DOCTYPE html>
<html>
<head>
<title>JAV Search: ${text}</title>
<meta charset="UTF-8"/>
<style>
body { font-family: Arial; background:#111; color:#fff; padding:20px; }
.item { margin-bottom:20px; padding:10px; border-bottom:1px solid #444; }
img { width:150px; border-radius:8px; }
a { color:#4ea3ff; }
</style>
</head>
<body>
<h1>Hasil Pencarian: ${text}</h1>
`

        results.forEach(v => {
            html += `
<div class="item">
    <img src="${v.img}"/><br>
    <b>${v.title}</b><br>
    ${v.code ? "Kode: " + v.code + "<br>" : ""}
    <a href="${v.link}" target="_blank">Buka Link</a>
</div>
`
        })

        html += `</body></html>`

        // ====== SIMPAN SEMENTARA ======
        const fileName = `jav-${Date.now()}.html`
        const filePath = `./tmp/${fileName}`
        fs.writeFileSync(filePath, html)
        const base64 = fs.readFileSync(filePath).toString("base64")

        // ====== UPLOAD KE GITHUB ======
        const USERNAME = "Putrazaubadillah"        // ← ganti
        const REPO = "Jav"                // ← ganti
        const TOKEN = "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"              // ← ganti

        const uploadURL = `https://api.github.com/repos/${USERNAME}/${REPO}/contents/${fileName}`
        console.log(uploadURL)

        await axios.put(uploadURL, {
            message: `Upload JAV Search ${text}`,
            content: base64
        }, {
            headers: {
                Authorization: `Bearer ${TOKEN}`,
                "User-Agent": "WABot",
                Accept: "application/vnd.github+json"
            }
        })

        const finalURL = `https://${USERNAME}.github.io/${REPO}/${fileName}`
        console.log(finalURL)

        // ===== SEND PREVIEW + LINK =====
        await conn.sendMessage(m.chat, {
            image: { url: results[0].img },
            caption: `🔞 *Hasil JAV Search untuk:* ${text}\n\n📄 Link versi HTML:\n${finalURL}`
        }, { quoted: m })

    } catch (e) {
        console.log(e)
        m.reply(`❌ Error: ${e.message}`)
    }
}

handler.command = ["javsearch3"]
module.exports = handler