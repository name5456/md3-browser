// Табло: сайты и папки на новой вкладке. Хранится отдельно от browser.json, потому что здесь картинки.
const fs = require("node:fs");
const path = require("node:path");

const START = [["YouTube", "https://www.youtube.com/"], ["X", "https://x.com/"], ["Facebook", "https://www.facebook.com/"], ["Threads", "https://www.threads.com/"], ["Telegram", "https://web.telegram.org/"], ["Google", "https://www.google.com/"], ["DuckDuckGo", "https://duckduckgo.com/"], ["Википедия", "https://ru.wikipedia.org/"], ["GitHub", "https://github.com/"], ["Zona", "https://w140.zona.plus/"]];
// Набор сайтов сменился в 1.2.1: главная страница старого сайта -> какие новые встают на её место
const SWAP = { "vk.com": ["X", "Facebook", "Threads"], "ya.ru": ["DuckDuckGo"], "kinopoisk.ru": ["Zona"] };
const host = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

// Тип по первым байтам: сайты часто отдают значки с неверным content-type
function imageType(b) {
  const s = b.subarray(0, 12).toString("latin1");
  if (s.startsWith("\x89PNG")) return "image/png";
  if (s.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (s.startsWith("GIF8")) return "image/gif";
  if (s.startsWith("RIFF") && s.endsWith("WEBP")) return "image/webp";
  if (s.startsWith("\0\0\x01\0")) return "image/x-icon";
  if (/^\s*(<\?xml|<!--|<svg)/i.test(s) && /<svg[\s>]/i.test(b.subarray(0, 2000).toString("utf8"))) return "image/svg+xml";
  return "";
}

// Значки из разметки страницы, крупные вперёд
function iconLinks(html, base) {
  const found = [];
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const attr = (n) => {
      const m = tag.match(new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
      return m ? (m[1] ?? m[2] ?? m[3]).replace(/&amp;/g, "&") : "";
    };
    const rel = attr("rel").toLowerCase().split(/\s+/);
    if (!rel.some((r) => r === "icon" || r.startsWith("apple-touch-icon"))) continue;
    const size = parseInt(attr("sizes")) || (rel.includes("icon") ? /svg/i.test(attr("type") + attr("href")) ? 128 : 16 : 180);
    try {
      const url = new URL(attr("href"), base).href;
      // Больше 256 точек плитке не нужно
      if (/^(https?|data):/.test(url)) found.push({ url, rank: size > 256 ? 100 : size });
    } catch {
    }
  }
  return found.sort((a, b) => b.rank - a.rank).map((x) => x.url);
}

async function findIcon(url, fetch) {
  const get = (u) => fetch(u, { signal: AbortSignal.timeout(10000) });
  let base = url, html = "";
  try {
    const r = await get(url);
    base = r.url || url;
    if (/html/.test(r.headers.get("content-type") || "")) html = (await r.text()).slice(0, 600000);
  } catch {
  }
  const tries = [...iconLinks(html, base).slice(0, 5), new URL("/apple-touch-icon.png", base).href, new URL("/favicon.ico", base).href];
  for (const u of new Set(tries)) try {
    if (u.startsWith("data:image/")) return u.length < 300000 ? u : "";
    const r = await get(u);
    if (!r.ok || +r.headers.get("content-length") > 300000) continue;
    const bytes = Buffer.from(await r.arrayBuffer()), type = imageType(bytes);
    if (type && bytes.length <= 300000) return `data:${type};base64,` + bytes.toString("base64");
  } catch {
  }
  return "";
}

function createDial({ dir, fetch, send, bookmarks }) {
  const file = path.join(dir, "dial.json"), wallFile = path.join(dir, "dial-wall.txt");
  let data, before = null, wall = "";
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const site = (title, url) => ({ id: id(), title: title || host(url), url, icon: "" });
  const write = (f, text) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(f + ".tmp", text);
    fs.renameSync(f + ".tmp", f);
  };
  const changed = () => {
    try {
      write(file, JSON.stringify(data));
    } catch (e) {
      console.error(e);
    }
    send("dial", data);
  };
  const flat = () => data.items.flatMap((x) => x.items || [x]);
  // Где лежит плитка: список (табло или папка), место в нём и сама папка
  const at = (key) => {
    let i = data.items.findIndex((x) => x.id === key);
    if (i >= 0) return { list: data.items, i, item: data.items[i] };
    for (const folder of data.items) if (folder.items && (i = folder.items.findIndex((x) => x.id === key)) >= 0) return { list: folder.items, i, item: folder.items[i], folder };
  };
  const tidy = () => {
    data.items = data.items.filter((x) => !x.items || x.items.length);
  };
  async function loadIcon(item) {
    const url = item.url, icon = await findIcon(url, fetch).catch(() => "");
    if (icon && item.url === url && at(item.id)) {
      item.icon = icon;
      changed();
    }
  }
  const remember = () => before = JSON.stringify(data.items);

  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!Array.isArray(data.items)) throw new Error("dial.json");
  } catch (e) {
    if (e.code !== "ENOENT") try {
      fs.renameSync(file, file + ".broken");
    } catch {
    }
    // Первый запуск: закладки, которые раньше были на этой странице, и популярные сайты до десяти штук
    const items = bookmarks.slice(0, 12).map((b) => site(b.title, b.url)), known = new Set(items.map((x) => host(x.url)));
    for (const [t, u] of START) if (items.length < 10 && !known.has(host(u))) items.push(site(t, u));
    data = { items, size: "m", often: true, wall: "none", set: 2 };
  }
  // Табло из 1.2.0: один раз меняем сайты на новые, остальные плитки не трогаем
  if (!data.set) {
    const known = new Set(flat().map((x) => host(x.url)));
    const fresh = (names) => START.filter(([t, u]) => names.includes(t) && !known.has(host(u))).map(([t, u]) => (known.add(host(u)), site(t, u)));
    const swap = (list) => list.flatMap((x) => {
      if (x.items) return [{ ...x, items: swap(x.items) }];
      const names = SWAP[host(x.url)];
      return names && new URL(x.url).pathname === "/" ? fresh(names) : [x];
    });
    data.items = swap(data.items).filter((x) => !x.items || x.items.length);
    data.items.push(...fresh(Object.values(SWAP).flat()));
    data.set = 2;
  }
  try {
    wall = fs.readFileSync(wallFile, "utf8");
  } catch {
  }

  return {
    find: (url) => flat().find((x) => x.url === url),
    get: (key) => at(key)?.item,
    folderOf: (key) => at(key)?.folder,
    show() {
      send("dial-wall", wall);
      changed();
      flat().filter((x) => !x.icon).forEach(loadIcon);
    },
    // Сайт из табла открыли, а значка ещё нет: пробуем снова
    visited(url) {
      const h = host(url);
      for (const x of flat()) if (!x.icon && host(x.url) === h && !x.tried) {
        Object.defineProperty(x, "tried", { value: true });
        loadIcon(x);
      }
    },
    add(url, title) {
      const x = site(title, url);
      data.items.push(x);
      changed();
      loadIcon(x);
    },
    edit(key, title, url) {
      const x = at(key)?.item;
      if (!x) return;
      const moved = !x.items && url && url !== x.url;
      if (moved) Object.assign(x, { url, icon: "" });
      x.title = title || (x.items ? "Папка" : host(x.url));
      changed();
      if (moved) loadIcon(x);
    },
    remove(key) {
      const p = at(key);
      if (!p) return;
      remember();
      p.list.splice(p.i, 1);
      tidy();
      changed();
      send("snack", p.item.items ? "Папка удалена" : "Убрано с табло", "dial-undo");
    },
    undo() {
      if (!before) return;
      data.items = JSON.parse(before);
      before = null;
      changed();
    },
    // where: before и after ставят рядом, into кладёт в папку или делает новую из двух сайтов
    move(key, target, where) {
      const from = at(key);
      if (!from || key === target || !at(target)) return;
      if (where === "into" && (from.item.items || at(target).folder)) return;
      from.list.splice(from.i, 1);
      const to = at(target);
      if (where === "into") {
        if (to.item.items) to.item.items.push(from.item);
        else to.list[to.i] = { id: id(), title: "Папка", items: [to.item, from.item] };
      } else to.list.splice(to.i + (where === "after" ? 1 : 0), 0, from.item);
      tidy();
      changed();
    },
    out(key) {
      const p = at(key);
      if (!p?.folder) return;
      p.list.splice(p.i, 1);
      data.items.splice(data.items.indexOf(p.folder) + 1, 0, p.item);
      tidy();
      changed();
    },
    ungroup(key) {
      const p = at(key);
      if (!p?.item.items) return;
      p.list.splice(p.i, 1, ...p.item.items);
      changed();
    },
    set(options) {
      for (const [k, allowed] of Object.entries({ size: ["s", "m", "l"], often: [true, false], wall: ["none", "dawn", "sea", "forest", "own"] })) if (allowed.includes(options?.[k])) data[k] = options[k];
      changed();
    },
    picture(url) {
      if (typeof url !== "string" || !/^data:image\/jpeg;base64,/.test(url) || url.length > 12e6) return;
      wall = url;
      write(wallFile, wall);
      send("dial-wall", wall);
      this.set({ wall: "own" });
    }
  };
}
module.exports = { createDial, iconLinks, imageType };
