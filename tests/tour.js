// Plays the walkthrough as a brand new person on five screens. At every step the thing to press must be in view and uncovered
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch();let bad=0;const all=[];
const run=async(n,o,big=0)=>{const T=(t,c,x)=>{if(!c)bad++;all.push((c?'pass ':'FAIL ')+n+' '+t+(x===undefined?'':' '+JSON.stringify(x)))},errs=[];
const p=await(await b.newContext(o)).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);const ev=(f,a)=>p.evaluate(f,a),tap=s=>o.hasTouch?p.tap(s):p.click(s);
if(big)await ev(k=>{S.big=k;looks()},big);let k=0;
const look=async(name,sel)=>{await p.waitForTimeout(700);await ev(async()=>{for(let y=-1,same=0,i=0;same<6&&i<50;i++){same=scrollY===y?same+1:0;y=scrollY;await new Promise(r=>setTimeout(r,60))}}); // let a smooth scroll arrive
  await p.screenshot({path:`t_${n}${k++}.png`});const r=await ev(sel=>{
  const c=$('coach').getBoundingClientRect(),on=$('coach').hidden||c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight;if(!sel)return [on,true];
  const e=document.querySelector(sel),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [on,!!h&&(e===h||e.contains(h))]},sel);T(name+': card on screen, target pressable',r[0]&&r[1],r)};
