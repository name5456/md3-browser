import { createRequire } from 'module'; const require=createRequire(import.meta.url);
const { _electron } = require('playwright-core'); const http=require('http'),fs=require('fs'),cp=require('child_process');
const HERE=require('path').dirname(require('url').fileURLToPath(import.meta.url)), T=fs.mkdtempSync(require('os').tmpdir()+'/md3-'), DISP=process.env.DISPLAY||':77';
cp.execSync(`ffmpeg -loglevel error -f lavfi -i testsrc=d=2:s=320x180 -f lavfi -i sine=d=2 -c:v libvpx -c:a libopus ${T}/v.webm`);
const D=T+'/data',DL=T+'/dl'; for(const d of [D,DL]){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})}
const S=T+'/shots'; fs.rmSync(S,{recursive:true,force:true}); fs.mkdirSync(S);
let fav=[];
const srv=http.createServer((q,r)=>{ const c=q.headers.cookie||'';
 if(q.url.startsWith('/fav')){fav.push(q.url);r.setHeader('content-type','image/png');r.setHeader('cache-control','max-age=9999');return r.end(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64'))}
 if(q.url==='/v.webm'){r.setHeader('content-type','video/webm');return r.end(fs.readFileSync(T+'/v.webm'))}
 if(q.url==='/video'){r.setHeader('content-type','text/html');return r.end('<title>video</title><video src=/v.webm loop controls>')}
 if(q.url==='/file'){r.setHeader('content-disposition','attachment; filename="secret.txt"');return r.end('x'.repeat(5000))}
 r.setHeader('content-type','text/html;charset=utf-8'); r.setHeader('set-cookie','who='+(q.url.includes('priv')?'priv':'norm')+';max-age=9999');
 r.end(`<link rel=icon href="/fav${q.url.slice(1)}.png"><title>Страница ${q.url.slice(1)}</title><h1>cookie:${c}</h1><script>localStorage.n=(+localStorage.n||0)+1</script>`)}).listen(8123,'127.0.0.1');
const X=T+'/ext/myext'; fs.rmSync(T+'/ext',{recursive:true,force:true}); fs.mkdirSync(X+'/_locales/ru',{recursive:true});
fs.writeFileSync(X+'/manifest.json',JSON.stringify({manifest_version:3,name:'__MSG_n__',default_locale:'ru',version:'1.2',action:{default_popup:'p.html'},permissions:['storage'],content_scripts:[{matches:['http://127.0.0.1/*'],js:['c.js']}]}));
fs.writeFileSync(X+'/_locales/ru/messages.json',JSON.stringify({n:{message:'Тестовое'}})); fs.writeFileSync(X+'/c.js','document.documentElement.dataset.ext="yes"'); fs.writeFileSync(X+'/p.html','<h1>popup</h1>');
cp.execSync('cd '+T+'/ext && python3 -m zipfile -c e.zip myext'); const z=fs.readFileSync(T+'/ext/e.zip'); const h=Buffer.alloc(12); h.write('Cr24');h.writeUInt32LE(3,4);h.writeUInt32LE(5,8); fs.writeFileSync(T+'/ext/e.crx',Buffer.concat([h,Buffer.from('hello'),z]));
let bad=0; const ok=(n,c,x='')=>{console.log(c?'ok  ':'FAIL',n,c?'':x); if(!c)bad++;};
const zz=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=8000)=>{const e=Date.now()+ms; let v; while(Date.now()<e){ try{v=await f(); if(v) return v}catch{} await zz(50)} return v};
let app,ui,st;
async function start(){ app=await _electron.launch({executablePath:require('electron'),args:['--no-sandbox',process.env.APP||HERE+'/../app'],env:{...process.env,MD3_DATA:D,DISPLAY:DISP}});
 app.process().stderr.on('data',d=>{const s=''+d; if(/TypeError|ReferenceError/.test(s)) bad++; if(/Error|rror:/.test(s)&&!/dbus|gpu|gl_|viz|ALSA|vaapi/i.test(s)) console.log('ERR',s.slice(0,300))});
 ui=await until(async()=>app.windows().find(w=>w.url().includes('index.html'))); ui.on('pageerror',e=>{console.log('PAGEERR',e.message);bad++});
 await app.evaluate(({app,dialog,Menu},DL)=>{app.setPath('downloads',DL); global.dl=[]; global.ans=0; dialog.showMessageBox=async(w,o)=>{dl.push(o.message+'|'+(o.detail||'')); return{response:ans}}; dialog.showOpenDialog=async()=>({canceled:false,filePaths:[global.pick]}); const b=Menu.buildFromTemplate; Menu.buildFromTemplate=t=>{global.menu=t; return {popup(){}}}},DL);
 await ui.evaluate(()=>window.browser.onState(s=>window.S=s)); await ui.evaluate(()=>window.browser.run('remove-history','x',0)); await zz(900);}
const run=(...a)=>ui.evaluate(a=>window.browser.run(...a),a), get=()=>ui.evaluate(()=>window.S);
const pg=(code)=>app.evaluate(async({webContents},c)=>{const w=webContents.getAllWebContents().filter(w=>w.getURL().startsWith('http')); const o=[];for(const x of w)o.push([x.getURL(),await x.executeJavaScript(c)]);return o},code);
const shot=n=>process.env.SHOTS&&cp.execSync(`DISPLAY=${DISP} import -window root ${S}/${n}.png`);
const act=async()=>{const s=await get(); return s.tabs.find(t=>t.id===s.activeId)};
const U='http://127.0.0.1:8123/';
await start();
await run('open',U+'norm1'); await until(async()=>(await act()).title.includes('norm1')); await run('bookmark'); await zz(300);
await run('new'); await zz(500); shot('01-start');
const frames=async(tag,n)=>{const p=cp.spawn('ffmpeg',['-loglevel','error','-y','-f','x11grab','-framerate','30','-video_size','1280x820','-i',DISP,'-t',''+n,`${S}/${tag}-%02d.png`]); return new Promise(r=>p.on('close',r))};
let f=frames('in',1.2); await zz(350); await ui.click('#incognito'); await f; await zz(300);
let s=await get(); ok('incognito opens',s.priv&&(await act()).priv); shot('02-incog');
await run('open',U+'priv1'); await until(async()=>(await act()).title.includes('priv1')&&(await act()).icon); s=await get();
ok('no private history',!s.history.some(x=>x.url.includes('priv')),JSON.stringify(s.history)); ok('icon is data url',(await act()).icon.startsWith('data:'));
ok('cookies isolated',(await pg('document.querySelector("h1").textContent')).find(x=>x[0].includes('priv'))[1]==='cookie:',''); ok('fav once',fav.filter(x=>x.includes('priv')).length>=1);
await run('ads'); await zz(500); ok('ads off only private',(await act()).adsAllowed); 
await run('open',U+'file'); await until(async()=>(await get()).downloads[0]?.state==='completed'); await run('open',U+'priv2'); await zz(600);
await run('shot'); ok('shot saved',await until(async()=>fs.readdirSync(DL).some(x=>x.endsWith('.png'))),fs.readdirSync(DL)); await run('pdf'); ok('pdf saved',await until(async()=>fs.readdirSync(DL).some(x=>x.endsWith('.pdf')))); 
await run('new'); await zz(300); ok('new inherits private',(await act()).priv); await zz(1000);
let j=fs.readFileSync(D+'/browser.json','utf8'); ok('file has no private trace',!/priv|secret|"127.0.0.1"/.test(j),j); 
shot('03-incog-panel');
f=frames('out',1.2); await zz(350); await ui.click('#incognito'); await f; await zz(300); s=await get();
ok('ended',!s.priv&&!s.tabs.some(t=>t.priv)&&s.tabs.length===2,JSON.stringify(s.tabs)); ok('private downloads gone',!s.downloads.length); ok('ads allowed not leaked',!s.tabs.some(t=>t.adsAllowed));
ok('closed excludes private',await(async()=>{await run('reopen');await zz(300);return !(await get()).tabs.some(t=>t.url.includes('priv'))})());
await run('incognito'); await run('open',U+'priv3'); await until(async()=>(await act()).title.includes('priv3')); ok('second round clean',(await pg('document.querySelector("h1").textContent+localStorage.n')).find(x=>x[0].includes('priv3'))[1]==='cookie:1','');
// close the private one by one
await run('close'); await zz(400); ok('closing last returns',!(await get()).priv);
// extensions
for(const [m,p] of [['ext-file',T+'/ext/e.crx'],['ext-folder',X]]){ await app.evaluate((_,p)=>{global.pick=p},p); await run(m); await until(async()=>(await get()).extensions.length===1); s=await get(); ok(m+' installed',s.extensions[0]?.name==='Тестовое'&&!s.extensions[0].error,JSON.stringify([s.extensions,await app.evaluate(()=>dl)]));
 if(m==='ext-file'){await run('new');await run('open',U+'e1');await until(async()=>(await act()).title.includes('e1'));ok('content script runs',(await pg('document.documentElement.dataset.ext')).find(x=>x[0].includes('e1'))[1]==='yes');
 await run('incognito');await run('open',U+'e2');await until(async()=>(await act()).title.includes('e2'));ok('not in incognito',!(await pg('document.documentElement.dataset.ext||""')).find(x=>x[0].includes('e2'))[1]);await run('incognito-end');await zz(300);
 await run('ext-open',s.extensions[0].key); ok('popup',await until(()=>app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().some(w=>w.webContents.getURL().endsWith('p.html')))));
 await run('ext-toggle',s.extensions[0].key);await zz(400);await run('reload');await zz(600);ok('off',!(await pg('document.documentElement.dataset.ext||""')).find(x=>x[0].includes('e1'))[1]);
 await run('ext-remove',s.extensions[0].key);await zz(400);ok('removed',!(await get()).extensions.length&&!fs.readdirSync(D+'/extensions').length)}}
