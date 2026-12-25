// What a partner asks for, the stories met on the campaign trail, and the good van: none of them forgets what has already happened
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))},J=JSON.stringify;
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.evaluate(()=>{
 globalThis.LAWS=['pencil','team','kettle','bolt','car'];globalThis.J=JSON.stringify;
 // a game in part n, governing, with nothing else about to happen
 globalThis.load=(n,o={})=>{paused=true;$('dlg').open&&$('dlg').close();paused=false;S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:9,seats:70,partner:'handshake',term:4e11,forms:1e10,apv:60,opp:50,age:300,clue:6,begun:1,card:n,laws:LAWS.slice(0,n-1),nextBird:1e9,nextNews:1e9,nextBrief:1e9,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9},o);setGoals();toasts.length=0;looks();lights();tray();paint()};
 globalThis.reload=()=>{S=clean(JSON.parse(JSON.stringify(S)));tray();paint()};
 // luck(x, f): every draw is x. luck([..], f): the draws go round the list
 globalThis.luck=(x,f)=>{const R=Math.random;let i=0;Math.random=Array.isArray(x)?()=>x[i++%x.length]:()=>x;try{return f()}finally{Math.random=R}};
 globalThis.SETS=[[],[0],[1],[2],[0,1],[0,2],[1,2],[0,1,2]];
 // a story put on the desk, and one that is waiting brought back at once
 globalThis.desk=(id,b='start')=>{S.beat={id,b,r:-1,flip:false};S.brief='tale';tray()};
 globalThis.bring=id=>{const q=S.tales.find(t=>t.id===id);if(!q)return false;S.tales=S.tales.filter(t=>t!==q);desk(q.id,q.b);return true};
 globalThis.words=()=>{const B=taleBrief();return [B.t,B.p,...B.o.map(o=>o[0])].join(' | ')};
 globalThis.PAST=n=>Object.fromEntries(['app','ferry','tea','date','stadium'].slice(0,n).map(id=>[id,'good']));
 globalThis.STORY=[.75,.5,.99,.6,.9,.55,.8,.7,.95,.65]}); // all .5 or over, so a campaign stop is always a story if there is one
const ev=(f,a)=>p.evaluate(f,a);let r;

/* ---- 06: a partner never asks for what they already have ---- */
r=await ev(()=>{const o=[];for(const P of PARTNERS)for(const deal of SETS)for(let i=0;i<40;i++){load(3,{partner:P.id,deal});const due=favourDue(),got=favourNext(),left=3-deal.length;
  if(left?!(due&&got&&S.give&&S.give.who===P.id&&!deal.includes(S.give.i)):due||got||S.give){o.push([P.id,deal.join(''),due,got,S.give]);break}}return o});
T('every partner, with none, one, two or all three demands signed: only one that is left is asked for, and nothing once none is',!r.length,r);
r=await ev(()=>PARTNERS.flatMap(P=>[[0,1],[0,2],[1,2]].map(deal=>{const seen=new Set();for(let i=0;i<30;i++){load(3,{partner:P.id,deal});favourNext();seen.add(S.give?.i)}return [...seen].join()===String(3-deal[0]-deal[1])||[P.id,deal,[...seen]]}).filter(x=>x!==true)));
T('with one left, it is that one',!r.length,r);
r=await ev(()=>{load(3,{partner:'handshake',deal:[0,1,2]});const was=fx().cost,all=fx().all;luck(.5,favourNext);const asked=S.give&&favour().n;if(S.give){S.brief='favour';tray();answer(0)}return {was,now:fx().cost,all,allNow:fx().all,asked,memo:S.memo}});
T('the 5% on hiring stays 5%',Math.abs(r.was-1.05)<1e-9&&Math.abs(r.now-1.05)<1e-9&&r.all===r.allNow&&!r.asked&&!r.memo.length,r);
r=await ev(()=>PARTNERS.map(P=>{load(3,{partner:P.id,deal:[0,1,2],age:400});const read=()=>J(fx())+baseFps(),was=read();for(let i=0;i<30;i++){const k=luck(.5,deskNext);if(k==='favour')return [P.id,'asked'];S.follow=null;S.beat=null}if(read()!==was)return [P.id,'numbers'];S.nextBrief=0;S.brief=null;luck(.99,()=>step(1));if(S.brief==='favour'||S.give)return [P.id,'on the desk'];
  setTab('elect');paint();const t=$('elPartner').textContent,once=P.wants.every(w=>t.split(w.n.replace(/^./,x=>x.toLowerCase())).length===2);return once&&!/also got/.test(t)||[P.id,t]}).filter(x=>x!==true));
