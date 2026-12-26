// The last part's own story doesn't wait its turn: the game may be two terms from over, and it used to go untold. Its opening takes the first opening there is, with no coin toss,
// and its replies go ahead of campaign stops, question time, favours, a bill that isn't due and other stories. It waits for the first briefing, a complaint, a minister in trouble,
// a scandal and a bill stage that's due. Every other story, and every earlier part, is where it always was. Stories are known here by their place, never by name
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
await p.evaluate(()=>{
  globalThis.LAWS=['pencil','team','kettle','bolt','car'];globalThis.J=JSON.stringify;
  globalThis.LASTID=TALES.find(T=>T.act===FINISHED-1).id;globalThis.PREV=TALES.find(T=>T.act===FINISHED-2).id;globalThis.OTHER=TALES[0].id; // the last part's story, the one before it, and any old one
  // n clauses written: 4 is the last part. Nothing else is due unless a check asks for it
  globalThis.load=(n=4,o={})=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:6,clue:6,seats:50,partner:'farm',term:4e11,forms:1e30,apv:60,age:400,line:'attack',laws:LAWS.slice(0,n),card:5,done:n>4,
    nextBird:1e9,nextNews:1e9,nextBrief:0,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,goals:[{k:'bird',n:1e9}],bill:{id:null,at:'none',w:0,odds:0},give:{who:'farm',i:0,how:'gave'}},o);
    if(o.gaffe)S.cab=[S.gaffe=MINISTERS[0].id];if(o.sulk)S.sulk={w:ANN.sulk,ask:true};toasts.length=0;looks();lights();tray();paint()};
  globalThis.fixed=(x,f)=>{const R=Math.random;Math.random=()=>x;try{return f()}finally{Math.random=R}};
  globalThis.slot=(x=.99)=>fixed(x,()=>{S.nextBrief=0;step(.1);return S.brief}); // the next opening in the in-tray. .99: every coin toss goes against a new story
  globalThis.what=()=>S.brief==='tale'?[S.beat.id===LASTID?'own':S.beat.id===PREV?'prev':'other',S.beat.b].join(' '):typeof S.brief==='number'?'briefing':String(S.brief);
  globalThis.land=(n,o,x)=>{load(n,o);slot(x);return what()};
  globalThis.waits=()=>J([S.tales,S.begun,S.beat,S.bill,S.give,S.trail,S.follow,S.past,S.place,S.nextAsk,S.askT]); // everything a line could take from where it waits
  globalThis.reply=(id,b='good',w=0)=>({id,b,r:-1,w});
  globalThis.liveBill=w=>({id:'cones',at:'first',w,odds:0});
  globalThis.noBill=()=>({id:null,at:'none',w:0,odds:0});
  // what goes ahead of it, and what it goes ahead of. Each is [name, what's set, what lands if the story isn't there]
  globalThis.AHEAD=[['a complaint',{sulk:true},'sulk'],['a minister in trouble',{gaffe:true},'gaffe'],['a scandal',{scandal:{i:0,at:0}},'scandal'],['a bill to pick',{bill:null},'bill'],['a bill stage that is due',{bill:liveBill(0)},'bill']];
  globalThis.BEHIND=[['a campaign stop',{camp:100},'trail'],['question time',{nextAsk:0},'ask'],['a favour',{give:null},'favour'],['a bill that is not due',{bill:liveBill(50)},'briefing'],['another story that is due',{tales:[reply(OTHER)]},'other good']];
  // answers whatever went ahead, the way that ends it
  globalThis.clear=()=>{if(S.brief==='bill'&&S.bill.at==='draft'){S.bill=noBill();S.brief=null}else fixed(.01,()=>answer(0));S.gaffe=null;S.sulk=null;S.nextGaffe=1e9};
});
const ev=(f,a)=>p.evaluate(f,a),J=JSON.stringify;let r;

r=await ev(()=>({own:TALES.filter(T=>T.act===FINISHED-1).length,act:taleOf(LASTID).act,warn:!!taleOf(LASTID).warn,duo:!!taleOf(LASTID).duo,share:TALE.share,term:TALE.term,most:TALE.most}));
T('one story belongs to the last part, and the rules it keeps are still there',r.own===1&&r.act===4&&!r.warn&&!r.duo&&r.share>0&&r.share<1&&r.term===1&&r.most===3,r);