await app.evaluate(()=>{global.pick=0;global.ans=1}); await app.evaluate((_,p)=>{global.pick=p},T+'/ext/e.crx'); await run('ext-file'); await zz(400); ok('cancel leaves nothing',(await get()).extensions.length===1&&fs.readdirSync(D+'/extensions').length===1); await app.evaluate(()=>{global.ans=0});
fs.writeFileSync(T+'/ext/bad.crx','junk junk junk junk junk junk junk'); await app.evaluate((_,p)=>{global.pick=p},T+'/ext/bad.crx'); await run('ext-file'); await zz(400); ok('bad file message',(await app.evaluate(()=>dl.at(-1))).startsWith('Расширение не установилось'));
// real store
await run('new'); await run('open','https://chromewebstore.google.com/detail/dark-reader/eimadpbcbfnmbkopoojfekhnkhdbieeh'); if(await until(async()=>(await get()).storeId,20000)){await run('ext-store'); const r=await until(async()=>(await get()).extensions.length===2,20000); ok('store install',r,await app.evaluate(()=>dl.at(-1))); console.log(await app.evaluate(()=>dl.slice(-2)));
 await run('open',U+'dark');await zz(2500);console.log('darkreader', (await pg('document.documentElement.outerHTML.includes("darkreader")')).find(x=>x[0].includes('/dark')), JSON.stringify((await get()).extensions.map(({icon,...e})=>e)))} else ok('store page',false,JSON.stringify(await act()));
