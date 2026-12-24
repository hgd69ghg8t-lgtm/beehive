// The Next bar: what it says, that it takes you there, and that it only looks like a button when pressing it does something
const {chromium,GAME}=require('./play');let bad=0;const T=(n,ok,x)=>{if(!ok)bad++;console.log(ok?'pass':'FAIL',n,ok?'':JSON.stringify(x))};
const start=(p,x,t)=>p.evaluate(([x,t])=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:2,bar:true,tips:TIPS.map(t=>t.id),terms:1,age:9999,hon:HONOURS.map((_,i)=>i),nextBird:1e9,nextBrief:1e9,nextNews:1e9},x);S.own=DEPTS.map((_,i)=>(x.own||[])[i]||0);if(x.ups==='all')S.ups=UPS.map(u=>u.id);if(x.map){S.works=REGIONS.map(()=>0);S.cab=MINISTERS.slice(0,slots()).map(m=>m.id)}looks();lights();tray();rowsWere=0;setTab(t);justMoved=0;paint()},[x,t]);
const bar=async p=>{await p.waitForTimeout(320);return p.evaluate(()=>{const n=$('nx'),c=getComputedStyle(n),chip=getComputedStyle(n.querySelector('.nxl')),none='rgba(0, 0, 0, 0)';return {tab,says:$('nxT').textContent,flat:n.classList.contains('flat'),off:n.getAttribute('aria-disabled')==='true',plain:c.backgroundColor===none&&chip.backgroundColor===none,cursor:c.cursor}})};
const label=b=>b.flat&&b.off&&b.plain&&b.cursor==='default',button=b=>!b.flat&&!b.off&&!b.plain;
const press=async p=>{const r=await p.evaluate(()=>{const r=$('nx').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await p.mouse.click(...r)};
const seen=(p,i)=>p.evaluate(i=>{const r=deptEls[i].b.getBoundingClientRect(),b=phone?$('p-hire').getBoundingClientRect():{top:0,bottom:innerHeight};return r.top>=b.top-1&&r.bottom<=b.bottom+1},i);
(async()=>{const b=await chromium.launch();let r;
for(const [n,o] of [['iPhone',{viewport:{width:402,height:778},isMobile:true,hasTouch:true}],['iPhone sideways',{viewport:{width:874,height:402},isMobile:true,hasTouch:true}],['computer',{viewport:{width:1366,height:768}}]]){
 const p=await(await b.newContext(o)).newPage(),ph=!!o.isMobile;p.on('pageerror',e=>T('no errors',0,e.message));await p.goto(GAME);
 // it says how far you've got, and leaves the sum to you. A rough time is only for something further off
 r=await p.evaluate(()=>{const o=[],say=x=>{Object.assign(S,fresh(),{tut:-1,guide:0,terms:1,age:9999,nextBrief:1e9,nextBird:1e9,...x});S.own=DEPTS.map((_,i)=>x.own[i]||0);o.push(nextUp().t+'/'+nextUp().n)};say({own:[1],forms:60,term:200});say({own:[1],forms:99,term:200});say({own:[1],forms:100,term:200});say({own:[60],forms:5e3,term:4e3,ups:['s0','d0_0','d0_1','d0_2']});return o});
 T(n+': it counts papers, not taps',r[0]==='Pass a reform: Self-inking stamp/60 of 100 papers'&&/\/99 of 100 papers$/.test(r[1])&&/\/Ready now$/.test(r[2])&&!r.some(s=>/more (tap|click)/.test(s)),r);
 const six={own:[6,1],ups:['s0'],forms:81,term:400,all:400};
 await start(p,six,'ups');r=await bar(p);T(n+': on another page it is a button',button(r)&&r.says==='Hire more on level 1',r);
 await press(p);r=await bar(p);T(n+': pressing it goes to Floors, and then it is only a label',r.tab==='hire'&&label(r),r);
 r=await p.evaluate(()=>{deptEls[0].b.classList.remove('wave');return S.own[0]});await press(p);const after=await bar(p);T(n+': pressing the label does nothing',after.tab==='hire'&&label(after)&&await p.evaluate(()=>S.own[0]===6&&!deptEls[0].b.classList.contains('wave')),[r,after]);
 T(n+': the floor itself is still marked',await p.evaluate(()=>deptEls[0].b.classList.contains('aim')));
 // scrolled out of view, there's somewhere to go again
 if(ph){await p.evaluate(()=>{earn=()=>{}});/* or the floors earn an election, and the advice moves on */await start(p,{own:[9,...Array(13).fill(3)],ups:'all',forms:20,term:0,all:1e9,annN:0,annCd:60},'hire');await p.evaluate(()=>{deptEls[0].b.scrollIntoView({block:'end'})});await p.waitForTimeout(300);
  const i=await p.evaluate(()=>deptEls.findIndex(e=>e.b===nxNow.at()));const was=await seen(p,i);r=await bar(p);T(n+': a floor scrolled out of view makes it a button',i>=0&&!was&&button(r),[i,was,r]);
  await press(p);await p.waitForTimeout(900);r=await bar(p);T(n+': which brings that floor back, and then it is a label',await seen(p,i)&&label(r),r)}
 // the map: the right page, but another region is showing
 await start(p,{own:Array(14).fill(30),seats:30,terms:3,ups:'all',map:1,forms:1e30,term:1e3,all:1e12,budget:[0,0,0,0,0],brief:null},'reg');
 r=await p.evaluate(()=>[nxNow&&nxNow.t,tab]);if(r[0]!=='Fund a regional project')T(n+': the map case is set up',0,[r,await p.evaluate(()=>nxNow&&nxNow.n)]);else{
  await p.evaluate(()=>{for(let i=0;i<REGIONS.length&&nxNow.on();i++){regSel=i;paint()}});r=await bar(p);T(n+': another region showing leaves it a button',button(r),r);await press(p);r=await bar(p);T(n+': and pressing it shows the right one',await p.evaluate(()=>nxNow.on())&&r.tab==='reg',r)}
 await p.context().close()}
console.log('FAILED',bad);process.exitCode=bad?1:0;await b.close()})();