/* ---- its opening ---- */
r=await ev(()=>{const k=land(4,{}),begun=S.begun,q=S.tales.length;return {k,begun,q,toss:fixed(.99,()=>(load(4,{}),taleNew()?.id===LASTID))}});
T('in the last part it opens at the first opening, with the coin toss against it',r.k==='own start'&&r.begun===1&&r.q===0&&r.toss,r);
r=await ev(()=>BEHIND.map(([n,o])=>{load(4,o);const was=JSON.parse(waits());slot();return [n,what(),S.tales.length===was[0].length,S.give===null===(was[4]===null),S.trail===was[5],S.nextAsk<=0===was[9]<=0,S.askT===was[10],S.bill?.at===was[3]?.at]}));
for(const x of r)T(`its opening goes ahead of ${x[0]}, which is still waiting`,x[1]==='own start'&&x.slice(2).every(Boolean),x);
r=await ev(()=>BEHIND.map(([n,o,next])=>{load(4,o);slot();S.beat&&(S.beat.flip=false);fixed(.99,()=>answer(1));const done=!!S.past[LASTID];slot();return [n,done,what(),next]})); // the shortcut, unnoticed, ends it there
for(const x of r)T(`and ${x[0]} has the next opening`,x[1]&&x[2]===x[3],x);
r=await ev(()=>AHEAD.map(([n,o,first])=>{load(4,o);const look=waits();deskFirst();const same=waits()===look;slot();const k=what(),left=[S.begun,S.beat,S.tales.length];clear();slot();return [n,same,k,first,left,what()]}));
for(const x of r)T(`its opening waits for ${x[0]}, takes nothing meanwhile, and comes next`,x[1]&&x[2]===x[3]&&x[4][0]===0&&!x[4][1]&&!x[4][2]&&x[5]==='own start',x);
r=await ev(()=>{const from=TALE.from;TALE.from=1;try{load(4,{terms:1,guide:1,briefs:0});const e=early()&&taleOn();slot();return {e,k:what(),first:brief().t===FIRST_BRIEF,begun:S.begun}}finally{TALE.from=from}});
T('nor does it jump the first briefing of all, even if stories began that early',r.e&&r.k==='briefing'&&r.first&&r.begun===0,r);

/* ---- its replies ---- */
r=await ev(()=>BEHIND.map(([n,o])=>{load(4,{begun:1,...o,tales:[...(o.tales||[]),reply(LASTID)]});const q=S.tales.length;slot();return [n,what(),S.tales.length===q-1,!S.tales.some(x=>x.id===LASTID),S.begun]}));
for(const x of r)T(`a reply that is due goes ahead of ${x[0]}`,x[1]==='own good'&&x[2]&&x[3]&&x[4]===1,x);
r=await ev(()=>AHEAD.map(([n,o,first])=>{load(4,{begun:1,...o,tales:[reply(LASTID)]});const look=waits();deskFirst();const same=waits()===look;slot();const k=what(),left=J(S.tales)===J([reply(LASTID)])&&!S.beat;clear();slot();return [n,same,k,first,left,what(),S.tales.length]}));
for(const x of r)T(`a reply that is due waits for ${x[0]}, stays in the queue once, and comes next`,x[1]&&x[2]===x[3]&&x[4]&&x[5]==='own good'&&x[6]===0,x);
r=await ev(()=>{const a=land(4,{begun:1,camp:100,tales:[reply(LASTID,'good',30)]}),c=land(4,{begun:1,nextAsk:0,tales:[reply(OTHER),reply(LASTID,'caught',1)]});return [a,c,S.tales.length]});
T('a reply that is not due yet goes ahead of nothing',r[0]==='trail'&&r[1]==='ask'&&r[2]===2,r);
r=await ev(()=>{load(4,{begun:1,tales:[reply(OTHER),reply(LASTID,'blow'),reply(PREV,'caught')]});const o=[];for(let i=0;i<3;i++){slot();o.push(what());S.beat&&(S.beat.flip=false);fixed(.99,()=>answer(0))}return [o,S.tales.length]});
T('its reply goes ahead of other stories that are due, and they follow in their own order',J(r[0])===J(['own blow','other good','prev caught'])&&r[1]===0,r);