await ui.click('[data-panel=extensions]'); await zz(600); shot('04-ext');
// tabs
s=await get(); const last=s.tabs.at(-1).id; await run('tab-menu',last); await zz(200); await app.evaluate(()=>menu[0].click()); await zz(300); s=await get(); ok('pin goes first',s.tabs[0].id===last&&s.tabs[0].pin); 
await run('mute',last); await zz(200); ok('mute',(await get()).tabs[0].muted); shot('05-pin');
await run('pip'); await zz(500); ok('pip no video message',(await app.evaluate(()=>dl.at(-1))).startsWith('На странице нет видео'));
await run('new'); await run('open',U+'video'); await until(async()=>(await act()).title==='video'); await zz(500);
await app.evaluate(({webContents})=>webContents.getAllWebContents().find(w=>w.getURL().endsWith('/video')).executeJavaScript('document.querySelector("video").play()',true));
ok('sound mark',await until(async()=>(await act()).audible)); shot('08-sound'); const c0=await app.evaluate(()=>dl.length); await run('pip'); ok('pip on',await until(async()=>(await pg('!!document.pictureInPictureElement')).find(x=>x[0].endsWith('/video'))[1])&&c0===await app.evaluate(()=>dl.length)); await run('pip'); ok('pip off',await until(async()=>!(await pg('!!document.pictureInPictureElement')).find(x=>x[0].endsWith('/video'))[1]));
await run('tools'); await zz(200); ok('tools menu',await app.evaluate(()=>menu.length===8)); await ui.click('#panel-close'); await zz(400); ok('panel closes',await ui.evaluate(()=>document.querySelector('#panel').hidden));
for(let i=0;i<12;i++) await run('new'); for(let i=0;i<9;i++) await run('close'); await run('incognito'); await run('incognito-end'); await run('incognito'); await zz(900); s=await get();
ok('dom matches state',await ui.evaluate(()=>{const e=[...document.querySelectorAll('.tab')];return e.length===S.tabs.length&&e.findIndex(x=>x.classList.contains('on'))===S.tabs.findIndex(t=>t.id===S.activeId)&&!document.querySelector('.tab.in,.tab.out')})); ok('mode in sync',s.priv&&await ui.evaluate(()=>document.querySelector('#incognito').classList.contains('on')));
await run('theme'); await zz(500); await run('theme'); await zz(500);
await app.evaluate(({BrowserWindow})=>{BrowserWindow.getAllWindows().find(w=>!w.getParentWindow()).setSize(640,440)}); await zz(400); shot('06-small');
const n=(await get()).tabs.filter(t=>!t.priv).length; await app.close(); await start(); s=await get(); ok('restart: tabs, pin, ext kept, no private',s.tabs.length===n&&s.tabs[0].pin&&!s.priv&&s.extensions.length===2&&s.extensions.every(x=>x.id&&!x.error),JSON.stringify([n,s.tabs.length,s.extensions.map(e=>e.error)])); shot('07-restart');
const all=cp.execSync(`grep -rlE "priv[123]" ${D} || true`).toString(); ok('no private urls anywhere in profile',!all,all);
await app.close(); console.log(bad?`BAD ${bad}`:'ALL OK'); process.exit(bad?1:0);
