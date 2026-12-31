// Beta shares a web address with the live game, so everything it stores goes under its own names. build.js switches this on,
// by putting that beta's own mark here: a few letters that are different in every beta
const BETA=false,STORE=BETA?"beehive-beta-":"beehive-";
const KEY=STORE+"save-v1",els={},$=id=>els[id]||(els[id]=document.getElementById(id));
const SEAT_CURVE=.25,HOUSE_SEATS=120,FIRST_SEAT=1e6;
// How far a player has got. Each is counted once, the first time. Saves hold the ids, and so does the count, so never rename or reuse one
const MILES=[{id:"tour_over",at:g=>g.tut<0},{id:"first_election",at:g=>g.terms>1},{id:"fifth_term",at:g=>g.terms>4},{id:"first_clause",at:g=>g.laws.length>0},{id:"third_clause",at:g=>g.laws.length>2},{id:"finished",at:g=>g.done},
  // the tour, up to the first worker, which is as far as a phone's goes too. Not for a replay, or for anyone who was past it before these were counted
  {id:"tour_start",at:g=>inTour(g,1)},{id:"tour_stamped",at:g=>inTour(g,2)},{id:"tour_hired",at:g=>inTour(g,3)},
  {id:"came_back",at:()=>false}]; // reportBack() notes this one
const inTour=(g,n)=>g.tut>=n&&!g.miles.includes("tour_over");
const fresh=()=>({v:1,forms:0,term:0,all:0,clicks:0,own:DEPTS.map(()=>0),ups:[],apv:55,seats:0,terms:1,partner:null,pending:false,
  hon:[],briefs:0,birds:0,brief:null,lastBrief:-1,nextBrief:45,nextBird:75,urg:0,urgCd:0,annCd:ANN.every,annN:1,cards:[],said:[],sulk:null,turn:null,turns:[],plan:0,fever:0,t:Date.now(),
  pm:"",cab:[],promise:null,lastVow:null,kept:0,tb:0,tk:0,tu:0,tlow:100,gwins:0,seen:[],follow:null,briefAge:0,num:"words",paper:true,
  laws:[],trial:null,picks:0,done:false,conf:CONF.max,memo:[],tales:[],beat:null,past:{},spot:{},begun:0,clue:0,p1:0,fell:0,fellT:0,lostTo:null,ch:null,nextCh:null,chDone:[],dares:false,
  opp:OPP.start,termT:0,age:0,camp:null,trail:null,talks:null,deal:null,hungs:0,nextMove:240,nextAsk:200,askT:0,scandal:null,nextGaffe:420,gaffe:null,exp:{},vacant:0,subs:[],guest:null,met:[],asked:[],aces:0,weathered:0,slides:0,upsets:0,relaxed:false,
  works:REGIONS.map(()=>0),moods:REGIONS.map(()=>REG.rest),trip:[],trips:0,place:null,debated:false,debates:0,grudges:[],incidents:0,nextNews:200,vol:.7,loud:.7,big:0,contrast:false,hcSet:false,keys:true,sky:true,
  budget:null,lastBudget:null,offer:null,budgets:0,
  best:-1,wait:0,goals:[],gsets:0,gdone:0,sweeps:0,hs:0,hr:0,tc:0,ta:0,
  quick:false,card:1,bill:null,give:null,line:null,gentle:false,told:[],miles:[],tut:0,guide:3,bar:true,gift:false,tips:[],round:null}); // tut: tour step, or -1 when finished. guide: 3 and 1 show things as they matter in term 1, 2 and 0 show everything, and 0 is for people who already know the game. Games begun up to 1.6.0 have 1, which keeps Hire all and Pass all in term 1: see earned(). bar: the Next bar
let S=fresh(),bulk=1,tab="hire";

