// Установка расширений Chrome: распаковка .crx/.zip и чтение manifest.json
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");

// .crx = заголовок с подписью + обычный zip
function zipPart(buf) {
  if (buf.length < 16 || buf.toString("latin1", 0, 4) !== "Cr24") return buf;
  const version = buf.readUInt32LE(4);
  if (version === 3) return buf.subarray(12 + buf.readUInt32LE(8));
  if (version === 2) return buf.subarray(16 + buf.readUInt32LE(8) + buf.readUInt32LE(12));
  throw new Error("Неизвестная версия .crx");
}

function unzip(buf, dir) {
  buf = zipPart(buf);
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) {
    end = i;
    break;
  }
  if (end < 0) throw new Error("Файл повреждён или это не архив");
  const count = buf.readUInt16LE(end + 10), root = path.resolve(dir) + path.sep;
  let p = buf.readUInt32LE(end + 16), total = 0;
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Архив повреждён");
    const method = buf.readUInt16LE(p + 10), packed = buf.readUInt32LE(p + 20), size = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28), local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
    const target = path.resolve(dir, name);
    if (!(target + path.sep).startsWith(root)) throw new Error("Небезопасный путь в архиве");
    if (name.endsWith("/")) {
      fs.mkdirSync(target, { recursive: true });
      continue;
    }
    if ((total += size) > 500 * 1048576) throw new Error("Расширение слишком большое");
    const from = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28), raw = buf.subarray(from, from + packed);
    if (method !== 0 && method !== 8) throw new Error("Неподдерживаемое сжатие в архиве");
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, method ? zlib.inflateRawSync(raw, { maxOutputLength: size || 1 }) : raw);
  }
}

// Архивы с GitHub кладут всё в одну вложенную папку
function findRoot(dir) {
  if (fs.existsSync(path.join(dir, "manifest.json"))) return dir;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory() && fs.existsSync(path.join(dir, e.name, "manifest.json"))) return path.join(dir, e.name);
  throw new Error("Внутри нет manifest.json, это не расширение Chrome");
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));

function describe(root) {
  const m = readJson(path.join(root, "manifest.json"));
  const text = (value) => {
    const key = /^__MSG_(.+)__$/.exec(value || "")?.[1].toLowerCase();
    if (!key) return value || "";
    for (const lang of ["ru", m.default_locale, "en"]) try {
      const all = readJson(path.join(root, "_locales", lang, "messages.json"));
      for (const [k, v] of Object.entries(all)) if (k.toLowerCase() === key) return v.message;
    } catch {
    }
    return "";
  };
  const action = m.action || m.browser_action || m.page_action || {};
  let icon = "";
  try {
    const sizes = Object.keys(m.icons || {}).map(Number).sort((a, b) => a - b), size = sizes.find((s) => s >= 48) || sizes.at(-1);
    const file = path.join(root, m.icons[size]);
    const type = { ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".webp": "image/webp" }[path.extname(file).toLowerCase()];
    if (type && fs.statSync(file).size < 262144) icon = `data:${type};base64,` + fs.readFileSync(file).toString("base64");
  } catch {
  }
  const asked = [...m.permissions || [], ...m.host_permissions || [], ...(m.content_scripts || []).flatMap((c) => c.matches || [])].filter((x) => typeof x === "string");
  const isHost = (x) => x === "<all_urls>" || x.includes("://");
  const hosts = [...new Set(asked.filter(isHost))];
  return {
    name: text(m.name) || "Без названия",
    version: String(m.version || ""),
    icon,
    page: action.default_popup || m.options_ui?.page || m.options_page || "",
    allSites: hosts.some((h) => /^(<all_urls>|\*:\/\/\*\/|https?:\/\/\*\/)/.test(h)),
    hosts,
    permissions: [...new Set(asked.filter((x) => !isHost(x)))]
  };
}

const storeId = (url) => /^https:\/\/chromewebstore\.google\.com\/detail\/(?:[^/?#]+\/)?([a-p]{32})(?:[/?#]|$)/.exec(url || "")?.[1] || "";

module.exports = { unzip, findRoot, describe, storeId };
