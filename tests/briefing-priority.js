// One briefing gets the desk, and only that one is taken from where it was waiting. Whatever lost its turn is still there, once
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
await p.evaluate(()=>{
  globalThis.load=(o={})=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:6,clue:6,seats:50,partner:'farm',term:4e11,forms:1e30,apv:60,age:400,line:'attack',laws:['pencil','team','kettle','bolt'],card:5,nextBird:1e9,nextNews:1e9,nextBrief:0,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,goals:[{k:'bird',n:1e9}]},o);toasts.length=0;looks();lights();tray();paint()};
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
