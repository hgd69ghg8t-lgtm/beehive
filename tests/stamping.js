// Stamping with a mouse: only the building counts, not the sky beside it. A thumb still has the whole of the button. And the line above the building
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const open=async(o,fresh)=>{const p=await(await b.newContext({viewport:{width:1366,height:768},...o})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(300);
 if(!fresh){await p.evaluate(()=>{S.tut=-1;S.guide=0;S.tips=TIPS.map(t=>t.id);S.nextNews=S.nextBird=S.nextBrief=S.nextDay=1e9;S.forms=S.all=S.term=500;S.clicks=50;S.own[0]=3;S.apv=65;dusk(false);tour();$('dlg').open&&$('dlg').close();paused=true;if(phone)setTab('home');paint()});await p.waitForTimeout(1400)}return p};
// a place on the drawing, as a place on the screen. The drawing is 400 wide, the lid is at 50 and the forecourt at 385
const at=(p,x,y)=>p.evaluate(([x,y])=>{const m=$('hiveSvg').getScreenCTM();return [m.a*x+m.e,m.d*y+m.f]},[x,y]),clicks=p=>p.evaluate(()=>S.clicks);
const click=async(p,x,y)=>{const n=await clicks(p);await p.mouse.click(x,y);return await clicks(p)-n},on=async(p,x,y)=>click(p,...await at(p,x,y));
const hand=(p,x,y)=>p.evaluate(([x,y])=>getComputedStyle(document.elementFromPoint(x,y)).cursor==='pointer',[x,y]);
const ON={'the middle':[200,200],'the roof':[200,80],"the roof's right edge":[334,85],'the lid':[200,48],'the flagpole':[200,30],'the end of the lowest ledge':[12,280],"level 8's right edge":[343,170],'the gap between two outer columns':[25,330],"the forecourt's left end":[-10,386],"the forecourt's right end":[410,386],'the lamp on the right':[399,305]};
const OFF={'just past the lowest ledge':[-4,268],'the air beside the hall':[3,330],'the air beside the roof':[346,75],'the air beside the lid':[120,45],'the sky past the flag':[270,15],'under the eave, beside level 9':[331,128],'the sky beside level 8':[370,150],"the picture's top corner":[-15,20]};
let r;
for(const [w,h] of [[1366,768],[1920,1080],[1100,700]]){const p=await open({viewport:{width:w,height:h}}),n=`${w} by ${h}: `;
 r=[];for(const k in ON)if(await on(p,...ON[k])!==1)r.push(k);T(n+'a click anywhere on the building stamps one paper',!r.length,r);
 r=[];for(const k in OFF)if(await on(p,...OFF[k])!==0)r.push(k);T(n+'a click beside it stamps nothing',!r.length,r);
 const q=await p.evaluate(()=>{const a=$('hive').getBoundingClientRect(),d=document.querySelector('#hiveSvg .bld').getBoundingClientRect();return {l:a.left,t:a.top,r:a.right,b:a.bottom,left:d.left,right:d.right}});
 r=[];for(const [k,x,y] of [['far left',q.l+12,(q.t+q.b)/2],['far right',q.r-12,(q.t+q.b)/2],['top left',q.l+12,q.t+12],['top right',q.r-12,q.t+12],['bottom left',q.l+12,q.b-12],['a step left of the building',q.left-30,(q.t+q.b)/2],['a step right of it',q.right+30,(q.t+q.b)/2]])if(await click(p,x,y)!==0)r.push(k);
 T(n+'nor does the sky or the lawn, out to the edges of where the button is',!r.length&&q.left-q.l>60,[r,q]);
 r=[await hand(p,...await at(p,200,200)),await hand(p,...await at(p,200,80)),await hand(p,q.l+12,q.t+12),await hand(p,q.left-30,(q.t+q.b)/2)];T(n+'the mouse is a hand over the building and an arrow over the sky',r.join()==='true,true,false,false',r);
 r=[await on(p,200,48),await on(p,200,44),await on(p,200,48)];T(n+'a stamp squashes the building, and the next click at the top of it still counts',r.join()==='1,1,1',r);
 await p.context().close()}
{const p=await open();
 /* the flag droops with approval, and where it hangs is where it counts */
 r=[];for(const a of [100,65,40,5]){await p.evaluate(a=>{S.apv=a;paint()},a);await p.waitForTimeout(1400);const f=await p.evaluate(()=>{const q=$('sock').firstChild.getBoundingClientRect();return [(q.left+q.right)/2,(q.top+q.bottom)/2]});r.push(await click(p,...f),await click(p,...f))}
 T('a click on the flag stamps, wherever it hangs, and so does the next one',r.every(x=>x===1),r);
 T('where the flag used to fly is sky again',await on(p,236,9)===0&&await p.evaluate(()=>$('sock').style.transform===$('hitF').style.transform&&/rotate\(66deg\)/.test($('hitF').style.transform)));
 /* the basements are part of the building once they're dug */
 r=await p.evaluate(()=>{const m=$('hiveSvg').getScreenCTM(),y=m.d*399+m.f,e=document.elementFromPoint(m.a*200+m.e,y);return [y>$('hive').getBoundingClientRect().bottom,!!e?.closest('#hive')]});T('nothing is under the building until a basement is dug',r[1]===false,r);
 await p.evaluate(()=>{S.apv=65;S.own[10]=S.own[11]=1;lights();paint()});await p.waitForTimeout(300);
 r=[await on(p,200,402),await on(p,30,428),await on(p,10,410),...await p.evaluate(()=>{const m=$('hiveSvg').getScreenCTM(),f=(x,y)=>!!document.elementFromPoint(m.a*x+m.e,m.d*y+m.f)?.closest('#hive');return [f(200,430),f(200,440),f(390,410)]})];
 T('a dug basement stamps, the ground beside it doesn\'t, and nor does one still to dig',r.join()==='1,1,0,true,false,false',r);
 /* holding, and the keyboard */
 const hold=async(x,y)=>{const [sx,sy]=await at(p,x,y),n=await clicks(p);await p.mouse.move(sx,sy);await p.mouse.down();await p.waitForTimeout(1300);await p.mouse.up();await p.waitForTimeout(400);return await clicks(p)-n};
 r=[await hold(200,200),await hold(-15,100)];T('holding the mouse down on the building keeps stamping, and on the sky does nothing',r[0]>=3&&r[1]===0,r);
 r=await clicks(p);await p.keyboard.press('Space');await p.focus('#hive');const there=await p.evaluate(()=>document.activeElement.id);await p.keyboard.press('Enter');T('Space still stamps from anywhere, and the button still takes the keyboard',await clicks(p)-r===2&&there==='hive',[await clicks(p)-r,there]);
 /* every part of the picture is inside the outline, and the outline is the picture and little else */
 await p.evaluate(()=>{S.own[12]=S.own[13]=1;lights();paint()});await p.waitForTimeout(1400);
 r=await p.evaluate(()=>{const m=$('hiveSvg').getScreenCTM(),st=document.head.appendChild(document.createElement('style')),pts=[];for(let x=-21;x<=421;x+=3)for(let y=1;y<=475;y+=3)pts.push([x,y]);
  const see=(x,y)=>document.elementFromPoint(m.a*x+m.e,m.d*y+m.f),hit=pts.map(([x,y])=>/^hit/.test(see(x,y)?.id||''));
  st.textContent='#hiveSvg .bld{pointer-events:auto}#hit,#hitF{pointer-events:none!important}';const ink=pts.map(([x,y])=>!!see(x,y)?.closest('.bld'));st.remove();
  const near=(x,y)=>[[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>/^hit/.test(see(x+a,y+b)?.id||'')),o={ink:0,hit:0,air:0,edge:0,missed:[]};
  pts.forEach(([x,y],i)=>{if(ink[i])o.ink++;if(hit[i])o.hit++;if(hit[i]&&!ink[i])o.air++;if(ink[i]&&!hit[i]){o.edge++;if(!near(x,y))o.missed.push([x,y])}});return o});
 T('no part of the drawing is a miss',r.ink>8000&&!r.missed.length,r);T('and the outline holds little but the drawing',r.air<r.hit*.05&&r.edge<r.ink*.01,[r.ink,r.hit,r.air,r.edge]); // when this was written: 15,523 places drawn, 15,923 inside the outline, 404 of those air, and 4 drawn places on its very edge
 /* the line above the building */
 r=await p.evaluate(()=>{const o=[];S.paper=true;paint();o.push($('rate').textContent);S.paper=false;paint();o.push($('rate').textContent);S.paper=true;paint();o.push($('rate').textContent);return o});
 T('the line above the building gives papers a second, and leaves what a stamp is worth to the flying paper',/^\S.* per second\.$/.test(r[0])&&!/stamp/.test(r[0])&&r[2]===r[0],r);
 T('with flying paper switched off, the line still says what a stamp is worth',r[1]===r[0]+' 1 per stamp.',r);
 await p.context().close()}
{const p=await open({},true);r=[await p.evaluate(()=>document.body.classList.contains('welcome')&&S.clicks),await on(p,200,200),await on(p,200,80),await clicks(p)];T('the welcome still keeps the building from being stamped',r.join()==='0,0,0,0',r);await p.context().close()}
/* a computer in a narrow window has the phone's layout and a mouse */
{const p=await open({viewport:{width:800,height:900}});const q=await p.evaluate(()=>{const a=$('hive').getBoundingClientRect(),d=document.querySelector('#hiveSvg .bld').getBoundingClientRect();return [phone,a.left+10,a.top+10,d.left-a.left]});
 r=[await on(p,200,200),await on(p,200,80),q[3]>40?await click(p,q[1],q[2]):0];T('in a narrow window on a computer, it is still only the building',q[0]&&r.join()==='1,1,0',[q,r]);await p.context().close()}
/* a thumb has the whole button, as before */
for(const [n,v] of [['upright',{width:402,height:714}],['sideways',{width:874,height:402}]]){const p=await open({viewport:v,isMobile:true,hasTouch:true,deviceScaleFactor:3});
 const q=await p.evaluate(()=>{const a=$('hive').getBoundingClientRect(),d=document.querySelector('#hiveSvg .bld').getBoundingClientRect();return {x:a.left+5,y:a.top+5,x2:a.right-5,gap:Math.round(d.left-a.left),all:getComputedStyle($('hive')).pointerEvents,hit:getComputedStyle($('hit')).pointerEvents}});
 r=[];for(const [x,y] of [[q.x,q.y],[q.x2,q.y],...[await at(p,200,200)]]){const k=await clicks(p);await p.touchscreen.tap(x,y);await p.waitForTimeout(60);r.push(await clicks(p)-k)}
 T(`on a phone held ${n}, a tap in the corner of the button still stamps`,r.join()==='1,1,1'&&q.all==='auto'&&q.hit==='none',[r,q]);await p.context().close()}
console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