/* ---- the limits it keeps ---- */
r=await ev(()=>{const o={};
  o.term=[land(4,{begun:1}),S.begun,land(4,{begun:1},.01),S.begun];
  o.full=[land(4,{tales:[1,2,3].map(i=>reply(TALES[i].id,'good',99))}),S.begun,S.tales.length];
  o.told=[land(4,{past:{[LASTID]:'quiet'}}),S.begun];
  load(4,{picks:1});o.choosing=[fixed(.01,()=>taleNext()),fixed(.01,()=>taleNext(true,true)),deskFirst(),(slot(),S.brief),S.begun];
  load(4,{talks:{t:0}});o.talks=[fixed(.01,()=>taleNext()),fixed(.01,()=>taleNext(true,true)),S.begun,S.beat];
  load(4,{camp:0});o.polls=[(slot(),S.brief),S.begun];
  load(4,{brief:3});o.desk=[(slot(),S.brief),S.begun,S.beat];
  load(4,{tut:2});o.tour=[deskFirst(),S.begun];
  return o});
T('one new story a term still holds',r.term[0]==='briefing'&&r.term[1]===1&&r.term[2]!=='own start'&&r.term[3]===1,r.term);
T('so does the limit on how many can wait',r.full[0]==='briefing'&&r.full[1]===0&&r.full[2]===3,r.full);
T('it jumps the queue the first time only: once told it is an ordinary story',r.told[0]==='briefing'&&r.told[1]===0,r.told);
T('nothing lands while a clause is being chosen',r.choosing[0]===false&&r.choosing[1]===false&&r.choosing[2]!=='tale'&&r.choosing[3]===null&&r.choosing[4]===0,r.choosing);
T('nor during coalition talks',r.talks[0]===false&&r.talks[1]===false&&r.talks[2]===0&&!r.talks[3],r.talks);
T('nor while the polls are open, or something is on the desk',r.polls[0]===null&&r.polls[1]===0&&r.desk[0]===3&&r.desk[1]===0&&!r.desk[2],[r.polls,r.desk]);
T('nor in the walkthrough',r.tour[0]!=='tale'&&r.tour[1]===0,r.tour);

/* ---- everything else is where it was ---- */
// Earlier parts: the part's own story still goes first among new ones, with the coin toss, at the bottom of the list. After the last clause the last story is like any other
r=await ev(()=>[1,2,3,5].map(n=>{const mine=TALES.find(T=>T.act===n)?.id||LASTID,o=[n];
  o.push(land(n,{}),S.begun); // the toss lost
  load(n,{});slot(.01);o.push(S.brief==='tale'&&S.beat.b==='start'&&(n===5||S.beat.id===mine),S.begun); // the toss won
  o.push(land(n,{camp:100},.01),S.begun,land(n,{nextAsk:0},.01),S.begun); // behind a campaign stop and question time
  const f=BRIEFS.findIndex(b=>b.id);o.push(land(n,{follow:f},.01)==='briefing'&&S.brief===f,S.begun); // behind a follow-up
  o.push(land(n,{begun:1,camp:100,tales:[reply(mine)]}),land(n,{begun:1,nextAsk:0,tales:[reply(mine)]}),land(n,{begun:1,tales:[reply(OTHER),reply(mine)]})); // its replies wait like anyone's
  return o}));
