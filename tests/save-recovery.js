// Recovery. Whatever the browser refuses, and wherever a change of game is cut short, no government may be lost, and the game must not say it worked when it didn't
const {chromium,GAME,OLD}=require('./play'),fs=require('fs'),build=require('../build.js');(async()=>{const b=await chromium.launch(),errs=[],broke=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
// what each build may leave in the browser. MOVE is where a change is staged, and nothing may be left there
const names=beta=>{const P=beta?'beehive-beta-':'beehive-',s=P+'save-v1';return {P,SAVE:s,LAST:s+'-last',TAB:s+'-tab',MOVE:s+'-move',BAD:s+'-unreadable',ALL:[s,s+'-last',s+'-tab',s+'-kept',s+'-unreadable',P+'seen']}},N=names(false),NB=names(true);
// three governments that can be told apart: the one in play, an older one put away, and one in a file. E is a game with nothing in it
const A={...OLD['v28-promise'],card:5,pm:'Aroha'},L={...OLD.v35,card:5,pm:'Mere'},C={...OLD.v34,card:5,pm:'Hemi'},FILE=JSON.stringify(C),VIEW={viewport:{width:390,height:844}}; // a phone's width, which is where most play, and it loads a quarter faster than a computer's
const PLAIN=/(Your last game is back|Copy opened|New government sworn in)\./,BLOCKED=/, but this browser is blocking saves\./,CALLED_OFF=/This browser wouldn't keep the game you're playing, so nothing has changed\./,NOT_SAVED="Your game isn't being saved";
/* ---- in the page ---- */
// The fault. It stands between the game and the browser's storage, counts every call made once it's set, and can refuse one call, refuse every call from one on (which is also what the page dying looks like:
// nothing later arrives), or take a write and quietly do nothing with it. only: the kinds of call it counts and spoils. It goes when the page is loaded again, as a real fault does once the browser is put right.
// look(): what a player would find. The game in play, the last game on offer, any box, and every name in the browser
const kit=({n,probe})=>{const P=Storage.prototype,o={getItem:P.getItem,setItem:P.setItem,removeItem:P.removeItem},f={on:false,mode:'count',k:0,only:null,n:0,log:[]};
 for(const m in o)P[m]=function(key,...a){if(!f.on||this!==localStorage||f.only&&!f.only.includes(m))return o[m].call(this,key,...a);
  const i=++f.n;f.log.push(m.replace('Item','')+' '+key);
  if(f.mode==='kth'&&i===f.k||f.mode==='from'&&i>=f.k)throw new DOMException('x','QuotaExceededError');
  if(f.mode==='mute'&&i>=f.k&&m!=='getItem')return;
  return o[m].call(this,key,...a)};
 const sig=g=>[g.pm,g.terms,g.seats,g.own.join(),g.ups.length].join('|'),none=g=>!(g.all>0||g.terms>1);
 globalThis.FI={f,o,sig,arm(mode,k,only){Object.assign(f,{on:true,mode,k,only:only||null,n:0,log:[]})},off(){f.on=false},raw:k=>o.getItem.call(localStorage,k),
  look(probe){const d=$('dlg'),s={play:sig(S),hon:S.hon.length,empty:none(S),last:lastGame?sig(lastGame.g):'',lastHon:lastGame?lastGame.g.hon.length:0,lastEmpty:!!lastGame&&none(lastGame.g),why:lastGame?lastGame.why:'',all:S.all,paused,at:Date.now(),
    box:d.open?(d.querySelector('h2')||d).textContent.slice(0,60):'',keys:Object.keys(localStorage).sort(),saved:o.getItem.call(localStorage,n.SAVE)!==null,move:o.getItem.call(localStorage,n.MOVE)!==null};
   if(probe){const a=S.all;for(let i=0;i<10;i++)step(.1);s.rate=S.all-a} // what a second of play makes, to tell it from a day's worth
   return s}};
 return FI.look(probe)};
// Puts games in the browser and loads the page again. The page's own save as it closes is stopped, so it can't write over them (see keeping.js)
const sow=([n,cur,last])=>{const P=Storage.prototype,o=globalThis.TRUE||(globalThis.FI?FI.o:P),now=Date.now();globalThis.FI&&FI.off();window.name='';
 for(const k of Object.keys(localStorage))if(k.startsWith(n.P)&&(n.P!=='beehive-'||!k.startsWith('beehive-beta-')))o.removeItem.call(localStorage,k);
 if(cur)o.setItem.call(localStorage,n.SAVE,typeof cur==='string'&&cur!=='E'?cur:JSON.stringify({...(cur==='E'?{...fresh(),tut:-1,guide:0}:cur),t:now}));
 if(last)o.setItem.call(localStorage,n.LAST,JSON.stringify({at:now-864e5,why:'over',s:{...last,t:now-864e5}})); // put away yesterday. If it came back with yesterday's clock, a day of papers would be handed out
 P.setItem=P.removeItem=()=>{}};
// One change of game, as a player makes it, with the fault set just before the first press. kind: last (bring back my last game), over (start over), file (open a copy)
const act=async({kind,fault,text,n,play})=>{const d=$('dlg'),yes=()=>{const y=d.open&&d.querySelector('[data-x=y]');if(y)y.click();return !!y};
 d.open&&d.close();toasts.length=0;$('toast').textContent='';setTab('set');paint();const was=FI.look();
 FI.arm(fault?fault.mode:'count',fault?fault.k:0,fault&&fault.only);
 if(kind==='last'){$('lastB').click();yes()}else if(kind==='over'){$('wipe').click();yes()}
 else{const t=new DataTransfer();t.items.add(new File([text],'beehive-save.json',{type:'application/json'}));$('file').files=t.files;$('file').dispatchEvent(new Event('change'));
  for(let i=0;i<300&&!yes()&&!/Copy opened|nothing has changed|isn't a copy/.test(toasts.concat($('toast').textContent).join());i++)await new Promise(r=>setTimeout(r,5))} // the file is read first, which takes a moment
 const has=()=>{try{return FI.sig(clean(JSON.parse(FI.raw(n.SAVE))))===FI.sig(S)}catch{return false}},count=FI.f.n,log=FI.f.log.slice(),said=toasts.concat($('toast').textContent).join('|'),held=has(),mem=FI.look();
 setTab('set');paint();const r={was,count,log,said,held,mem,kept:has(),keepT:$('keepT').textContent};if(play){for(let i=0;i<10;i++)step(.1);r.after=S.all}return r}; // held: the browser has the game that's on the screen. kept: it still does, or does now, once Settings is open, since opening Settings saves. play: then a second of play, and after is the papers there are to lose
/* ---- out here ---- */
// A fault that is there as the page starts, which the one above can't be. The window's name says which, because that outlasts a reload: throw or mute spoil only the copy of a damaged save, all refuses every write
const spoil=()=>{const how=window.name,P=Storage.prototype,set=P.setItem,no=()=>{throw new DOMException('x','QuotaExceededError')};globalThis.TRUE={getItem:P.getItem,setItem:set,removeItem:P.removeItem};
 if(how==='throw'||how==='mute')P.setItem=function(k,v){if(/-unreadable$/.test(k)){if(how==='throw')no();return}return set.call(this,k,v)};
 if(how==='all'){P.setItem=no;P.removeItem=no}};
// "A,L": Aroha in play, Mere on offer. A government is known by its Prime Minister, terms, seats, staff and reforms, and by having every honour it had. Honours only count upwards: bringing a game back can earn one
const BY={},who=(sig,hon)=>BY[sig]&&hon>=BY[sig].hon?BY[sig].n:`?${sig}|${hon}`,nm=s=>(s.empty?'E':who(s.play,s.hon))+','+(s.last?(s.lastEmpty?'E':who(s.last,s.lastHon)):'');
// Once in thousands of loads, on a busy machine, Chromium has shown a page a browser with nothing in it, and the next load found everything there again. A page that finds no game at all
// is loaded once more, with its own saving stopped first so a new game can't be written over the one that's really there. If the game is truly gone it stays gone, and the checks say so
let blanks=0;const still=()=>{Storage.prototype.setItem=Storage.prototype.removeItem=()=>{}},reload=async p=>{for(let i=0;;i++){await p.reload();if(i>1||await p.evaluate(k=>localStorage.getItem(k)!==null,N.SAVE))return;blanks++;await p.evaluate(still)}},load=async(p,n,probe)=>{for(let i=0;;i++){await p.reload();const s=await p.evaluate(kit,{n,probe});if(s.saved||i>1)return s;blanks++;await p.evaluate(still)}};
const plant=async(p,cur,last,n=N)=>{await p.evaluate(sow,[n,cur,last]);return load(p,n)};
const again=(p,probe,n=N)=>load(p,n,probe);
const tab=async(c,u=GAME)=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(u);return p};
// four pages share the work, each in a browser of its own, and each case starts by clearing out the one before
const pg=[];for(let i=0;i<4;i++){const c=await b.newContext(VIEW);await c.addInitScript(spoil);pg.push(await tab(c))}
const pool=async jobs=>{const q=[...jobs];await Promise.all(pg.map(async p=>{while(q.length){const j=q.shift();try{await j(p)}catch(e){broke.push(String(e&&e.message||e).split('\n')[0].slice(0,200))}}}))};
{const s=await plant(pg[0],A,L);BY[s.play]={n:'A',hon:s.hon};BY[s.last]={n:'L',hon:s.lastHon};const c=await pg[0].evaluate(t=>{const g=clean(JSON.parse(t));return [FI.sig(g),g.hon.length]},FILE);BY[c[0]]={n:'C',hon:c[1]};T('the three governments can be told apart',Object.keys(BY).length===3&&nm(s)==='A,L',[BY,nm(s)])}
/* ---- every change of game, cut short at every step ---- */
// ok: how it may end. Either it happened or it didn't, and each government is in play or on offer. Starting over and opening a copy push out the older last game, as their boxes warn,
// but only when they happen. done: how it ends with nothing wrong. pre: what the player did first.
// dead: where the page dies, the next visit is one where the browser takes nothing, and only the visit after that can put things right (the three with two governments to lose)
const swap=()=>{$('lastB').click();$('dlg').querySelector('[data-x=y]').click();toasts.length=0};
const SC=[{n:'bringing back the last game to an empty one',cur:'E',last:L,kind:'last',ok:['L,','E,L','L,L'],done:'L,',says:'Your last game is back.'},
 {n:'swapping two games',cur:A,last:L,kind:'last',dead:true,ok:['L,A','A,L'],done:'L,A',says:'Your last game is back.'},
 {n:'swapping them back again',cur:A,last:L,pre:swap,kind:'last',ok:['L,A','A,L'],done:'A,L',says:'Your last game is back.'},
 {n:'starting over',cur:A,last:L,kind:'over',dead:true,ok:['E,A','A,L'],done:'E,A',says:'New government sworn in.'},
 {n:'opening a copy',cur:A,last:L,kind:'file',dead:true,ok:['C,A','A,L'],done:'C,A',says:'Copy opened.'},
 {n:'starting over from an empty game',cur:'E',last:L,kind:'over',ok:['E,L'],done:'E,L',says:'New government sworn in.'},
 {n:'opening a copy over an empty game',cur:'E',last:L,kind:'file',ok:['C,L','E,L'],done:'C,L',says:'Copy opened.'}];
const MODES=[{id:'kth',n:'the browser refuses any one step'},{id:'from',n:'the page dies at any step'},{id:'from',dead:true,n:'the page dies at any step and the browser takes nothing the next time either'},{id:'from',only:['setItem'],n:'the browser is full from any write on'},
 {id:'mute',only:['setItem','removeItem'],n:'the browser only pretends to save, from any write on'},{id:'from',only:['removeItem'],one:true,n:'the browser will not take anything away'}];
const run=async(p,sc,fault,dead)=>{await plant(p,sc.cur,sc.last);if(sc.pre)await p.evaluate(sc.pre);
 const r=await p.evaluate(act,{kind:sc.kind,fault,text:FILE,n:N,play:true});
 if(dead){await p.evaluate(()=>{window.name='all'});await p.reload();await p.evaluate(()=>{window.name=''})} // a visit where putting it right can't be finished either
 r.s1=await again(p);r.s2=await again(p,true);return r};
// first with nothing wrong, which also counts the steps there are to spoil
await pool(SC.map(sc=>async p=>{sc.clean=await run(p,sc,null)}));
for(const sc of SC){const r=sc.clean||{};sc.runs=[];if(!sc.clean){T(`${sc.n}: with nothing wrong it happens`,false,'did not run');continue}
 T(`${sc.n}: with nothing wrong it happens, says so plainly, and leaves nothing lying about`,nm(r.mem)===sc.done&&nm(r.s1)===sc.done&&r.said.includes(sc.says)&&r.held&&!r.mem.move&&r.mem.keys.every(k=>N.ALL.includes(k)),[nm(r.mem),nm(r.s1),r.said,r.held,r.mem.keys,r.log]);
 const cnt=only=>r.log.filter(l=>!only||only.includes(l.split(' ')[0]+'Item')).length;
 for(const [i,m] of MODES.entries()){if(!m.dead!==!sc.dead&&m.id==='from'&&!m.only)continue;const last=m.one?1:cnt(m.only)+(m.id==='kth'?2:0); // a couple past the end: the saves as Settings opens and as the page closes are steps too
  for(let k=1;k<=last;k++)sc.runs.push({m:i,k})}}
/* ---- a save that can't be opened, and a browser that won't keep its copy ---- */
// Before, the copy was never checked. The box said it had been kept, and ten seconds later the new game was saved over the only one there was
const RAW='{"v":1,"forms":310,"seats":12,"pm":"Aro';
const boxOf=p=>p.evaluate(()=>$('dlg').open?[...$('dlg').children].map(e=>e.innerHTML.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()).join(' | '):'');
const KEPT=/The damaged copy has been kept/,CANT="Your saved game couldn't be opened";
const damaged=how=>async()=>{let r;const c=await b.newContext({...VIEW,acceptDownloads:true});await c.addInitScript(spoil);const p=await tab(c),w=how==='throw'?'refuses the copy':how==='mute'?'only pretends to keep the copy':'keeps the copy';
 const there=()=>p.evaluate(([k,u,raw])=>TRUE.getItem.call(localStorage,k)===raw||TRUE.getItem.call(localStorage,u)===raw,[N.SAVE,N.BAD,RAW]);
 await p.evaluate(([k,raw,how])=>{TRUE.setItem.call(localStorage,k,raw);Storage.prototype.setItem=()=>{};window.name=how},[N.SAVE,RAW,how]);await reload(p);r=await boxOf(p);
 if(!how){T(`damaged save, and the browser ${w}: the box says it has been kept, and it has`,r.startsWith(CANT)&&KEPT.test(r)&&await p.evaluate(([u,raw])=>TRUE.getItem.call(localStorage,u)===raw,[N.BAD,RAW]),r);
  await p.click('dialog [data-x=ok]');r=await p.evaluate(k=>{S.pm='Fresh';save();let ok=false;try{ok=JSON.parse(TRUE.getItem.call(localStorage,k)).pm==='Fresh'}catch{}return [ok,canSave]},N.SAVE);await reload(p);
  T(`damaged save, and the browser ${w}: the new game saves, so the box does not come back`,r[0]&&r[1]&&await boxOf(p)===''&&await p.evaluate(([u,raw])=>S.pm==='Fresh'&&TRUE.getItem.call(localStorage,u)===raw,[N.BAD,RAW]),[r,await boxOf(p)]);await c.close();return}
 T(`damaged save, and the browser ${w}: the box does not say the damaged copy has been kept`,r.startsWith(CANT)&&!KEPT.test(r),r);
 if(await p.evaluate(()=>$('dlg').open&&!!$('dlg').querySelector('[data-x=ok]')))await p.click('dialog [data-x=ok]');
 r=await p.evaluate(()=>{for(let i=0;i<3;i++){for(let j=0;j<5;j++)step(.1);save()}dispatchEvent(new Event('pagehide'));save();return canSave});
 T(`${w}: playing on and saving does not write over the only copy there is`,await there(),[r,await p.evaluate(k=>TRUE.getItem.call(localStorage,k),N.SAVE)]);
 await reload(p);r=await boxOf(p);T(`${w}: next time the box is back, and the damaged save is still there`,r.startsWith(CANT)&&!KEPT.test(r)&&await there(),r);
 await p.evaluate(()=>{window.name=''});await reload(p);r=await boxOf(p);
 T(`${w}: once the browser will keep it, it is kept, and the box says so`,r.startsWith(CANT)&&KEPT.test(r)&&await p.evaluate(([u,raw])=>TRUE.getItem.call(localStorage,u)===raw,[N.BAD,RAW]),[r,await p.evaluate(u=>TRUE.getItem.call(localStorage,u),N.BAD)]);
 // the file comes last and from a box of its own, in case having the file is what lets the new game save
 await p.evaluate(([k,u,raw,how])=>{TRUE.setItem.call(localStorage,k,raw);TRUE.removeItem.call(localStorage,u);Storage.prototype.setItem=()=>{};window.name=how},[N.SAVE,N.BAD,RAW,how]);await reload(p);
 if(await p.evaluate(()=>$('dlg').open&&!!$('dlg').querySelector('[data-x=file]'))){const [d]=await Promise.all([p.waitForEvent('download'),p.click('dialog [data-x=file]')]),f=`damaged-${how}.txt`;await d.saveAs(f);r=fs.readFileSync(f,'utf8')}else r='no box to save it from';
 T(`${w}: "Save the damaged copy as a file" gives it exactly as it was found`,r===RAW,r);await c.close()};
/* ---- a browser that keeps nothing at all ---- */
// The game still has to be playable, and a file is then the only way to keep it
// stale: the browser took writes on an earlier visit and takes none now. The name of the tab that had the game then is still there, and can't be replaced
const nothing=stale=>async()=>{let r;const c=await b.newContext({...VIEW,acceptDownloads:true});if(!stale)await c.addInitScript(()=>{window.name='all'});await c.addInitScript(spoil);const p=await tab(c);
 if(stale){await p.evaluate(()=>{window.name='all'});await p.reload();r=await p.evaluate(()=>{save();return [paused,$('dlg').open?$('dlg').querySelector('h2').textContent:'']});
  T('a browser that kept the game on an earlier visit and keeps nothing now does not shut the player out as "Playing in another tab"',!r[0]&&!/another tab/.test(r[1]),r);await c.close();return}
 await p.evaluate(kit,{n:N});
 r=await p.evaluate(()=>{$('dlg').open&&$('dlg').close();Object.assign(S,{tut:-1,guide:0,pm:'Temp'});save();toasts.length=0;$('toast').textContent='';$('wipe').click();const y=$('dlg').querySelector('[data-x=y]');y&&y.click();
  const said=toasts.concat($('toast').textContent).join('|');setTab('set');paint();return [S.pm,S.all,said,$('keepT').textContent,Object.keys(localStorage)]});
 T('nothing can be saved: starting over still starts a new game, and Settings says it is not being saved',r[0]===''&&r[1]===0&&r[3]===NOT_SAVED&&!r[4].length,r);
 T('nothing can be saved: starting over does not just say "New government sworn in."',!PLAIN.test(r[2])&&BLOCKED.test(r[2]),r[2]);
 r=await p.evaluate(act,{kind:'file',text:FILE,n:N});T('nothing can be saved: a copy still opens',nm(r.mem)==='C,'&&r.keepT===NOT_SAVED,[nm(r.mem),r.said,r.keepT]);
 T('nothing can be saved: opening a copy does not just say "Copy opened."',!PLAIN.test(r.said)&&BLOCKED.test(r.said),r.said);
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:3000}).catch(()=>null),p.evaluate(()=>{$('dlg').open&&$('dlg').close();setTab('set');$('exp').click()})]);r={};if(d){await d.saveAs('blocked.json');try{r=JSON.parse(fs.readFileSync('blocked.json','utf8'))}catch{}}
 T('nothing can be saved: "Save a copy" still gives a file of the game on the screen',!!d&&r.pm==='Hemi'&&r.terms===C.terms&&r.seats===C.seats&&/^beehive-save-\d{4}-\d\d-\d\d\.json$/.test(d.suggestedFilename()),[r.pm,r.terms,d&&d.suggestedFilename()]);await c.close()};
