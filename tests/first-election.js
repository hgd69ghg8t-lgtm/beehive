// What the game says about elections, seats and voter marks is what then happens, from the very first one to past 120 seats
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const open=async(o={})=>{const p=await(await b.newContext({viewport:{width:1366,height:768},...o})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.evaluate(()=>{releaseBird=()=>{};
 globalThis.load=(o={})=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:6,age:700,camp:0,seats:50,hungs:1,partner:'farm',term:4e11,forms:1e9,apv:60,opp:20,nextBird:1e9,nextNews:1e9,nextBrief:1e9,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,goals:[{k:'bird',n:1e9}]},o);toasts.length=0;lights();tray();setTab('elect');paint()};
 globalThis.first=(o={})=>load({terms:1,seats:0,partner:null,camp:null,age:0,cab:[],hon:[0,1],own:DEPTS.map((_,i)=>[30,20,10][i]||0),best:2,ups:['s0'],forms:5e4,opp:0,term:1e6,...o});
 globalThis.gainOf=g=>{S.term=1;while(seatGain()<g)S.term*=1.005;return seatGain()===g};
 globalThis.box=()=>$('dlg').textContent;globalThis.intro=()=>$('dlg').querySelector('h2~p').textContent;
 globalThis.about=()=>{paint();return $('elRule').parentNode.textContent};
 globalThis.go=()=>$('dlg').querySelector('[data-x=go]').click();
 globalThis.after=()=>{S.pending=false;S.talks=null;S.brief=null;$('dlg').open&&$('dlg').close()}});return p};
const p=await open(),ev=(f,a)=>p.evaluate(f,a);let r;

/* ---- the first election ---- */
r=await ev(()=>{first();callElection();const t=intro(),tab=about(),hon=S.hon.length;go();const o={t,tab,kept:[S.seats===1,S.hon.length===hon],gone:[S.forms===0,S.own[0]<30],given:[S.own[0]>0,S.ups.length>0],cab:S.cab.length,slot:slots(),term:S.terms};after();return o});
T('a first election promises no cabinet, on the tab or in the box',!/cabinet stay/i.test(r.t+r.tab)&&/Your first minister comes next term\./.test(r.t)&&/You appoint your first minister next term\./.test(r.tab),r);
T('it says what goes and what stays',/^On current numbers you gain 1 seat\. Floors, reforms and papers reset\. Seats and honours stay\./.test(r.t),r.t);
T('and that is what happens',[...r.kept,...r.gone,...r.given].every(Boolean)&&r.cab===0&&r.slot===1&&r.term===2,r);
r=await ev(()=>{const o=[];for(const x of [{cab:['stat']},{cab:[]}]){load(x);callElection();const t=intro(),tab=about(),was=S.cab.join(),at=S.seats;go();o.push([/Your seats and cabinet stay\./.test(t),/Your seats stay\./.test(t),/Your cabinet stays\./.test(tab),/first minister/.test(t+tab),S.cab.join()===was,S.seats>at]);after()}return o});
T('later ones say the cabinet stays, if you have one',JSON.stringify(r)==='[[true,false,true,false,true,true],[false,true,false,false,true,true]]',r);

r=await ev(()=>[true,false].map(gentle=>{first({gentle});callElection();const t=box();$('dlg').close();return [/New next term: your Cabinet/.test(t),/Your first minister comes next term/.test(t)].join()}));
T('the box says once that a minister comes next term: under the table for a new player, in words for anyone else',r.join('|')==='true,false|false,true',r);

/* ---- what seats are worth ---- */
r=await ev(()=>{const o=[];for(const laws of [[],['bolt']])for(const seats of [0,1,40,120,121,200]){load({seats,laws,terms:9,conf:3});const each=laws.length?7:5,want=each*Math.min(seats,120)+2*Math.max(0,seats-120),t=about(),row=electionDeal(seatGain()).find(x=>x[0]==='Extra speed from seats');
  const real=whatIf({seats:0},()=>baseFps()),now=baseFps();setTab('rec');const rec=$('recC').textContent.includes(`From seats+${fmt(want)}%`);setTab('elect');
  if(!t.includes(`Each of the first 120 adds ${each}% to everything you process, so 120 make +${each*120}%.`)||!t.includes(`Seats past 120 are overhang and add 2% each, so 121 make +${each*120+2}%.`)||row[1]!==`+${fmt(want)}%`||Math.abs(now/real-(1+want/100))>1e-9||!rec)o.push([laws,seats,t,row,now/real,want])}return o});
