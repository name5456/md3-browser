// Табло на новой вкладке. Помощники (el, svg, ib, run) приходят из ui.js
window.createDialPage = ({ el, svg, ib, run, still, redraw }) => {
  const $ = (s, root = document) => root.querySelector(s);
  const host = (u) => {
    try {
      return new URL(u).host.replace(/^www\./, "");
    } catch {
      return u;
    }
  };
  let dial = null, wall = "", version = 0, drag = "", openFolder = "", folderBox = null;
  const looks = /* @__PURE__ */ new Map();
  const all = () => dial.items.flatMap((x) => x.items || [x]);
  const find = (id) => dial.items.find((x) => x.id === id) || all().find((x) => x.id === id);

  // По значку подбираем цвет плитки и подложку: прозрачные значки иначе теряются на своём фоне
  function look(img, src) {
    if (looks.has(src)) return looks.get(src);
    const c = Object.assign(document.createElement("canvas"), { width: 32, height: 32 }), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, 32, 32);
    const d = g.getImageData(0, 0, 32, 32).data;
    let r = 0, gr = 0, b = 0, w = 0, light = 0, solid = 0;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3] / 255, max = Math.max(d[i], d[i + 1], d[i + 2]), sat = max ? (max - Math.min(d[i], d[i + 1], d[i + 2])) / max : 0, k = a * sat * sat;
      r += d[i] * k;
      gr += d[i + 1] * k;
      b += d[i + 2] * k;
      w += k;
      solid += a;
      light += a * (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11);
    }
    const res = { tint: w > 30 ? `rgb(${r / w | 0} ${gr / w | 0} ${b / w | 0})` : "", plate: solid > 850 ? "" : solid && light / solid > 215 ? "dark" : "light", small: img.naturalWidth < 40 };
    looks.set(src, res);
    return res;
  }
  function icon(x, tile) {
    const box = el("span", { className: "logo" }), letter = () => {
      box.className = "logo letter";
      box.replaceChildren((x.title || host(x.url)).trim()[0]?.toUpperCase() || "?");
    };
    if (!x.icon) letter();
    else {
      const img = el("img", { alt: "", draggable: false });
      img.onload = () => {
        const l = look(img, x.icon);
        if (l.plate) box.classList.add(l.plate);
        if (l.small) box.classList.add("small");
        if (l.tint) tile?.style.setProperty("--tint", l.tint);
      };
      img.onerror = letter;
      img.src = x.icon;
      box.append(img);
    }
    return box;
  }

  const zoneOf = (e, tile) => {
    const r = tile.getBoundingClientRect(), k = (e.clientX - r.x) / r.width, target = find(tile.dataset.id), folderOk = !find(drag)?.items && !tile.closest("dialog");
    return folderOk && (k > 0.28 && k < 0.72) ? "into" : k < 0.5 ? "before" : "after";
  };
  function tile(x) {
    const open = (e) => {
      if (x.items) showFolder(x.id);
      else {
        folderBox?.close();
        run(e?.ctrlKey ? "open-tab" : "open", x.url);
      }
    };
    const t = el("div", {
      className: "tile site" + (x.items ? " folder" : ""),
      tabIndex: 0,
      draggable: true,
      title: x.items ? x.title : x.title + "\n" + x.url,
      onclick: open,
      onauxclick: (e) => {
        if (e.button === 1 && !x.items) run("open-tab", x.url);
      },
      onkeydown: (e) => {
        if (e.target !== t) return;
        if (e.key === "Enter" || e.key === " ") e.preventDefault(), open(e);
        if (e.key === "Delete") run("dial-remove", x.id);
      },
      oncontextmenu: (e) => {
        e.preventDefault();
        run("dial-menu", x.id);
      },
      ondragstart: (e) => {
        drag = x.id;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", x.url || x.title);
        t.classList.add("lifted");
      },
      ondragend: () => {
        drag = "";
        clearZones();
        t.classList.remove("lifted");
      },
      ondragover: (e) => {
        if (!drag || drag === x.id) return;
        e.preventDefault();
        const z = zoneOf(e, t);
        if (t.dataset.zone !== z) clearZones(), t.dataset.zone = z;
      },
      ondragleave: () => delete t.dataset.zone,
      ondrop: (e) => {
        e.preventDefault();
        if (drag && drag !== x.id) run("dial-move", drag, x.id, zoneOf(e, t));
        clearZones();
      }
    });
    t.dataset.id = x.id;
    t.setAttribute("role", x.items ? "button" : "link");
    t.append(x.items ? el("span", { className: "minis" }, ...x.items.slice(0, 4).map((i) => icon(i))) : icon(x, t), el("b", { textContent: x.title }));
    if (!x.items) t.append(ib("close", "Убрать с табло: " + x.title, (e) => {
      e.stopPropagation();
      run("dial-remove", x.id);
    }));
    return t;
  }
  const clearZones = () => document.querySelectorAll("[data-zone]").forEach((t) => delete t.dataset.zone);

  // Плитки переезжают на новые места, а не прыгают
  function glide(root, change) {
    const old = new Map([...root.querySelectorAll("[data-id]")].map((t) => [t.dataset.id, t.getBoundingClientRect()]));
    change();
    if (still.matches) return;
    for (const t of root.querySelectorAll("[data-id]")) {
      const a = old.get(t.dataset.id), b = t.getBoundingClientRect();
      if (a && (a.x !== b.x || a.y !== b.y)) t.animate([{ translate: `${a.x - b.x}px ${a.y - b.y}px` }, { translate: "0 0" }], { duration: 300, easing: "cubic-bezier(.2,0,0,1)" });
      else if (!a && old.size) t.animate([{ scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 250, easing: "cubic-bezier(.05,.7,.1,1)" });
    }
  }

  function dialog(title, body, buttons) {
    const d = el("dialog", { className: "dlg" }, el("h2", { textContent: title }), body, el("div", { className: "acts" }, ...buttons(() => d.close())));
    d.setAttribute("aria-label", title);
    // Закрываем нажатием мимо окна, но не когда выделяли текст и отпустили мышь снаружи
    let outside = false;
    d.onpointerdown = (e) => outside = e.target === d;
    d.onclick = (e) => {
      if (e.target === d && outside) d.close();
    };
    d.onclose = () => d.remove();
    document.body.append(d);
    d.showModal();
    return d;
  }
  const button = (text, onclick, cls = "text") => el("button", { type: "button", className: cls, textContent: text, onclick });
  const field = (label, props) => {
    const input = el("input", { placeholder: " ", autocomplete: "off", spellcheck: false, ...props });
    return { input, box: el("label", { className: "field" }, input, el("span", { textContent: label })) };
  };
  const siteLike = (t) => /^https?:\/\/[^\s/]+/i.test(t) || /^(localhost|[^\s/?#:]+\.[^\s/?#:.]{2,}|\d{1,3}(\.\d{1,3}){3})([/?#:]\S*)?$/i.test(t);
  function edit(id) {
    const x = id && find(id);
    if (id && !x) return;
    const name = field("Название", { value: x?.title || "", maxLength: 60 }), url = field("Адрес сайта", { value: x?.url || "" }), error = el("div", { className: "bad", role: "alert" });
    const form = el("form", { onsubmit: (e) => {
      e.preventDefault();
      const u = url.input.value.trim();
      if (!x?.items && !siteLike(u)) {
        error.textContent = "Нужен адрес, например example.com";
        url.input.focus();
        return;
      }
      if (x) run("dial-edit", id, name.input.value.trim(), x.items ? "" : u);
      else run("dial-add", u, name.input.value.trim());
      d.close();
    } }, x?.items ? null : url.box, error, name.box);
    const d = dialog(x ? x.items ? "Переименовать папку" : "Изменить сайт" : "Новый сайт", form, (close) => [button("Отмена", close), button(x ? "Сохранить" : "Добавить", () => form.requestSubmit(), "filled")]);
    form.append(el("button", { hidden: true }));
    (x?.items ? name : url).input.select();
  }
  function showFolder(id) {
    const x = find(id);
    if (!x) return;
    openFolder = id;
    const d = folderBox = dialog(x.title, el("div", { className: "tiles size-s" }, ...x.items.map(tile)), (close) => [button("Открыть все", () => {
      find(id)?.items.forEach((i) => run("open-tab", i.url));
      close();
    }), button("Закрыть", close)]);
    d.classList.add("wide");
    d.addEventListener("close", () => {
      if (folderBox === d) openFolder = "", folderBox = null;
    });
  }
  async function pickPicture(file, note) {
    try {
      const b = await createImageBitmap(file), k = Math.min(1, 2560 / Math.max(b.width, b.height));
      const c = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(b.width * k)), height: Math.max(1, Math.round(b.height * k)) });
      c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
      run("dial-picture", c.toDataURL("image/jpeg", 0.86));
      note.textContent = "";
    } catch {
      note.textContent = "Эта картинка не открылась. Подойдут JPG, PNG или WebP.";
    }
  }
  function settings() {
    const box = el("div", { className: "opts" }), note = el("div", { className: "bad", role: "alert" });
    const file = el("input", { type: "file", accept: "image/*", hidden: true, onchange: () => {
      if (file.files[0]) pickPicture(file.files[0], note);
      file.value = "";
    } });
    const draw = () => {
      const focused = document.activeElement?.dataset.opt;
      const choice = (key, value, label, cls = "chip") => {
        const b = el("button", { type: "button", className: cls + (dial[key] === value ? " on" : ""), onclick: () => run("dial-set", { [key]: value }) }, ...cls === "chip" ? [label] : []);
        b.dataset.opt = key + value;
        b.title = cls === "chip" ? "" : label;
        b.setAttribute("aria-label", label);
        b.setAttribute("aria-pressed", dial[key] === value);
        if (cls !== "chip") b.dataset.wall = value;
        return b;
      };
      const own = choice("wall", "own", "Своя картинка", "swatch");
      if (wall) own.style.backgroundImage = `url(${wall})`;
      const toggle = el("button", { type: "button", className: "switch", onclick: () => run("dial-set", { often: !dial.often }) });
      toggle.dataset.opt = "often";
      toggle.setAttribute("role", "switch");
      toggle.setAttribute("aria-checked", dial.often);
      toggle.setAttribute("aria-label", "Показывать частые сайты");
      box.replaceChildren(
        el("h3", { textContent: "Размер плиток" }),
        el("div", { className: "line" }, choice("size", "s", "Мелкие"), choice("size", "m", "Средние"), choice("size", "l", "Крупные")),
        el("h3", { textContent: "Фон" }),
        el("div", { className: "line" }, choice("wall", "none", "Без фона", "swatch"), choice("wall", "dawn", "Рассвет", "swatch"), choice("wall", "sea", "Море", "swatch"), choice("wall", "forest", "Лес", "swatch"), ...wall ? [own] : [], button(wall ? "Другая картинка" : "Своя картинка", () => file.click())),
        note,
        el("div", { className: "line often" }, el("span", { textContent: "Показывать частые сайты" }), toggle)
      );
      if (focused) $(`[data-opt="${focused}"]`, box)?.focus();
    };
    draw();
    const d = dialog("Настроить табло", el("div", {}, box, file), (close) => [button("Готово", close, "filled")]);
    d.addEventListener("dial", draw);
  }

  // Частые сайты считаем из истории: недавние посещения весят больше
  function often(history) {
    if (!dial?.often) return [];
    const skip = new Set(all().map((x) => host(x.url))), score = /* @__PURE__ */ new Map();
    for (const h of history) {
      const name = host(h.url);
      if (!/^https?:/.test(h.url) || skip.has(name)) continue;
      const s = score.get(name) || { name, url: new URL(h.url).origin + "/", points: 0, count: 0 };
      s.points += Math.exp((h.time - Date.now()) / 12096e5);
      s.count++;
      score.set(name, s);
    }
    return [...score.values()].filter((s) => s.count > 2).sort((a, b) => b.points - a.points).slice(0, 6).map(({ name, url }) => ({ name, url }));
  }

  function draw(page, state) {
    const old = $(".search input", page), typed = old?.value || "", focus = old && document.activeElement === old, top = page.scrollTop;
    const input = el("input", { placeholder: "Найти в " + state.engine, value: typed, autocomplete: "off", spellcheck: false });
    input.setAttribute("aria-label", "Поиск");
    const search = el("form", { className: "search", onsubmit: (e) => {
      e.preventDefault();
      if (input.value.trim()) run("open", input.value);
    } }, svg("search"), input, el("button", { type: "button", className: "engine", title: "Сменить поисковик", onclick: () => run("engine-menu") }, state.engine, svg("keyboard_arrow_down")));
    const add = el("button", { className: "tile plus", onclick: () => edit() }, svg("add"), el("b", { textContent: "Добавить" }));
    const chips = often(state.history);
    glide(page, () => page.replaceChildren(el(
      "div",
      { className: "start dial" + (old ? " calm" : "") },
      el("div", { className: "top" }, el("h1", { textContent: "Куда идём?" }), ib("tune", "Настроить табло", settings)),
      search,
      el("div", { className: "tiles size-" + dial.size }, ...dial.items.map(tile), add),
      chips.length ? el("div", { className: "often" }, el("h2", { textContent: "Часто открываешь" }), el("div", { className: "line" }, ...chips.map((c) => el("button", { className: "chip", title: c.url, textContent: c.name, onclick: (e) => run(e.ctrlKey ? "open-tab" : "open", c.url) })))) : null
    )));
    page.dataset.wall = dial.wall === "own" && !wall ? "none" : dial.wall;
    page.style.backgroundImage = dial.wall === "own" && wall ? `linear-gradient(var(--veil), var(--veil)), url(${wall})` : "";
    page.scrollTop = top;
    if (focus) input.focus();
  }
  function clear(page) {
    delete page.dataset.wall;
    page.style.backgroundImage = "";
    document.querySelectorAll("dialog").forEach((d) => d.close());
  }
  function event(name, a) {
    if (name === "dial") dial = a;
    else if (name === "dial-wall") wall = a;
    else if (name === "dial-edit") return edit(a);
    else return;
    version++;
    document.querySelectorAll("dialog").forEach((d) => d.dispatchEvent(new Event("dial")));
    if (openFolder && folderBox && dial) {
      const x = find(openFolder);
      if (!x?.items) folderBox.close();
      else glide(folderBox, () => {
        $("h2", folderBox).textContent = x.title;
        $(".tiles", folderBox).replaceChildren(...x.items.map(tile));
      });
    }
    redraw();
  }
  return { draw, clear, event, key: (state) => [version, state.engine, dial && often(state.history)], ready: () => !!dial, sites: () => dial ? all() : [] };
};
