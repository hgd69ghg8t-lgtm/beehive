// Goals across the joins: while a clause is being chosen, while the walkthrough is replayed, and as a campaign starts
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))},J=JSON.stringify;
// still: the game's own clock is off, so each test moves time itself
const open=async(still=true)=>{const c=await b.newContext({viewport:{width:1366,height:768}});if(still)await c.addInitScript(()=>{window.setInterval=()=>0});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.evaluate(()=>{
 globalThis.LAWS=['pencil','team','kettle','bolt','car'];
 // a game in part n, governing, with nothing else about to happen
 globalThis.load=(n,o={})=>{paused=true;$('dlg').open&&$('dlg').close();paused=false;S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:9,seats:70,partner:'handshake',term:4e11,forms:1e10,apv:60,opp:50,age:300,clue:6,begun:1,card:n,laws:LAWS.slice(0,n-1),nextBird:1e9,nextNews:1e9,nextBrief:1e9,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9},o);setGoals();toasts.length=0;looks();lights();tray();paint()};
 globalThis.tick=sec=>{for(let i=0,n=Math.round(sec*10);i<n;i++)step(.1)};
 globalThis.reopen=()=>{S=clean(JSON.parse(JSON.stringify(S)))};
 globalThis.pick=id=>$('dlg').querySelector(`[data-x=${id}]`).click();
 globalThis.goal=()=>S.goals[0]?.k});return p};
const p=await open(),ev=(f,a)=>p.evaluate(f,a);let r;
/* ---- while a clause is being chosen ---- */
// what each new part should open with, however long the choice takes: [first goal, a promise?, a bill, a favour]
r=await ev(()=>{const o=[];for(let n=1;n<=4;n++)for(const sec of [0,.1,1,46]){load(n,{seats:80});const paid=S.gdone;runConvention();tick(sec);const mid=[S.goals.length,S.promise,S.bill,S.give,S.gdone-paid].join();pick(LAWS[n-1]);o.push([n+1,sec,mid,goal(),!!S.promise,S.bill,S.give,S.gsets,S.gdone-paid].join())}return o});
T('a new part opens with its own goal, whether the clause took no time, 0.1, 1 or 46 seconds',J(r)===J([[2,'bill',false],[3,'vow',true],[4,'vow',true],[5,'bill',false]].flatMap(([n,k,v])=>[0,.1,1,46].map(sec=>[n,sec,'0,,,,0',k,v,null,null,0,0].join()))),r);
r=await ev(()=>{load(1,{seats:80,gentle:true,terms:9});runConvention();tick(1);pick('pencil');const o=[goal(),S.promise];load(2,{seats:80,gentle:true});runConvention();tick(1);pick('team');o.push(goal()==='vow',S.promise);load(1,{seats:80,ch:'quo',nextCh:'quo'});runConvention();tick(1);pick('pencil');o.push(S.ch,goal(),!!S.promise);return o});
T('a new player’s part three still has no promise, and a convention still ends the challenge',J(r)==='["bill",null,false,null,null,"bill",false]',r);
r=await ev(()=>{const o=[];for(const sec of [.1,46]){load(1,{seats:80});runConvention();tick(sec);reopen();carryOn();o.push(S.picks,$('dlg').querySelector('h2').textContent,S.goals.length,S.promise);tick(sec);pick('pencil');o.push(goal(),S.promise,S.card,$('dlg').querySelector('h2').textContent)}return o});
T('reopening the game while choosing comes back to the choice, and to the same start',J(r)===J([.1,46].flatMap(()=>[1,'Add a clause',0,null,'bill',null,1,'Part 2: The bill'])),r);
// a save made mid-choice by a version that filled the goals early
r=await ev(()=>{load(1,{seats:80});runConvention();S.promise='steady';S.goals=[{k:'vow',n:1},{k:'staff',i:0,n:25},{k:'stamp',n:100}];reopen();carryOn();tick(1);const mid=[goal(),S.gdone].join();pick('pencil');return [mid,goal(),S.promise,S.goals.length,S.gdone]});
T('a save from mid-choice with the old part’s promise in it starts part two with the bill',J(r)==='["vow,0","bill",null,3,0]',r);
r=await ev(()=>{load(1,{seats:80});runConvention();S.picks=2;reopen();carryOn();tick(1);pick('pencil');const mid=[S.picks,S.laws.length,S.goals.length,S.promise,$('dlg').querySelector('.kick').textContent.slice(0,17)];tick(46);mid.push(S.goals.length,S.promise);pick('team');return [...mid,S.picks,goal()==='vow',!!S.promise,S.goals.length,S.own.join()===headStart(0).own.join(),$('dlg').querySelector('h2').textContent]});
T('an older save with two clauses to write waits for both',J(r)==='[1,1,0,null,"1 clause to write",0,null,0,true,true,3,true,"Part 3: The partner"]',r);
r=await ev(()=>{load(5,{seats:120+35,laws:LAWS.slice(0,4),done:false,p1:0});runConvention();tick(1);pick('car');return [S.done,S.laws.length,S.goals.length,$('dlg').open]});
T('the fifth clause still ends the game',r[0]===true&&r[1]===5&&r[2]===3&&r[3]===true,r);
{const q=await open(false);await q.evaluate(()=>{load(1,{seats:80});save();runConvention()});await q.waitForTimeout(700);await q.click('dialog [data-x=pencil]');let a=await q.evaluate(()=>[goal(),S.promise,part()]);
 await q.evaluate(()=>{load(1,{seats:80});runConvention();save()});await q.reload();await q.waitForTimeout(700);a=a.concat(await q.evaluate(()=>[$('dlg').querySelector('h2')?.textContent,S.goals.length,S.promise]));await q.click('dialog [data-x=pencil]');a=a.concat(await q.evaluate(()=>[S.goals[0]?.k,S.promise]));
 T('with the game’s own clock running, through the real buttons and a real reload',J(a)==='["bill",null,2,"Add a clause",0,null,"bill",null]',a);await q.context().close()}
