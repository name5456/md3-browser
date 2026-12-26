// Список под адресной строкой. Что показать, решает ui.js, сюда приходит готовое
const box = document.querySelector("#hints");
window.browser.onEvent((name, d) => {
  if (name !== "list") return;
  for (const [k, v] of Object.entries(d.colors)) document.documentElement.style.setProperty("--" + k, v);
  box.replaceChildren(...d.items.map((x, i) => {
    const row = document.createElement("div"), svg = document.importNode(new DOMParser().parseFromString(x.svg, "image/svg+xml").documentElement, true);
    row.className = "hint-row" + (i === d.selected ? " on" : "");
    row.setAttribute("role", "option");
    row.setAttribute("aria-selected", i === d.selected);
    const title = document.createElement("b"), sub = document.createElement("span");
    title.textContent = x.title;
    sub.textContent = x.sub;
    row.append(svg, title, sub);
    // По нажатию, а не по отпусканию: к отпусканию список уже закроется
    row.onpointerdown = (e) => {
      if (e.button === 0) window.browser.run("pick", i);
    };
    return row;
  }));
});