for(const x of r)T(`with ${x[0]} clauses written, the order and the coin toss are as they were`,J(x.slice(1))===J(['briefing',0,true,1,'trail',0,'ask',0,true,0,'trail','ask','other good']),x);
r=await ev(()=>[land(4,{begun:1,past:{[LASTID]:'quiet'},tales:[reply(OTHER)],bill:null,give:null}),land(4,{begun:1,past:{[LASTID]:'quiet'},tales:[reply(OTHER)],give:null}),land(5,{begun:1,tales:[reply(LASTID)],bill:null,give:null})]);
T('another story that is due still waits behind a bill and a favour',J(r)===J(['bill','favour','bill']),r);
// In the last part, with its own story told or under way, the others keep the old order and the old coin toss
r=await ev(()=>{const told={past:{[LASTID]:'quiet'}},o=[];
  o.push(land(4,told),S.begun,land(4,told,.01).replace(/^(other|prev)/,'any'),S.begun);
  for(const [n,x,first] of BEHIND.slice(0,3))o.push(land(4,{...told,...x,tales:[reply(OTHER)]})===first,S.tales.length);
  o.push(land(4,{...told,tales:[reply(OTHER)],bill:liveBill(50)}));
  o.push(land(4,{begun:1,nextAsk:0,tales:[reply(OTHER),reply(LASTID,'good',40)]}),land(4,{begun:1,tales:[reply(PREV,'blow'),reply(OTHER),reply(LASTID,'good',40)]}));
  o.push(land(4,{...told,tales:[reply(PREV,'start')]},.01),S.begun); // one an election sent back is due, and costs no turn
  return o});
T('any other story in the last part is where it was, toss and all',J(r)===J(['briefing',0,'any start',1,true,1,true,1,true,1,'other good','ask','prev blow','prev start',0]),r);
r=await ev(()=>{const seen=new Set(),o=[];for(let i=0;i<50;i++){load(4,{tales:[reply(LASTID,'good',99)]});const x=fixed(i/50*.49,taleNew);seen.add(x?x.id:'none')}o.push(seen.has(LASTID),seen.has('none'),seen.size>3);
  load(4,{tales:[reply(LASTID,'good',99)]});o.push(fixed(.6,taleNew));load(4,{past:{[LASTID]:'quiet'}});o.push(fixed(.6,taleNew));return o});
T('while it is under way, or once it is told, a new story is somebody else\'s and tosses the coin',J(r)===J([false,false,true,null,null]),r);

/* ---- nothing is taken by a line that loses ---- */
r=await ev(()=>{const bad=[],all=[...AHEAD,...BEHIND,['nothing',{}],['polls',{camp:0}],['choosing',{picks:1}],['talks',{talks:{t:0}}],['told',{past:{[LASTID]:'quiet'}}]];
  for(const [n,o] of all)for(const q of [[],[reply(LASTID)],[reply(LASTID,'caught',20)],[reply(OTHER),reply(LASTID,'blow')]])for(const laws of [3,4,5]){
    load(laws,{begun:q.length?1:0,...o,tales:[...(o.tales||[]),...q]});const was=J(S),R=Math.random;let drew=0;Math.random=()=>(drew++,.5);
    try{deskFirst();deskFirst();billDue()}finally{Math.random=R}if(J(S)!==was||drew)bad.push([n,q.length,laws,drew])}
  return bad});
T('looking at what goes first changes nothing and draws nothing, whatever is waiting',!r.length,r.slice(0,5));
r=await ev(()=>{const bad=[],snap=()=>J([S.tales,S.begun,S.beat,S.past,S.give,S.follow,S.trail,S.place]);for(const [n,o,first] of AHEAD)for(const q of [[],[reply(LASTID)],[reply(OTHER),reply(LASTID,'blow')]]){
    load(4,{begun:q.length?1:0,...o,tales:q});const was=snap();slot(.01);if(what()!==first||snap()!==was)bad.push([n,q.length,what()])}return bad});
T('and whatever wins ahead of the story leaves it, and everything else, where it waits',!r.length,r);

/* ---- a save made part-way through ---- */
r=await ev(()=>{load(4,{camp:100});slot();const on=clean(JSON.parse(J(S)));const a=[on.brief,on.beat?.id===LASTID,on.beat?.b,on.tales.length,on.begun];
  S=on;tray();S.beat&&(S.beat.flip=false);fixed(.99,()=>answer(0));const q=S.tales.map(x=>[x.id===LASTID,x.b,x.w>=TALE.soon[0]&&x.w<=TALE.soon[1]]);
  S=clean(JSON.parse(J(S)));tray();const kept=S.tales.length===1&&S.tales[0].id===LASTID&&S.tales[0].b==='good'&&S.begun===1;
  const fields=Object.keys(S).sort().join()===Object.keys(fresh()).sort().join();
  S.camp=1e6;S.nextBrief=1e9;fixed(.99,()=>{for(let t=0;t<TALE.soon[1]+1&&S.tales[0]?.w>0;t+=1)step(1)});const due=S.tales[0]?.w===0&&S.brief===null&&S.camp>0; // a campaign that outlasts the wait, for the test's sake
  slot();const k=what();S.beat&&(S.beat.flip=false);fixed(.99,()=>answer(0));const back=clean(JSON.parse(J(S)));
  return {a,q,kept,fields,due,k,end:S.past[LASTID],saved:back.past[LASTID],left:back.tales.length,begun:back.begun}});
