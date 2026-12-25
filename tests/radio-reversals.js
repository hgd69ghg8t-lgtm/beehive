// Taking a radio announcement back undoes what that announcement gave, and nothing else: not another one's strategy time, not a second one waiting, and never more than 20 approval
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0,r;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
await p.evaluate(()=>{$('dlg').open&&$('dlg').close();releaseBird=()=>{};
 globalThis.load=x=>{S=fresh();Object.assign(S,{tut:-1,guide:0,terms:4,seats:9,partner:'handshake',tips:TIPS.map(t=>t.id),own:DEPTS.map((_,i)=>[30,20,10,5][i]||0),forms:1e7,opp:40,apv:50,hon:HONOURS.map((_,i)=>i),goals:[{k:'bird',n:1e9}],nextBird:1e9,nextNews:1e9,nextDay:1e9,nextBrief:1e9,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,nextCh:null},x)};
 // announce this card, with this ending, in the game as it stands
 globalThis.putOut=(id,how)=>{const C=sayOf(id);S.annN=3;S.annCd=0;S.cards=PLACES.map(P=>P.id===C.at?id:SAYS.find(c=>c.at===P.id).id);announce(C.at,how)};
 globalThis.waiting=()=>[S.turn,...(S.turns||[])].filter(Boolean); // every one still to be taken back
 globalThis.runFor=n=>{for(let i=0;i<n;i++)step(1)};globalThis.near=(a,b,by=.01)=>Math.abs(a-b)<by;
 globalThis.reopen=()=>{S=clean(JSON.parse(JSON.stringify(S)))}}); // reopen: closed and opened
const ev=(f,...a)=>p.evaluate(f,...a),near=(a,b,by=.01)=>Math.abs(a-b)<by;

/* ---- strategy time (08a) ---- */
r=await ev(()=>{load({});putOut('ten','up');putOut('rail','back');const o=[S.plan];runFor(60);o.push(S.plan);runFor(1);o.push(S.plan,waiting().length,boostX());return o});
T('two strategies, the second taken back at a minute: the first still has its two minutes',r[0]===360&&near(r[2],119)&&r[3]===0&&r[4]===1.5,r);
r=await ev(()=>{load({});putOut('rail','back');putOut('ten','up');runFor(61);return [S.plan,waiting().length]});
T('the other way round: the first taken back, the later one keeps all of its three',near(r[0],179)&&r[1]===0,r);
r=await ev(()=>{load({});putOut('rail','back');const o=[waiting().length];runFor(30);putOut('houses','back');o.push(waiting().length,S.plan);runFor(29);o.push(waiting().length);runFor(2);o.push(waiting().length,S.plan,$('news').textContent.startsWith(sayOf('rail').back));runFor(28);o.push(waiting().length,S.plan);runFor(2);o.push(waiting().length,S.plan,$('news').textContent.startsWith(sayOf('houses').back));return o});
T('a second one to take back does not write over the first, and each goes at its own minute',r[0]===1&&r[1]===2&&r[2]===330&&r[3]===2&&r[4]===1&&near(r[5],179)&&r[6]&&r[7]===1&&near(r[8],151)&&r[9]===0&&r[10]===0&&r[11],r);
r=await ev(()=>{load({plan:540});putOut('rail','back');const o=[S.plan];runFor(61);o.push(S.plan);load({plan:500});putOut('rail','back');o.push(S.plan);runFor(61);o.push(S.plan);return o});
T('at the nine-minute limit it added nothing, so it takes nothing; part way, only what fitted',r[0]===540&&near(r[1],479)&&r[2]===540&&near(r[3],439),r);
r=await ev(()=>{load({});putOut('rail','back');runFor(20);putOut('rail','back');const o=[waiting().length,waiting().map(R=>R.id).join()];runFor(41);o.push(waiting().length,S.plan);runFor(20);o.push(waiting().length,S.plan);return o});
T('the same card twice is two to take back',r[0]===2&&r[1]==='rail,rail'&&r[2]===1&&near(r[3],179)&&r[4]===0&&r[5]===0,r);
r=await ev(()=>{load({});putOut('rail','back');S.apv=fx().base;const f=S.forms,a=baseFps();step(10);const o=[waiting()[0].p,S.plan,Math.round((S.forms-f)/(a*10)*100)/100];step(1e-9);o.push(waiting()[0].p);load({});putOut('flag','back');runFor(5);o.push(waiting()[0].p,S.plan);return o});
T('time used is taken off once, and what shows is what speeds the floors up',near(r[0],170)&&near(r[1],170)&&r[2]===1.5&&near(r[3],170)&&r[4]===0&&r[5]===0,r);

