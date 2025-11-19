const fs = require("fs");
const path = require("path");

let plugins = {};

async function loadPlugins() {
  const folder = path.join(__dirname, "plugins");
  const files = fs.readdirSync(folder).filter(f => f.endsWith(".js"));
  plugins = {};

  for (const file of files) {
    const fullPath = path.join(folder, file);
    try {
      // Pakai dynamic import untuk dukung plugin ESModule
      const plugin = await import(`file://${fullPath}?v=${Date.now()}`);
      plugins[file] = plugin.default || plugin;
      console.log(`✅ Loaded plugin: ${file}`);
    } catch (err) {
      console.error(`❌ Error loading plugin ${file}:`, err);
    }
  }
}

async function handler(m, naze) {
  try {
    const body =
      m.message?.conversation ||
      m.message?.extendedTextMessage?.text ||
      "";
    const prefix = ".";
    if (!body.startsWith(prefix)) return;

    const args = body.slice(prefix.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    const text = args.join(" ");

    // Jalankan semua plugin
    for (let name in plugins) {
      try {
        const plugin = plugins[name];
        if (typeof plugin === "function")
          await plugin({ m, naze, command, args, text });
        else if (plugin?.default)
          await plugin.default({ m, naze, command, args, text });
      } catch (err) {
        console.error(`⚠️ Error in ${name}:`, err);
      }
    }

    // Core command default
    switch (command) {
      case "menu":
        await naze.sendMessage(m.chat, { text: "📜 Ini menu utama" }, { quoted: m });
        break;
      case "ping":
        await naze.sendMessage(m.chat, { text: "🏓 Pong!" }, { quoted: m });
        break;
    }
  } catch (err) {
    console.error(err);
  }
}

module.exports = { handler, loadPlugins };