const tabs=()=>ev(()=>[...document.querySelectorAll('.tabs button:not([hidden])')].map(b=>b.dataset.tab).join());
await look('welcome','#coGo');T('starts simple',await ev(()=>['bulk','t-goals','announce','urgency','tray','nx'].every(i=>$(i).hidden))&&await tabs()==='hire,set',await tabs());
await tap('#coGo');await look('stamp','#hive');T('form count in view while stamping',await ev(()=>{const r=$('count').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));
for(let i=0;i<5;i++)await tap('#hive');await p.waitForTimeout(150);T('progress shown',await p.textContent('#coBarT')==='5 of 15 papers');await p.reload();await p.waitForTimeout(300);T('reload keeps place',await ev(()=>S.tut===1&&Math.floor(S.forms)===5),await ev(()=>[S.tut,S.forms]));
for(let i=0;i<10;i++)await tap('#hive');await look('hire','.dept');await tap('.dept');await look('reforms tab','#t-ups');T('reforms tab has appeared',await tabs()==='hire,ups,set');await tap('#t-ups');await look('reform','#ups .up');await tap('#ups .up');
await look('stamp again','#hive');for(let i=0;i<9;i++)await tap('#hive');await look('hire again','.dept');await tap('.dept');for(let i=0;i<13&&await ev(()=>S.forms<costOf(0,1));i++){await p.waitForTimeout(60);await tap('#hive')}await look('third hire','.dept');if(n==='small-phone'){await ev(()=>new Promise(r=>{tourEl=null;tour();setTimeout(()=>{scrollTo({top:0,behavior:'instant'});r()},150)}));await look('scroll cut short','.dept')}await tap('.dept');
await look('over to you','#coGo');T('next bar is there',await p.isVisible('#nx')&&await p.textContent('#nxT')==='Open level 2');T('no messages during the tour',await ev(()=>!toasts.length));await tap('#coGo');await p.waitForTimeout(200);
T('tour done',await ev(()=>S.tut===-1&&$('coach').hidden));await look('next bar','#nx');T('next target marked',await ev(()=>deptEls[1].b.classList.contains('aim')));await tap('#nx');await look('next bar brings it into view','.dept:nth-child(2)');
// lessons turn up when they matter
const tip=async(id,sel,act)=>{await ev(()=>{tipGap=0});await p.waitForTimeout(250);T('lesson '+id,await ev(()=>tip?.id)===id,await ev(()=>tip?.id));if(sel&&o.hasTouch)await ev(s=>document.querySelector(s).scrollIntoView({block:'center'}),sel);await look(id,sel);await act();await p.waitForTimeout(200)};
await ev(()=>{S.nextBird=1e9;S.forms=300;hire(1,1)});await tip('apv','#coGo',()=>tap('#coGo'));T('approval, announce and in-tray are out',await ev(()=>!annStop()&&!$('tray').hidden&&!$('top').classList.contains('pre')&&$('urgency').hidden));
await tip('ann','#announce',()=>tap('#announce'));await p.waitForTimeout(150);T('the choices open over the card',await ev(()=>$('dlg').open&&!!document.querySelector('.topic')));await tap('[data-x=good]');await p.waitForTimeout(150);T('announcing closes the card',await ev(()=>$('coach').hidden&&S.ta===1));
await ev(()=>{S.nextBrief=.01;step(.1)});T('first briefing is the easy one',await ev(()=>brief().t)==='School kids are visiting');await tip('brief','.choices button',()=>tap('.choices button'));
await ev(()=>{S.own[0]=12});await tip('next','#coGo',()=>tap('#coGo'));T('bulk hiring is out',await p.isVisible('#bulk'));
await ev(()=>{S.own[2]=3;S.apv=60});await tip('goal','#t-prog',()=>tap('#t-prog'));T('goals tab lists three',await ev(()=>tab==='goals'&&document.querySelectorAll('#goals .goal').length===3));await tap('#t-hire');await tip('urg','#coGo',()=>tap('#coGo'));T('urgency and goals are out',await ev(()=>!$('urgency').hidden&&!$('t-prog').hidden));
await ev(()=>{S.own[3]=1});await tip('house','#t-elect',()=>tap('#t-elect'));T('election tab opens',await ev(()=>tab==='elect'&&$('coach').hidden));
await ev(()=>{S.term=3e6;S.forms=0;setTab('hire')});await tip('elect','#coGo',()=>tap('#coGo'));await p.waitForTimeout(150);T('next bar points to the election',await ev(()=>{S.forms=0;paint();return /^Call an election/.test($('nxT').textContent)}));await ev(()=>{S.forms=0;paint();$('nx').click()});await p.waitForFunction(()=>tab==='elect',null,{timeout:3000}).catch(()=>{});T('and takes you there',await ev(()=>tab)==='elect',await ev(()=>[tab,nxNow&&nxNow.t,tip&&tip.id,$('dlg').open].join()));
await ev(()=>{S.seats=2;S.terms=2;S.tips.push('opp')});await tip('cab','#coGo',()=>tap('#coGo'));T('everything is out from term 2',await ev(()=>['bulk','t-goals','announce','urgency','tray','t-hon'].every(i=>!$(i).hidden)));
await ev(()=>{S.terms=3;paint()});T('next bar retires in term 3',await ev(()=>$('nx').hidden&&!document.body.classList.contains('guided')));
// replay and skip
await tap('#t-set');await ev(()=>{$('opts').open=true});await tap('#tourB');for(let i=1;i<6;i++){await p.waitForTimeout(250);if(i<5&&!await p.isVisible('#coGo'))break;await tap('#coGo')}T('replay runs to the end',await ev(()=>S.tut===-1&&S.ups.length===1));
if(!o.hasTouch){await tap('#t-set');await ev(()=>{$('opts').open=true});await tap('#tourB');await p.keyboard.press('Escape');T('Escape skips',await ev(()=>S.tut)===-1)}
const f=await(await b.newContext(o)).newPage();f.on('pageerror',e=>errs.push(e.message));await f.goto(GAME);await f.waitForTimeout(200);await f.click('#coSkip');await f.waitForTimeout(200);T('“I know how to play” shows everything',await f.evaluate(()=>S.guide===0&&$('nx').hidden&&['bulk','t-goals','announce','urgency','tray','t-elect','t-cab','t-hon'].every(i=>!$(i).hidden)));
T('wide enough',await ev(()=>document.documentElement.scrollWidth<=innerWidth));T('no errors',!errs.length,errs);return p};
const ph=(w,h)=>({viewport:{width:w,height:h},isMobile:true,hasTouch:true});
const [p]=await Promise.all([run('desktop',{viewport:{width:1366,height:768}}),run('phone',ph(390,844)),run('small-window',{viewport:{width:1024,height:700}}),run('small-phone',ph(360,640)),run('large-text',{viewport:{width:1280,height:800}},2)]);
const T=(t,c,x)=>{if(!c)bad++;all.push((c?'pass ':'FAIL ')+t+(x===undefined?'':' '+JSON.stringify(x)))};
// saves made before this walkthrough
T('older saves',JSON.stringify(await p.evaluate(()=>[clean({v:1,tut:-1,tips:[]}),clean({v:1,tut:5,tips:[],own:[2]}),clean({v:1,tut:0,tips:[]}),clean({v:1}),clean({v:1,tut:4,guide:1})].map(s=>[s.tut,s.guide])))==='[[-1,0],[-1,1],[0,1],[-1,0],[4,1]]');
// the advice must always be something you can act on
T('advice makes sense all the way through a term',await p.evaluate(()=>{S=fresh();S.tut=-1;S.tips=TIPS.map(t=>t.id);season=null;const odd=[];for(let i=0;i<4000;i++){S.forms+=costOf(0,1)*(1+i/40);const q=nextUp();if(!q||/undefined|NaN|Infinity/.test(q.t+q.n)||!(q.x>=0)){odd.push(q);break}if(q.tab&&q.tab!==tab)tab=q.tab;paint();const r=nextUp();if(r.ready){const e=r.at();if(!e||e.hidden){odd.push(r.t);break}if(e.id==='callEl')break;e.click()}}return !odd.length&&S.own[3]>0}));
console.log(all.join('\n'));console.log('FAILED',bad);await b.close()})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1)});