T('what a seat adds is what it adds, at 0, 1, 40, 120, 121 and 200 seats, bolted down or not',!r.length,r);
r=await ev(()=>{const o=[];for(const seats of [0,1,40,119,120,121]){load({seats});if(!gainOf(1)&&!gainOf(2)){o.push([seats,'no gain']);continue}callElection();const g=seatGain(),d=electionDeal(g)[0];go();o.push([d[0]==='Seats you hold',d[1]===fmt(seats),d[2]===fmt(S.seats),S.seats===seats+g].every(Boolean));after()}return o});
T('every seat carries over when you call one, and the table names them',r.every(x=>x===true),r);
r=await ev(()=>{load();const all=$('p-elect').textContent;callElection();const t=all+box();$('dlg').close();return /for good/.test(t.replace(/changes the rules for good|faster for good/g,''))});
T('nothing says seats are kept for good',r===false,r);
r=await ev(()=>{const o=[];load({terms:3,conf:3,seats:50});o.push(/votes you out/.test(about()));load({conf:2,lostTo:'blown'});o.push(/carry over each time you call an election\. If the House votes you out, you lose 35% of them\./.test(about()));
 load({seats:100,conf:0,lostTo:'blown',term:0,terms:7});setTab('elect');fall();const row=[...$('dlg').querySelectorAll('.deal tbody tr')][0].textContent;go();o.push(row,S.seats);after();paint();o.push($('elDeal').textContent.includes('for good'),about().includes('35%'));return o});
T('a fall takes what the tab says, once falling is possible',JSON.stringify(r)==='[false,true,"Seats you hold10065",65,false,true]',r);
r=await ev(()=>{load({seats:90,conf:3,cab:['stat']});runConvention();$('dlg').close();S.picks=0;S.laws=['team'];S.term=1e9;S.camp=0;S.age=700;setTab('elect');const t=about(),d=electionDeal(1);callElection();const i=intro();$('dlg').close();return [S.seats,/cabinet stays/.test(t),/first minister/.test(t+i),/Your seats stay\./.test(i),d[0][1],d[1][1]]});
T('after a convention there are no seats, and no cabinet to promise',JSON.stringify(r)==='[0,false,false,true,"0","+0%"]',r);

/* ---- voter marks ---- */
r=await ev(()=>{const o={};const say=()=>{paint();return $('memoT').textContent};
 load({promise:null,memo:[['blown',-1]]});o.lim=say();o.one=markX();
 S.memo=Array.from({length:12},()=>['blown',-1]);o.lo=markX();S.memo=Array.from({length:12},()=>['passed',1]);o.hi=markX();
 S.memo=[];for(let i=0;i<20;i++)recall('passed',i<8?1:-1);o.kept=S.memo.length;o.last=S.memo.every(m=>m[1]===-1);
 load({promise:null,memo:[]});o.none=say();return o});
T('the limits are where the marks are',r.lim==="It counts at your next election. Then they forget. They remember the last 12, plus any promise. Together those can't take off more than 75% of the seats you'd win, or add more than 100%.",r.lim);
T('and they are the real limits',r.one===.85&&r.lo===.25&&r.hi===2&&r.kept===12&&r.last&&r.none==="Nothing yet. It won't last.",r);
r=await ev(()=>{const o=[],plain=()=>whatIf({promise:null},()=>seatGain());
 for(const base of [1,3,12]){load({promise:'order',tu:0,memo:[]});S.term=1;while(plain()<base)S.term*=1.005;paint();const t=$('memoT').textContent;callElection();const i=intro(),d=electionDeal(seatGain())[0][2],a=plain();go();o.push([base,t==="It counts at your next election. Then they forget. A kept promise wins 20% more seats, at least one.",/the promise you kept \(\+20%\)\. A kept promise wins at least one extra seat\.$/.test(i),S.seats-50===Math.max(a+1,Math.floor(a*1.2)),d===fmt(S.seats)]);after()}
 load({promise:'order',tu:0,memo:[['passed',1]]});o.push([/75% .* 100%\. A kept promise is on top of that: 20% more seats, at least one\.$/.test($('memoT').textContent)]);
 load({promise:'order',tu:1,memo:[]});callElection();o.push([!/kept promise/i.test(intro()+$('memoT').textContent),/75%/.test($('memoT').textContent)]);
 load({promise:'birds',tk:1,memo:[]});callElection();o.push([!/kept promise/i.test(intro()+$('memoT').textContent)]);$('dlg').close();return o});