T('a save with it on the desk opens with it there',J(r.a)===J(['tale',true,'start',0,1]),r.a);
T('a save made while it waits keeps it, and it comes back in minutes',J(r.q)===J([[true,'good',true]])&&r.kept,r);
T('the save has no new fields',r.fields,r);
T('after the reload it comes due, lands in the middle of a campaign and ends',r.due&&r.k==='own good'&&r.end==='good'&&r.saved==='good'&&r.left===0&&r.begun===1,r);

/* ---- the bill, which hurries the desk along only when the next opening is its own ---- */
// ride: play with whatever is set, answering what lands. Each entry is [seconds in, what landed]
await ev(()=>{globalThis.ride=(o,secs,pick=()=>0)=>fixed(.99,()=>{load(4,o);S.nextBrief=0;const seen=[];for(let t=0;t<secs;t+=.5){step(.5);if(S.brief===null)continue;seen.push([t,what()]);if(S.brief==='tale')S.beat&&(S.beat.flip=false);answer(pick(what()))}return seen})});
r=await ev(()=>({a:ride({bill:liveBill(20)},60),at:S.bill.at}));
T('a bill that comes due after the story opened has the desk within 3 seconds: it is not starved',r.a.length===2&&r.a[0][1]==='own start'&&r.a[0][0]===0&&r.a[1][1]==='bill'&&r.a[1][0]>=19&&r.a[1][0]<=23.5&&r.at==='third',r);
r=await ev(()=>({a:ride({begun:1,bill:liveBill(0),tales:[reply(LASTID)]},BILL.vote+GAP.brief+GAP.more+10),gap:GAP.brief,most:GAP.brief+GAP.more,vote:BILL.vote}));
T('a bill and a reply both due: each bill stage as it falls due, then the story at the next ordinary opening, and nothing every 3 seconds',r.a.length===3&&J(r.a.map(x=>x[1]))===J(['bill','bill','own good'])&&r.a[0][0]===0&&r.a[1][0]>=r.vote&&r.a[1][0]<=r.vote+3.5&&r.a[2][0]-r.a[1][0]>=r.gap&&r.a[2][0]-r.a[1][0]<=r.most+1,r);
r=await ev(()=>ride({begun:1,past:{[OTHER]:'good'},bill:liveBill(30),tales:[reply(LASTID,'good',10)]},60));
T('a reply that comes due hurries nothing, and a bill that comes due behind it still has the desk within 3 seconds',J(r.map(x=>x[1]))===J(['briefing','bill'])&&r[0][0]===0&&r[1][0]>=29&&r[1][0]<=33.5,r);
r=await ev(()=>{const a=ride({begun:1,bill:liveBill(0),scandal:{i:0,at:0},tales:[reply(LASTID)]},400,k=>k==='scandal'?1:0);return {a,gap:GAP.brief}});
T('behind a scandal you ride out, with a bill and the story both waiting, the desk keeps its ordinary pace',r.a.length>=3&&r.a.every(x=>x[1]==='scandal')&&r.a.slice(1).every((x,i)=>x[0]-r.a[i][0]>=r.gap),r);
r=await ev(()=>[...ride({begun:1,bill:liveBill(0),scandal:{i:0,at:0},tales:[reply(LASTID)]},BILL.vote+GAP.brief+GAP.more+20),GAP.brief]);
T('once the scandal is over the bill is 3 seconds behind it, and the story follows the bill',J(r.slice(0,-1).map(x=>x[1]))===J(['scandal','bill','bill','own good'])&&r[1][0]<=3.5&&r[3][0]-r[2][0]>=r[4],r);
// in a campaign no bill stage can be due, so the story is next and the bill is not asked about
r=await ev(()=>{load(4,{begun:1,camp:100,bill:liveBill(0),tales:[reply(LASTID)]});const due=billDue(),first=deskFirst();S.nextBrief=50;fixed(.99,()=>{for(let t=0;t<10;t+=.5)step(.5)});const held=Math.round(S.nextBrief);slot();return {due,first,held,k:what(),bill:S.bill.at}});
T('in a campaign a waiting bill hurries nothing, and the story goes ahead of the stop',!r.due&&r.first==='tale'&&r.held===40&&r.k==='own good'&&r.bill==='first',r);