/* ---- a second tab ---- */
// The other tab owns the game from the moment it opens. This one finds out the next time it saves, up to ten seconds later, and until then it must not move anything
const LIVE='http://beehive.test/beehive/',BETA=LIVE+'beta/',HTML={[LIVE]:build(),[BETA]:build(true)};
const world=async()=>{const c=await b.newContext(VIEW);await c.route('**/*',q=>q.fulfill({contentType:'text/html; charset=utf-8',body:HTML[q.request().url()]||''}));return c};
const all=p=>p.evaluate(()=>Object.entries(localStorage).sort()),part=(e,beta)=>JSON.stringify(e.filter(([k])=>k.startsWith(NB.P)===beta));
const two=(what,go)=>async()=>{const c=await world(),one=await tab(c,LIVE);await plant(one,A,L);const mine=await one.evaluate(k=>FI.raw(k),N.TAB),other=await tab(c,LIVE);
 await other.evaluate(()=>{Storage.prototype.setItem=Storage.prototype.removeItem=()=>{}}); // it has taken the game, and from here it writes nothing, so anything that changes was this tab's doing
 await one.waitForFunction(([k,mine])=>FI.raw(k)!==mine,[N.TAB,mine]);
 const r=await one.evaluate(async([go,n])=>{const d=$('dlg'),snap=()=>JSON.stringify([n.SAVE,n.LAST,n.MOVE,n.TAB].map(k=>FI.raw(k))),knew=paused,was=snap();FI.arm('count');
  if(go==='last'||go==='over'){$(go==='last'?'lastB':'wipe').click();const y=d.open&&d.querySelector('[data-x=y]');y&&y.click()}
  else{dispatchEvent(new Event('pagehide'));Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}
  return [knew,was===snap(),FI.f.log.filter(l=>!/^get /.test(l)),paused,d.open?d.querySelector('h2').textContent:'']},[go,N]);
 T(`another tab has the game, and this one has not noticed yet: ${what} changes nothing in the browser`,!r[0]&&r[1],r);
 const s=await other.evaluate(([n])=>[n.SAVE,n.LAST].map(k=>{try{const o=JSON.parse(localStorage.getItem(k));return (o.s||o).pm}catch{return ''}}).join(),[N]);
 T(`${what}: and the tab that has the game still finds both governments`,s==='Aroha,Mere',s);await c.close()};