/* ---- replaying the walkthrough ---- */
r=await ev(()=>{const o=[],bills={none:null,draft:{id:null,at:'draft',w:0,odds:0,of:['cones','lids','names']},first:{id:'cones',at:'first',w:60,odds:0},'first, due':{id:'cones',at:'first',w:0,odds:0},third:{id:'cones',at:'third',w:60,odds:.55},'third, due':{id:'cones',at:'third',w:0,odds:.55}};
 for(const k in bills)for(const how of ['exit','finish'])for(const n of [2,5]){load(n,{bill:bills[k]&&{...bills[k]}});if(/draft|due/.test(k)){S.brief='bill';tray()}
  const was=J(S.goals),paid=S.gdone,vow=S.promise,bill=J([S.bill?.id,S.bill?.at]);startTour();tick(.1);const mid=J(S.goals);tick(3);
  if(how==='exit')endTour(true);else for(let i=0;i<20&&S.tut>=0;i++){nextStep();tick(.1)}tick(1);toasts.length=0;
  if(S.tut>=0||was!==mid||was!==J(S.goals)||S.gdone!==paid||S.promise!==vow||J([S.bill?.id,S.bill?.at])!==bill||goal()!=='bill')o.push([k,how,n,S.tut,was,mid,J(S.goals),S.gdone-paid,S.promise,J(S.bill)])}return o;function J(x){return JSON.stringify(x)}});
T('replaying or leaving the walkthrough keeps the bill goal, with no bill, a draft, a committee report or a vote pending',!r.length,r);
r=await ev(()=>{load(2,{goals:[]});startTour();tick(1);const o=[goal(),S.promise];endTour(true);tick(1);o.push(goal(),S.promise);load(3);/* a promise can be kept in these four seconds with or without the walkthrough, so what's compared is which goals they are, not whether one is done */const same=()=>JSON.stringify(S.goals.map(({done,...g})=>g)),was=same(),vow=S.promise;startTour();tick(3);endTour(true);tick(1);o.push(goal(),was===same(),S.promise===vow&&!!vow);toasts.length=0;return o});
T('goals set during the walkthrough get a bill and no promise in part two, and a promise elsewhere is left alone',J(r)==='["bill",null,"bill",null,"vow",true,true]',r);
r=await ev(()=>{load(2);S.bill={id:'cones',at:'failed',w:0,odds:0};startTour();tick(.1);const o=[goal()!=='bill'];endTour(true);load(2,{ch:'quo'});o.push(goal()!=='bill');load(2);S.bill={id:null,at:'draft',w:0,odds:0,of:['cones','lids','names']};S.brief='bill';startTour();o.push(billDue(),billNext());endTour(true);o.push(billDue());toasts.length=0;return o});
T('a bill that has failed still gives way to another goal, and none is offered during the walkthrough',J(r)==='[true,true,false,false,true]',r);
/* ---- starting a campaign ---- */
r=await ev(()=>{const o=[],bills={unchosen:null,draft:{id:null,at:'draft',w:0,odds:0,of:['cones','lids','names']},first:{id:'cones',at:'first',w:60,odds:0},'first, due':{id:'cones',at:'first',w:0,odds:0},third:{id:'cones',at:'third',w:60,odds:.55},failed:{id:'cones',at:'failed',w:0,odds:0},pulled:{id:'cones',at:'pulled',w:0,odds:0},none:{id:null,at:'none',w:0,odds:0}};
 for(const k in bills)for(const n of [2,5]){load(n,{age:700,bill:bills[k]&&{...bills[k]}});if(/draft|due/.test(k)){S.brief='bill';tray()}
  const paid=S.gdone,rest=G(S.goals.slice(1));startCampaign();const live=G(S.goals),saved=clean(JSON.parse(localStorage.getItem(KEY))),was=G(saved.goals); // the save the action wrote, before another tick
  S=saved;tray();tick(.1);const next=G(S.goals);tick(1);save();S=clean(JSON.parse(localStorage.getItem(KEY)));tick(1);
  const want=/failed|pulled|none/.test(k)?bills[k].at:k==='unchosen'?undefined:'gone';
  if(!(saved.camp>0)||saved.goals[0].k==='bill'||was!==live||was!==next||was!==G(S.goals)||G(saved.goals.slice(1))!==rest||S.gdone!==paid||S.promise||saved.bill?.at!==want||S.brief==='bill'||billDue())o.push([k,n,saved.camp,was,live,next,G(S.goals),S.gdone-paid,S.promise,J(saved.bill),S.brief])}return o;function J(x){return JSON.stringify(x)}function G(g){return g.map(g=>[g.k,g.i,g.n,!!g.done].join()).join(' ')}});
