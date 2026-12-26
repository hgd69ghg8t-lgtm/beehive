// One briefing gets the desk, and only that one is taken from where it was waiting. Whatever lost its turn is still there, once
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
await p.evaluate(()=>{
  globalThis.load=(o={})=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:6,clue:6,seats:50,partner:'farm',term:4e11,forms:1e30,apv:60,age:400,line:'attack',laws:['pencil','team','kettle','bolt'],card:5,nextBird:1e9,nextNews:1e9,nextBrief:0,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,goals:[{k:'bird',n:1e9}],past:Object.fromEntries(TALES.filter(T=>T.act===FINISHED-1).map(T=>[T.id,'quiet']))},o);toasts.length=0;looks();lights();tray();paint()};
  // This is the last part, where everything is switched on. Its own story has been told here, so the order below is everybody else's: story-scheduling.js has where that one goes
  globalThis.cross=()=>{S.sulk={w:ANN.sulk,ask:true}}; // the partner heard it on the radio
  globalThis.reload=()=>clean(JSON.parse(JSON.stringify(S)));
  globalThis.slot=()=>{S.nextBrief=0;step(.1);return S.brief}; // the next opening in the in-tray
  globalThis.fixed=(x,f)=>{const R=Math.random;Math.random=()=>x;try{return f()}finally{Math.random=R}};
  globalThis.noBill={id:null,at:'none',w:0,odds:0};globalThis.gave={who:'farm',i:0,how:'gave'};
});
const ev=(f,a)=>p.evaluate(f,a);let r;
const ferry={id:'ferry',b:'good',r:-1,w:0};

// 03a: a story that's due, and a complaint
r=await ev(t=>{load({bill:noBill,give:gave,tales:[t]});cross();const k=slot(),x=reload();return {k,beat:S.beat,tales:S.tales,saved:x.tales,sb:x.beat}},ferry);
T('a complaint leaves a due story where it was',r.k==='sulk'&&!r.beat&&JSON.stringify(r.tales)===JSON.stringify([ferry])&&JSON.stringify(r.saved)===JSON.stringify([ferry])&&!r.sb,r);
r=await ev(()=>{answer(1);const k=slot(),x=reload(),at=[S.beat,S.tales.length,x.brief,x.beat?.id,x.tales.length];answer(0);const k2=slot();return {k,at,again:k2==='tale'&&S.beat.id==='ferry',past:S.past.ferry,left:S.tales.filter(x=>x.id==='ferry')}});
T('the story comes next, once, and survives a reload',r.k==='tale'&&r.at[0].id==='ferry'&&r.at[0].b==='good'&&r.at[1]===0&&r.at[2]==='tale'&&r.at[3]==='ferry'&&r.at[4]===0&&!r.again&&r.past==='good'&&!r.left.length,r);

// a new story: its turn for the term is only used when it's offered
r=await ev(()=>{load({bill:noBill,give:gave,past:{}});cross();const k=fixed(.01,slot),begun=S.begun,beat=S.beat;answer(1);const k2=fixed(.01,slot);return {k,begun,beat,k2,now:S.begun,id:S.beat?.id,b:S.beat?.b}});
T('a complaint does not use up the term\'s new story',r.k==='sulk'&&r.begun===0&&!r.beat&&r.k2==='tale'&&r.now===1&&r.b==='start',r);

// 03b: a favour
r=await ev(()=>{load({bill:noBill});const due=favourDue();cross();const k=slot(),give=S.give,still=favourDue(),x=reload();answer(1);const k2=slot(),y=reload();return {due,k,give,still,xg:x.give,k2,g2:S.give,yb:y.brief,yg:y.give}});
T('a complaint leaves the favour unasked',r.due&&r.k==='sulk'&&!r.give&&r.still&&!r.xg,r);
T('the favour is asked next, and survives a reload',r.k2==='favour'&&r.g2?.how==='ask'&&r.yb==='favour'&&r.yg?.how==='ask',r);
r=await ev(()=>{answer(0);const how=S.give.how,k=slot();return {how,k,due:favourDue()}});T('and only once',r.how==='gave'&&r.k!=='favour'&&!r.due,r);

