// Clicks, keys, holding down, cabinet, promises, two tabs, and an old save
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];const U=GAME;
const c=await b.newContext({viewport:{width:1366,height:768}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
const code=btoa(JSON.stringify(OLD.v2));
await p.goto(U);const ev=f=>p.evaluate(f);
await p.click('#t-set');await p.setInputFiles('#file',{name:'old.txt',mimeType:'text/plain',buffer:Buffer.from(code)});await p.waitForTimeout(300);if(await p.isVisible('dialog [data-x=y]'))await p.click('dialog [data-x=y]');await p.waitForTimeout(100);console.log('old save',await ev(()=>[S.seats,S.partner,S.own.length,S.own[2],S.brief,S.ups.length,slots(),S.cab.length]));
await p.evaluate(()=>{S.nextBird=S.nextDay=1e9;S.forms=5000;S.brief=0});
await p.click('#t-hire');let n=await ev(()=>S.clicks);await p.keyboard.press('Space');await p.keyboard.press('Space');console.log('space stamps',await ev(()=>S.clicks)-n);
let o=await ev(()=>[...S.own]);await p.keyboard.press('1');await p.locator('.dept').first().click({modifiers:['Shift']});console.log('key1+shiftclick => +11:',await ev(()=>S.own[0])-o[0]);
await p.keyboard.press('Space');console.log('space after click did not hire:',await ev(()=>S.own[0])-o[0]===11);
await p.keyboard.press('m');console.log('bulk',await ev(()=>bulk));for(let i=0;i<3;i++)await p.keyboard.press('m');console.log('bulk',await ev(()=>[bulk,buyN(0),S.own[0]]));await p.keyboard.press('m');await p.keyboard.press('m');console.log('bulk',await ev(()=>bulk));
await p.keyboard.press('z');console.log('answered',await ev(()=>[S.brief,S.tb]));await p.keyboard.press('u');await p.keyboard.press('a');console.log('urg/ann',await ev(()=>[S.urg>0,S.annCd>0,S.tu]));
await p.evaluate(()=>{S.forms=1e9;S.term=1e9;S.all=1e9});await p.keyboard.press('r');console.log('reforms',await ev(()=>[S.ups.length]));
let bx=await p.locator('#hive').boundingBox();n=await ev(()=>S.clicks);await p.mouse.move(bx.x+300,bx.y+150);await p.mouse.down();await p.waitForTimeout(1500);await p.mouse.up();await p.waitForTimeout(400);const h=await ev(()=>S.clicks)-n;await p.waitForTimeout(500);console.log('hold stamps',h,'stopped',await ev(()=>S.clicks)-n===h);
await p.keyboard.press('?');console.log('help',await ev(()=>$('dlg').open));await p.click('[data-x=ok]');
await p.keyboard.press('e');await p.keyboard.press('e');await p.keyboard.press('e');console.log('tab',await ev(()=>tab));
await p.click('[data-m=auto]');await p.click('[data-m=deleg]');await p.click('[data-m=diary]');console.log('cab',await ev(()=>[...S.cab]),'4th blocked',await p.isDisabled('[data-m=chief]'));
await p.screenshot({path:'n_cab.png'});await p.click('[data-m=diary]');console.log('stood down',await ev(()=>S.cab.length));
// gamble + chain
console.log('gamble/chain',await ev(()=>{S.brief=BRIEFS.findIndex(b=>b.t.startsWith('Lotto'));tray();const l=$('tray').textContent;answer(0);S.brief=8;tray();answer(1);const f=S.follow;S.scandal=S.gaffe=null;/* a scandal would rightly go first */S.nextBrief=.01;step(.1);return [l.slice(-60),BRIEFS[f].t,BRIEFS[S.brief].id]}));
await p.keyboard.press('e');await p.waitForTimeout(150);await p.screenshot({path:'n_el.png'});await p.click('#callEl');await p.click('[data-x=go]');await p.click('[data-x=compost]');await p.waitForTimeout(100);await p.screenshot({path:'n_prom.png'});
await p.keyboard.press('Escape');await p.reload();console.log('promise survives reload',await ev(()=>[$('dlg').open,S.askP]));await p.locator('dialog .opt').first().click();console.log(await ev(()=>[S.promise,S.askP,S.seats,S.cab]));
console.log('broken promise',await ev(()=>{S.term=1e13;S.promise='order';S.tu=1;runElection();return [S.apv,S.promise]}),'kept',await ev(()=>{S.term=1e11;S.apv=50;S.promise='order';S.tu=0;return [baseGain(),seatGain()]}));
await p.evaluate(()=>{$('dlg').close=$('dlg').close;S.pending=S.askP=false;$('dlg').close();save()});
// two tabs
const q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(U);await p.bringToFront();await p.evaluate(()=>mine());console.log('first tab paused',await ev(()=>[paused,$('dlg').textContent.slice(0,22)]),'second',await q.evaluate(()=>[paused,S.seats]));
// data sanity
console.log('data',await q.evaluate(()=>({floors:DEPTS.length,reforms:UPS.length,unique:new Set(UPS.map(u=>u.id)).size,briefs:BRIEFS.length,badBrief:BRIEFS.filter(b=>b.o.length!==2||b.o.some(o=>o[2]&&!BRIEFS.some(x=>x.id===o[2]))).length,names:DEPTS.every(d=>d.u.length===6),hon:HONOURS.length})));
console.log('errs',errs);{const q=await(await b.newContext()).newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(GAME);const go=async(name,f,want,up)=>{await q.evaluate(f);await q.evaluate(()=>{toasts.length=0;toasting=false;S.hon=HONOURS.map((_,i)=>i);S.nextBird=1e9;S.goals=[{k:'bird',n:1e6}];paint()});const a=await q.evaluate(()=>[S.forms,S.ta]);await q.click('#announce',{force:true});const z=await q.evaluate(()=>[S.forms,S.ta,$('toast').textContent]);const ok=want.test(z[2])&&z[1]-a[1]===(up?1:0)&&(up||z[0]>=a[0]);console.log((ok?'pass ':'FAIL ')+'announce '+name,z[2])};
const base=x=>`Object.assign(S,fresh(),{tut:-1,guide:0,own:[8,2,0,0,0,0,0,0,0,0,0,0,0,0],tips:TIPS.map(t=>t.id)},${x})`;
await go('when affordable',base('{forms:900}'),/^Announced/,1);await go('says when it is ready',base('{forms:900,annCd:30}'),/again in/);await go('says how much is missing',base('{forms:5}'),/You need \d+ more/);await go('keeps your forms at 100%',base('{forms:900,apv:100}'),/nothing to gain/);await go('keeps your forms at the challenge limit',base('{forms:900,apv:40,ch:"grump",terms:5}'),/40% limit/)}
await b.close()})()