/* ---- the live game and the beta, side by side ---- */
// They share a web address, so a change cut short in one must not reach the other's names
const side=beta=>async()=>{const c=await world(),n=beta?NB:N,m=beta?N:NB,who=beta?'the beta':'the live game',them=beta?'the live game':'the beta',p=await tab(c,beta?BETA:LIVE),q=await tab(c,beta?LIVE:BETA);
 await plant(q,L,A,m);await plant(p,A,L,n);await q.evaluate(()=>{$('dlg').open&&$('dlg').close();Storage.prototype.setItem=Storage.prototype.removeItem=()=>{}});await p.waitForTimeout(150);
 const before=part(await all(p),!beta),r=await p.evaluate(act,{kind:'last',fault:{mode:'from',k:2,only:['setItem']},text:'',n}),mid=part(await all(p),!beta),s1=await again(p,false,n),s2=await again(p,false,n),after=part(await all(p),!beta);
 T(`a swap cut short in ${who}: it asks only for its own names`,r.log.length>0&&r.log.every(l=>l.split(' ')[1].startsWith(NB.P)===beta),r.log);
 T(`a swap cut short in ${who}: ${them}'s game, last game and everything else are exactly as they were`,before.length>200&&before===mid&&mid===after,[before.length,mid.length,after.length]);
 const ks=JSON.parse(part(await all(p),beta)).map(e=>e[0]);T(`a swap cut short in ${who}: it still has both of its own governments, and nothing lying about`,['A,L','L,A'].includes(nm(s1))&&nm(s1)===nm(s2)&&ks.every(k=>n.ALL.includes(k)),[nm(s1),nm(s2),ks]);await c.close()};
