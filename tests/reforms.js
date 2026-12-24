// The Reforms page: what each reform improves, in three groups, and that every row says what it does and fits
const {chromium,GAME}=require('./play');let bad=0;const T=(n,ok,x)=>{if(!ok)bad++;console.log(ok?'pass':'FAIL',n,ok?'':JSON.stringify(x))};
const start=(p,x)=>p.evaluate(x=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),terms:4,seats:20,age:300,forms:0,term:0,all:1e10,hon:HONOURS.map((_,i)=>i),nextBird:1e9,nextBrief:1e9,nextNews:1e9},x);looks();lights();tray();setTab('ups');paint()},x);
(async()=>{const b=await chromium.launch(),open=async o=>{const p=await(await b.newContext(o)).newPage();p.on('pageerror',e=>T('no errors',0,e.message));await p.goto(GAME);return p};
const p=await open({viewport:{width:402,height:812},isMobile:true,hasTouch:true});let r;
const ALL={own:Array(14).fill(200),term:1e30};
await start(p,{own:[16,27,0,16],term:3e5,forms:2.2e5,ups:['d0_0','d1_0','s0','s1']});
r=await p.evaluate(()=>[...$('ups').children].map(e=>e.matches('h3')?'# '+e.textContent:e.dataset.u).join('|'));
T('three groups, and floors in order',r==='# Make a floor faster|y0|d1_1|d3_0|# Make stamping count for more|s2|# Improve the whole building|h0|h1',r);
r=await p.evaluate(()=>[...$('ups').querySelectorAll('.fl')].map(e=>e.children[0].textContent+' '+e.children[1].innerText.replace(/\n/g,'/').replace(/\u00a0/g,' ')));
T('a floor\'s reform says which floor, what it does, then its name',r.join('|')==='1 Mailroom temp/1% faster for every press office/Fan mail desk|2 Policy analyst/Policy branch: twice as fast/Tracked changes|4 Press office/Press team: twice as fast/Hi-vis for every occasion',r);
await start(p,ALL);
r=await p.evaluate(()=>{const n=[0,0,0];for(const u of UPS)n[upsFor(u)]++;const g=[...$('ups').querySelectorAll('h3')].map(e=>e.textContent),rows=[...$('ups').querySelectorAll('.up')],wrong=rows.filter(e=>{const u=UPS.find(u=>u.id===e.dataset.u),i=floorOf(u);return !e.textContent.includes(u.n)||(i==null?!e.textContent.includes(u.d):!e.textContent.includes(DEPTS[i].n)||e.querySelector('.lv').textContent!==LV(i))||!e.querySelector('.price').textContent.startsWith('Pass for '+fmt(upCost(u),true))});return [n,g,rows.length,wrong.map(e=>e.dataset.u)]});
T('every reform is there once, in the right group, at its own price',r[0].join()==='92,9,13'&&r[1].join('|')==='Make a floor faster|Make stamping count for more|Improve the whole building'&&r[2]===114&&!r[3].length,r);
r=await p.evaluate(()=>{const o=[],near=(a,b)=>Math.abs(a/b-1)<1e-9,each=ups=>{S.ups=ups;return mults().each};S.own=DEPTS.map(()=>50);const base=[...each([])];for(const u of UPS.filter(u=>!upsFor(u))){const e=each([u.id]);e.forEach((v,i)=>{if(!near(v/base[i],i===floorOf(u)?u.dept!=null?2:1.5:1))o.push(u.id+' '+i)})}return o});
T('each one does what it says to that floor, and to no other',!r.length,r);
await start(p,{own:[16,27,0,16],term:3e5,ups:['d0_0','d1_0','s0','s1']});
r=await p.evaluate(()=>{const cheap=mults().left.filter(u=>u.show(S)).map(u=>[upCost(u),u.id]),want=cheap.slice(0,3);S.forms=want.reduce((a,u)=>a+u[0],0)+1;const was=S.ups.length;paint();const says=$('passAll').textContent;$('passAll').click();return [want.map(u=>u[1]).join(),S.ups.slice(was).join(),says,cheap.every((u,i)=>!i||u[0]>=cheap[i-1][0])]});
T('Pass all still buys the cheapest first',r[0]===r[1]&&/^Pass all 3 reforms/.test(r[2])&&r[3],r);
await start(p,{own:[16,27,0,16],term:3e5,forms:1e9,ups:['d0_0','d1_0','s0','s1']});await p.locator('.up[data-u=d3_0]').click();r=await p.evaluate(()=>[S.ups.at(-1),$('ups').querySelector('[data-u=d3_0]')===null]);T('tapping one passes that one',r.join()==='d3_0,true',r);
// someone who hired ten people before their first reform sees two groups, and the walkthrough still points at the stamp
await start(p,{own:[12],term:200,forms:140,terms:1,seats:0});r=await p.evaluate(()=>{const t=TOUR.find(t=>t.done&&t.done({ups:['s0'],own:[],forms:0,terms:1}));const e=t.at();return [e.dataset.u,$('ups').querySelector('.up').dataset.u]});T('the walkthrough points at the Self-inking stamp',r.join()==='s0,d0_0',r);
// the Next bar says how far you've got, and leaves the sum to you. A rough time is only for something further off
r=await p.evaluate(()=>{const o=[],say=x=>{Object.assign(S,fresh(),{tut:-1,guide:0,terms:1,age:9999,nextBrief:1e9,nextBird:1e9,...x});paint();o.push(nextUp().t+'/'+nextUp().n)};say({own:[1],forms:60,term:200});say({own:[1],forms:99,term:200});say({own:[1],forms:100,term:200});say({own:[9,0],forms:50,term:4e3,ups:['s0']});return o});
T('the Next bar counts papers, not taps',r[0]==='Pass a reform: Self-inking stamp/60 of 100 papers'&&/\/99 of 100 papers$/.test(r[1])&&/\/Ready now$/.test(r[2])&&!r.some(s=>/more (tap|click)/.test(s)),r);
await p.context().close();
await Promise.all([[402,812,1],[360,640,1],[320,568,1],[844,390,1],[568,320,1],[1366,768,0],[1100,700,0],[1920,1080,0]].map(async([w,h,m])=>{const p=await open({viewport:{width:w,height:h},isMobile:!!m,hasTouch:!!m}),o=[];
 for(const big of [0,1,2]){await start(p,{...ALL,big,forms:1e30});await p.waitForTimeout(100);o.push(...await p.evaluate(big=>{const B=e=>e.getBoundingClientRect(),pane=$('p-ups'),bad=[],wide=e=>e.scrollWidth>e.clientWidth+1;if(wide(pane))bad.push(`text ${big}: the page is too wide`);for(const e of $('ups').querySelectorAll('.up')){const m=e.classList.contains('fl')?e.children[1]:e.children[0],p=e.querySelector('.price');if(wide(m)||wide(p)||(B(m).right>B(p).left&&B(m).bottom>B(p).top)||B(m).width<120||B(p).right>B(pane).right||p.scrollHeight>p.clientHeight+1)bad.push(`text ${big}: ${e.dataset.u}`)}return bad},big))}
 T(`every reform fits, ${w} by ${h}`,!o.length,o.slice(0,5));await p.context().close()}));
console.log('FAILED',bad);process.exitCode=bad?1:0;await b.close()})();