T('a kept promise says at least one seat, and wins it. A broken or unfinished one doesn’t',r.length===6&&r.every(x=>x.slice(typeof x[0]==='number'?1:0).every(Boolean)),r);

/* ---- Record: unfinished stories, one clause from the end ---- */
r=await ev(()=>{const L=n=>CLAUSES.slice(0,n).map(c=>c.id),A={id:TALES[1].id,b:'good',r:-1,w:99},B={id:TALES[2].id,b:'good',r:-1,w:0},line=o=>{load({terms:9,conf:3,...o});setTab('rec');return [...$('taleL').querySelectorAll('p')].map(x=>x.textContent).join('/')};
 const one=line({laws:L(4),tales:[A]});return {one,two:line({laws:L(4),tales:[A,B]}),desk:line({laws:L(4),beat:{id:A.id,b:'good',r:-1,flip:false},brief:'tale'}),names:TALES.some(x=>one.includes(x.n)),no:[line({laws:L(4)}),line({laws:L(3),tales:[A]}),line({laws:L(5),done:true,tales:[A]}),line({tales:[A]}),line({laws:L(4),past:{[A.id]:'good'}})].join('')}});
T('with four clauses written, Record says what is unfinished, and names nothing',r.one==="A story isn't over yet. Finish it before the last clause if you want it remembered."&&r.two==="Some stories aren't over yet. Finish them before the last clause if you want them remembered."&&r.desk===r.one&&!r.names,r);
T('and is quiet at any other time',r.no==='',r.no);
r=await ev(()=>[...Object.keys(fresh())].length===Object.keys(clean(JSON.parse(JSON.stringify(S)))).length);T('a save holds what it held',r,r);

/* ---- it fits ---- */
for(const [n,o] of [['desktop',{}],['phone',{viewport:{width:320,height:568},isMobile:true,hasTouch:true}],['sideways phone',{viewport:{width:568,height:320},isMobile:true,hasTouch:true}]]){const q=await open(o);const o2=await q.evaluate(()=>{const o=[],wide=e=>e.scrollWidth>e.clientWidth+1||document.documentElement.scrollWidth>innerWidth;
  for(const big of [0,2]){for(const [k,go] of [['first',()=>first()],['late',()=>load({promise:'order',laws:['bolt'],seats:121,conf:2,lostTo:'blown',memo:[['passed',1],['blown',-1]]})]]){go();S.big=big;looks();paint();if(wide($('p-elect')))o.push([big,k,'tab']);callElection();if(wide($('dlg')))o.push([big,k,'box']);$('dlg').close()}
   load({laws:CLAUSES.slice(0,4).map(c=>c.id),tales:[{id:TALES[1].id,b:'good',r:-1,w:9}]});S.big=big;looks();setTab('rec');if(wide($('p-rec')))o.push([big,'rec'])}return o});T(n+': the longer words fit, at the usual and biggest text',!o2.length,o2);
  await q.evaluate(()=>{S.big=0;looks();first();callElection()});await q.screenshot({path:'first election '+n+'.png'});await q.evaluate(()=>{$('dlg').close();load({promise:'order',laws:['bolt'],seats:121,conf:2,lostTo:'blown',memo:[['passed',1],['blown',-1]]});$('memoBox').scrollIntoView()});await q.screenshot({path:'first election tab '+n+'.png'})}
T('no errors',!errs.length,errs.slice(0,3));console.log('FAILED',bad);await b.close()})();