// a bill
r=await ev(()=>{load({give:gave});const due=billDue();cross();const k=slot(),bill=S.bill;answer(1);const k2=slot();return {due,k,bill,k2,at:S.bill?.at,of:S.bill?.of?.length}});
T('a complaint does not draft the bill',r.due&&r.k==='sulk'&&r.bill===null,r);T('the bill comes next',r.k2==='bill'&&r.at==='draft'&&r.of===3,r);

// a regional briefing
r=await ev(()=>{load({bill:noBill,give:gave,begun:9});cross();const k=fixed(.01,slot),place=S.place;answer(1);const k2=fixed(.01,slot);return {on:regOn(),k,place,k2,p2:S.place}});
T('a complaint does not pick a region',r.on&&r.k==='sulk'&&!r.place&&r.k2==='place'&&r.p2,r);

// a follow-up that was waiting keeps its place
r=await ev(()=>{const f=BRIEFS.findIndex(b=>b.id);load({bill:noBill,give:gave,begun:9,follow:f});cross();const k=slot(),held=S.follow;answer(1);const k2=slot();return {f,k,held,k2,after:S.follow}});
T('a held follow-up waits behind a complaint',r.k==='sulk'&&r.held===r.f&&r.k2===r.f&&r.after===null,r);

// everything at once: who goes first is fixed, and each is taken from where it waits only on its own turn
r=await ev(t=>{load({tales:[t],gaffe:'x',scandal:{i:0,at:0},nextAsk:0,cab:[]});S.cab=[MINISTERS[0].id];S.gaffe=S.cab[0];cross();const order=[],snap=[];
  for(let i=0;i<8;i++){const k=fixed(.01,slot);order.push(typeof k==='string'?k:'other');snap.push([S.tales.length,!!S.bill,S.give?.how||null,S.begun]);
    if(k==='bill'){S.bill=noBill;S.brief=null}else answer(k==='ask'||k==='sulk'||k==='gaffe'?1:0);if(k==='gaffe')S.cab=[MINISTERS[0].id];S.nextAsk=S.nextAsk>0?1e9:S.nextAsk;S.nextGaffe=1e9}
  return {order,snap}},ferry);
T('the order is fixed',r.order.slice(0,7).join()==='sulk,gaffe,scandal,ask,bill,favour,tale',r.order);
T('nothing is taken before its turn',r.snap.slice(0,4).every(s=>s[0]===1&&!s[1]&&!s[2])&&!r.snap[4][2]&&r.snap[4][0]===1&&r.snap[5][0]===1&&r.snap[5][2]==='ask'&&r.snap[6][0]===0,r.snap);

// the others that go first were already safe: keep them so
for(const [n,o] of [['a minister in trouble',{gaffe:'m'}],['a scandal',{scandal:{i:0,at:0}}],['question time',{nextAsk:0}],['a campaign stop',{camp:100}]]){
  r=await ev(([o,t])=>{load({tales:[t],...o});if(o.gaffe){S.cab=[MINISTERS[0].id];S.gaffe=S.cab[0]}const k=fixed(.01,slot);return {k,tales:S.tales.length,beat:S.beat,bill:S.bill,give:S.give,place:S.place}},[o,ferry]);
  T(n+' takes nothing else off its pile',typeof r.k==='string'&&r.k!=='tale'&&r.tales===1&&!r.beat&&!r.bill&&!r.give&&!r.place,r);
}

// A bill that's due hurries the desk along only when the next opening is its own. Behind a scandal you ride out it brought the scandal back every 3 seconds, for good
// ride: a minute of play with a bill waiting at the select committee, answering whatever lands. Each entry is [seconds in, what landed]. It stops when the bill gets the desk
await ev(()=>{globalThis.due={id:'cones',at:'first',w:0,odds:0};
  globalThis.ride=(o,pick=()=>1,secs=60)=>fixed(.99,()=>{load({bill:due,give:gave,begun:9,...o});const seen=[];for(let t=0;t<secs;t+=.5){step(.5);if(S.brief===null)continue;seen.push([t,String(S.brief)]);if(S.brief==='bill')break;answer(pick(t))}return seen})});