T('the save a new campaign writes has another goal in place of a bill that can’t pass, swapped once, from every stage',!r.length,r);
r=await ev(()=>{load(2,{age:700});S.bill={id:'cones',at:'law',w:0,odds:0};checkGoals();const paid=S.gdone;startCampaign();const s=clean(JSON.parse(localStorage.getItem(KEY)));S=s;tick(1);toasts.length=0;return [paid,s.goals[0].k,s.goals[0].done,s.bill.at,S.gdone]});
T('a bill that passed keeps its goal, paid once',J(r)==='[1,"bill",true,"law",1]',r);
// saves from before: the draft dropped with nothing in its place, or kept without a name
r=await ev(()=>{const o=[],old=(bill,x={})=>{load(2,{age:700,camp:100,...x});S.goals[0]={k:'bill',n:1};const s=JSON.parse(JSON.stringify(S));s.bill=bill;S=clean(s);const kept=S.bill?.at;tray();tick(.1);const a=JSON.stringify(S.goals);tick(1);o.push([kept,goal()!=='bill',a===JSON.stringify(S.goals),billDue(),S.brief].join())};
 old(null);old({id:null,at:'gone',w:0,odds:0});old({at:'gone'});old({id:null,at:'draft',w:0,odds:0,of:['cones','lids','names']});old({id:'cones',at:'first',w:10,odds:0});old(null,{camp:0});return o});
T('an older save in a campaign with a bill goal it can’t meet gets another, and a cancelled draft with no name is kept',J(r)==='[",true,true,false,","gone,true,true,false,","gone,true,true,false,","draft,true,true,false,","first,true,true,false,",",true,true,false,"]',r);
r=await ev(()=>{load(2,{age:5});const o=[goal()];tick(2);o.push(goal(),S.bill);load(3,{age:700});const g=JSON.stringify(S.goals);startCampaign();o.push(g===JSON.stringify(S.goals),S.bill);return o});
T('a bill that hasn’t been offered yet keeps its goal while there’s no campaign, and other parts are untouched',J(r)==='["bill","bill",null,true,null]',r);
/* ---- a clause being chosen while a complaint and a returning story are both due ---- */
r=await ev(()=>{const ferry={id:'ferry',b:'good',r:-1,w:0};load(1,{seats:80,tales:[{...ferry}]});runConvention();S.sulk={w:ANN.sulk,ask:true};S.nextBrief=1;tick(46);
 const o=[S.brief,S.nextBrief,JSON.stringify(S.tales)===JSON.stringify([ferry]),!!S.sulk?.ask,S.goals.length,S.promise];pick('pencil');const seen=[];for(let i=0;i<3;i++){S.nextBrief=0;step(.1);seen.push(S.brief);if(S.brief!==null){S.brief=null;if(seen[i]==='sulk')S.sulk=null}}o.push(seen.join(),goal());toasts.length=0;return o});
T('nothing lands and no wait runs down while a clause is chosen, and afterwards the complaint comes first and the story is still there to follow',r[0]===null&&r[1]===1&&r[2]&&r[3]&&r[4]===0&&r[5]===null&&/^sulk,(tale|bill|favour)/.test(r[6])&&r[7]==='bill',r);
console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,800));process.exit(1)});
