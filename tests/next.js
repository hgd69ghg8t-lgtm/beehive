// The bar under the pages: what it says and when it stays quiet, that it takes you there, and that it only looks like a button when pressing it does something
const {chromium,GAME}=require('./play');let bad=0;const T=(n,ok,x)=>{if(!ok)bad++;console.log(ok?'pass':'FAIL',n,ok?'':JSON.stringify(x))};
const start=(p,x,t)=>p.evaluate(([x,t])=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:2,bar:true,tips:TIPS.map(t=>t.id),terms:1,age:9999,hon:HONOURS.map((_,i)=>i),nextBird:1e9,nextBrief:1e9,nextNews:1e9},x);S.own=DEPTS.map((_,i)=>(x.own||[])[i]||0);if(x.ups==='all')S.ups=UPS.map(u=>u.id);if(x.map){S.works=REGIONS.map(()=>0);S.cab=MINISTERS.slice(0,slots()).map(m=>m.id)}looks();lights();tray();rowsWere=0;setTab(t);justMoved=0;paint()},[x,t]);
const bar=async p=>{await p.waitForTimeout(320);return p.evaluate(()=>{const n=$('nx'),c=getComputedStyle(n),none='rgba(0, 0, 0, 0)';return {tab,says:$('nxT').textContent,flat:n.classList.contains('flat'),off:n.getAttribute('aria-disabled')==='true',plain:c.backgroundColor===none&&getComputedStyle(n,'::after').visibility==='hidden',cursor:c.cursor}})};
const label=b=>b.flat&&b.off&&b.plain&&b.cursor==='default',button=b=>!b.flat&&!b.off&&!b.plain;
const press=async p=>{const r=await p.evaluate(()=>{const r=$('nx').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await p.mouse.click(...r)};
const seen=(p,i)=>p.evaluate(i=>{const r=deptEls[i].b.getBoundingClientRect(),b=phone?$('p-hire').getBoundingClientRect():{top:0,bottom:innerHeight};return r.top>=b.top-1&&r.bottom<=b.bottom+1},i);
(async()=>{const b=await chromium.launch();let r;
for(const [n,o] of [['iPhone',{viewport:{width:402,height:778},isMobile:true,hasTouch:true}],['iPhone sideways',{viewport:{width:874,height:402},isMobile:true,hasTouch:true}],['computer',{viewport:{width:1366,height:768}}]]){
 const p=await(await b.newContext(o)).newPage(),ph=!!o.isMobile;p.on('pageerror',e=>T('no errors',0,e.message));await p.goto(GAME);
 // it says how far you've got, and leaves the sum to you. A rough time is only for something further off
 r=await p.evaluate(()=>{const o=[],say=x=>{Object.assign(S,fresh(),{tut:-1,guide:0,terms:1,age:9999,nextBrief:1e9,nextBird:1e9,...x});S.own=DEPTS.map((_,i)=>x.own[i]||0);o.push(nextUp().t+'/'+nextUp().n)};say({own:[1],forms:60,term:200});say({own:[1],forms:99,term:200});say({own:[1],forms:100,term:200});say({own:[60],forms:5e3,term:4e3,ups:['s0','d0_0','d0_1','d0_2']});return o});
 T(n+': it counts papers, not taps',r[0]==='Self-inking stamp/60 of 100 papers'&&r[1]==='Self-inking stamp/99 of 100 papers'&&r[2]==='Self-inking stamp/Reform, ready to pass'&&!r.some(s=>/more (tap|click)/.test(s)),r);
 const six={own:[6,1],ups:['s0'],forms:81,term:400,all:400};
 await start(p,six,'ups');r=await bar(p);T(n+': on another page it is a button',button(r)&&r.says==='Temp pool'&&await p.evaluate(()=>$('nxN').textContent)==='6 of 10 on level 1',r);
 await press(p);r=await bar(p);T(n+': pressing it goes to Floors, and then it is only a label',r.tab==='hire'&&label(r),r);
 r=await p.evaluate(()=>{deptEls[0].b.classList.remove('wave');return S.own[0]});await press(p);const after=await bar(p);T(n+': pressing the label does nothing',after.tab==='hire'&&label(after)&&await p.evaluate(()=>S.own[0]===6&&!deptEls[0].b.classList.contains('wave')),[r,after]);
 r=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&getComputedStyle(e).outlineStyle!=='none'&&e!==document.activeElement).map(e=>e.id||e.className));T(n+': nothing has a yellow box around it',!r.length,r);
 // it names a goal and never gives an order for hiring or reforms
 r=await p.evaluate(()=>{const o=[];for(let i=0;i<14;i++)for(const own of [0,3,60,120]){S=fresh();Object.assign(S,{tut:-1,terms:1,age:9999,forms:1,apv:60,ups:UPS.map(u=>u.id)});S.own=DEPTS.map((_,k)=>k<i?200:k===i?own:0);const q=nextUp();o.push(q.t+'/'+q.n)}return [...new Set(o)]});
 {const odd=r.filter(s=>!(/^[^/]+\/(\d+ of \d+ on level B?\d+|[^/]+ of [^/]+ papers(, about [^/]+)?)$/.test(s)&&!/^(Hire|Pass|Open) /.test(s)));T(n+': every goal is a step or a floor by name',r.length>=20&&!odd.length,[r.length,odd])}
 // after the first election it only speaks up when something needs you
 r=await p.evaluate(()=>{const o={},on=x=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:1,bar:true,tips:TIPS.map(t=>t.id),terms:2,seats:4,age:9999,apv:60,forms:1e6,budget:'belt',nextBird:1e9,nextBrief:1e9,cab:MINISTERS.slice(0,1).map(m=>m.id),own:DEPTS.map((_,i)=>[30,12,3][i]||0)},x);pollsT=0;paint();return $('nx').hidden?'':$('nxT').textContent};
  o.quiet=[on({}),on({apv:30}),mults().left.some(u=>u.show(S)&&upCost(u)<=S.forms)];o.first=on({terms:1,seats:0,cab:[]});o.seat=on({cab:[]});o.polls=on({term:3e6});S.term=1;S.apv=20;paint();o.gone=seatGain()>0;on({term:3e6});const need=x=>{S.seats=x;return seatGain()};S.seats=30;S.cab=MINISTERS.slice(0,slots()).map(m=>m.id);S.terms=5;pollsT=5;let t=1e3;for(;t<1e15;t*=1.1){S.term=t;const g=seatGain();if(g>0)break}o.wobble=[seatGain()<6,nextUp()?.t];pollsT=0;o.wobble.push(nextUp()?.t||'');return o});
 T(n+': after the first election it says nothing about hiring, reforms or approval',r.quiet.join()===',,true'&&r.first!=='',r);
 T(n+': but it does about a free seat and an election',r.seat==='Appoint a minister'&&r.polls==='Call an election',r);
 T(n+': and it doesn\'t take the election back when approval wobbles',r.wobble.join()==='true,Call an election,',r);
 // the bar coming or going moves Announce and Urgency. A thumb busy stamping mustn't go into urgency by accident
 if(ph){const at=s=>p.evaluate(s=>{const r=$(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s),quiet={terms:2,seats:4,budget:'belt',apv:80,age:9999,forms:10};
  await start(p,{...quiet,cab:[]},'home');await p.evaluate(()=>{S.cab=['stat'];stampedAt=movedAt=-1e9;paint()});const u=await at('urgency'),h=await at('hive');
  await p.touchscreen.tap(...h);await p.evaluate(()=>{movedAt=performance.now()});for(let i=0;i<5;i++){await p.touchscreen.tap(...u);await p.waitForTimeout(120)}
  T(n+': stamping on as the buttons move does not go into urgency',await p.evaluate(()=>S.urg===0&&S.urgCd===0&&S.clicks===1),await p.evaluate(()=>[S.urg,S.clicks,$('nx').hidden]));
  await p.waitForTimeout(700);await p.touchscreen.tap(...u);T(n+': pressing it on purpose a moment later does',await p.evaluate(()=>S.urg>0));
  await p.evaluate(()=>{S.urg=S.urgCd=0;movedAt=-1e9;paint()});await p.touchscreen.tap(...h);await p.touchscreen.tap(...u);T(n+': and when nothing has moved it works at once',await p.evaluate(()=>S.urg>0))}
 // scrolled out of view, there's somewhere to go again
 if(ph){await p.evaluate(()=>{earn=()=>{}});/* or the floors earn an election, and the advice moves on */await start(p,{own:[9,...Array(13).fill(3)],ups:'all',forms:20,term:0,all:1e9,annN:0,annCd:60},'hire');await p.evaluate(()=>{deptEls[0].b.scrollIntoView({block:'end'})});await p.waitForTimeout(300);
  const i=await p.evaluate(()=>deptEls.findIndex(e=>e.b===nxNow.at()));const was=await seen(p,i);r=await bar(p);T(n+': a floor scrolled out of view makes it a button',i>=0&&!was&&button(r),[i,was,r]);
  await press(p);await p.waitForTimeout(900);r=await bar(p);T(n+': which brings that floor back, and then it is a label',await seen(p,i)&&label(r),r)}
 // answering a briefing isn't stamping, so Announce opens straight after it. On a computer the in-tray isn't over the Beehive
 if(!ph){await start(p,{own:Array(14).fill(3),ups:'all',term:0,brief:null,annN:1},'hire');await p.evaluate(()=>{S.brief=1;landedAt=performance.now();tray();paint();movedAt=performance.now()});
  await p.click('.choices button:not(.off)');await p.click('#announce');T(n+': Announce opens straight after a briefing is answered',await p.evaluate(()=>S.brief===null&&$('dlg').open));await p.evaluate(()=>$('dlg').close())}
 // the map: the right page, but another region is showing
 await start(p,{own:Array(14).fill(30),seats:30,terms:3,ups:'all',map:1,forms:1e30,term:1e3,all:1e12,budget:[0,0,0,0,0],brief:null},'reg');
 r=await p.evaluate(()=>[nxNow&&nxNow.t,tab]);if(r[0]!=='Fund a regional project')T(n+': the map case is set up',0,[r,await p.evaluate(()=>nxNow&&nxNow.n)]);else{
  await p.evaluate(()=>{for(let i=0;i<REGIONS.length&&nxNow.on();i++){regSel=i;paint()}});r=await bar(p);T(n+': another region showing leaves it a button',button(r),r);await press(p);r=await bar(p);T(n+': and pressing it shows the right one',await p.evaluate(()=>nxNow.on())&&r.tab==='reg',r)}
 await p.context().close()}
/* ---- the dot on Floors (version 1.7.6) ---- */
// The other tabs had a dot when something was waiting and Floors had none. A temp can nearly always be afforded, so it lights when hiring is worth the trip: a floor to open, or a fifth more papers a second
for(const [n,o] of [['computer',{viewport:{width:1280,height:800}}],['phone',{viewport:{width:402,height:874},isMobile:true,hasTouch:true}]]){const p=await(await b.newContext(o)).newPage();await p.goto(GAME);
 const dot=(x={},hire)=>p.evaluate(([x,hire])=>{Object.assign(S,x);if(hire)hireAll();allAt=0;paint();const e=$('hireN'),r=e.getBoundingClientRect(),t=$('t-hire').getBoundingClientRect(),pl=planAll();return {on:!e.hidden&&r.width>0,inTab:r.left>=t.left&&r.right<=t.right+1&&r.top>=t.top-1,more:baseFps()?pl.gain/baseFps():null,hires:pl.n,opens:pl.add.some((k,i)=>k&&!S.own[i]),says:$('t-hire').textContent,same:getComputedStyle(e).backgroundColor===getComputedStyle($('upsN')).backgroundColor}},[x,hire]); // what's set, the hiring and the look happen in one go: the game's clock ticks ten times a second, and a tick in between earns papers
 const mid={terms:4,seats:9,guide:0,own:[30,20,10,5],ups:'all'},home=o.isMobile?'home':'ups';
 await start(p,{...mid,forms:0},home);r=await dot({forms:0});T(n+': with nothing to spend, Floors has no dot',!r.on&&r.hires===0,r);
 // enough for a temp or two, which is nearly always true: no dot
 r=await dot({forms:await p.evaluate(()=>costOf(0,1)*2)});T(n+': being able to afford a temp is not enough',!r.on&&r.hires>0&&r.more<.2&&!r.opens,r);
 // saved up, as in the owner's picture
 r=await dot({forms:614724});T(n+': saved up, it has one, the same yellow as the others, and says so to a screen reader',r.on&&r.inTab&&r.more>=.2&&r.same&&r.says==='Floors, worth hiring',r);
 if(o.isMobile){await p.tap('#t-hire');await p.waitForTimeout(150)}else await p.click('#t-hire');r=await dot({},true);T(n+': Hire all puts it out',!r.on&&r.more<.2&&!r.opens,r);
 // it comes on at a fifth, not before
 r=await p.evaluate(()=>{const o=[];let was=false;for(let s=1;s<=600&&o.length<2;s++){S.forms+=baseFps();allAt=0;paint();const pl=planAll(),on=!$('hireN').hidden,more=pl.gain/baseFps(),opens=pl.add.some((k,i)=>k&&!S.own[i]);if(on!==(more>=.2||opens))o.push(['wrong',s,more,on]);if(on&&!was)o.push(['on',s,more,opens]);was=on}return o});T(n+': and it comes back when hiring would add a fifth, or open a floor',r.length===1&&r[0][0]==='on'&&(r[0][2]>=.2||r[0][3]),r);
 // a floor to open counts, however little it adds
 await start(p,{...mid,own:[400,300,200,0],forms:0},home);r=await dot({forms:await p.evaluate(()=>costOf(3,1))});T(n+': a floor you can open lights it, however little it adds',r.on&&r.opens&&r.more<.2,r);
 // nothing there to press: ten at a time, before Hire all is earned
 await start(p,{terms:1,seats:0,guide:3,own:[12,4],forms:0},home);r=await p.evaluate(()=>{setBulk(10);S.forms=costOf(0,10)-1;allAt=0;paint();const a=!$('hireN').hidden,pl=planAll(),more=pl.gain/baseFps();S.forms=costOf(0,10)+costOf(1,10);allAt=0;paint();const c=!$('hireN').hidden;setBulk(1);return [a,more>=.2,earned(),c]});T(n+': not when no button there can be pressed',r.join()==='false,true,false,true',r);
 // the walkthrough does its own pointing
 await start(p,{...mid,forms:614724,tut:3},home);r=await p.evaluate(()=>{allAt=0;paint();return [$('hireN').hidden,worthHiring(planAll())]});T(n+': and not during the walkthrough',r.join()==='true,true',r);
 await p.context().close()}
console.log('FAILED',bad);process.exitCode=bad?1:0;await b.close()})();