/* ---- what its worst ending costs ---- */
// The last clause needs all the confidence there is, and an election won gives 1 back. So the second button on its worst ending takes 1, where every other story's takes 2
// desk: the worst ending of a story, on the desk, buttons in order. Each row is [what the button says it does to confidence, what it did, where the story ended]
await ev(()=>{globalThis.worst=(id,conf,k,o={})=>{load(4,{conf,...o});S.beat={id,b:'blow',r:taleOf(id).warn?0:-1,flip:false};S.brief='tale';const B=brief().o[k],e=B[1],said=effect(e),was=S.conf,v=S.memo.reduce((n,m)=>n+m[1],0);answer(k);
  return {shown:e.c||0,said:(said.match(/(\S+) confidence/)||[])[1]||'',took:S.conf-was,now:S.conf,end:S.past[id],v:S.memo.reduce((n,m)=>n+m[1],0)-v,ev:e.v||0}}});
r=await ev(()=>({need:CONF.need,max:CONF.max,back:CONF.after,w:worst(LASTID,3,1),seats:(S.seats=clauseNeeds(),lawsDue()),won:(trust(1),[S.conf,lawsDue()])}));
T('its worst ending costs 1 confidence, exactly',r.w.took===-1&&r.w.now===2&&r.w.end==='blow',r);
T('and the button says so',r.w.shown===-1&&r.w.said==='\u22121',r.w);
T('from full confidence that leaves 2 of the 3 the last clause needs: one election won, not two, and it can be written',r.need===3&&r.max===3&&r.seats===0&&J(r.won)==='[3,1]',r);
r=await ev(()=>[3,2,1,0].map(c=>worst(LASTID,c,1)).concat([worst(LASTID,2,1,{fell:1,fellT:6}),worst(LASTID,3,1,{terms:3})]));
T('whatever confidence there is, what is shown is what is charged',r.every(x=>x.shown===x.took&&x.v===x.ev)&&J(r.map(x=>x.took))===J([-1,-1,-1,0,-1,0]),r);
r=await ev(()=>({first:worst(LASTID,3,0),pay:[PAY.blame,PAY.sack],others:TALES.filter(T=>T.id!==LASTID).map(T=>[worst(T.id,3,1),worst(T.id,3,0)]),ends:['good','own','blow','quiet'].every(k=>taleOf(LASTID).end[k])}));
// with both buttons at 1 the milder one was simply better. So the harsh one costs votes alone, and the choice is votes against confidence
T('its other button costs no confidence and says so, and its marks with voters are what they were',r.first.took===0&&r.first.shown===0&&r.first.said===''&&r.pay[0].c===-1&&r.first.ev===r.pay[0].v&&r.first.end==='blow'&&r.ends,r.first);
T('every other story\'s worst ending costs what it did',r.pay[1].c===-2&&r.others.every(([a,b])=>a.took===-2&&a.shown===-2&&a.ev===r.pay[1].v&&b.took===r.pay[0].c&&a.end==='blow'),r.others.filter(([a])=>a.took!==-2).length);
// saves: the cost is charged when the button is pressed and only the ending is kept, so nothing already paid is paid back or charged again
r=await ev(()=>{load(4,{conf:1,begun:1,past:{[LASTID]:'blow'},lostTo:'tale:'+LASTID});const a=clean(JSON.parse(J(S)));
  load(4,{conf:3,begun:1,tales:[reply(LASTID,'blow',50)]});const b=clean(JSON.parse(J(S)));
  load(4,{conf:3,begun:1});S.beat={id:LASTID,b:'blow',r:-1,flip:false};S.brief='tale';S=clean(JSON.parse(J(S)));tray();const c=[S.brief,S.beat?.b,S.conf,brief().o[1][1].c];answer(1);
  return {a:[a.conf,a.past[LASTID],a.lostTo],b:[b.conf,b.tales.length,b.tales[0]?.b,b.tales[0]?.w],c,after:[S.conf,S.past[LASTID]]}});
