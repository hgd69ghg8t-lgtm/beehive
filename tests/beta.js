// The beta shares a web address with the live game. It must never read or change a live save, or the other way round
const {chromium}=require('./play'),fs=require('fs'),path=require('path'),page=require('../build.js');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const LIVE='http://beehive.test/beehive/',BETA=LIVE+'beta/',OURS='beehive-beta-';let r;
T('index.html is the live build of src',page()===fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'));
const world=async o=>{const c=await b.newContext({viewport:{width:1366,height:768},news:true,...o});await c.route('**/*',q=>q.fulfill({contentType:'text/html; charset=utf-8',body:q.request().url()===BETA?page(true):q.request().url()===LIVE?page():''}));
 // note every name either game touches, whichever way it asks
 await c.addInitScript(()=>{globalThis.asked=[];for(const f of ['getItem','setItem','removeItem']){const g=Storage.prototype[f];Storage.prototype[f]=function(k,...a){asked.push(String(k));return g.call(this,k,...a)}}for(const f of ['clear','key']){const g=Storage.prototype[f];Storage.prototype[f]=function(...a){asked.push('*'+f);return g.apply(this,a)}}});return c};
const go=async(c,u)=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(u);return p},stored=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
const pick=(all,beta)=>JSON.stringify(Object.entries(all).filter(([k])=>k.startsWith(OURS)===beta).sort());
const play=(p,name,seats)=>p.evaluate(([name,seats])=>{$('dlg').open&&$('dlg').close();Object.assign(S,{tut:-1,guide:0,pm:name,seats,terms:3,forms:1e6});for(let i=0;i<20;i++)step(1);hire(0);save();return S.pm},[name,seats]);
const c=await world(),live=await go(c,LIVE);await play(live,'Live',44);const names=Object.keys(await stored(live)).sort();
T('the live game keeps the names it has always used',names.join()==='beehive-save-v1,beehive-save-v1-tab,beehive-seen',names);
// A game saves as it closes, and other tabs can be slow to see that. So take before and after in one tab, moving from page to page
let p=live;await p.goto(BETA);const before=pick(await stored(p),false);
r=await p.evaluate(()=>[S.seats,S.pm,S.all,$('dlg').open]);T('beta starts fresh beside a live save, at the welcome',r[0]===0&&r[1]===''&&r[2]===0&&!r[3]&&await p.waitForSelector('#coName',{timeout:3000}).then(()=>true,()=>false),r);
// everything that stores something: play, save, reload, start over, a broken save, what's new
const asked=new Set(),note=async()=>(await p.evaluate(()=>asked)).forEach(k=>asked.add(k));
await play(p,'Beta',7);await note();await p.reload();r=await p.evaluate(()=>[S.pm,S.seats]);T('beta keeps its own save',r.join()==='Beta,7',r);
await p.evaluate(()=>{$('dlg').open&&$('dlg').close();setTab('set');$('wipe').click();$('dlg').querySelector('[data-x=y]').click()});await note();T('starting over in beta works',await p.evaluate(()=>S.pm==='' ));
await p.goto(LIVE+'blank');await p.evaluate(k=>localStorage.setItem(k,'{broken'),OURS+'save-v1');await p.goto(BETA);await note(); // from a blank page, as the game saves when it closes
r=await stored(p);T('a broken beta save is kept under a beta name',r[OURS+'save-v1-unreadable']==='{broken',Object.keys(r));
await play(p,'Beta',9);await p.evaluate(()=>{localStorage.removeItem(SEEN);newsOnce();$('dlg').open&&$('dlg').close()});await note();
T('beta only ever asks for its own names',asked.size>3&&[...asked].every(k=>k.startsWith(OURS)),[...asked]);
T('the live save is exactly as it was',pick(await stored(p),false)===before);
// both open at once: neither pauses the other
const l2=await go(c,LIVE);r=[await l2.evaluate(()=>{save();return [paused,S.pm,S.seats]}),await p.evaluate(()=>{save();return [paused,S.pm,S.seats]})];T('both can be open at once',JSON.stringify(r)==='[[false,"Live",44],[false,"Beta",9]]',r);
await l2.goto(LIVE+'blank');await l2.close();await p.goto(LIVE+'blank');const mid=pick(await stored(p),true);await p.goto(LIVE);await play(p,'Live',45);r=await p.evaluate(()=>asked);T('the live game never asks for a beta name',r.length>3&&r.every(k=>!k.startsWith(OURS)&&k[0]!=='*'),r);r=pick(await stored(p),true);T('or changes one',mid.length>50&&r===mid,[r,mid]);
// any new kind of storage has to be thought about here first
const js=page(true),odd=js.match(/sessionStorage|indexedDB|document\.cookie|serviceWorker|BroadcastChannel|\bcaches\.|localStorage(?!\.(?:getItem|setItem|removeItem)\()/g);T('nothing else is stored',!odd,odd);
// a live game can be brought across by file
r=await p.evaluate(()=>JSON.stringify(S));const p3=await go(c,BETA);await p3.evaluate(()=>{$('dlg').open&&$('dlg').close()});await p3.setInputFiles('#file',{name:'beehive.json',mimeType:'application/json',buffer:Buffer.from(r)});await p3.click('[data-x=y]');T('a saved file from the live game opens in beta',await p3.evaluate(()=>S.pm==='Live'&&S.seats===45));
T('and still leaves the live save alone',JSON.parse((await stored(p3))['beehive-save-v1']).pm==='Live');
// it says so
for(const [n,o] of [['desktop',{}],['phone',{viewport:{width:360,height:640},isMobile:true,hasTouch:true}]]){const w=await world(o),q=await go(w,BETA),z=await go(w,LIVE);
 for(const big of [0,2]){r=await q.evaluate(big=>{$('dlg').open&&$('dlg').close();Object.assign(S,{tut:-1,guide:0,big,forms:2.6e14,fever:20,urg:20,seats:88,terms:8,laws:['team','calm']});looks();if(phone)setTab('home');paint();const e=document.querySelector('.beta'),a=e.getBoundingClientRect(),hit=i=>{const r=document.createRange();r.selectNodeContents($(i));const q=r.getBoundingClientRect();return a.left<q.right&&q.left<a.right&&a.top<q.bottom&&q.top<a.bottom};return [e.textContent,a.left>=0&&a.top>=0&&a.bottom<innerHeight&&a.width>20,['count','rate','boost','news','aimT'].filter(i=>$(i).getClientRects().length).some(hit),/^Beta/.test(document.title),$('verS').textContent]},big);T(`${n} text ${big}: says Beta, clear of everything else`,r[0]==='Beta'&&r[1]&&!r[2]&&r[3]&&/ Beta$/.test(r[4]),r);await q.screenshot({path:`beta ${n} ${big}.png`})}
 r=await z.evaluate(()=>[!!document.querySelector('.beta'),document.title,$('verS').textContent]);T(`${n}: the live game doesn't`,!r[0]&&!/beta/i.test(r[1]+r[2]),r)}
console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