/* ---- files from every older version ---- */
// Each opens as a copy over a game, swaps there and back, and is still there after a swap that was cut short
const old={open:[],swap:[],cut:[]};
const olds=f=>async p=>{await plant(p,A,null);const text=JSON.stringify({...OLD[f],pm:'Old '+f}),g=await p.evaluate(t=>{const g=clean(JSON.parse(t));return [FI.sig(g),g.hon.length]},text),is=(s,play)=>(play?s.play===g[0]&&s.hon>=g[1]&&nm(s).endsWith(',A'):nm(s).startsWith('A,')&&s.last===g[0]&&s.lastHon>=g[1])&&!s.move;
 let r=await p.evaluate(act,{kind:'file',text,n:N});if(!is(r.mem,true)||!r.held)old.open.push([f,nm(r.mem),r.said]);
 r=await p.evaluate(act,{kind:'last',n:N});const there=is(r.mem,false);r=await p.evaluate(act,{kind:'last',n:N});if(!there||!is(r.mem,true)||!PLAIN.test(r.said))old.swap.push([f,nm(r.mem),r.said,r.mem.box]);
 r=await p.evaluate(act,{kind:'last',fault:{mode:'from',k:2,only:['setItem']},n:N});const s1=await again(p),s2=await again(p,true);
 if(!(is(s1,true)||is(s1,false))||s1.play!==s2.play||s1.last!==s2.last||/bach/.test(s1.box+s2.box))old.cut.push([f,nm(s1),nm(s2),s1.box])};