T('the desk gets something else, the numbers hold, and Election lists each demand once',!r.length,r);
r=await ev(()=>{const who=x=>{load(3,x);favourNext();return S.give?.who};return [who({partner:'alone'}),who({partner:null,seats:0}),who({partner:'farm',deal:null}),who({partner:'farm',deal:[]})]});
T('the Backbencher still asks when there is no partner, and a partner with no deal still asks',J(r)==='["buster","buster","farm","farm"]',r);
r=await ev(()=>{load(3,{partner:'handshake',deal:[0,1,2]});const base=JSON.parse(JSON.stringify(S)),g=x=>{S=clean({...base,...x});return [S.give&&S.give.how,S.brief==='favour',+fx().cost.toFixed(4),walked()]};
  return [g({give:{who:'handshake',i:1,how:'ask'},brief:'favour'}),g({give:{who:'handshake',i:1,how:'gave'}}),g({give:{who:'handshake',i:1,how:'walked'}}),g({deal:[0,2],give:{who:'handshake',i:1,how:'gave'}}),g({deal:[0,2],give:{who:'handshake',i:1,how:'ask'},brief:'favour'}),g({partner:'alone',deal:null,give:{who:'buster',i:0,how:'gave'}})]});
T('a save that asked for one twice, or charged for it twice, opens with it charged once. Everything else is kept',J(r)===J([[null,false,1.05,false],[null,false,1.05,false],['walked',false,1,true],['gave',false,1.05,false],['ask',true,1,false],['gave',false,1.05,false]]),r);

/* ---- 09: stories on the campaign trail keep coming round ---- */
r=await ev(()=>[0,1,2,3,4,5].map(n=>{load(5,{camp:100,past:PAST(n)});return luck(.75,()=>Array.from({length:10},()=>meetStop()))}));
{const ok=r.map((l,n)=>{const win=Math.min(4,Math.max(0,n-1));return n===0?l.every(x=>x===null):l.every(x=>typeof x==='string'&&x.startsWith('tale:'))&&new Set(l).size===n&&l.every((x,i)=>!l.slice(Math.max(0,i-win),i).includes(x))});
T('ten stops in a row with 0, 1, 2, 3, 4 and 5 finished stories: always one if there is one, and never one of the last few',ok.every(Boolean),r.map((l,n)=>ok[n]||l))}
r=await ev(()=>[1,2,3,4,5].map(n=>{load(5,{camp:100,past:PAST(n)});return luck(STORY,()=>Array.from({length:40},()=>meetStop()))}));
{const ok=r.map((l,i)=>{const n=i+1,win=Math.min(4,n-1);return l.every(x=>x)&&new Set(l).size===n&&l.every((x,k)=>!l.slice(Math.max(0,k-win),k).includes(x))});
T('the same over forty stops, whatever the draw',ok.every(Boolean),r.map((l,i)=>ok[i]||l))}
r=await ev(()=>{load(5,{camp:100,past:PAST(4)});const o=[];for(let i=0;i<10;i++){const k=S.brief=luck(.75,deskNext);o.push(k==='trail'&&!!trailTale()&&brief().t===trailTale().n)}return o});
T('each one chosen is the stop that is offered',r.every(Boolean),r);
r=await ev(()=>{load(5,{camp:100,past:PAST(4)});const a=luck(.75,()=>Array.from({length:6},()=>meetStop()));S.camp=null;S.terms++;S.camp=100;const c=luck(.75,()=>Array.from({length:6},()=>meetStop()));reload();const d=luck(.75,()=>Array.from({length:6},()=>meetStop()));return [a,c,d]});
T('and after another campaign, and after a reload',r.flat().every(x=>x)&&r[1][0]!==r[0][5],r);
r=await ev(()=>{const two={ferry:'good',app:'good'};load(5,{camp:100,past:two});const fresh=luck(.75,meetStop);load(5,{camp:100,past:two});const a=luck(.75,()=>Array.from({length:3},()=>meetStop()));
  load(5,{camp:100,past:two});const next=luck(.75,meetStop);load(5,{camp:100,past:{tea:'good'}});const other=luck(.75,()=>Array.from({length:3},()=>meetStop()));load(5,{camp:100,past:{}});return {fresh,last:a[2],next,other,none:luck(.75,meetStop)}});
T('another game starts with nothing met: the game before it has no say',r.fresh===r.last&&r.next===r.fresh&&r.other.join()==='tale:tea,tale:tea,tale:tea'&&r.none===null,r);
r=await ev(()=>{load(4,{camp:100,past:PAST(4)});const early=luck(.75,meetStop);load(5,{camp:100,past:PAST(4)});return [early,luck(.25,meetStop)]});
T('none before the last part, and half the stops are still ordinary ones',r[0]===null&&r[1]===null,r);
r=await ev(()=>{load(5,{past:PAST(3)});const was=J(S.met);luck(.75,()=>{for(let i=0;i<5;i++)meetStop()});const s=JSON.parse(JSON.stringify(S));return [J(S.met)===was,Object.keys(s).filter(k=>!(k in fresh())).join()]});
T('visiting ministers are counted somewhere else, and nothing new is saved',r[0]&&r[1]==='',r);