T('a save that took that ending when it cost 2 opens as it was',J(r.a)===J([1,'blow','tale:'+r.a[2].slice(5)]),r.a);
T('a save part-way through opens as it was, and is charged 1 when it gets there',J(r.b)===J([3,1,'blow',50])&&J(r.c)===J(['tale','blow',3,-1])&&J(r.after)===J([2,'blow']),r);

// the story takes an opening a favour was waiting for, and a favour is gone when the campaign starts. So after an answer to this story, with a favour due, the next opening comes soon
r=await ev(()=>{const go=(id,give,o={})=>fixed(.5,()=>{load(4,{begun:1,give,age:400,...o});S.beat={id,b:'good',r:-1,flip:false};S.brief='tale';tray();const due=favourDue();answer(0);const w=S.nextBrief;let at=null;for(let t=0;t<60&&at===null;t+=.5){step(.5);if(S.brief!==null)at=[t+.5,what()]}return {due,w,at}});
  return {own:go(LASTID,null),noFav:go(LASTID,{who:'farm',i:0,how:'gave'}),other:go(OTHER,null),earlier:go(PREV,null,{laws:LAWS.slice(0,3)}),then:TALE.then,gap:GAP.brief}});
T('after an answer to the last part\'s story, a favour that is due is asked within 20 seconds',r.then===20&&r.own.due&&r.own.w<=r.then&&r.own.at&&r.own.at[1]==='favour'&&r.own.at[0]<=r.then+1,r.own);
T('with no favour due, the next briefing comes at the ordinary pace',!r.noFav.due&&r.noFav.w>r.then&&r.noFav.at===null,r.noFav);
T('and an answer to any other story hurries nothing, favour or not',r.other.due&&r.other.w>r.then&&r.other.at===null,r.other);

// 20 seconds is "the next briefing", and the Other Leader took it as often as the favour did. So the favour has that one opening ahead of question time, and only that one
r=await ev(()=>{const go=(id,answered)=>fixed(.5,()=>{load(4,{begun:1,give:null,age:400,nextAsk:0});if(answered){S.beat={id,b:'good',r:-1,flip:false};S.brief='tale';tray();answer(0)}else S.nextBrief=20;const seen=[];let on=false;
    for(let t=0;t<400&&seen.length<2;t+=.5){step(.5);if(S.brief===null)on=false;else if(!on){on=true;seen.push(what());answer(S.brief==='ask'?1:0)}}return seen});
  return {own:go(LASTID,true),other:go(OTHER,true),none:go(LASTID,false)}});
T('after an answer to the last part\'s story, a waiting favour goes ahead of question time, once',r.own[0]==='favour'&&r.own[1]==='ask',r.own);
T('after any other story, and with no answer at all, question time is first as ever',r.other[0]==='ask'&&r.none[0]==='ask',r);

// the look and the take have to agree: a look that says "story" with nothing behind it leaves the desk holding a story that isn't there
r=await ev(()=>fixed(0,()=>{const out={};for(const [n,o] of [['talks',{talks:{}}],['a clause being chosen',{picks:1}]]){load(4,o);const look=[deskFirst(),taleFirst()];S.nextBrief=0;step(.1);out[n]={look,brief:S.brief}}return out}));
T('in coalition talks the look says no story, and none lands',r.talks.look[0]!=='tale'&&!r.talks.look[1]&&r.talks.brief!=='tale',r.talks);
T('nor while a clause is being chosen',r['a clause being chosen'].look[0]!=='tale'&&!r['a clause being chosen'].look[1]&&r['a clause being chosen'].brief!=='tale',r['a clause being chosen']);

T('no errors',!errs.length,errs);await b.close();console.log(bad?`\n${bad} FAILED`:'\nall passed');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,800));process.exit(1)});