/* ---- approval and The Other Lot (08b) ---- */
r=await ev(()=>{load({apv:35,line:'attack',laws:['pencil','team','bird'],card:5});const x=lineX(topic('good'));putOut('flag','back');const peak=S.apv;annTick(61);return [x,peak,S.apv,waiting().length]});
T('35 up to 60.2 and taken back: down 20, not 30.8',r[0]===2&&near(r[1],60.2,.05)&&near(r[1]-r[2],20)&&r[3]===0,r);
r=await ev(()=>{const o=[];load({apv:35,line:'attack',laws:['pencil','team','bird'],card:5});putOut('flag','back');S.apv=27;annTick(61);o.push(S.apv);load({});putOut('flag','back');S.apv=12;annTick(61);o.push(S.apv);
 load({apv:97});putOut('flag','back');const up=S.apv;annTick(61);o.push(up,up-S.apv);load({apv:35,line:'attack',laws:['pencil','team','bird'],card:5});putOut('flag','back');putOut('tax','back');S.apv=90;annTick(61);o.push(S.apv,waiting().length);return o});
T('never below 20, never lifting what is lower, less after a full meter, and 20 each for two at once',r[0]===20&&r[1]===12&&r[2]===100&&r[3]>0&&r[3]<=11.01&&near(r[4],50)&&r[5]===0,r);
r=await ev(()=>{const o=[];load({opp:5});putOut('mic','back');o.push(S.opp);annTick(61);o.push(S.opp);load({opp:60});putOut('mic','back');const l=S.opp;S.opp=94;annTick(61);o.push(l<60,S.opp);return o});
T('The Other Lot get back what they lost, inside their limits',r[0]===3&&r[1]===5&&r[2]&&r[3]===95,r);

/* ---- closing, opening and old saves ---- */
r=await ev(()=>{load({});putOut('ten','up');putOut('rail','back');runFor(20);putOut('flag','back');runFor(39);const was=waiting().map(R=>[R.id,R.w,R.p,R.q].join());reopen();const o=[waiting().map(R=>[R.id,R.w,R.p,R.q].join()).join('|')===was.join('|'),waiting().length,Array.isArray(S.turns)];const a=S.apv;runFor(2);reopen();reopen();o.push(waiting().length,S.plan,a-S.apv>0);const a2=S.apv;runFor(17);o.push(waiting().length,S.apv>=a2-.5);runFor(4);o.push(waiting().length,a2-S.apv>5,S.plan);return o});
T('closed just before it is due, and opened twice: each goes once, at its time',r[0]&&r[1]===2&&r[2]&&r[3]===1&&near(r[4],119)&&r[5]&&r[6]===1&&r[7]&&r[8]===0&&r[9]&&near(r[10],98),r);
r=await ev(()=>{load({});putOut('rail','back');runFor(10);putOut('mic','back');const t=JSON.stringify(S),o=[];for(const copy of [t,btoa(t)]){S=readSave(copy);o.push(waiting().map(R=>R.id).join(),waiting()[0].p)}return o});
T('a copy that is opened brings both with it',r[0]==='rail,mic'&&near(r[1],170)&&r[2]==='rail,mic'&&near(r[3],170),r);
r=await ev(()=>{load({});const c=x=>{const o=JSON.parse(JSON.stringify(S));delete o.turns;return clean(Object.assign(o,x))},o=[];
 S=c({turn:{id:'rail',w:30,a:5,o:0},plan:200,apv:50});o.push(waiting().length,S.turn.id,S.turn.w,S.turn.a);const a=S.apv;runFor(31);o.push(waiting().length,S.plan,a-S.apv>4); // an older save: only turn and plan. Nobody knows what the card added, so the time stays
 let y=c({});o.push(y.turn,Array.isArray(y.turns)&&y.turns.length);
 y=c({turns:'x',turn:{id:'flag',w:9,a:9,o:0}});o.push(y.turn.id,y.turns.length);
 y=c({turn:null,turns:[null,5,'rail',{id:'nope',w:3},{id:'tunnel',w:3},{id:'rail',w:1e9,a:-3,o:NaN,p:1e9,q:1e9},{id:'flag',w:7,a:70,o:4,p:50,q:50}],plan:100});o.push(y.turn.id,y.turn.w,y.turn.a,y.turn.o,y.turn.p+y.turn.q<=100,y.turns.length,y.turns[0].id,y.turns[0].a,y.turns[0].p,y.turns[0].q);
 y=c({turn:{id:'rail',w:9,a:1,o:0},turns:Array.from({length:40},()=>({id:'rail',w:9,a:1,o:0}))});o.push(1+y.turns.length<=ANN.max*2);
 const raw={id:'rail',w:9,a:1,o:0,p:1e9,q:-1},keep=JSON.stringify(raw),l=annTurns(raw,[raw],50);o.push(JSON.stringify(raw)===keep,l.length,l[1]!==raw,annTurns().length,annTurns(7,{}).length);return o});
