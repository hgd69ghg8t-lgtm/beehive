// Walks the whole tour and the tips on three screen sizes, checking nothing is covered
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),U=GAME;
const run=async(n,o)=>{const errs=[],c=await b.newContext(o),p=await c.newPage(),L=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(U);const ev=f=>p.evaluate(f);const tap=s=>o.hasTouch?p.tap(s):p.click(s);
const shot=async k=>{await p.waitForTimeout(750);await p.screenshot({path:`${n}${k}.png`});
 // the card must stay on screen and never cover what it points at
 L.push(await ev(()=>{const c=$('coach').getBoundingClientRect(),r=$('ring').getBoundingClientRect(),t=(S.tut>=0?TOUR[S.tut]:tip)?.at;const ox=t?Math.max(0,Math.min(c.right,r.right)-Math.max(c.left,r.left))*Math.max(0,Math.min(c.bottom,r.bottom)-Math.max(c.top,r.top)):0;return [S.tut,$('coT').textContent,c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight?'on':'OFF','overlap%'+Math.round(100*ox/(r.width*r.height||1))].join(' ')}))};
await p.waitForTimeout(200);await shot(0);await tap('#coGo');await shot(1);
for(let i=0;i<15;i++)await tap('#hive');await p.waitForTimeout(200);await shot(2);await tap('.dept');await p.waitForTimeout(200);await shot(3);await tap('#coGo');await shot(4);await tap('#coGo');await shot(5);
for(let i=0;i<4;i++)await tap('#hive');await p.waitForTimeout(200);await tap('#announce');await p.waitForTimeout(200);await shot(6);
await tap('.choices button');await p.waitForTimeout(200);await shot(7);await tap('#t-ups');await shot('7b');await tap('#ups .up');await p.waitForTimeout(200);await shot(8);
await p.reload();await p.waitForTimeout(300);L.push('after reload step '+await ev(()=>S.tut));
await tap('#coGo');await shot(9);await tap('#coGo');await p.waitForTimeout(200);L.push('finished '+await ev(()=>[S.tut,$('coach').hidden,$('ring').hidden,S.gift]));
// tips
for(const [id,f] of [['bird',()=>{scrollTo(0,9999);releaseBird()}],['next',()=>{S.own[0]=12;setTab('hire')}],['urg',()=>{S.own[2]=3;S.apv=60}],['day',()=>{S.day='budget';S.dayT=60}],['elect',()=>{S.term=3e6}],['cab',()=>{S.seats=2}]]){await ev(()=>{tipGap=0});await p.evaluate(f);await p.waitForTimeout(250);if(id==='bird'&&o.hasTouch){L.push('offscreen bird tip: '+await ev(()=>tip));await ev(()=>scrollTo(0,0));await p.waitForTimeout(300)}await shot('t'+id);L.push('  tip '+id+' '+await ev(()=>tip?.id));await tap('#coGo');}
L.push('tips seen '+await ev(()=>S.tips.length));await ev(()=>{tipGap=0});await p.waitForTimeout(300);L.push('no repeat '+await ev(()=>$('coach').hidden));
await tap('#t-set');await tap('#tourB');await p.waitForTimeout(300);let f0=await ev(()=>S.forms);for(let i=1;i<10;i++){await p.waitForTimeout(100);await tap('#coGo')}L.push('replay done '+await ev(()=>[S.tut,S.ups.length]));
await tap('#t-set');await tap('#tourB');if(!o.hasTouch){await p.keyboard.press('Enter');L.push('enter->'+await ev(()=>S.tut));await p.keyboard.press('Escape')}else await tap('#coSkip');L.push('skipped '+await ev(()=>S.tut));
console.log(n+'\n '+L.join('\n '),'\n errs',errs)};
await Promise.all([run('d',{viewport:{width:1366,height:768}}),run('p',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}),run('q',{viewport:{width:1024,height:700}})]);await b.close()})()