function clean(o){ // only accept well-formed values, so a mangled save can't break the game
  if(!o||typeof o!=="object"||o.v!==1)throw Error("bad save");
  const f=fresh(),num=(x,d,lo=0,hi=1e300)=>typeof x==="number"&&isFinite(x)?Math.min(hi,Math.max(lo,x)):d;
  for(const k in f)if(typeof f[k]==="number")f[k]=num(o[k],f[k],k==="lastBrief"?-1:0);
  f.own=f.own.map((_,i)=>Math.floor(num(o.own?.[i],0,0,2000)));
  f.apv=num(o.apv,55,5,100);f.seats=Math.floor(num(o.seats,0,0,1e9));f.terms=Math.max(1,f.terms);
  if(!("annN" in o))f.annN=f.annCd>0?0:1; // older saves had one at a time, then up to five, one a minute
  f.annN=Math.min(ANN.max,Math.floor(f.annN));f.annCd=f.annN>=ANN.max?0:Math.min(ANN.every,f.annCd||ANN.every);f.plan=Math.min(ANN.planMax,f.plan);
  const ids=new Set(UPS.map(u=>u.id));
  f.ups=Array.isArray(o.ups)?[...new Set(o.ups)].filter(x=>ids.has(x)):[];
  f.hon=Array.isArray(o.hon)?[...new Set(o.hon)].filter(i=>HONOURS[i]):[];
  f.partner=[...PARTNERS,ALONE].some(p=>p.id===o.partner)?o.partner:null;
  f.opp=num(o.opp,OPP.start,0,100);f.relaxed=!!o.relaxed;f.gentle=o.gentle===true;
  f.asked=Array.isArray(o.asked)?o.asked.filter(i=>QUESTIONS[i]).slice(-30):[];
  f.scandal=o.scandal&&SCANDALS[o.scandal.i]?{i:o.scandal.i,at:Math.floor(num(o.scandal.at,0,0,3))}:null;
  const known=(list,v)=>Array.isArray(v)?[...new Set(v)].filter(id=>list.some(x=>x.id===id)):[];
  f.exp={};for(const m of MINISTERS)if(o.exp&&typeof o.exp==="object"&&m.id in o.exp)f.exp[m.id]=Math.floor(num(o.exp[m.id],0,0,5));
  f.met=known(Object.values(GUESTS).flat(),o.met);
  const G=o.guest;f.guest=G&&typeof G==="object"&&GUESTS[f.partner]?.some(m=>m.id===G.m)&&["ask","in","backed"].includes(G.at)?{m:G.m,at:G.at,w:num(G.w,300,0,1e9)}:null;
  f.said=known(SAYS,o.said);f.cards=known(SAYS,o.cards);if(PLACES.some((P,i)=>sayOf(f.cards[i])?.at!==P.id))f.cards=[]; // dealt again when it's next looked at
  const K=o.sulk,U=o.turn;f.sulk=K&&typeof K==="object"&&PARTNERS.some(p=>p.id===f.partner)?{w:num(K.w,ANN.sulk,1,ANN.sulk),ask:K.ask===true}:null;
  const B=annTurns(U,o.turns,f.plan);f.turn=B.shift()||null;f.turns=B; // turn is the next to be taken back, turns the rest. An older save has only turn
  f.gaffe=o.gaffe==="guest"&&f.guest?.at==="in"?"guest":typeof o.gaffe==="string"&&GAFFES[o.gaffe]&&Array.isArray(o.cab)&&o.cab.includes(o.gaffe)?o.gaffe:null;
  f.brief=o.brief==="ask"&&f.terms>1||o.brief==="scandal"&&f.scandal||o.brief==="gaffe"&&f.gaffe||o.brief==="sulk"&&f.sulk?.ask?o.brief:typeof o.brief==="number"&&BRIEFS[o.brief]?o.brief:null;
  f.askT=f.brief==="ask"?num(o.askT,0,0,GAP.bell)||GAP.bell:0;
  const split=b=>Array.isArray(b)&&b.length===OLD_BUDGET.areas.length&&b.every(n=>Number.isInteger(n)&&n>=0)&&b.reduce((x,y)=>x+y,0)===OLD_BUDGET.total?[...b]:null;
  f.budget=known(BUDGETS,[o.budget])[0]||split(o.budget);f.lastBudget=known(BUDGETS,[o.lastBudget])[0]||null;
  f.offer=f.budget?null:known(BUDGETS,o.offer).slice(0,3);if(!f.offer?.length)f.offer=null; // anything missing is dealt again when it's next looked at
  f.laws=known(CLAUSES,o.laws);f.trial=known(DRAFTS,[o.trial])[0]||null;f.chDone=known(CHALLENGES,o.chDone);f.done=!!o.done;
  f.picks=Math.min(CLAUSES.length-f.laws.length,Math.floor(num(o.picks,0,0,9)));
  f.ch=known(CHALLENGES,[o.ch])[0]||null;f.nextCh=known(CHALLENGES,[o.nextCh])[0]||null;f.dares=!!(o.dares||f.ch||f.nextCh||f.chDone.length);
  f.cab=Array.isArray(o.cab)?[...new Set(o.cab)].filter(x=>MINISTERS.some(m=>m.id===x)).slice(0,SLOTS.filter(n=>f.seats>=n).length+(f.laws.includes("car")?1:0)):[];
  f.vacant=Math.min(SLOTS.length+1,Math.floor(f.vacant));f.subs=known(MINISTERS,o.subs).filter(id=>f.cab.includes(id));
  f.promise=known(PROMISES,[o.promise])[0]||null;f.lastVow=known(PROMISES,[o.lastVow])[0]||null;
  f.seen=Array.isArray(o.seen)?o.seen.filter(i=>BRIEFS[i]).slice(-14):[];f.follow=BRIEFS[o.follow]?o.follow:null;
  f.num=o.num==="sci"?"sci":"words";f.paper=o.paper!==false;
  f.best=Math.floor(num(o.best,-1,-1,DEPTS.length-1));
  if(!("best" in o))DEPTS.forEach((D,i)=>{if(f.own[i]||(f.terms>1&&D.c<=f.all/20))f.best=i}); // older saves: work out how far they got
  f.goals=Array.isArray(o.goals)?o.goals.filter(g=>g&&GOALS[g.k]&&(g.i===undefined||DEPTS[g.i])&&g.n>0).slice(0,3).map(g=>({k:g.k,i:g.i,n:Math.floor(g.n),done:!!g.done})):[];if(!f.promise&&f.goals.some(g=>g.k==="vow"))f.goals=[]; // deal again if its promise is missing
  if(!("gsets" in o)&&f.goals.length&&f.goals.every(g=>g.done)){f.gsets=1;f.goals=[]} // older saves stopped at one set, so deal the next
  // saves from before the tour belong to people who already know the game
  f.pm=tidyName(o.pm);
  f.tut="tut" in o?Math.floor(num(o.tut,-1,-1,TOUR.length-1)):-1;f.gift=!!o.gift;
  if(!("guide" in o)){f.guide=f.tut>=0?1:0;if(f.tut>0)f.tut=-1} // saves from the old tour keep what they have on screen
  f.guide=Math.min(3,Math.floor(f.guide));f.bar="bar" in o?!!o.bar:f.guide>0; // on for everyone who took the walkthrough
  f.tips=Array.isArray(o.tips)?TIPS.map(t=>t.id).filter(id=>o.tips.includes(id)):TIPS.map(t=>t.id);
  f.pending=!!o.pending;f.told=["vote","end","home"].filter(k=>Array.isArray(o.told)&&o.told.includes(k)); // what has been mentioned, once each: feedback twice, and the Home Screen
  f.miles="miles" in o?known(MILES,o.miles):MILES.filter(s=>s.at(f)).map(s=>s.id); // older saves got this far before anyone was counting
  f.vol=typeof o.vol==="number"?Math.min(1,f.vol):o.snd===false?0:.7; // older saves only had sound on or off
  f.loud=Math.min(1,num(o.loud,0))||f.vol||.7; // the volume to go back to after muting
  f.big=Math.min(2,Math.floor(f.big));f.contrast=!!o.contrast;f.hcSet=o.hcSet===true;f.keys=o.keys!==false;f.quick=o.quick===true;f.sky=o.sky!==false;f.debated=!!o.debated;
  f.works=f.works.map((_,i)=>Math.floor(num(o.works?.[i],0,0,3)));f.moods=f.moods.map((_,i)=>num(o.moods?.[i],REG.rest,0,100));
  f.grudges=Array.isArray(o.grudges)?o.grudges.filter(g=>typeof g==="string"&&Object.hasOwn(GRUDGES,g)).slice(-3):[];
  // ministers away: one trip each, one visitor a region. Before version 20 this was a single trip, not a list
  f.trip=[];for(const v of [].concat(o.trip||[]))if(v&&f.cab.includes(v.m)&&REGIONS[v.i]&&!f.trip.some(x=>x.m===v.m||x.i===+v.i))f.trip.push({m:v.m,i:+v.i,t:num(v.t,1,0,REG.trip)});
  f.place=o.brief==="place"&&o.place&&REGIONS[o.place.i]&&LOCAL[o.place.k]?{i:+o.place.i,k:+o.place.k}:null;if(f.place)f.brief="place";
  if(!("age" in o))f.age=TERM.call; // saves from before terms had parts can call an election straight away
  if(!("conf" in o)&&f.age>=420)f.age=Math.max(f.age,TERM.call); // so can anyone who already could, when terms were 7 minutes
  f.camp=typeof o.camp==="number"&&f.terms>=TERM.from?num(o.camp,0,0,TERM.camp):null;
  f.trail=o.brief==="trail"&&f.camp!==null&&TRAIL[o.trail]?o.trail:null;if(f.trail!==null)f.brief="trail";
  f.talks=o.talks&&typeof o.talks==="object"&&f.terms>=TERM.from&&f.seats<61&&!f.partner?{t:num(o.talks.t,0)}:null;
  if(f.talks){f.pending=false;f.brief="talks"}
  const P=PARTNERS.find(p=>p.id===f.partner);f.deal=P&&Array.isArray(o.deal)?[...new Set(o.deal)].filter(i=>P.wants[i]):null;
  f.conf=Math.min(CONF.max,Math.floor(f.conf));f.fell=Math.floor(f.fell);f.fellT=Math.min(f.terms,Math.floor(f.fellT));f.lostTo=memoSays(o.lostTo)?o.lostTo:null;
  f.memo=Array.isArray(o.memo)?o.memo.filter(m=>Array.isArray(m)&&memoSays(m[0])&&Number.isInteger(m[1])&&m[1]&&Math.abs(m[1])<=6).slice(-12).map(m=>[m[0],m[1]]):[]; // marks can be negative
  cleanTales(o,f,num);
  f.clue=Math.min(CLUES.length,Math.floor(f.clue));f.p1=!f.done?0:"p1" in o?Math.min(P1.invite,Math.floor(f.p1)):P1.invite; // finished before there was a last scene
  if(o.brief==="invite"&&f.p1===P1.invite&&!f.talks&&f.camp!==0)f.brief="invite";
  if(o.brief==="clue"&&!f.done&&!f.talks&&f.camp!==0&&CLUES[f.clue]?.o&&CLUES[f.clue].when(f))f.brief="clue";
  cleanParts(o,f,num);
  f.round=cleanRound(o.round,f); // question time or the debate, cut short. See src/questions.js
  f.v=1;f.t=Math.min(f.t,Date.now());
  return f;
}
const UPS=[];
STAMPS.forEach(u=>UPS.push({...u,d:u.m?"Stamping by hand counts double.":`Each stamp adds ${u.p*100}% of your papers per second.`,show:s=>s.term>=u.c*.3}));
DEPTS.forEach((D,i)=>TIERS.forEach((T,k)=>UPS.push({id:`d${i}_${k}`,dept:i,does:`${D.grow[k]}: twice\u00a0as\u00a0fast`,n:D.u[k],c:D.c*T.x,d:`Level ${LV(i)}, ${D.n.toLowerCase()}: processes double.`,show:s=>s.own[i]>=T.at})));
HOUSE.forEach(u=>UPS.push({...u,show:s=>s.term>=u.c*.3}));
LINKS.forEach(u=>UPS.push({...u,helps:u.a,does:`1% faster for every ${DEPTS[u.b].n.toLowerCase()}`,d:`${DEPTS[u.a].n}: each one processes 1% more for every ${DEPTS[u.b].n.toLowerCase()}.`,show:s=>s.own[u.a]>=15&&s.own[u.b]>=15}));
UPS.sort((a,b)=>a.c-b.c);

