// Phones: typing doesn't zoom, the page stays still behind boxes, and new players go straight to the welcome
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const PH={viewport:{width:390,height:844},isMobile:true,hasTouch:true},open=async(o={},before)=>{const c=await b.newContext({...PH,...o});if(before)await c.addInitScript(before);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(300);return p};let r;
// a real swipe, sent the way a finger would
const swipe=async(p,x,y,dy)=>{const s=await p.context().newCDPSession(p),at=y=>[{x,y}];await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(y)});for(let i=1;i<=8;i++){await s.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(y+dy*i/8)});await p.waitForTimeout(16)}await p.waitForTimeout(120);/* a pause, so it doesn't fly on */await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(350);await s.detach()};
const y=p=>p.evaluate(()=>scrollY),box=async(p,sel)=>{const r=await p.locator(sel).boundingBox();return [r.x+r.width/2,r.y+r.height/2,r]};
/* iPhones zoom in on any box under 16px */
const p=await open();
r=await p.evaluate(()=>{const o=[];for(const big of [0,1,2]){S.big=big;looks();for(const e of document.querySelectorAll('input:not([type]),input[type=text],input[type=search],input[type=number],input[type=email],textarea,select,[contenteditable]')){const f=getComputedStyle(e);o.push([e.id,big,parseFloat(f.fontSize),f.fontFamily.includes('Overpass')])}}S.big=0;looks();return o});
T('every box you can type in is at least 16px, in the game\'s own font',r.length>=6&&r.every(x=>x[2]>=16&&x[3]),r);
T('nobody is stopped from zooming in',!/maximum-scale|user-scalable/.test(await p.evaluate(()=>document.querySelector('meta[name=viewport]').content)));
/* the welcome */
T('the welcome is open',await p.isVisible('#coName'));let c=await box(p,'#coach');
await swipe(p,195,c[2].y-30,-300);T('a swipe around the welcome moves nothing',await y(p)===0,await y(p));
await swipe(p,c[0],c[2].y+80,-300);T('nor does one on it',await y(p)===0,await y(p));
await p.tap('#pmNew');await p.keyboard.type('Aroha');await swipe(p,195,c[2].y-30,-300);T('or while typing',await y(p)===0&&await p.evaluate(()=>S.pm)==='Aroha');
await p.tap('#coGo');await p.waitForTimeout(700);T('then the walkthrough can move the page',await p.evaluate(()=>S.tut===1&&!document.documentElement.classList.contains('held')));
for(let i=0;i<15;i++)await p.tap('#hive');await p.waitForTimeout(900);T('and does, to show the first floor',await p.evaluate(()=>S.tut===2&&scrollY>200),await y(p));
/* boxes, part way down the page */
const settle=()=>p.evaluate(()=>{S.tut=-1;S.guide=0;S.tips=TIPS.map(t=>t.id);S.terms=5;S.seats=20;S.own=DEPTS.map((_,i)=>i<9?30:0);S.forms=1e6;S.nextBird=1e9;S.partner='farm';tip=null;setTab('hire');paint();tour();scrollTo({top:300,behavior:'instant'})});
await settle();await p.waitForTimeout(2500);/* the list glides to its new floors first */await p.evaluate(()=>scrollTo({top:300,behavior:'instant'}));await swipe(p,195,600,-150);const from=await y(p);T('the page scrolls when nothing is open',from>400&&from<500,from);
await p.evaluate(()=>whatsNew());await p.waitForTimeout(200);c=await box(p,'#dlg');
await swipe(p,195,Math.max(6,c[2].y/2),-200);T('swiping above a box moves nothing behind it',await y(p)===from,[from,await y(p)]);
await p.evaluate(()=>{$('dlg').querySelector('details').open=true;$('dlg').scrollTop=0});await swipe(p,195,600,-300);r=await p.evaluate(()=>$('dlg').scrollTop);T('a long box still scrolls inside',r>100&&await y(p)===from,[r,await y(p)]);
await p.evaluate(()=>$('dlg').scrollTop=1e6);await swipe(p,195,600,-300);await swipe(p,195,300,300);await p.evaluate(()=>$('dlg').scrollTop=0);await swipe(p,195,300,300);T('nor at either end of it',await y(p)===from,[from,await y(p)]);
await p.locator('#dlg [data-x=ok]').evaluate(e=>e.click());await p.waitForTimeout(200);T('closing it leaves the page where it was',await y(p)===from,[from,await y(p)]);
await swipe(p,195,600,-150);T('and it scrolls again',await y(p)>from+50,[from,await y(p)]);
// a phone that scrolls the page anyway, as when the keyboard opens
r=await p.evaluate(async()=>{scrollTo({top:420,behavior:'instant'});whyForms();scrollTo({top:900,behavior:'instant'});$('dlg').close();const a=scrollY;whyForms();$('dlg').querySelector('[data-x=ok]').click();return [a,scrollY]});T('a page that slipped is put back',r.join()==='420,420',r);
r=await p.evaluate(()=>{const t=n=>{const e=new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:Array.from({length:n},(_,i)=>new Touch({identifier:i,target:$('dlg'),clientX:50*i,clientY:300})),targetTouches:[]});$('dlg').dispatchEvent(e);return e.defaultPrevented};whyForms();$('dlg').innerHTML='<p>short</p>';const o=[t(1),t(2)];$('dlg').close();return [...o,t(1)]});T('two fingers can still zoom',r.join()==='true,false,false',r);
r=await p.evaluate(()=>{const t=(y,type)=>{const o=[new Touch({identifier:1,target:$('dlg'),clientX:50,clientY:y})],e=new TouchEvent(type,{bubbles:true,cancelable:true,touches:o});$('dlg').dispatchEvent(e);return e.defaultPrevented};whyForms();$('dlg').innerHTML='<p>short</p>';t(300,'touchstart');const o=[t(303,'touchmove'),t(320,'touchmove')];$('dlg').close();return o});T('a tap that wobbles is still a tap',r.join()==='false,true',r);
r=await p.evaluate(async()=>{whyForms();$('dlg').innerHTML='x';const e=new Event('cancel',{cancelable:true});$('dlg').dispatchEvent(e);HTMLDialogElement.prototype.close.call($('dlg'));await new Promise(r=>setTimeout(r,60));return document.documentElement.classList.contains('held')});T('closing it with Escape lets go too',r===false,r);
await p.context().close();
/* sideways, the welcome is taller than the screen */
const w=await open({viewport:{width:667,height:375}});c=await box(w,'#coach');T('sideways, the welcome fits and scrolls to its buttons',c[2].y>=0&&c[2].y+c[2].height<=375&&await w.evaluate(()=>{const g=$('coGo');g.scrollIntoView();const r=g.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),c[2]);await w.context().close();
/* who sees What's new. Served as a web page, because the test browser can forget a local file's saves on reload */
const web=require('http').createServer((q,s)=>{s.setHeader('content-type','text/html; charset=utf-8');s.end(require('fs').readFileSync(GAME.slice(7)))});await new Promise(r=>web.listen(0,'127.0.0.1',r));const SITE=`http://127.0.0.1:${web.address().port}/`;
const visit=async was=>{const q=await b.newContext({...PH,news:true});await q.addInitScript(was=>{if(was&&!localStorage.getItem('beehive-save-v1')){localStorage.setItem('beehive-save-v1',JSON.stringify(was.save));if(was.seen)localStorage.setItem('beehive-seen',was.seen)}},was);const g=await q.newPage();g.on('pageerror',e=>errs.push(e.message));await g.goto(SITE);await g.waitForTimeout(350);const see=()=>g.evaluate(()=>({open:$('dlg').open,list:[...document.querySelectorAll('.log>.ver')].map(e=>+/\d+/.exec(e.textContent)[0]),welcome:!$('coName').hidden&&!$('coach').hidden,seen:+localStorage.getItem(SEEN),top:CHANGES[0].v,last:CHANGES.find(c=>!isFix(c)).v,text:$('dlg').textContent}));const a=await see();await g.reload();await g.waitForTimeout(350);const z=await see();await q.close();return [a,z]};
const {OLD}=require('./play');
r=await visit(null);T('a new player goes straight to the welcome, and it counts as seen',!r[0].open&&r[0].welcome&&r[0].seen===r[0].top&&!r[1].open&&r[1].welcome,r);
const top=r[0].top,last=r[0].last,save={...OLD.v27,t:Date.now()};
r=await visit({save,seen:last});T('a returning player who has seen it all sees nothing',!r[0].open&&!r[0].welcome,r);
r=await visit({save,seen:last-1});T('a returning player sees what is new, once',r[0].open&&r[0].list[0]===top&&r[0].seen===top&&!r[1].open&&!/First time here/.test(r[0].text),r);
r=await visit({save,seen:last-3});T('and all of it if they missed several',r[0].open&&r[0].list.join()===Array.from({length:top-last+3},(_,i)=>top-i).join(),r[0].list);
r=await visit({save});T('even if they last played before we kept count',r[0].open&&r[0].list[0]===top&&r[0].seen===top,r[0]);
web.close();console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
