(() => {
  // v:icons
  var icons_default = { tune: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M427-120v-225h60v83h353v60H487v82h-60Zm-307-82v-60h247v60H120Zm187-166v-82H120v-60h187v-84h60v226h-60Zm120-82v-60h413v60H427Zm166-165v-225h60v82h187v60H653v83h-60Zm-473-83v-60h413v60H120Z"/></svg>', dashboard: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M510-570v-270h330v270H510ZM120-450v-390h330v390H120Zm390 330v-390h330v390H510Zm-390 0v-270h330v270H120Zm60-390h210v-270H180v270Zm390 330h210v-270H570v270Zm0-450h210v-150H570v150ZM180-180h210v-150H180v150Zm210-330Zm180-120Zm0 180ZM390-330Z"/></svg>', tab: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M140-220h680v-347H524v-173H140v520Zm0 60q-24 0-42-18t-18-42v-520q0-24 18-42t42-18h680q24 0 42 18t18 42v520q0 24-18 42t-42 18H140Zm0-60v-520 520Z"/></svg>', domino_mask: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M312-240q-51 0-97.5-18T131-311q-48-45-69.5-106.5T40-545q0-78 38-126.5T189-720q14 0 26.5 2.5T241-710l239 89 239-89q13-5 25.5-7.5T771-720q73 0 111 48.5T920-545q0 66-21.5 127.5T829-311q-37 35-83.5 53T648-240q-66 0-112-30l-46-30h-20l-46 30q-46 30-112 30Zm0-60q40 0 73.5-17t62.5-43h64q29 26 62.5 43t73.5 17q39 0 76.5-14.5T791-357q36-37 52.5-87T860-545q0-49-21.5-82T769-660q-9 0-29 6l-260 97-260-97q-7-3-14.5-4.5T190-660q-48 0-69 33t-21 82q0 52 16 101.5t54 87.5q29 28 65.5 42t76.5 14Zm49-80q37 0 58-16.5t21-45.5q0-49-64.5-93.5T239-580q-37 0-58 16.5T160-518q0 49 64.5 93.5T361-380Zm-6-55q-39 0-86-27.5T214-519q8-3 15-5t15-2q39 0 86.5 28t55.5 57q-8 3-15.5 4.5T355-435Zm244 56q72 0 136.5-45t64.5-94q0-29-20.5-46T721-581q-72 0-136.5 45T520-442q0 29 21 46t58 17Zm5-56q-8 0-14.5-1.5T575-441q9-29 55-56.5t86-27.5q8 0 15 1.5t15 4.5q-9 29-55.5 56.5T604-435Zm-124-45Z"/></svg>', extension: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M180-180h560v-192l41-19q19-8 30.5-27t11.5-40q0-21.43-11.5-39.72Q800-516 781-525l-41-19v-196H539l-9-51q-5-27-24.67-45.5-19.68-18.5-45.91-18.5Q432-855 412-836.5T387-791l-9 51H181v110q55 20 89 66.78t34 105.5q0 59.72-34 107.22T180-287v107Zm11 60q-29 0-50-21t-21-51v-139q52-3 88-39t36-88q0-52-36-88.5t-87-38.4V-729q0-30 20.5-50.5T192-800h136q6.63-48.88 43.58-81.94Q408.53-915 458.74-915q49.26 0 86.45 33.06Q582.37-848.88 590-800h139q30 0 50.5 20.5T800-729v147q38 18 60.5 49.5T883-458q0 43-22.5 75T800-334v142q0 30-20.5 51T729-120H191Zm311-338Z"/></svg>', more_vert: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M479.86-160Q460-160 446-174.14t-14-34Q432-228 446.14-242t34-14Q500-256 514-241.86t14 34Q528-188 513.86-174t-34 14Zm0-272Q460-432 446-446.14t-14-34Q432-500 446.14-514t34-14Q500-528 514-513.86t14 34Q528-460 513.86-446t-34 14Zm0-272Q460-704 446-718.14t-14-34Q432-772 446.14-786t34-14Q500-800 514-785.86t14 34Q528-732 513.86-718t-34 14Z"/></svg>', volume_up: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M560-131v-62q97-28 158.5-107.5T780-481q0-101-61-181T560-769v-62q124 28 202 125.5T840-481q0 127-78 224.5T560-131ZM120-360v-240h160l200-200v640L280-360H120Zm420 48v-337q55 17 87.5 64T660-480q0 57-33 104t-87 64ZM420-648 307-540H180v120h127l113 109v-337Zm-94 168Z"/></svg>', volume_off: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M813-56 681-188q-28 20-60.5 34.5T553-131v-62q23-7 44.5-15.5T638-231L473-397v237L273-360H113v-240h156L49-820l43-43 764 763-43 44Zm-36-232-43-43q20-34 29.5-71.92Q773-440.85 773-481q0-103.32-60-184.66T553-769v-62q124 28 202 125.5T833-481q0 51-14 100t-42 93ZM643-422l-90-90v-130q47 22 73.5 66t26.5 96q0 15-2.5 29.5T643-422ZM473-592 369-696l104-104v208Zm-60 286v-150l-84-84H173v120h126l114 114Zm-42-192Z"/></svg>', keep: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="m634-448 86 77v60H510v241l-30 30-30-30v-241H240v-60l80-77v-332h-50v-60h414v60h-50v332Zm-313 77h312l-59-55v-354H380v354l-59 55Zm156 0Z"/></svg>', add: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M450-450H200v-60h250v-250h60v250h250v60H510v250h-60v-250Z"/></svg>', arrow_back: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="m274-450 248 248-42 42-320-320 320-320 42 42-248 248h526v60H274Z"/></svg>', arrow_forward: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M686-450H160v-60h526L438-758l42-42 320 320-320 320-42-42 248-248Z"/></svg>', refresh: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M480-160q-133 0-226.5-93.5T160-480q0-133 93.5-226.5T480-800q85 0 149 34.5T740-671v-129h60v254H546v-60h168q-38-60-97-97t-137-37q-109 0-184.5 75.5T220-480q0 109 75.5 184.5T480-220q83 0 152-47.5T728-393h62q-29 105-115 169t-195 64Z"/></svg>', close: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="m249-207-42-42 231-231-231-231 42-42 231 231 231-231 42 42-231 231 231 231-42 42-231-231-231 231Z"/></svg>', search: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M796-121 533-384q-30 26-70 40.5T378-329q-108 0-183-75t-75-181q0-106 75-181t182-75q106 0 180.5 75T632-585q0 43-14 83t-42 75l264 262-44 44ZM377-389q81 0 138-57.5T572-585q0-81-57-138.5T377-781q-82 0-139.5 57.5T180-585q0 81 57.5 138.5T377-389Z"/></svg>', lock: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M220-80q-24.75 0-42.37-17.63Q160-115.25 160-140v-434q0-24.75 17.63-42.38Q195.25-634 220-634h70v-96q0-78.85 55.61-134.42Q401.21-920 480.11-920q78.89 0 134.39 55.58Q670-808.85 670-730v96h70q24.75 0 42.38 17.62Q800-598.75 800-574v434q0 24.75-17.62 42.37Q764.75-80 740-80H220Zm0-60h520v-434H220v434Zm314.5-162.03Q557-324.06 557-355q0-30-22.67-54.5t-54.5-24.5q-31.83 0-54.33 24.5t-22.5 55q0 30.5 22.67 52.5t54.5 22q31.83 0 54.33-22.03ZM350-634h260v-96q0-54.17-37.88-92.08-37.88-37.92-92-37.92T388-822.08q-38 37.91-38 92.08v96ZM220-140v-434 434Z"/></svg>', warning: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="m40-120 440-760 440 760H40Zm104-60h672L480-760 144-180Zm361.5-65.68q8.5-8.67 8.5-21.5 0-12.82-8.68-21.32-8.67-8.5-21.5-8.5-12.82 0-21.32 8.68-8.5 8.67-8.5 21.5 0 12.82 8.68 21.32 8.67 8.5 21.5 8.5 12.82 0 21.32-8.68ZM454-348h60v-224h-60v224Zm26-122Z"/></svg>', shield: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M480-81q-140-35-230-162.5T160-523v-238l320-120 320 120v238q0 152-90 279.5T480-81Zm0-62q115-38 187.5-143.5T740-523v-196l-260-98-260 98v196q0 131 72.5 236.5T480-143Zm0-337Z"/></svg>', remove_moderator: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="m743-295-45-46q20-35 31-89.5t11-93.5v-196l-260-96-188 69-46-46 234-88 320 119v238q0 59.44-15 117.72T743-295Zm67 238L670-195q-44 44-90 72T480-81q-143-39-231.5-164.43T160-524v-183L55-812l43-43 755 755-43 43ZM426-440Zm73-101Zm-19 398q42.07-14.02 80.54-39.51Q599-208 628-238L220-647v123q0 130.1 73 236.55Q366-181 480-143Z"/></svg>', star: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="m323-245 157-94 157 95-42-178 138-120-182-16-71-168-71 167-182 16 138 120-42 178Zm-90 125 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-355Z"/></svg>', "star-fill": '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="m233-120 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Z"/></svg>', public: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M324-111.5Q251-143 197-197t-85.5-127Q80-397 80-480t31.5-156Q143-709 197-763t127-85.5Q397-880 480-880t156 31.5Q709-817 763-763t85.5 127Q880-563 880-480t-31.5 156Q817-251 763-197t-127 85.5Q563-80 480-80t-156-31.5ZM437-141v-82q-35 0-59-26t-24-61v-44L149-559q-5 20-7 39.5t-2 39.5q0 130 84.5 227T437-141Zm294-108q44-48 66.5-107.5T820-480q0-106-58-192.5T607-799v18q0 35-24 61t-59 26h-87v87q0 17-13.5 28T393-568h-83v88h258q17 0 28 13t11 30v127h43q29 0 51 17t30 44Z"/></svg>', bookmarks: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M160-80v-581q0-24.75 17.63-42.38Q195.25-721 220-721h360q24.75 0 42.38 17.62Q640-685.75 640-661v581L400-199 160-80Zm60-97 180-89 180 89v-484H220v484Zm520-62v-582H284v-60h456q24.75 0 42.38 17.62Q800-845.75 800-821v582h-60ZM220-661h360-360Z"/></svg>', history: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M477-120q-149 0-253-105.5T120-481h60q0 125 86 213t211 88q127 0 215-89t88-216q0-124-89-209.5T477-780q-68 0-127.5 31T246-667h105v60H142v-208h60v106q52-61 123.5-96T477-840q75 0 141 28t115.5 76.5Q783-687 811.5-622T840-482q0 75-28.5 141t-78 115Q684-177 618-148.5T477-120Zm128-197L451-469v-214h60v189l137 134-43 43Z"/></svg>', download: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M480-313 287-506l43-43 120 120v-371h60v371l120-120 43 43-193 193ZM220-160q-24 0-42-18t-18-42v-143h60v143h520v-143h60v143q0 24-18 42t-42 18H220Z"/></svg>', contrast: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M324-111.5Q251-143 197-197t-85.5-127Q80-397 80-480t31.5-156Q143-709 197-763t127-85.5Q397-880 480-880t156 31.5Q709-817 763-763t85.5 127Q880-563 880-480t-31.5 156Q817-251 763-197t-127 85.5Q563-80 480-80t-156-31.5ZM500-140q137-10 228.5-106T820-480q0-138-91.5-234T500-820v680Z"/></svg>', light_mode: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M579-381q41-41 41-99t-41-99q-41-41-99-41t-99 41q-41 41-41 99t41 99q41 41 99 41t99-41Zm-240.5 42.5Q280-397 280-480t58.5-141.5Q397-680 480-680t141.5 58.5Q680-563 680-480t-58.5 141.5Q563-280 480-280t-141.5-58.5ZM200-450H40v-60h160v60Zm720 0H760v-60h160v60ZM450-760v-160h60v160h-60Zm0 720v-160h60v160h-60ZM262-658l-100-97 43-44 96 100-39 41Zm494 496-98-100 41-41 99 98-42 43Zm-99-537 98-99 44 42-99 98-43-41ZM162-205l99-98 42 42-98 99-43-43Zm318-275Z"/></svg>', dark_mode: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M480-120q-150 0-255-105T120-480q0-150 105-255t255-105q8 0 17 .5t23 1.5q-36 32-56 79t-20 99q0 90 63 153t153 63q52 0 99-18.5t79-51.5q1 12 1.5 19.5t.5 14.5q0 150-105 255T480-120Zm0-60q109 0 190-67.5T771-406q-25 11-53.67 16.5Q688.67-384 660-384q-114.69 0-195.34-80.66Q384-545.31 384-660q0-24 5-51.5t18-62.5q-98 27-162.5 109.5T180-480q0 125 87.5 212.5T480-180Zm-4-297Z"/></svg>', keyboard_arrow_up: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M480-554 283-357l-43-43 240-240 240 240-43 43-197-197Z"/></svg>', keyboard_arrow_down: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M480-344 240-584l43-43 197 197 197-197 43 43-240 240Z"/></svg>' };

  // src/ui/ui.js
  var $ = (s) => document.querySelector(s);
  var run = window.browser.run;
  var svg = (name) => {
    const d = new DOMParser().parseFromString(icons_default[name], "image/svg+xml").documentElement;
    d.setAttribute("aria-hidden", "true");
    return document.importNode(d, true);
  };
  function el(tag, props = {}, ...kids) {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids.filter((k) => k != null));
    return e;
  }
  var ib = (icon2, title, onclick) => {
    const b = el("button", { type: "button", className: "ib", title, onclick }, svg(icon2));
    b.setAttribute("aria-label", title);
    return b;
  };
  var icon = (sel, name, title) => {
    const b = $(sel);
    b.replaceChildren(svg(name));
    if (title) {
      b.title = title;
      b.setAttribute("aria-label", title);
    }
  };
  document.querySelectorAll("[data-i]").forEach((b) => {
    b.prepend(svg(b.dataset.i));
    if (b.title) b.setAttribute("aria-label", b.title);
  });
  var state;
  var flipping = false;
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var panel = "";
  var lastTab;
  var seen = {};
  var host = (u) => {
    try {
      return new URL(u).host.replace(/^www\./, "");
    } catch {
      return u;
    }
  };
  var size = (n) => n < 1024 ? n + " \u0411" : n < 1048576 ? (n / 1024).toFixed(0) + " \u041A\u0411" : n < 1073741824 ? (n / 1048576).toFixed(1) + " \u041C\u0411" : (n / 1073741824).toFixed(2) + " \u0413\u0411";
  var once = (key, value, draw) => {
    const j = JSON.stringify(value);
    if (seen[key] !== j) {
      seen[key] = j;
      draw();
    }
  };
  var dial = window.createDialPage({ el, svg, ib, run, still, redraw: () => {
    if (state && !flipping) render();
  } });
  var start = (t) => !t.url && !t.priv && !t.error;
  function render() {
    const tab = state.tabs.find((t) => t.id === state.activeId);
    if (!tab) return;
    once("colors", state.colors, () => {
      for (const [k, v] of Object.entries(state.colors)) document.documentElement.style.setProperty("--" + k, v);
    });
    once("tabs", [state.activeId, state.tabs.map((t) => [t.id, t.title, t.url, t.icon, t.loading, t.pin, t.priv, t.audible, t.muted, t.asleep]), state.split], drawTabs);
    if (tab.id !== lastTab) {
      $("#url").value = tab.url;
      closeFind(false);
      lastTab = tab.id;
    } else if (document.activeElement !== $("#url")) $("#url").value = tab.url;
    $("#back").disabled = !tab.back;
    $("#forward").disabled = !tab.forward;
    $("#reload").disabled = !tab.url;
    once("reload", tab.loading, () => icon("#reload", tab.loading ? "close" : "refresh", tab.loading ? "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C" : "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C (F5)"));
    $("#progress").className = tab.loading ? "on" : "";
    const lock = !tab.url ? "search" : tab.url.startsWith("https:") && tab.error !== "cert" ? "lock" : "warning";
    once("lock", lock, () => {
      icon("#lock", lock);
      $("#lock").className = lock === "warning" ? "bad" : "";
      $("#lock").title = { lock: "\u0421\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435 \u0437\u0430\u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u043E", warning: "\u0421\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435 \u043D\u0435 \u0437\u0430\u0449\u0438\u0449\u0435\u043D\u043E", search: "" }[lock];
    });
    const marked = state.bookmarks.some((b) => b.url === tab.url);
    $("#star").hidden = !tab.url;
    $("#star").classList.toggle("on", marked);
    once("star", marked, () => icon("#star", marked ? "star-fill" : "star", marked ? "\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u0437\u0430\u043A\u043B\u0430\u0434\u043E\u043A (Ctrl+D)" : "\u0412 \u0437\u0430\u043A\u043B\u0430\u0434\u043A\u0438 (Ctrl+D)"));
    $("#ads").hidden = !/^https?:/.test(tab.url) || !!tab.error;
    once("ads", [tab.adsAllowed, tab.blocked], () => {
      const b = $("#ads");
      b.className = tab.adsAllowed ? "off" : "";
      b.replaceChildren(svg(tab.adsAllowed ? "remove_moderator" : "shield"), tab.adsAllowed ? "\u0412\u044B\u043A\u043B" : String(tab.blocked));
      b.title = tab.adsAllowed ? "\u0420\u0435\u043A\u043B\u0430\u043C\u0430 \u043D\u0430 \u044D\u0442\u043E\u043C \u0441\u0430\u0439\u0442\u0435 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0430. \u041D\u0430\u0436\u043C\u0438, \u0447\u0442\u043E\u0431\u044B \u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u0442\u044C" : `\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E: ${tab.blocked}. \u041D\u0430\u0436\u043C\u0438, \u0447\u0442\u043E\u0431\u044B \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u043A\u0443 \u043D\u0430 \u044D\u0442\u043E\u043C \u0441\u0430\u0439\u0442\u0435`;
      b.setAttribute("aria-label", b.title);
    });
    $("#zoom").hidden = tab.zoom === 100;
    $("#zoom").textContent = tab.zoom + "%";
    once("theme", state.theme, () => {
      const [i, t] = { system: ["contrast", "\u041A\u0430\u043A \u0432 Windows"], light: ["light_mode", "\u0421\u0432\u0435\u0442\u043B\u0430\u044F"], dark: ["dark_mode", "\u0422\u0451\u043C\u043D\u0430\u044F"] }[state.theme];
      $("#theme").replaceChildren(svg(i), "\u0422\u0435\u043C\u0430");
      $("#theme").title = "\u0422\u0435\u043C\u0430: " + t;
    });
    once("incognito", state.priv, () => {
      const b = $("#incognito");
      b.replaceChildren(svg("domino_mask"), state.priv ? "Закончить" : "Инкогнито");
      b.title = state.priv ? "Закрыть вкладки инкогнито и стереть всё, что они сохранили" : "Новая вкладка инкогнито (Ctrl+Shift+N)";
      b.classList.toggle("on", state.priv);
    });
const pair = state.split?.includes(tab.id) ? state.split : null, failed = pair && state.tabs.find((t) => pair.includes(t.id) && t.error), shown = failed || tab;
    $("#url").placeholder = `Поиск в ${state.engine} или адрес сайта`;
    once("page", [shown.id, shown.priv, !shown.url, shown.error, pair, pair && tab.id, start(shown) && dial.key(state)], () => drawPage(shown, pair, tab.id));
    drawPanel();
  }
  // Вкладки живут в DOM постоянно, поэтому открытие и закрытие можно анимировать
  var tabEls = /* @__PURE__ */ new Map();
  var dragTab = 0, tabOrder = "";
  function makeTab(id) {
    const e = el("div", { tabIndex: 0, onclick: () => run("select", id), onkeydown: (k) => {
      if (k.target === e && (k.key === "Enter" || k.key === " ")) run("select", id);
    }, onauxclick: (m) => {
      if (m.button === 1) run("close", id);
    }, oncontextmenu: (m) => {
      m.preventDefault();
      run("tab-menu", id);
    }, draggable: true, ondragstart: (d) => {
      dragTab = id;
      d.dataTransfer.effectAllowed = "move";
      d.dataTransfer.setData("text/plain", state.tabs.find((t) => t.id === id)?.url || "");
      e.classList.add("lifted");
    }, ondragend: () => {
      dragTab = 0;
      e.classList.remove("lifted");
    }, ondragover: (d) => {
      if (!dragTab) return;
      d.preventDefault();
      if (dragTab === id) return;
      const ids = state.tabs.map((t) => t.id), right = ids.indexOf(id) > ids.indexOf(dragTab), middle = $("#tabs").getBoundingClientRect().x + e.offsetLeft - $("#tabs").offsetLeft + e.offsetWidth / 2;
      if (right ? d.clientX > middle : d.clientX < middle) run("move", dragTab, id);
    }, ondrop: (d) => d.preventDefault() });
    e.setAttribute("role", "tab");
    return e;
  }
  function fillTab(e, t) {
    const name = t.title || (t.url ? host(t.url) : t.priv ? "Инкогнито" : "Новая вкладка"), on = t.id === state.activeId;
    e.classList.add("tab");
    e.classList.toggle("on", on);
    e.classList.toggle("pin", !!t.pin);
    e.classList.toggle("private", !!t.priv);
    e.classList.toggle("asleep", !!t.asleep);
    e.classList.toggle("half", !!state.split?.includes(t.id));
    e.title = name + (t.asleep ? "\nСпит, проснётся по нажатию" : "");
    e.setAttribute("aria-selected", on);
    const drawn = JSON.stringify([name, t.icon, t.priv, t.audible, t.muted]);
    if (e.drawn === drawn) return;
    e.drawn = drawn;
    const dot = el("span", { className: "dot" }, svg(t.priv ? "domino_mask" : "public"));
    let mark = dot;
    if (t.icon) {
      mark = el("img", { src: t.icon, alt: "" });
      mark.onerror = () => mark.replaceWith(dot);
    }
    const small = (cls, i, title, name2) => {
      const b = el("button", { className: cls, title, onclick: act(() => run(name2, t.id)) }, svg(i));
      b.setAttribute("aria-label", title + ": " + name);
      return b;
    };
    e.replaceChildren(
      mark,
      el("b", { textContent: name }),
      ...t.muted || t.audible ? [small("x sound", t.muted ? "volume_off" : "volume_up", t.muted ? "Включить звук" : "Выключить звук", "mute")] : [],
      small("x shut", "close", "Закрыть (Ctrl+W)", "close")
    );
  }
  function drawTabs() {
    const box = $("#tabs"), first = !tabEls.size, live = new Set(state.tabs.map((t) => t.id));
    for (const [id, e] of tabEls) if (!live.has(id)) {
      tabEls.delete(id);
      e.classList.remove("in", "on");
      e.classList.add("out");
      e.inert = true;
      setTimeout(() => e.remove(), still.matches ? 0 : 200);
    }
    // Соседи плавно уступают место, когда вкладку переносят
    const order = state.tabs.map((t) => t.id), same = [...order].sort().join() === tabOrder.split(",").filter(Boolean).map(Number).sort().join(), was = same && order.join() !== tabOrder && !still.matches ? new Map([...tabEls].map(([id, e]) => [id, e.offsetLeft])) : null;
    tabOrder = order.join();
    let next = box.firstElementChild;
    const skip = () => {
      while (next?.classList.contains("out")) next = next.nextElementSibling;
    };
    for (const t of state.tabs) {
      let e = tabEls.get(t.id);
      if (!e) {
        tabEls.set(t.id, e = makeTab(t.id));
        if (!first) {
          e.classList.add("in");
          setTimeout(() => e.classList.remove("in"), 300);
        }
      }
      fillTab(e, t);
      skip();
      if (e === next) next = next.nextElementSibling;
      else box.insertBefore(e, next);
    }
    if (was) for (const [id, e] of tabEls) if (id !== dragTab && was.get(id) !== e.offsetLeft) e.animate([{ translate: was.get(id) - e.offsetLeft + "px 0" }, { translate: "0 0" }], { duration: 200, easing: "cubic-bezier(.2,0,0,1)" });
  }
  function drawPage(tab, pair, current) {
    const page = $("#page");
    if (start(tab)) {
      if (dial.ready()) dial.draw(page, state);
      return;
    }
    dial.clear(page);
    page.className = pair && tab.error ? "side-" + pair.indexOf(tab.id) : "";
    if (tab.error) {
      const [h, p] = { cert: ["\u041D\u0435\u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0435 \u0441\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435", "\u0421\u0435\u0440\u0442\u0438\u0444\u0438\u043A\u0430\u0442 \u0441\u0430\u0439\u0442\u0430 \u043D\u0435 \u043F\u0440\u043E\u0448\u0451\u043B \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0443. \u0421\u0442\u0440\u0430\u043D\u0438\u0446\u0430 \u043D\u0435 \u043E\u0442\u043A\u0440\u044B\u0442\u0430, \u0447\u0442\u043E\u0431\u044B \u043D\u0438\u043A\u0442\u043E \u043D\u0435 \u043F\u0435\u0440\u0435\u0445\u0432\u0430\u0442\u0438\u043B \u0442\u0432\u043E\u0438 \u0434\u0430\u043D\u043D\u044B\u0435."], crash: ["\u0421\u0442\u0440\u0430\u043D\u0438\u0446\u0430 \u043F\u0435\u0440\u0435\u0441\u0442\u0430\u043B\u0430 \u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C", "\u041E\u0431\u043D\u043E\u0432\u0438 \u0435\u0451, \u043E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435 \u0432\u043A\u043B\u0430\u0434\u043A\u0438 \u043D\u0435 \u043F\u043E\u0441\u0442\u0440\u0430\u0434\u0430\u043B\u0438."] }[tab.error] || ["\u0421\u0430\u0439\u0442 \u043D\u0435 \u043E\u0442\u043A\u0440\u044B\u043B\u0441\u044F", /INTERNET_DISCONNECTED/.test(tab.error) ? "\u041D\u0435\u0442 \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442\u0430. \u041F\u0440\u043E\u0432\u0435\u0440\u044C \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435." : /NAME_NOT_RESOLVED/.test(tab.error) ? "\u0422\u0430\u043A\u043E\u0433\u043E \u0430\u0434\u0440\u0435\u0441\u0430 \u043D\u0435\u0442. \u041F\u0440\u043E\u0432\u0435\u0440\u044C, \u043D\u0435\u0442 \u043B\u0438 \u043E\u043F\u0435\u0447\u0430\u0442\u043A\u0438." : "\u041A\u043E\u0434 \u043E\u0448\u0438\u0431\u043A\u0438: " + tab.error];
      page.replaceChildren(el("div", { className: "empty" }, svg("warning"), el("h3", { textContent: h }), el("div", { textContent: p }), el("button", { className: "filled", textContent: "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C", onclick: () => {
        run("select", tab.id);
        run("reload");
      } })));
    } else if (!tab.url && tab.priv) {
      const list = (title, ...items) => el("div", { className: "card" }, el("h3", { textContent: title }), el("ul", {}, ...items.map((t) => el("li", { textContent: t }))));
      page.replaceChildren(el(
        "div",
        { className: "start private" },
        el("div", { className: "mask" }, svg("domino_mask")),
        el("h1", { textContent: "Режим инкогнито" }),
        el(
          "div",
          { className: "cards" },
          list("Сотрётся, когда закроешь", "история и адреса страниц", "куки, вход на сайты, кеш", "список загрузок"),
          list("Останется", "скачанные файлы и закладки", "сайты и провайдер по-прежнему видят твой IP", "расширения здесь выключены")
        ),
        el("button", { className: "filled", textContent: "Закончить и стереть", onclick: () => run("incognito-end") })
      ));
    } else if (pair) page.replaceChildren(el("div", { className: "halves" }, ...pair.map((id) => el("i", { className: id === current ? "on" : "" }))));
    else page.replaceChildren();
  }
  var row = (i, title, sub, onclick, ...end) => el("div", { className: "row", tabIndex: 0, onclick, onkeydown: (e) => {
    if (e.key === "Enter" && e.target === e.currentTarget) onclick();
  } }, svg(i), el("div", {}, el("b", { textContent: title }), typeof sub === "string" ? el("small", { textContent: sub }) : sub), ...end);
  var act = (f) => (e) => {
    e.stopPropagation();
    f();
  };
  var panelTimer;
  function showPanel(open) {
    const p = $("#panel");
    if (open) {
      clearTimeout(panelTimer);
      p.hidden = false;
      p.classList.remove("out");
    } else if (!p.hidden && !p.classList.contains("out")) {
      p.classList.add("out");
      panelTimer = setTimeout(() => {
        p.hidden = true;
        p.classList.remove("out");
      }, still.matches ? 0 : 180);
    }
  }
  function extensionRows() {
    const button = (text, name) => el("button", { className: "text", textContent: text, onclick: () => run(name) });
    const rows = [el("div", { className: "adds" }, state.storeId ? el("button", { className: "filled", textContent: "Установить с этой страницы", onclick: () => run("ext-store") }) : null, button("Из файла .crx или .zip", "ext-file"), button("Из папки", "ext-folder"))];
    if (state.priv) rows.push(el("div", { className: "hint", textContent: "Во вкладках инкогнито расширения не работают." }));
    for (const x of state.extensions) {
      const toggle = el("button", { type: "button", className: "switch", title: x.on ? "Выключить" : "Включить", onclick: act(() => run("ext-toggle", x.key)) });
      toggle.setAttribute("role", "switch");
      toggle.setAttribute("aria-checked", !!x.on);
      toggle.setAttribute("aria-label", x.name);
      const r = row("extension", x.name, x.error ? "Не запустилось: " + x.error : x.version + (x.on && x.page ? " \xB7 открыть" : ""), () => {
        if (x.on && x.page) run("ext-open", x.key);
      }, toggle, ib("close", "Удалить расширение", act(() => run("ext-remove", x.key))));
      if (x.icon) r.querySelector("svg").replaceWith(el("img", { src: x.icon, alt: "" }));
      rows.push(r);
    }
    if (!state.extensions.length) rows.push(el("div", { className: "empty" }, svg("extension"), "Открой расширение в магазине Chrome, и здесь появится кнопка установки"));
    return rows;
  }
  function drawPanel() {
    showPanel(!!panel);
    document.querySelectorAll("[data-panel]").forEach((b) => {
      b.classList.toggle("on", b.dataset.panel === panel);
      b.setAttribute("aria-pressed", b.dataset.panel === panel);
    });
    if (!panel) return;
    $("#clear").hidden = panel !== "history" || !state.history.length;
    once("panel", [panel, state[panel], panel === "extensions" && [state.storeId, state.priv]], () => {
      $("#panel h2").textContent = { bookmarks: "\u0417\u0430\u043A\u043B\u0430\u0434\u043A\u0438", history: "\u0418\u0441\u0442\u043E\u0440\u0438\u044F", downloads: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0438", extensions: "Расширения" }[panel];
      const top = $("#list").scrollTop, rows = [];
      if (panel === "bookmarks") for (const b of state.bookmarks) rows.push(row("public", b.title, host(b.url), () => run("open", b.url), ib("close", "\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u0437\u0430\u043A\u043B\u0430\u0434\u043E\u043A", act(() => run("remove-bookmark", b.url)))));
      if (panel === "extensions") rows.push(...extensionRows());
      if (panel === "history") {
        let day = "";
        for (const h of state.history.slice(0, 500)) {
          const date = new Date(h.time), d = date.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? "\u0421\u0435\u0433\u043E\u0434\u043D\u044F" : date.toLocaleDateString("ru", { day: "numeric", month: "long" });
          if (d !== day) rows.push(el("div", { className: "day", textContent: day = d }));
          rows.push(row("history", h.title, date.toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" }) + " \xB7 " + host(h.url), () => run("open", h.url), ib("close", "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0438\u0437 \u0438\u0441\u0442\u043E\u0440\u0438\u0438", act(() => run("remove-history", h.url, h.time)))));
        }
      }
      if (panel === "downloads") for (const d of state.downloads) {
        const going = d.state === "progress";
        const sub = going ? el("div", {}, d.total ? el("progress", { max: d.total, value: d.received }) : null, el("small", { textContent: size(d.received) + (d.total ? " \u0438\u0437 " + size(d.total) : "") })) : d.state === "completed" ? size(d.received) + " \xB7 \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0432 \u043F\u0430\u043F\u043A\u0435" : d.state === "cancelled" ? "\u041E\u0442\u043C\u0435\u043D\u0435\u043D\u043E" : "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u043F\u0440\u0435\u0440\u0432\u0430\u043B\u0430\u0441\u044C";
        rows.push(row("download", d.name, sub, () => {
          if (d.state === "completed") run("show-download", d.id);
        }, ib("close", going ? "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0443" : "\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u0441\u043F\u0438\u0441\u043A\u0430", act(() => run(going ? "cancel-download" : "remove-download", d.id)))));
      }
      $("#list").replaceChildren(...rows.length ? rows : [el("div", { className: "empty" }, svg({ bookmarks: "bookmarks", history: "history", downloads: "download" }[panel]), { bookmarks: "\u0417\u0430\u043A\u043B\u0430\u0434\u043E\u043A \u043F\u043E\u043A\u0430 \u043D\u0435\u0442", history: "\u0418\u0441\u0442\u043E\u0440\u0438\u044F \u043F\u0443\u0441\u0442\u0430", downloads: "\u0417\u0430\u0433\u0440\u0443\u0437\u043E\u043A \u043F\u043E\u043A\u0430 \u043D\u0435\u0442" }[panel])]);
      $("#list").scrollTop = top;
    });
  }
  var freshTimer;
  function setPanel(p) {
    if (p && p !== panel) {
      const l = $("#list");
      l.classList.remove("fresh");
      l.offsetWidth;
      l.classList.add("fresh");
      l.scrollTop = 0;
      clearTimeout(freshTimer);
      freshTimer = setTimeout(() => l.classList.remove("fresh"), 500);
    }
    panel = p;
    seen.panel = "";
    if (state) drawPanel();
  }
  function closeFind(refocus = true) {
    if ($("#find").hidden) return;
    $("#find").hidden = true;
    $("#count").textContent = "";
    if (refocus) run("find-end");
  }
  // Подсказки: открытые вкладки, табло, закладки и история
  var hints = [], picked = -1, hintsOn = false;
  function findHints(text) {
    const q = text.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), found = /* @__PURE__ */ new Map();
    if (!q) return [];
    const add = (kind, title, url, points, id) => {
      const old = found.get(url);
      if (old) {
        old.points += 1;
        return;
      }
      const at = host(url), name = (title || "").toLowerCase(), where = (at + url.slice(url.indexOf("://") + 3)).toLowerCase();
      if (!words.every((w) => name.includes(w) || where.includes(w))) return;
      found.set(url, { kind, title: title || at, url, id, points: points + (at.startsWith(q) ? 100 : name.startsWith(q) ? 50 : 0) });
    };
    for (const t of state.tabs) if (t.url && t.id !== state.activeId && t.priv === state.priv) add("tab", t.title, t.url, 12, t.id);
    for (const x of dial.sites()) add("dashboard", x.title, x.url, 20);
    for (const x of state.bookmarks) add("star", x.title, x.url, 15);
    for (const x of state.history) add("history", x.title, x.url, 0);
    found.delete(state.tabs.find((t) => t.id === state.activeId)?.url);
    const list = [...found.values()].sort((a, b) => b.points - a.points).slice(0, 6);
    if (!/^\S+\.\S{2,}$|^https?:/.test(q)) list.unshift({ kind: "search", title: text.trim(), url: "" });
    return list;
  }
  function showHints() {
    hintsOn = hints.length > 0;
    if (!hintsOn) return run("suggest", null);
    const r = $("#address").getBoundingClientRect();
    run("suggest", { x: r.x - 12, y: r.bottom + 4, width: r.width + 24, selected: picked, items: hints.map((h) => ({ svg: icons_default[h.kind], title: h.title.slice(0, 200), sub: h.kind === "search" ? "Найти в " + state.engine : (h.kind === "tab" ? "Перейти на вкладку · " : "") + host(h.url) })) });
  }
  function hideHints() {
    if (hintsOn) run("suggest", null);
    hintsOn = false;
    picked = -1;
  }
  function openHint(h) {
    hideHints();
    if (h.kind === "tab") {
      $("#url").value = state.tabs.find((t) => t.id === state.activeId).url;
      run("select", h.id);
    } else run("open", h.url || h.title);
    $("#url").blur();
  }
  $("#url").oninput = () => {
    hints = findHints($("#url").value);
    picked = -1;
    showHints();
  };
  $("#url").onblur = hideHints;
  addEventListener("resize", hideHints);
  $("#address").onsubmit = (e) => {
    e.preventDefault();
    if (hintsOn && hints[picked]) return openHint(hints[picked]);
    if ($("#url").value.trim()) {
      hideHints();
      run("open", $("#url").value);
      $("#url").blur();
    }
  };
  // Первый щелчок выделяет адрес целиком, чтобы новый текст его заменил
  $("#url").onmousedown = (e) => {
    if (document.activeElement === $("#url") && document.hasFocus()) return;
    e.preventDefault();
    $("#url").focus();
    $("#url").select();
  };
  $("#url").onfocus = () => $("#url").select();
  $("#url").onkeydown = (e) => {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && hints.length && $("#url").value.trim()) {
      e.preventDefault();
      const n = hints.length + 1;
      picked = hintsOn ? (picked + 1 + (e.key === "ArrowDown" ? 1 : -1) + n) % n - 1 : 0;
      showHints();
    }
    if (e.key === "Escape") {
      if (hintsOn) return hideHints();
      $("#url").value = state.tabs.find((t) => t.id === state.activeId).url;
      $("#url").select();
    }
  };
  $("#new").onclick = () => run("new");
  $("#back").onclick = () => run("back");
  $("#forward").onclick = () => run("forward");
  $("#reload").onclick = () => run(state.tabs.find((t) => t.id === state.activeId).loading ? "stop" : "reload");
  $("#ads").onclick = () => run("ads");
  $("#star").onclick = () => {
    run("bookmark");
    if (!still.matches) $("#star").animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 300, easing: "cubic-bezier(.2,0,0,1)" });
  };
  $("#incognito").onclick = () => run(state.priv ? "incognito-end" : "incognito");
  $("#tools").onclick = () => run("tools");
  $("#zoom").onclick = () => run("zoom", 0);
  $("#theme").onclick = () => run("theme");
  document.querySelectorAll("[data-panel]").forEach((b) => b.onclick = () => setPanel(panel === b.dataset.panel ? "" : b.dataset.panel));
  $("#panel-close").onclick = () => setPanel("");
  $("#clear").onclick = () => run("clear-history");
  $("#needle").oninput = () => {
    if ($("#needle").value) run("find", $("#needle").value, true, true);
    else $("#count").textContent = "";
  };
  $("#find").onsubmit = (e) => {
    e.preventDefault();
    run("find", $("#needle").value, true, false);
  };
  $("#prev").onclick = () => run("find", $("#needle").value, false, false);
  $("#find-close").onclick = () => closeFind();
  $("#find").onkeydown = (e) => {
    if (e.key === "Escape") closeFind();
  };
  window.browser.onState((s) => {
    const flip = state && state.priv !== s.priv;
    state = s;
    if (flipping) return;
    if (!flip || still.matches) {
      render();
      requestAnimationFrame(() => document.documentElement.classList.add("ready"));
      return;
    }
    // Инкогнито расходится кругом от своей кнопки, а при выходе собирается обратно в неё
    const b = $("#incognito").getBoundingClientRect(), root = document.documentElement;
    root.style.setProperty("--fx", b.x + b.width / 2 + "px");
    root.style.setProperty("--fy", b.y + 20 + "px");
    root.style.setProperty("--fr", Math.ceil(Math.hypot(innerWidth - b.x, Math.max(b.y + 20, innerHeight - b.y))) + "px");
    root.classList.remove("ready", "enter", "leave");
    root.classList.add(s.priv ? "enter" : "leave");
    flipping = true;
    const change = document.startViewTransition(() => {
      flipping = false;
      render();
    });
    change.ready.catch(() => {
    });
    change.finished.finally(() => {
      root.classList.remove("enter", "leave");
      root.classList.add("ready");
    });
  });
  var snackTimer;
  function snack(text, command2) {
    $("#snack")?.remove();
    clearTimeout(snackTimer);
    const s = el("div", { id: "snack" }, text, command2 ? el("button", { className: "text", textContent: "Вернуть", onclick: () => {
      run(command2);
      s.remove();
    } }) : null);
    s.setAttribute("role", "status");
    ($("dialog[open]") || document.body).append(s);
    snackTimer = setTimeout(() => s.remove(), 6000);
  }
  window.browser.onEvent((name, a, b) => {
    dial.event(name, a);
    if (name === "snack") snack(a, b);
    if (name === "pick" && hints[a]) openHint(hints[a]);
    if (name === "focus-address") $("#url").focus(), $("#url").select();
    if (name === "panel") setPanel(!b && panel === a ? "" : a);
    if (name === "find") {
      $("#find").hidden = false;
      $("#needle").focus();
      $("#needle").select();
    }
    if (name === "found") $("#count").textContent = b ? `${a} \u0438\u0437 ${b}` : "\u041D\u0435\u0442";
  });
  new ResizeObserver(() => {
    const r = $("#page").getBoundingClientRect();
    run("bounds", { x: r.x, y: r.y, width: r.width, height: r.height });
  }).observe($("#page"));
})();