T('an older save with only one to take back opens, and keeps its strategy time',r[0]===1&&r[1]==='rail'&&r[2]===30&&r[3]===5&&r[4]===0&&near(r[5],169)&&r[6],r.slice(0,7));
T('mangled ones open, and what they hold is made safe',r[7]===null&&r[8]===0&&r[9]==='flag'&&r[10]===0&&r[11]==='rail'&&r[12]===60&&r[13]===0&&r[14]===0&&r[15]&&r[16]===1&&r[17]==='flag'&&r[18]===60&&r[19]===0&&r[20]===0&&r[21]&&r[22]&&r[23]===2&&r[24]&&r[25]===0&&r[26]===0,r.slice(7));

/* ---- when they lapse ---- */
r=await ev(()=>{const o=[];load({});putOut('rail','back');putOut('flag','back');const a=S.apv;away(300);o.push(waiting().length,S.plan,S.apv>=a-.01);const n=$('news').textContent;runFor(70);o.push($('news').textContent===n);
 load({});putOut('rail','back');putOut('flag','back');Object.assign(S,newTerm());o.push(waiting().length,Array.isArray(S.turns),S.plan);
 load({});putOut('rail','back');putOut('flag','back');Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});runFor(70);o.push(waiting().length,waiting()[0].w,S.plan,waiting()[0].p);delete document.hidden;runFor(61);o.push(waiting().length,S.plan);return o});
T('time away and an election end them all, and a hidden tab keeps them for when you look',r[0]===0&&r[1]===0&&r[2]&&r[3]&&r[4]===0&&r[5]&&r[6]===0&&r[7]===2&&r[8]===60&&near(r[9],110)&&near(r[10],110)&&r[11]===0&&r[12]===0,r);
r=await ev(()=>{load({});putOut('vote','sulk');putOut('rail','back');S.nextBrief=0;step(.1);const o=[S.brief,waiting().length,!!S.sulk?.ask];runFor(61);o.push(S.brief,waiting().length,!!S.sulk,S.plan);answer(0);o.push(S.sulk,S.brief);return o});
T('a partner complaining at the same time changes nothing',r[0]==='sulk'&&r[1]===1&&r[2]&&r[3]==='sulk'&&r[4]===0&&r[5]&&r[6]===0&&r[7]===null&&r[8]===null,r);

/* ---- the page itself, loaded again ---- */
await ev(()=>{load({});putOut('ten','up');putOut('rail','back');putOut('flag','back');save()});await p.reload();await p.waitForTimeout(300);
r=await ev(()=>[[S.turn,...(S.turns||[])].filter(Boolean).map(R=>R.id).join(),S.plan>300,JSON.parse(localStorage.getItem(KEY)).turn?.id]);
T('the game loaded again still has both, and the save keeps the next one where it always was',r[0]==='rail,flag'&&r[1]&&r[2]==='rail',r);

T('no errors',!errs.length,JSON.stringify(errs.slice(0,3)));console.log('FAILED',bad);await b.close()})();