const J=JSON.stringify;
r=await ev(()=>({due:(load({bill:due,give:gave}),billDue()),gap:GAP.brief,a:ride({scandal:{i:0,at:0}}),at:S.scandal?.at,apv:S.apv,b:ride({scandal:{i:0,at:0},laws:['pencil','team','kettle','bolt','calm']}),c:ride({scandal:{i:0,at:0},bill:noBill})}));
T('a scandal you ride out comes back no sooner because a bill is waiting',r.due&&r.gap>=60&&J(r.a)==='[[0,"scandal"]]'&&r.at===1&&r.apv>50&&J(r.a)===J(r.c),r);
T('nor under No surprises, where it can never end badly',J(r.b)==='[[0,"scandal"]]',r.b);
r=await ev(()=>{const a=ride({scandal:{i:0,at:0}},()=>1,400);return {a,gap:GAP.brief,most:GAP.brief+GAP.more}});
T('it comes back at the ordinary pace, and the bill waits behind it',r.a.length>=3&&r.a.every(x=>x[1]==='scandal')&&r.a.slice(1).every((x,i)=>x[0]-r.a[i][0]>=r.gap&&x[0]-r.a[i][0]<=r.most+1),r);
r=await ev(()=>ride({scandal:{i:0,at:0}},()=>0));T('once the scandal is over, the bill has the desk within 3 seconds',J(r.map(x=>x[1]))==='["scandal","bill"]'&&r[1][0]<=3.5,r);
r=await ev(()=>ride({scandal:{i:0,at:0}},t=>t<200?1:0,400));T('however long it was ridden out first',r.length>=3&&r.at(-1)[1]==='bill'&&r.at(-1)[0]-r.at(-2)[0]<=3.5,r);
// everything else that goes ahead of a bill is gone once it's answered, so the bill is 3 seconds behind it
for(const [n,o,k] of [['a minister in trouble',{gaffe:'m'},0],['question time',{nextAsk:0},1],['a complaint',{sulk:true},0],['a complaint you deny',{sulk:true},1]]){
  r=await ev(([o,k])=>{const x={...o};if(o.gaffe)x.cab=[x.gaffe=MINISTERS[0].id];if(o.sulk)x.sulk={w:ANN.sulk,ask:true};return ride(x,()=>k)},[o,k]);
  T(n+' is answered once, and the bill follows within 3 seconds',r.length===2&&r[1][1]==='bill'&&r[1][0]<=3.5,r);
}
r=await ev(()=>ride({}));T('with nothing ahead of it, the bill has the desk at once',J(r)==='[[0,"bill"]]',r);
r=await ev(()=>ride({bill:{...due,w:20}},()=>0));T('an ordinary briefing does not hold a bill up either',r.length===2&&r[1][1]==='bill'&&r[1][0]>=19&&r[1][0]<=23.5,r);
// a bill that can't be put in front of you doesn't hurry anything: replaying the walkthrough used to bring a briefing every 3 seconds
r=await ev(()=>{const a=ride({tut:0}),due=billDue(),w=S.bill.w;S.tut=-1;const seen=[];fixed(.99,()=>{for(let t=0;t<4&&S.brief!=='bill';t+=.5){step(.5);if(S.brief==='bill')seen.push(t)}});return {a,due,w,seen}});
T('in the walkthrough a waiting bill does not rush the desk',r.a.length===1&&r.a[0][1]!=='bill'&&!r.due&&r.w===0,r);T('and it has the desk within 3 seconds of the walkthrough ending',r.seen.length===1&&r.seen[0]<=3.5,r);
// a save taken in the loop opens into the ordinary pace
r=await ev(()=>fixed(.99,()=>{load({bill:due,give:gave,begun:9,scandal:{i:0,at:1},nextBrief:3});clean(JSON.parse(JSON.stringify(S)));S.nextBrief=140;for(let t=0;t<10;t+=.5)step(.5);return [S.brief,Math.round(S.nextBrief)]}));
T('a wait already running behind a scandal is left alone',r[0]===null&&r[1]===130,r);
// a save from 1.7.5, taken with a bill waiting behind a scandal and the desk already hurried: the scandal lands once, as that game had it coming, and then keeps the ordinary pace
r=await ev(o=>fixed(.99,()=>{$('dlg').open&&$('dlg').close();S=clean(JSON.parse(JSON.stringify(o)));tray();const seen=[];for(let t=0;t<100;t+=.5){step(.5);if(S.brief!==null){seen.push([t,String(S.brief)]);answer(1)}}return {was:[o.scandal.at,o.bill.at,o.bill.w,o.nextBrief<=3],seen,at:S.scandal?.at,bill:S.bill.at,seats:S.seats===o.seats}}),OLD.v53);
T('a 1.7.5 save caught in the loop opens, and the scandal comes once',r.was.join()==='1,first,0,true'&&r.seen.length===1&&r.seen[0][1]==='scandal'&&r.seen[0][0]<=3&&r.at===2&&r.bill==='first'&&r.seats,r);

