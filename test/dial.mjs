// Табло, подсказки, два сайта рядом, сон и перенос вкладок
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { _electron } = require('playwright-core'); const http = require('http'), fs = require('fs'), cp = require('child_process'), os = require('os'), path = require('path');
const HERE = path.dirname(require('url').fileURLToPath(import.meta.url)), D = fs.mkdtempSync(os.tmpdir() + '/dial-'), DISP = process.env.DISPLAY || ':77', S = process.env.SHOTS;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const asked = [];
http.createServer((q, r) => { asked.push(q.url);
  if (q.url === '/big.png') { r.setHeader('content-type', 'application/octet-stream'); return r.end(png); }
  if (q.url === '/apple-touch-icon.png' || q.url === '/favicon.ico') { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', 'text/html;charset=utf-8');
  r.end(`<link rel="icon" sizes="16x16" href="/small.png"><link rel='apple-touch-icon' href=/big.png><title>Сайт ${q.url.slice(1)}</title><body style="height:4000px"><h1>${q.url}</h1><input id=i>`);
}).listen(8124, '127.0.0.1');
const U = 'http://127.0.0.1:8124/';
let bad = 0; const ok = (n, c, x = '') => { console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const zz = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 6000) => { const e = Date.now() + ms; let v; while (Date.now() < e) { try { v = await f(); if (v) return v; } catch {} await zz(50); } return v; };
let app, ui;
async function start() {
  app = await _electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', process.env.APP || HERE + '/../app'], env: { ...process.env, MD3_DATA: D, DISPLAY: DISP } });
  app.process().stderr.on('data', (d) => { if (/TypeError|ReferenceError|Unhandled/.test(d)) { bad++; console.log('ERR', ('' + d).slice(0, 400)); } });
  ui = await until(() => app.windows().find((w) => w.url().includes('index.html'))); ui.on('pageerror', (e) => { console.log('PAGEERR', e.message); bad++; });
  await app.evaluate(({ Menu }) => { Menu.buildFromTemplate = (t) => { global.menu = t; return { popup() {} }; }; });
  await ui.evaluate(() => { window.browser.onState((s) => window.S = s); window.browser.onEvent((n, a) => { if (n === 'dial') window.DIAL = a; }); window.browser.run('dial-set', {}); window.browser.run('remove-history', 'x', 0); });
  await until(() => ui.evaluate(() => window.S && window.DIAL)); await zz(500);
}
const run = (...a) => ui.evaluate((a) => window.browser.run(...a), a), get = () => ui.evaluate(() => S), dial = () => ui.evaluate(() => DIAL.items);
const act = async () => { const s = await get(); return s.tabs.find((t) => t.id === s.activeId); };
const views = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].contentView.children.filter((v) => v.webContents && v.getVisible()).map((v) => [v.webContents.getURL(), v.getBounds()]));
const visit = async (u) => { await run('open', U + u); return until(async () => (await act()).title === 'Сайт ' + u); };
const pick = (label) => app.evaluate((_, l) => { const f = (m) => { for (const i of m) { if (i.label === l) return i; const s = i.submenu && f(i.submenu); if (s) return s; } }; const i = f(menu); if (!i || i.enabled === false) return false; i.click(); return true; }, label);
const shot = (n) => S && cp.execSync(`DISPLAY=${DISP} import -window root ${S}/${n}.png`);
const names = async () => (await dial()).map((x) => x.items ? '[' + x.items.map((i) => i.title) + ']' : x.title).join();
const site = (t) => ui.locator('.site', { has: ui.locator(`b:text-is("${t}")`) }).first();