/* ---- 16: the good van needs somebody to want it ---- */
r=await ev(()=>[{partner:'alone'},{partner:null,seats:0},{partner:'alone',seats:120},{give:{who:'handshake',i:0,how:'walked'}}].map(x=>{load(3,{begun:0,...x});const got=luck(.1,()=>taleNext());return [got,S.beat?.id,S.beat?words():'']}));
T('governing alone, with no partner yet, or after they walked out, part three starts another story',r.every(x=>x[0]===true&&x[1]&&x[1]!=='van'&&!/partner/i.test(x[2])),r);
r=await ev(()=>{const o=[];for(const x of [{partner:'alone'},{partner:null,seats:0}])for(let n=3;n<=5;n++){const seen=new Set();for(let i=0;i<300;i++){load(n,{begun:0,...x});const t=luck(i/300,taleNew);if(t)seen.add(t.id)}o.push(seen.has('van'))}return o});
T('whatever the draw, in every part after it',r.every(x=>x===false),r);
r=await ev(()=>PARTNERS.map(P=>{load(3,{begun:0,partner:P.id});const got=luck(.1,()=>taleNext());return [got,S.beat?.id,S.beat&&taleBrief().t]}));
T('with a partner it is the first story of part three, as before',r.every(x=>x[0]===true&&x[1]==='van'&&x[2]==='Your partners want the good van'),r);
r=await ev(()=>{load(3,{begun:0,partner:'alone',past:Object.fromEntries(TALES.filter(T=>T.act<=2&&T.id!=='van').map(T=>[T.id,'good']))});const seen=new Set();for(let i=0;i<60;i++){S.begun=0;const t=luck(i/60*.49,taleNew);seen.add(t?t.id:'none')}return [...seen]});
T('alone, the others still come round again once they have all been told',r.length>0&&!r.includes('none')&&!r.includes('van'),r);
// both ways to the end, with the partner there all along, walking out halfway, and gone after an election
r=await ev(()=>{const o=[],leave={stay:()=>{},walk:()=>{S.give={who:'handshake',i:0,how:'walked'}},alone:()=>{S.partner='alone';S.deal=null;S.give=null}};
 for(const [how,go] of Object.entries(leave))for(const path of ['straight','short']){load(3,{begun:0});desk('van');const said=[words()];
  if(path==='straight'){answer(0);go();if(!bring('van')){o.push([how,path,'did not come back']);continue}said.push(words());answer(0)}
  else{luck(.01,()=>answer(1));go();if(!bring('van')){o.push([how,path,'not caught']);continue}said.push(words());luck(.01,()=>answer(1));if(!bring('van')){o.push([how,path,'no blow']);continue}said.push(words());answer(0)}
  const end={straight:'good',short:'blow'}[path];if(S.past.van!==end||S.tales.length||S.beat||/undefined|NaN/.test(said.join())||said.length!==(path==='straight'?2:3)||!taleLast(taleOf('van')))o.push([how,path,S.past,said])}return o});
T('a van that began with a partner runs to both its ends, whether they stay, walk out or are gone after an election',!r.length,r);
r=await ev(()=>{load(3,{begun:0});desk('van');taleBack();const queued=S.tales.map(t=>t.id+t.b).join();S.partner='alone';const got=luck(.1,()=>taleNext());const o=[queued,got,S.beat?.id!=='van',S.tales.some(t=>t.id==='van')];
  load(3,{begun:1,partner:'alone',tales:[{id:'van',b:'good',r:-1,w:0}]});o.push(taleNext(false),S.beat?.id+S.beat?.b);return o});
T('one that an election sent back before it began is dropped if you then govern alone. One already under way carries on',J(r)===J(['vanstart',true,true,false,true,'vangood']),r);
r=await ev(()=>{load(3,{begun:1});const base=JSON.parse(JSON.stringify(S)),g=x=>{const s=clean({...base,...x});return [s.brief==='tale'?s.beat.id+s.beat.b:s.brief,s.tales.map(t=>t.id+t.b).join()]},start={id:'van',b:'start',r:-1,flip:false};
  return [g({brief:'tale',beat:start}),g({partner:'alone',brief:'tale',beat:start}),g({partner:null,seats:0,brief:'tale',beat:start}),g({partner:'alone',tales:[{id:'van',b:'start',r:-1,w:0},{id:'ferry',b:'start',r:-1,w:0}]}),g({partner:'alone',brief:'tale',beat:{...start,b:'caught'},tales:[{id:'app',b:'good',r:-1,w:9}]}),g({partner:'alone',tales:[{id:'van',b:'blow',r:-1,w:9}]})]});
T('a save with the van on the desk, not yet begun, and nobody to want it opens without it. One waiting or under way is kept',J(r)===J([['vanstart',''],[null,''],[null,''],[null,'vanstart,ferrystart'],['vancaught','appgood'],[null,'vanblow']]),r);
for(const v in OLD){r=await ev(o=>{$('dlg').open&&$('dlg').close();S=clean(o);step(1);paint();const s=clean(JSON.parse(JSON.stringify(S)));return [S.terms===o.terms,J(s.past)===J(S.past),J(s.give)===J(S.give),J(s.deal)===J(S.deal)]},OLD[v]);T('save from '+v+' opens, and opens the same again',r.every(Boolean),r)}
console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,800));process.exit(1)});