// the very first briefing of a new game
r=await ev(()=>{load({terms:1,guide:1,laws:[],card:1,seats:0,partner:null,works:REGIONS.map(()=>1),follow:null});const e=early();const k=fixed(.01,slot);return {e,t:brief().t,place:S.place}});
T('the first briefing picks nothing else',r.e&&r.t==='School kids are visiting'&&!r.place,r);

// answered once, however it's answered
r=await ev(t=>{load({bill:noBill,give:gave,tales:[t]});slot();const n=S.briefs,f=S.forms,a=S.apv;answer(0);const one=[S.briefs,S.forms,S.apv];answer(0);answer(1);return {k:S.brief,n,one,two:[S.briefs,S.forms,S.apv]}},ferry);
T('a second answer does nothing',r.k===null&&r.one[0]===r.n+1&&JSON.stringify(r.one)===JSON.stringify(r.two),r);
r=await ev(()=>{load({bill:noBill,give:gave,begun:9,cab:['diary'],seen:[]});fixed(.99,slot);const k=S.brief,n=S.briefs;for(let i=0;i<12;i++)staffWork(1);const one=S.briefs;answer(0);answer(1);for(let i=0;i<12;i++)staffWork(1);return {k,n,one,now:S.briefs,left:S.brief}});
T('the Diary Secretary answers it once',typeof r.k==='number'&&r.one===r.n+1&&r.now===r.one&&r.left===null,r);
// in the box a phone opens, by pressing and by key
r=await ev(t=>{load({bill:noBill,give:gave,tales:[t]});slot();openBrief();return {n:S.briefs,open:$('dlg').open,k:S.brief}},ferry);
await p.click('dialog[open] .opt[data-x="0"]');await ev(()=>{const b=$('dlg').querySelector('.opt[data-x="0"]');b?.click();b?.click()});await p.waitForFunction(()=>!$('dlg').open&&S.brief===null);
await p.keyboard.press('z');await p.keyboard.press('x');
r={...r,...await ev(()=>({now:S.briefs,left:S.brief,past:S.past.ferry,queue:S.tales.length}))};
T('pressed again and again in the box, it is answered once',r.open&&r.k==='tale'&&r.now===r.n+1&&r.left===null&&r.past==='good'&&!r.queue,r);

// 15: what a screen reader is told, once, and only a deadline that's real
const said=o=>ev(o=>{load({nextAsk:0,...o});const logs=[],d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');Object.defineProperty($('sr'),'textContent',{configurable:true,get(){return d.get.call(this)},set(t){logs.push(t);d.set.call(this,t)}});step(.1);delete $('sr').textContent;return {k:S.brief,logs,askT:S.askT}},o);
r=await said({relaxed:true});T('untimed question time is announced once, with no deadline',r.k==='ask'&&r.logs.length===1&&/^New briefing: Question time/.test(r.logs[0])&&!/seconds/.test(r.logs[0]),r);
r=await said({relaxed:false});T('timed question time is announced once, with its deadline',r.k==='ask'&&r.askT===45&&r.logs.length===1&&/^New briefing: Question time/.test(r.logs[0])&&/45 seconds/.test(r.logs[0]),r);
r=await said({nextAsk:1e9,bill:null,give:null});T('any other briefing is announced once',r.logs.length===1&&/^New briefing: /.test(r.logs[0]),r);

T('no errors',!errs.length,errs);await b.close();console.log(bad?`\n${bad} FAILED`:'\nall passed');process.exit(bad?1:0)})();