fs.writeFileSync(D + '/browser.json', JSON.stringify({ bookmarks: [{ url: U + 'mark', title: 'Моя закладка' }, { url: 'https://vk.com/', title: 'ВК мой' }] }));
await start();
let d = await dial(); ok('закладки перенесены, пусто добито до 9', d.length === 9 && d[0].title === 'Моя закладка' && d.filter((x) => x.url.includes('vk.com')).length === 1, d.map((x) => x.title));
ok('значок найден по разметке', await until(async () => (await dial())[0].icon.startsWith('data:image/png')) && asked.includes('/big.png') && !asked.includes('/small.png'), asked);
await until(async () => (await dial()).every((x) => x.icon), 12000); await zz(400); console.log('значки:', (await dial()).filter((x) => x.icon).length, 'из 9', (await dial()).filter((x) => !x.icon).map((x) => x.title)); shot('d1');
for (const x of (await dial()).slice(1)) await run('dial-remove', x.id);
await zz(300); ok('удаление с возвратом', (await dial()).length === 1 && await ui.locator('#snack').isVisible()); await ui.click('#snack button'); await zz(200); ok('вернули', (await dial()).length === 2, await names());
await run('dial-remove', (await dial())[1].id); await zz(200);
// окно добавления
await ui.click('.plus'); await ui.fill('.dlg input >> nth=0', 'просто слова'); await ui.click('.dlg .filled'); ok('не адрес: ошибка', (await ui.textContent('.dlg .bad')).includes('example.com')); shot('d2');
await ui.fill('.dlg input >> nth=0', '127.0.0.1:8124/a'); await ui.fill('.dlg input >> nth=1', 'А'); await ui.keyboard.press('Enter'); await zz(300); ok('добавлен через окно', (await names()) === 'Моя закладка,А' && !await ui.locator('.dlg').count(), await names());
for (const t of ['Б', 'В', 'Г']) await run('dial-add', U + t, t); await zz(500);
// перетаскивание мышью
const drag = async (a, b, k) => { const A = await site(a).boundingBox(), B = await site(b).boundingBox(); await ui.mouse.move(A.x + A.width / 2, A.y + 20); await ui.mouse.down(); await ui.mouse.move(A.x + A.width / 2 + 12, A.y + 24, { steps: 3 }); await ui.mouse.move(B.x + B.width * k, B.y + B.height / 2, { steps: 8 }); await zz(100); shot('drag-' + k); await ui.mouse.up(); await zz(500); };
await drag('Г', 'А', 0.1); ok('перенос перед', (await names()) === 'Моя закладка,Г,А,Б,В', await names());
await drag('Г', 'В', 0.9); ok('перенос после', (await names()) === 'Моя закладка,А,Б,В,Г', await names());
await drag('Б', 'А', 0.5); ok('папка из двух', (await names()) === 'Моя закладка,[А,Б],В,Г', await names());
await drag('В', 'Папка', 0.5); ok('в папку', (await names()) === 'Моя закладка,[А,Б,В],Г', await names());
await drag('Папка', 'Г', 0.5); ok('папка в сайт не кладётся', (await names()).includes('[А,Б,В]') && (await dial()).length === 3, await names());
await site('Папка').click(); await zz(400); shot('d3'); ok('папка открылась', await ui.locator('.dlg .site').count() === 3);
await ui.locator('.dlg .site').nth(1).click({ button: 'right' }); await zz(100); ok('вынести', await pick('Вынести из папки')); await zz(300); ok('вынесено', await ui.locator('.dlg .site').count() === 2 && (await names()).includes('[А,В]'), await names());
await ui.locator('.dlg .site').first().click(); ok('сайт из папки открылся', await until(async () => (await act()).url === U + 'a') && !await ui.locator('.dlg').count(), await act());
await run('new'); await zz(400); await site('Папка').click({ button: 'right' }); await zz(100); await pick('Переименовать'); await zz(300); await ui.fill('.dlg input', 'Работа'); await ui.keyboard.press('Enter'); await zz(200); ok('папку переименовали', (await dial()).some((x) => x.title === 'Работа' && x.items));
await site('Работа').click({ button: 'right' }); await zz(100); await pick('Разобрать папку'); await zz(300); ok('папку разобрали', !(await names()).includes('['), await names());
await site('Г').click({ button: 'right' }); await zz(100); await pick('Изменить'); await zz(200); await ui.fill('.dlg input >> nth=0', U + 'gg'); await ui.keyboard.press('Enter'); await zz(200); ok('адрес изменён', (await dial()).some((x) => x.title === 'Г' && x.url === U + 'gg'));
// оформление
await ui.click('[title="Настроить табло"]'); await zz(300); await ui.click('.dlg [data-opt=sizel]'); await ui.click('.dlg [data-wall=sea]'); await zz(300); shot('d4'); ok('фон и размер', await ui.evaluate(() => document.querySelector('#page').dataset.wall === 'sea' && !!document.querySelector('.size-l')));
fs.writeFileSync(D + '/bad.png', 'junk'); await ui.setInputFiles('.dlg input[type=file]', D + '/bad.png'); ok('битая картинка', await until(async () => (await ui.textContent('.dlg .bad')).includes('не открылась')));
cp.execSync(`ffmpeg -loglevel error -y -f lavfi -i "gradients=s=3000x1500:c0=navy:c1=orange:d=1" -frames:v 1 ${D}/w.png`); await ui.setInputFiles('.dlg input[type=file]', D + '/w.png'); ok('своя картинка', await until(() => ui.evaluate(() => document.querySelector('#page').dataset.wall === 'own' && document.querySelector('#page').style.backgroundImage.includes('data:image/jpeg')))); await ui.click('.dlg .filled'); await zz(400); shot('d5'); await run('dial-set', { size: 'm' });
// поисковик
await ui.click('.engine'); await zz(100); await pick('Яндекс'); await zz(200); ok('поисковик сменился', (await ui.getAttribute('.search input', 'placeholder')) === 'Найти в Яндекс' && (await get()).engine === 'Яндекс');
await ui.fill('.search input', 'кот и пёс'); await run('dial-set', { often: true }); await zz(200); ok('набранное не пропало', await ui.inputValue('.search input') === 'кот и пёс'); await ui.press('.search input', 'Enter'); ok('ищет в Яндексе', await until(async () => (await act()).url.includes('yandex') || (await act()).url.includes('ya.ru')), await act());
// подсказки поверх сайта
await visit('history-page'); await visit('other'); await ui.click('#url'); await ui.keyboard.type('hist'); ok('подсказки видны над сайтом', await until(async () => { const v = await views(); return v.at(-1)[0].endsWith('suggest.html') && v.length === 2; }), await views()); await zz(400); shot('d6');
await ui.keyboard.press('ArrowDown'); await ui.keyboard.press('ArrowDown'); await ui.keyboard.press('Enter'); ok('стрелки и Enter', await until(async () => (await act()).url === U + 'history-page'), await act()); ok('список закрылся', (await views()).length === 1);
await visit('other'); await ui.click('#url'); await ui.keyboard.type('history-p'); await until(async () => (await views()).length === 2); await zz(300);
const sw = await until(() => app.windows().find((w) => w.url().includes('suggest.html'))); await sw.locator('.hint-row').nth(1).click(); ok('выбор мышью', await until(async () => (await act()).url === U + 'history-page'), await act());
await ui.click('#url'); await ui.keyboard.type('hist'); await until(async () => (await views()).length === 2); await ui.keyboard.press('Escape'); await zz(150); ok('Escape закрывает', (await views()).length === 1);
// рядом
const one = (await act()).id; await run('new'); await visit('two'); const two = (await act()).id;
await run('tab-menu', one); await zz(100); ok('рядом', await pick('Открыть рядом с текущей')); await zz(500); let v = await views(); ok('обе половины на экране', v.length === 2 && v.every((x) => Math.abs(x[1].width - v[0][1].width) < 2), v); shot('d7');
await app.evaluate(({ webContents }) => webContents.getAllWebContents().find((w) => w.getURL().endsWith('history-page')).focus()); ok('фокус выбирает половину', await until(async () => (await act()).id === one), await act());
await run('new'); await zz(300); ok('новая вкладка на весь экран', (await views()).length === 0); await run('select', two); await zz(300); ok('пара вернулась', (await views()).length === 2);
await run('open', 'http://127.0.0.1:9/'); await until(async () => (await act()).error); await zz(300); shot('d8'); ok('ошибка в своей половине', (await views()).length === 1 && await ui.evaluate(() => /side-/.test(document.querySelector('#page').className))); await visit('two');
await run('close'); await zz(300); ok('закрыли половину: вторая на весь экран', (await act()).id === one && !(await get()).split && (await views()).length === 1, await get().then((s) => s.split));
// сон
await app.evaluate(({ webContents }) => webContents.getAllWebContents().find((w) => w.getURL().endsWith('history-page')).executeJavaScript('scrollTo(0,900);i.value="черновик"')); await zz(6000); await run('new'); await visit('third'); const before = await app.evaluate(({ webContents }) => webContents.getAllWebContents().length);
await run('sleep', one); ok('вкладка уснула', await until(async () => (await get()).tabs.find((t) => t.id === one)?.asleep) && await until(async () => await app.evaluate(({ webContents }) => webContents.getAllWebContents().length) === before - 1)); await zz(300); shot('d9');
await run('select', one); await until(async () => (await act()).title === 'Сайт history-page' && !(await act()).loading); await zz(500); const st = await app.evaluate(({ webContents }) => webContents.getAllWebContents().find((w) => w.getURL().endsWith('history-page')).executeJavaScript('[scrollY,i.value]')); ok('проснулась с историей и прокруткой', (await act()).back && st[0] === 900, [st, await act()]); console.log('после сна:', st);
// перенос вкладок мышью
const ids = async () => (await get()).tabs.map((t) => t.id), was = await ids(); const box = async (i) => ui.locator('.tab').nth(i).boundingBox(); const A = await box(0), B = await box(was.length - 1);
await ui.mouse.move(A.x + 30, A.y + 18); await ui.mouse.down(); await ui.mouse.move(A.x + 45, A.y + 18, { steps: 3 }); await ui.mouse.move(B.x + B.width * .8, B.y + 18, { steps: 25 }); await zz(200); shot('d10'); await ui.mouse.up(); await zz(300); const now = await ids(); ok('вкладка переехала в конец', now.at(-1) === was[0] && now.length === was.length, [was, now]);
ok('полоса совпадает', await ui.evaluate(() => { const e = [...document.querySelectorAll('.tab')]; return e.length === S.tabs.length && e.findIndex((x) => x.classList.contains('on')) === S.tabs.findIndex((t) => t.id === S.activeId); }));
// страница на табло и обратно
await visit('page'); await run('dial-page'); await zz(200); ok('страница на табло', (await dial()).some((x) => x.url === U + 'page')); await run('dial-page'); await zz(200); ok('и обратно', !(await dial()).some((x) => x.url === U + 'page'));
for (let i = 0; i < 3; i++) for (const n of ['x', 'y']) { await run('open', `http://localhost:8124/${n}`); await until(async () => (await act()).url.endsWith('/' + n) && !(await act()).loading); }
await run('new'); await zz(400); ok('частые сайты', (await ui.locator('.often .chip').allTextContents()).includes('localhost:8124'), await ui.locator('.often .chip').allTextContents());
await run('incognito'); await zz(800); ok('в инкогнито табла нет', !await ui.locator('.site').count() && !await ui.evaluate(() => document.querySelector('#page').dataset.wall)); await run('dial-page'); await run('incognito-end'); await zz(800);
await run('theme'); await run('theme'); await run('dial-set', { wall: 'forest' }); await zz(700); shot('d11'); await run('dial-set', { wall: 'own' }); await zz(200); const kept = await names(); await app.close(); await start(); ok('после перезапуска всё на месте', (await names()) === kept && (await get()).engine === 'Яндекс' && await ui.evaluate(() => DIAL.wall === 'own'), await names());
await app.close();
fs.writeFileSync(D + '/dial.json', '{"items":'); await start(); ok('битый файл табла не мешает запуску', (await dial()).length === 9 && fs.existsSync(D + '/dial.json.broken')); await app.close();
// табло из 1.2.0: старые сайты один раз меняются на новые
const t = (id, title, url) => ({ id, title, url, icon: '' });
fs.writeFileSync(D + '/dial.json', JSON.stringify({ size: 'l', often: false, wall: 'sea', items: [t('a', 'YouTube', 'https://www.youtube.com/'), t('b', 'ВКонтакте', 'https://vk.com/'), t('k', 'Кинопоиск', 'https://www.kinopoisk.ru/'), t('c', 'Группа', 'https://vk.com/club1'), { id: 'f', title: 'Папка', items: [t('g', 'Яндекс', 'https://ya.ru/'), t('h', 'Моё', U + 'my')] }, t('e', 'X свой', 'https://x.com/me')] }));
await start(); ok('старое табло обновлено', (await names()) === 'YouTube,Facebook,Threads,Группа,[DuckDuckGo,Моё],X свой' && await ui.evaluate(() => DIAL.size === 'l' && DIAL.wall === 'sea'), await names());
await run('dial-remove', (await dial()).find((x) => x.title === 'Threads').id); await zz(200); await app.close(); await start(); ok('удалённое не возвращается', !(await names()).includes('Threads'), await names()); await app.close();
console.log(bad ? `BAD ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