/* ---- run them ---- */
const jobs=[];for(const sc of SC)for(const x of sc.runs)jobs.push(async p=>{const m=MODES[x.m];x.r=await run(p,sc,{mode:m.id,k:x.k,only:m.only},m.dead)});
jobs.push(damaged(''),damaged('throw'),damaged('mute'),nothing(false),nothing(true),two('"Bring back my last game"','last'),two('"Start over"','over'),two('closing or hiding it','hide'),side(true),side(false),...Object.keys(OLD).map(olds));
await pool(jobs);
// what a cut-short change must leave behind
const tag=x=>`${MODES[x.m].id}${MODES[x.m].dead?' dead':''}${MODES[x.m].only?' '+MODES[x.m].only.map(s=>s.replace('Item','')).join('+'):''} ${x.k}`,few=a=>a.length>5?[...a.slice(0,5),`and ${a.length-5} more`]:a;
for(const sc of SC){const done=sc.runs.filter(x=>x.r);let r;
 T(`${sc.n}: every case ran`,done.length===sc.runs.length&&!!sc.clean,[done.length,sc.runs.length]);
 /* 1: never lose a government */
 for(const [i,m] of MODES.entries()){if(!m.dead!==!sc.dead&&m.id==='from'&&!m.only)continue;r=done.filter(x=>x.m===i&&!sc.ok.includes(nm(x.r.s1))).map(x=>[tag(x),'was '+nm(x.r.was),'now '+nm(x.r.s1),x.r.log[x.k-1]||'after it']);
  T(`${sc.n}, and ${m.n}: after the page is loaded again every government is in play or on offer`,!r.length,few(r))}
 /* 3: and it stays that way */
 r=done.filter(x=>{const {s1,s2}=x.r;return s1.play!==s2.play||s1.last!==s2.last||s1.why!==s2.why||/bach/.test(s1.box+s2.box)||s2.all-s1.all>s2.rate*((s2.at-s1.at)/1000+2)*10+1}).map(x=>[tag(x),nm(x.r.s1),nm(x.r.s2),x.r.s1.box,x.r.s2.box,x.r.s2.all-x.r.s1.all,x.r.s2.rate]);
 T(`${sc.n}: loading the page a second time changes nothing, and no time away is paid out`,!r.length,few(r));
 /* 4: no false success */
 r=done.filter(x=>!x.r.held&&PLAIN.test(x.r.said)).map(x=>[tag(x),x.r.said]);T(`${sc.n}: it never says plainly that it worked when the browser does not have the game on the screen`,!r.length,few(r));
 r=done.filter(x=>!x.r.held&&!BLOCKED.test(x.r.said)&&!CALLED_OFF.test(x.r.said)).map(x=>[tag(x),x.r.said]);T(`${sc.n}: and then it says the browser is blocking saves, or that nothing has changed`,!r.length,few(r));
 r=done.filter(x=>CALLED_OFF.test(x.r.said)&&nm(x.r.mem)!==nm(x.r.was)).map(x=>[tag(x),'was '+nm(x.r.was),'on screen '+nm(x.r.mem)]);T(`${sc.n}: when it says nothing has changed, nothing on the screen has`,!r.length,few(r));
 r=done.filter(x=>CALLED_OFF.test(x.r.said)&&nm(x.r.s1)!==nm(x.r.was)&&(MODES[x.m].id!=='from'||MODES[x.m].only)).map(x=>[tag(x),'was '+nm(x.r.was),'after loading '+nm(x.r.s1)]);T(`${sc.n}: and nothing has when the page is loaded again, unless the page died and nobody was there to be told`,!r.length,few(r));
 r=done.filter(x=>MODES[x.m].id==='kth'&&x.k<=x.r.count&&nm(x.r.s1).split(',')[0]===nm(x.r.mem).split(',')[0]&&x.r.s1.all<x.r.after).map(x=>[tag(x),nm(x.r.s1),x.r.after,x.r.s1.all]);
 T(`${sc.n}: what is played after one step was refused is still there when the page is loaded again`,!r.length,few(r));
 r=done.filter(x=>!x.r.kept&&x.r.keepT!==NOT_SAVED).map(x=>[tag(x),x.r.keepT]);T(`${sc.n}: Settings says the game isn't being saved when it isn't`,!r.length,few(r));
 /* 5: nothing left where a change is staged, and nothing new in the browser */
 r=done.concat(sc.clean?[{m:0,k:0,r:sc.clean}]:[]).filter(x=>[x.r.s1,x.r.s2].some(s=>s.move||!s.keys.every(k=>N.ALL.includes(k)))).map(x=>[tag(x),x.r.s1.keys,x.r.s2.keys]);
 T(`${sc.n}: once the page has been loaded again nothing is left half-moved, and the browser holds only the names it always has`,!r.length,few(r))}
T('every old save opens as a copy over a game in play, which is kept',!old.open.length,few(old.open));
T('and swaps with it, there and back',!old.swap.length,few(old.swap));
T('and both are still there after a swap that was cut short',!old.cut.length,few(old.cut));
T('every case ran to the end',!broke.length,few(broke));if(blanks)console.log(`note: ${blanks} ${blanks>1?'loads were':'load was'} repeated, because the page was shown a browser with nothing in it`);
T('no errors',!errs.length,errs.slice(0,3));await b.close();if(bad){console.log(bad+' FAILED');process.exit(1)}})();
