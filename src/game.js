// Beta shares a web address with the live game, so everything it stores goes under its own names. build.js switches this on,
// by putting that beta's own mark here: a few letters that are different in every beta
const BETA=false,STORE=BETA?"beehive-beta-":"beehive-";
const KEY=STORE+"save-v1",els={},$=id=>els[id]||(els[id]=document.getElementById(id));
const SEAT_CURVE=.25,HOUSE_SEATS=120,FIRST_SEAT=1e6;
// How far a player has got. Each is counted once, the first time. Saves hold the ids, and so does the count, so never rename or reuse one
const MILES=[{id:"tour_over",at:g=>g.tut<0},{id:"first_election",at:g=>g.terms>1},{id:"fifth_term",at:g=>g.terms>4},{id:"first_clause",at:g=>g.laws.length>0},{id:"third_clause",at:g=>g.laws.length>2},{id:"finished",at:g=>g.done}];
const fresh=()=>({v:1,forms:0,term:0,all:0,clicks:0,own:DEPTS.map(()=>0),ups:[],apv:55,seats:0,terms:1,partner:null,pending:false,
  hon:[],briefs:0,birds:0,brief:null,lastBrief:-1,nextBrief:45,nextBird:75,urg:0,urgCd:0,annCd:ANN.every,annN:1,cards:[],said:[],sulk:null,turn:null,plan:0,fever:0,t:Date.now(),
  pm:"",cab:[],promise:null,lastVow:null,kept:0,tb:0,tk:0,tu:0,tlow:100,gwins:0,seen:[],follow:null,briefAge:0,num:"words",paper:true,
  laws:[],trial:null,picks:0,done:false,conf:CONF.max,memo:[],tales:[],beat:null,past:{},spot:{},begun:0,clue:0,p1:0,fell:0,fellT:0,lostTo:null,ch:null,nextCh:null,chDone:[],dares:false,
  opp:OPP.start,termT:0,age:0,camp:null,trail:null,talks:null,deal:null,hungs:0,nextMove:240,nextAsk:200,askT:0,scandal:null,nextGaffe:420,gaffe:null,exp:{},vacant:0,subs:[],guest:null,met:[],asked:[],aces:0,weathered:0,slides:0,upsets:0,relaxed:false,
  works:REGIONS.map(()=>0),moods:REGIONS.map(()=>REG.rest),trip:[],trips:0,place:null,debated:false,debates:0,grudges:[],incidents:0,nextNews:200,vol:.7,loud:.7,big:0,contrast:false,hcSet:false,keys:true,sky:true,
  budget:null,lastBudget:null,offer:null,budgets:0,
  best:-1,wait:0,goals:[],gsets:0,gdone:0,sweeps:0,hs:0,hr:0,tc:0,ta:0,
  quick:false,card:1,bill:null,give:null,line:null,gentle:false,told:[],miles:[],tut:0,guide:3,bar:true,gift:false,tips:[]}); // tut: tour step, or -1 when finished. guide: 3 and 1 show things as they matter in term 1, 2 and 0 show everything, and 0 is for people who already know the game. Games begun up to 1.6.0 have 1, which keeps Hire all and Pass all in term 1: see earned(). bar: the Next bar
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
  f.turn=U&&typeof U==="object"&&sayOf(U.id)?.back?{id:U.id,w:num(U.w,ANN.turn,0,ANN.turn),a:num(U.a,0,0,60),o:num(U.o,0,0,60)}:null;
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
  f.v=1;f.t=Math.min(f.t,Date.now());
  return f;
}
const UPS=[];
STAMPS.forEach(u=>UPS.push({...u,d:u.m?"Stamping by hand counts double.":`Each stamp adds ${u.p*100}% of your papers per second.`,show:s=>s.term>=u.c*.3}));
DEPTS.forEach((D,i)=>TIERS.forEach((T,k)=>UPS.push({id:`d${i}_${k}`,dept:i,does:`${D.grow[k]}: twice\u00a0as\u00a0fast`,n:D.u[k],c:D.c*T.x,d:`Level ${LV(i)}, ${D.n.toLowerCase()}: processes double.`,show:s=>s.own[i]>=T.at})));
HOUSE.forEach(u=>UPS.push({...u,show:s=>s.term>=u.c*.3}));
LINKS.forEach(u=>UPS.push({...u,helps:u.a,does:`1% faster for every ${DEPTS[u.b].n.toLowerCase()}`,d:`${DEPTS[u.a].n}: each one processes 1% more for every ${DEPTS[u.b].n.toLowerCase()}.`,show:s=>s.own[u.a]>=15&&s.own[u.b]>=15}));
UPS.sort((a,b)=>a.c-b.c);

/* ============ the parts of a term ============ */
// camp is null until an election is called, then seconds left, then 0 on polling day
const phase=()=>S.talks?"care":S.terms<TERM.from?"gov":S.camp===0?"poll":S.camp>0?"camp":S.age<TERM.first?"first":"gov";
const canVote=()=>S.terms<TERM.from||S.camp===0,canCall=()=>canVote()||S.age>=TERM.call;
const upCost=u=>Math.ceil(u.c*(1-(PHASES[phase()].off||0)));
const clock=t=>`${Math.floor(Math.ceil(t)/60)}:${String(Math.ceil(t)%60).padStart(2,"0")}`;
const noReforms=()=>S.ch==="quo"||!!S.talks;
// Hung Parliament: no partner until you sign, and the term's own clock waits. S.deal lists the demands agreed to, by position
const dropped=()=>S.talks?Math.min(HUNG.drops,Math.floor(S.talks.t/HUNG.every)):0,asks=p=>p.wants.map((_,i)=>i).slice(0,p.wants.length-dropped());
// a close result hangs. So does the first one that can, whatever the lead, so that everybody meets it
function willHang(g){return opens("hung")&&oppOn()&&S.seats+g<61&&(lead()<HUNG.lead||!S.hungs)}
function stall(dt){
  const was=dropped();S.talks.t+=dt;const n=dropped()-was;if(!n)return;
  opinion(-HUNG.cost*n);rival(HUNG.rival*n);flash("stall");tray();
}
function openTalks(){
  if(!S.talks)return;
  const n=PARTNERS[0].wants.length-dropped(),things=n===1?"1 thing":`${n} things`;
  show(`<h2>Coalition talks</h2><p>You hold ${fmt(S.seats)} of 120 seats and need 61 to govern. Partners are offering more than usual, and each wants ${things} in return.</p>
   <p style="margin-top:8px">${dropped()<HUNG.drops?`Hold out and they each drop a demand in <b>${clock(HUNG.every-S.talks.t%HUNG.every)}</b>, but you lose ${HUNG.cost} approval. The clock waits while you're in here.`:"This is their final offer. Waiting won't improve it."}</p>
   ${PARTNERS.map(p=>`<button class="opt" data-x="${p.id}"><b>${p.n}</b>${p.dd}</button>`).join("")}<button class="opt" data-x="wait"><b>Step outside</b>Stay in caretaker mode for now. The biscuits are better out here.</button>`,x=>{
    if(x==="wait")$("dlg").close();else haggle(x);
  });$("dlg").scrollTop=0;
}
function haggle(id,off=null){ // off = the demand you agree to disagree on
  const p=PARTNERS.find(p=>p.id===id),list=asks(p),take=list.filter(i=>i!==off);
  show(`<h2>${p.n}</h2><p>${p.dd}</p><p style="margin-top:8px"><b>${list.length===1?"They want one thing":`They want ${list.length} things`}, all term.</b> ${off===null?"Choose one to agree to disagree on.":"You can swap which one you disagree on."}</p>
   ${list.map(i=>`<button class="opt want${i===off?" no":""}" data-x="${i}" aria-pressed="${i===off}"><b>${p.wants[i].n}</b>${i===off?"Agreed to disagree.":p.wants[i].d}</button>`).join("")}
   <button class="opt sign" data-x="sign"><b>Sign the agreement</b>${take.length?`You agree to ${take.length} of their demands.`:"You agree to none of their demands."} Caretaker mode ends: ${result({talks:null,partner:id,deal:take})}.</button><button class="opt" data-x="back"><b>Talk to someone else</b></button>`,x=>{
    if(x==="back")openTalks();else if(x==="sign")sign(id,take);else haggle(id,+x===off?null:+x);
  },false,{sure:true});
}
function sign(id,take){
  if(!S.talks)return;
  S.partner=id;S.deal=take;S.talks=null;S.hungs++;S.brief=null;S.nextBrief=45;askSeat();
  sound("vote");flash("signed");tray();save();$("dlg").close();setTab("hire");paint();
}
function termTick(dt){
  if(S.talks){if(!$("dlg").open||dt>60)stall(dt);return} // waits while a box is open, but not while you're away
  const was=phase();S.age+=dt;if(S.camp>0)S.camp=Math.max(0,S.camp-dt);
  const now=phase();if(now===was)return;
  if(now==="gov")flash("settled");
  if(now==="poll"){if(S.brief==="trail"){S.brief=S.trail=null;tray()}flash("polls");sound("bell")}
}
function startCampaign(){
  if(phase()!=="gov"||!canCall()||S.terms<TERM.from||seatGain()<1)return;
  S.camp=TERM.camp;if(S.brief==="ask"){S.brief=null;laterAsk()} // the House has risen
  if(S.brief==="bill"||S.brief==="favour")S.brief=null;if(S.give?.how==="ask")S.give=null;if(S.bill&&(billLive()||S.bill.at==="draft"))billTo("gone");
  if(S.brief===null)S.nextBrief=6;
  sound("bell");flash("called");tray();save();paint();
}

/* ============ sums ============ */
const partner=()=>[...PARTNERS,ALONE].find(p=>p.id===S.partner)||{};
const HELP={all:1,click:1,hi:1,lo:1,cost:-1,decay:-1,bird:-1}; // whether more is a help
const terms=()=>{ // what a partner gives, usual or negotiated. While they're not speaking to you, only what they cost you is left
  if(walked())return {};const p=partner(),t=S.deal&&p.deal?{...p,...p.deal}:p;if(!S.sulk)return t;
  return Object.fromEntries(Object.entries(HELP).filter(([k,up])=>k in t&&(t[k]-1)*up<0).map(([k])=>[k,t[k]]));
};
const law=id=>S.laws.includes(id),onTrial=(s=S)=>!s.laws.length&&DRAFTS.find(c=>c.id===s.trial)||null; // S.trial is kept for good, but the draft stops once a clause is written
const perSeat=()=>law("bolt")?7:5; // percent
const seatX=n=>1+perSeat()/100*Math.min(n,HOUSE_SEATS)+.02*Math.max(0,n-HOUSE_SEATS); // overhang seats are worth less
const perm=()=>seatX(S.seats)*(1+.01*S.hon.length)*(1+.1*S.chDone.length);
const apvX=()=>.5+S.apv/100;
// Everything that bends the rules (partner, ministers, reforms, order paper) is a bag of these.
const FX0={
  all:1,click:1,cost:1,decay:1,hi:1,lo:1,bm:1,bird:1,             // multiplied: output, stamps, hiring, approval slip, levels 6+, levels 1-5, basements, time between kererū
  ann:14,fever:20,urgLen:180,urgCd:10800,urgA:15,base:38,away:.5,cap:8,rise:0}; // added: points per announcement, seconds, seconds, seconds, points, resting approval, away speed, away hours, approval per second
const TIMES=new Set(["all","click","cost","decay","hi","lo","bm","bird"]);
// Worked out once and reused until a purchase, honour, election, appointment or new day changes it.
const tripOf=id=>S.trip.find(v=>v.m===id),here=id=>!tripOf(id); // a minister visiting a region is no help in the building
const skill=id=>1+.1*(S.exp[id]||0); // ministers get 10% better at the job for each election they serve through, up to 5
function seasoned(id){
  const f=MINISTERS.find(m=>m.id===id).fx,b=skill(id),o={};if(!f)return null;
  for(const k in f)o[k]=TIMES.has(k)?1+(f[k]-1)*b:f[k]*b;return o;
}
// Everything bending the rules right now, by name. The sums and the "Why?" panels both read this
function sources(){
  const got=new Set(S.ups),o=[[partner().n,terms()]];
  if(S.deal&&partner().wants&&!walked())S.deal.forEach(i=>o.push([partner().wants[i].n,partner().wants[i].fx]));
  if(S.ch!=="chairs")S.cab.forEach(id=>here(id)&&o.push([MINISTERS.find(m=>m.id===id).n,seasoned(id)]));
  if(S.guest&&S.guest.at!=="ask")o.push([guest().n,guest().fx]);
  if(S.give?.how==="gave")o.push([favour().n,favour().fx]);if(S.bill?.at==="law")o.push([billOf().n,billOf().fx]);
  o.push([PHASES[phase()].n,PHASES[phase()].fx]);
  o.push([budgetName(),budgetFx()]);
  o.push(["The regions",regFx().fx],[season?.n,season?.fx]);CLAUSES.forEach(c=>law(c.id)&&o.push([c.n,c.fx]));const dr=onTrial();if(dr)o.push([`${dr.n}, on trial`,dr.t.fx]);
  const ch=CHALLENGES.find(c=>c.id===S.ch);o.push([ch?.n,ch?.fx]);HOUSE.forEach(u=>got.has(u.id)&&o.push([u.n,u.fx]));
  return o;
}
let M={};
function mults(){
  let staff=0;for(const n of S.own)staff+=n;
  if(M.s===S&&M.u===S.ups&&M.un===S.ups.length&&M.o===S.own&&M.staff===staff&&M.h===S.hon.length&&M.st===S.seats&&M.p===S.partner&&M.dl===S.deal&&M.gv===S.give&&M.bl===S.bill&&M.gs===S.guest&&M.sk===!!S.sulk&&M.c===S.cab&&M.cn===S.cab.length&&M.bg===S.budget&&M.e===S.exp&&M.l===S.laws&&M.tl===S.trial&&M.ch===S.ch&&M.cd===S.chDone&&M.tr===S.trip&&M.rg===regFx()&&M.sn===season&&M.ph===phase())return M;
  const got=new Set(S.ups),pm=perm(),fx={...FX0};let cm=1,cp=0;
  const add=o=>{if(o)for(const k in FX0)if(k in o)TIMES.has(k)?fx[k]*=o[k]:fx[k]+=o[k]};
  sources().forEach(x=>add(x[1]));
  fx.away=Math.min(1,fx.away);
  fx.urgCd=Math.max(1800,fx.urgCd); // however much is stacked up, urgency takes half an hour to be ready again
  for(const u of STAMPS)if(got.has(u.id)){if(u.m)cm*=u.m;else cp+=u.p}
  const link=DEPTS.map(()=>1);LINKS.forEach(u=>{if(got.has(u.id))link[u.a]+=.01*S.own[u.b]});
  return M={s:S,u:S.ups,un:S.ups.length,o:S.own,staff,h:S.hon.length,st:S.seats,p:S.partner,dl:S.deal,gv:S.give,bl:S.bill,gs:S.guest,sk:!!S.sulk,c:S.cab,cn:S.cab.length,bg:S.budget,e:S.exp,l:S.laws,tl:S.trial,ch:S.ch,cd:S.chDone,tr:S.trip,rg:regFx(),sn:season,ph:phase(),fx,cm:cm*pm,cp,left:UPS.filter(u=>!got.has(u.id)),
    each:DEPTS.map((D,i)=>{let m=1;for(let k=0;k<TIERS.length;k++)if(got.has(`d${i}_${k}`))m*=2;
      return D.r*m*link[i]*fx.all*(i>4?fx.hi:fx.lo)*(i>9?fx.bm:1)*pm})};
}
const fx=()=>mults().fx;
const deptEach=i=>mults().each[i]*apvX();
function baseFps(){
  const e=mults().each,x=apvX();let t=0;
  for(let i=0;i<e.length;i++)if(S.own[i])t+=S.own[i]*(e[i]*x);
  return t;
}
const boostX=()=>(S.urg>0?3:1)*(S.fever>0?7:1)*(S.plan>0?ANN.planX:1);
function clickVal(){
  const m=mults();return (m.cm+m.cp*baseFps())*m.fx.click*boostX();
}
// The Minister for Automatic Doors stamps five times a second. Whatever multiplies your own stamping multiplies theirs, but only up to five times over.
// With no limit, Farmers, Stationery, the DIY Budget and the stamp clause stacked to 225 times, and one minister out-stamped all fourteen floors by hundreds to one
const DOORS={n:5,most:5};
function doorsVal(){
  const m=mults();return (m.cm+m.cp*baseFps())*Math.min(m.fx.click,DOORS.most)*boostX()*DOORS.n;
}
const doorsRate=()=>S.cab.includes("auto")&&here("auto")&&S.ch!=="chairs"?doorsVal()*skill("auto"):0; // what they bring in each second. staffWork() pays it
const speed=()=>baseFps()+doorsRate()/boostX(); // how fast you're going, for showing: the floors and that minister, before urgency and the like. Prices and rewards use baseFps()
// Waited half an hour for a floor you have never opened? The Treasury starts to chip in, up to 99%,
// and helps you reopen the three floors on the way to it
const topUp=()=>S.wait<TOPUP.after?0:Math.min(.99,Math.floor(100*(1-10**(-(S.wait-TOPUP.after)/TOPUP.tenfold)))/100);
const helped=i=>i>S.best-3&&S.best<DEPTS.length-1&&!S.own[i]?topUp():0;
// Try a change, read something, and put everything back. Every "what you'd get" comes from here, so it can't drift from the real sums
function whatIf(patch,read){
  const was={},m=M,rb=regBag,rs=regSig;for(const k in patch){was[k]=S[k];S[k]=patch[k]}M={};
  try{return read()}finally{Object.assign(S,was);M=m;regBag=rb;regSig=rs}
}
const rates=()=>[baseFps(),clickVal()];
const pts=x=>`${x<0?"\u2212":"+"}${Math.abs(r1(x))}`;
function fxShort(o){ // a bag of effects in a few words
  const pc=x=>`${x<1?"\u2212":"+"}${Math.round(Math.abs(x-1)*100)}%`,say={cost:v=>`${pc(v)} hiring cost`,ann:v=>`${pts(v)} per announcement`,base:v=>`Settles ${pts(v)}`,decay:v=>`${pc(v)} slipping`,bird:v=>v<1?"More kerer\u016b":"Fewer kerer\u016b",fever:v=>`${pts(v)}s of fever`,urgLen:v=>`${pts(v/60)} min of urgency`,urgA:v=>`Urgency costs ${FX0.urgA+v}`,urgCd:v=>`Urgency ${pts(v/60)} min`,away:v=>`${pts(v*100)}% while away`,cap:v=>`${pts(v)}h while away`,click:v=>`${pc(v)} per stamp`,rise:v=>`${pts(v*60)} a minute`};
  for(const k in o||{})if(say[k])return say[k](o[k]);return o&&"bm" in o?"No basements yet":o&&("hi" in o||"lo" in o||"all" in o)?"Nobody there yet":"";
}
function result(patch,o){ // "+12 a second", or whatever else changes
  const [f,c]=rates(),[f2,c2]=whatIf(patch,rates),d=f2-f,e=c2-c;
  return Math.abs(d)>f*1e-9&&d?`${d<0?"\u2212":"+"}${rateFmt(Math.abs(d),true)} a second`:Math.abs(e)>c*1e-9&&e?`${e<0?"\u2212":"+"}${rateFmt(Math.abs(e),true)} per stamp`:fxShort(o);
}
const reformGives=u=>result({ups:[...S.ups,u.id]},u.fx);
const ministerGives=m=>m.id==="auto"?`+${rateFmt(doorsVal(),true)} a second`:m.fx?result({cab:[...S.cab,m.id]},m.fx):"Works by itself";
const projectGives=i=>result({works:S.works.map((w,k)=>k===i?w+1:w),moods:S.moods.map((m,k)=>Math.min(100,Math.max(0,m+(k===i?REG.thanks:-REG.envy))))},REGIONS[i].fx);
function canPass(list){let left=S.forms,n=0;for(const u of list){const c=upCost(u);if(c>left)break;left-=c;n++}return list.slice(0,n)} // all together, cheapest first
function electionDeal(g,snap=false){ // [what, now, after]
  const n=S.seats+g,bonus=()=>Math.round((seatX(S.seats)-1)*100),h=whatIf({ch:S.nextCh,seats:n},()=>headStart(n)),sum=a=>a.reduce((x,y)=>x+y,0);
  const exp={...S.exp},won=!snap&&S.ch&&g>=dareNeeds()&&!S.chDone.includes(S.ch);S.cab.forEach(id=>exp[id]=Math.min(5,(exp[id]||0)+1)); // ministers learn, and a finished challenge pays
  const after={...newTerm(),exp,chDone:won?[...S.chDone,S.ch]:S.chDone,ch:S.nextCh,seats:n,own:h.own,ups:h.ups,apv:55};if(S.nextCh==="grump")after.apv=Math.min(40,after.apv);
  if(willHang(g))after.talks={t:0}; // you would start in caretaker mode
  const [b2,f2,s2]=whatIf(after,()=>[bonus(),speed(),slots()]),o=[["Seats, kept for good",fmt(S.seats),fmt(n)],["Extra speed from seats","+"+pctOf(bonus()),"+"+pctOf(b2)]];
  if(s2!==slots())o.push(["Cabinet seats",slots(),s2]);
  if(confShown())o.push(["Confidence",confOf(S.conf),confOf(snap?CONF.after:Math.min(CONF.max,S.conf+1))]);
  if(snap)return [...o,["Papers a second",rateFmt(speed(),true),rateFmt(f2,true)]];
  if(S.terms>=budgetFrom())o.push(["Budget",budgetName().replace(/^The | Budget$/g,"").replace("Budget","Set"),"Three to pick from"]);
  o.push(["Staff",fmt(sum(S.own)),fmt(h.hs)],["Reforms",S.ups.length,h.hr],["Papers to spend",fmt(S.forms,true),"0"],["Papers a second",rateFmt(speed(),true),rateFmt(f2,true)]);
  if(!S.gentle&&S.seats<REG.from&&n>=REG.from&&!regOn())o.push(["Regions map","Closed","Opens"]);
  return o;
}
const dealTable=(g,snap=false)=>`<table class="deal"><thead><tr><th>What changes</th><th>Now</th><th>After</th></tr></thead><tbody>${electionDeal(g,snap).map(x=>`<tr${x[0]==="Budget"?' class="w"':""}><th>${x[0]}</th><td>${x[1]}</td><td>${x[2]}</td></tr>`).join("")}</tbody></table>${!snap&&S.gentle&&NEWS_OF[S.terms+1]&&!(S.terms+1===OPENS.vow&&inPart(2))&&(S.terms+1!==OPENS.reg||S.seats+g>=REG.from)?`<p class="soon">New next term: <b>${willHang(g)&&!S.hungs?"coalition talks":NEWS_OF[S.terms+1]}</b>.</p>`:""}`;
const costMemo=[];
function unit(i,own,b=DEPTS[i].c*fx().cost){return Math.ceil(b*1.15**own*(own?1:1-helped(i)))}
function costOf(i,n){
  const own=S.own[i],b=DEPTS[i].c*fx().cost,h=helped(i),m=costMemo[i];
  if(m&&m.own===own&&m.n===n&&m.b===b&&m.h===h)return m.c;
  let c=0;for(let k=0;k<n;k++)c+=unit(i,own+k,b);
  costMemo[i]={own,n,b,h,c};return c;
}
const nextTier=i=>TIERS.find(t=>t.at>S.own[i])?.at;
function buyN(i,how=bulk){
  if(how!=="max")return how;
  let n=0,c=0;
  while(n<500){c+=unit(i,S.own[i]+n);if(c>S.forms)break;n++}
  return Math.max(1,n);
}
const promise=()=>PROMISES.find(x=>x.id===S.promise);
// The first goal of a term is a promise, picked for you: not last term's, not one the challenge rules out, and not staying out of urgency when it won't be ready for ages anyway
function newVow(){
  if(S.promise||S.terms<2||!opens("vow")||billOn())return;
  const pool=PROMISES.filter(p=>p.id!==S.lastVow&&!(S.ch==="quo"&&p.id==="build")&&!(S.ch==="grump"&&p.id==="steady")&&!(p.id==="order"&&S.urgCd>300));S.promise=pool[Math.floor(Math.random()*pool.length)].id;
}
const vowSays=(p=promise())=>{const k=p.kept(S);return k===false?"Not kept":p.at?k?"Kept":p.now(S):"Holding"};
const baseGain=()=>Math.floor((S.term/FIRST_SEAT)**SEAT_CURVE*apvX()+1e-9);
// New players meet one new thing per term. gentle is off for older saves and for anyone who skips the walkthrough
const OPENS={bud:3,opp:4,hung:5,reg:5,vow:6},NEWS_OF={2:"your Cabinet",3:"the Budget",4:"a rival party, and question time",5:"the regions map",6:"a promise to keep, among your goals"};
const opens=k=>!S.gentle||S.terms>=OPENS[k];
const oppOn=()=>S.terms>1&&opens("opp"); // the Opposition gets organised after your first election
const lead=()=>Math.round(S.apv)-Math.round(S.opp); // in whole points, as shown
// What voters remember about this term: [what, marks]. A promise you haven't kept counts too, but only an election you called holds you to an unfinished one
const memoSays=id=>typeof id==="string"&&Object.hasOwn(MEMOS,id)?MEMOS[id]:typeof id==="string"&&id.startsWith("tale:")&&taleOf(id.slice(5))?.n||null;
const recall=(id,n)=>{if(n)S.memo=[...S.memo,[id,n]].slice(-12)};
const vowMarks=snap=>{const k=promise()?.kept(S);return k===false||k===null&&!snap?-MARK.vow:0};
const marks=(snap=false)=>S.memo.reduce((a,m)=>a+m[1],vowMarks(snap)),markX=snap=>Math.min(MARK.hi,Math.max(MARK.lo,1+MARK.each*marks(snap)));
const gainFrom=(g,snap)=>g>0?Math.max(1,Math.floor(g*(oppOn()?pollX(lead()):1)*markX(snap)+1e-9)):g; // never less than 1, so nobody gets stuck
/* ---- the confidence of the House ---- */
const confOn=()=>S.terms>=CONF.from,spared=()=>S.fell>0&&S.terms-S.fellT<CONF.spare; // nobody wants two elections in a row
const canLose=()=>confOn()&&S.conf>(spared()?1:0);
function trust(n,id=null){ // the only way it changes. Gives back how much it moved
  if(n<0&&!confOn())return 0;
  const was=S.conf;S.conf=Math.min(CONF.max,Math.max(spared()?Math.min(was,1):0,was+n));
  if(S.conf<was){S.lostTo=id;if(S.conf===1&&!spared())flash("shaky")}return S.conf-was;
}
const confShown=()=>confOn()&&(S.lostTo!==null||S.seats>=61||S.laws.length>0),confOf=n=>`${n} of ${CONF.max}`; // nothing is said about it until it matters
const pcMark=n=>`${n<0?"\u2212":"+"}${Math.round(Math.abs(n)*MARK.each*100)}%`,VOW_UP=.2;
function memories(snap=false){ // [what, a few words more, what it's worth, good or bad]. The promise is the only one that can still change
  const o=[],by={},p=promise();for(const [id,n] of S.memo)by[id]=(by[id]||0)+n;for(const id in by)if(by[id])o.push([memoSays(id),"",pcMark(by[id]),by[id]>0]);
  if(p&&!(snap&&p.kept(S)!==false)){const k=p.kept(S);o.push([`Your promise: ${p.n}`,`${p.d} ${k===false?"Broken":p.at?k?"Kept":`${p.now(S)}, so not kept yet`:"Kept so far"}.`,k?`+${VOW_UP*100}%`:pcMark(-MARK.vow),!!k,k?"the promise you kept":k===false?"the promise you broke":"the promise you haven't kept yet"])}
  return o;
}
const memoLine=snap=>{const m=memories(snap).map(x=>`${x[4]||x[0].replace(/^The /,"the ")} (${x[2]})`);return m.length?`Voters remember ${m.length>1?m.slice(0,-1).join(", ")+" and ":""}${m.at(-1)}.`:""};
const snapGain=()=>Math.max(-S.seats,Math.floor(seatGain(true)*CONF.half)-Math.ceil(S.seats*CONF.hit));
const fallDue=()=>S.conf<=0&&confOn()&&!spared()&&S.tut<0&&!S.pending&&!S.picks&&!S.talks;
const swept=()=>S.gsets>0; // finished the first set of goals this term
function seatGain(snap=false){
  let g=gainFrom(baseGain(),snap);if(g<1)return g;
  if(!snap&&promise()?.kept(S))g=Math.max(g+1,Math.floor(g*(1+VOW_UP)));
  return g+(swept()?1:0);
}
// Head start: half as many staff on each floor as the one below, plus the reforms those staff unlock
function headStart(seats){
  const eff=law("team")?Math.max(10,seats*2):seats;
  const own=DEPTS.map((_,i)=>i<=S.best?Math.min(50,Math.floor(eff*HEAD/2**i)):0); // never a floor you haven't opened yourself
  if(S.ch==="lean")own[5]=0;
  const ups=eff>0?["s0","s1"]:[];
  own.forEach((n,i)=>TIERS.forEach((T,k)=>{if(n>=T.at)ups.push(`d${i}_${k}`)}));
  return {own,ups,hs:own.reduce((a,b)=>a+b,0),hr:ups.length};
}
function setGoals(vow=true){
  if(S.gsets)return moreGoals();
  const side=SIDE_GOALS.filter(g=>!(S.ch==="hands"&&g.k==="stamp")&&!(S.ch==="grump"&&g.k==="loved"));
  const first=(S.own.findIndex((n,i)=>!n&&!(S.ch==="lean"&&i===5))+DEPTS.length+1)%(DEPTS.length+1),again=S.laws.length||S.best>=DEPTS.length-1; // second time around, aim a little past the head start
  let next=Math.min(DEPTS.length-1,again?Math.max(4,first+2):Math.max(S.terms>1?S.best+1:4,first)),crew=Math.max(0,next-3);
  if(S.ch==="lean"){if(next===5)next=6;if(crew===5)crew=4}
  const n=[25,50,75,100].find(n=>n>S.own[crew])||150;
  S.goals=[{k:"open",i:next,n:1},{k:"staff",i:crew,n},{...side[(S.terms-1)%side.length]}];
  if(S.own[next])S.goals[0]={k:"staff",i:next,n:S.own[next]+25}; // every floor is open already
  if(vow&&billOn()&&!promise())S.goals[0]={k:"bill",n:1};else if(vow){newVow();if(promise())S.goals[0]={k:"vow",n:promise().of||1}}
}
// Each later set in a term starts from where you are now and asks for a bit more
function moreGoals(){
  const k=S.gsets,open=S.own.findIndex((n,i)=>!n&&!(S.ch==="lean"&&i===5)),top=DEPTS.length-1-(k%3);
  const more=i=>({k:"staff",i,n:[25,50,75,100,150,200].find(n=>n>=S.own[i]+10)||S.own[i]+25});
  let crew=Math.max(0,(open<0?DEPTS.length-1:open)-3);if(S.ch==="lean"&&crew===5)crew=4;
  const side=SIDE_GOALS.filter(g=>!(S.ch==="hands"&&g.k==="stamp")&&!(g.k==="loved"&&(S.ch==="grump"||S.apv>=88))),g=side[(S.terms-1+k)%side.length];
  const n=g.k==="loved"?Math.max(80,Math.floor(S.apv)+7):Math.floor(GOALS[g.k].now(S,g))+Math.round(g.n*(1+k*.25));
  S.goals=[open<0?more(top):{k:"open",i:open,n:1},more(open<0?DEPTS.length-5:crew),{k:g.k,n}];
}
function checkGoals(){
  const w=S.goals[0],P=w?.k==="vow"&&promise();
  if(P&&!w.done&&P.kept(S)===false){const was=S.goals;setGoals(false);S.goals=[S.goals[0],...was.slice(1)];toast(`Promise broken. That's ${pcMark(-MARK.vow)} at the next election.`)}
  if(w?.k==="bill"&&!w.done&&(!billOn()||S.bill&&S.bill.at!=="draft"&&S.bill.at!=="law"&&!billLive())){const was=S.goals;setGoals(false);S.goals=[S.goals[0],...was.slice(1)]} // it can't pass any more, so something else takes its place
  S.goals.forEach(g=>{
    if(g.done||GOALS[g.k].now(S,g)<g.n)return;
    g.done=true;S.gdone++;sound("goal");const pay=Math.max(50,baseFps()*(S.gsets?GOAL_PAY/2:GOAL_PAY));earn(pay);
    toast(`${g.k!=="vow"?"Goal met":promise().at?"Promise kept":"Promise holding"}: ${GOALS[g.k].t(g)}. ${fmt(pay)} papers.`);
  });
  if(S.goals.length&&S.goals.every(g=>g.done)){
    if(S.gsets++)opinion(5);else S.sweeps++;
    toast(S.gsets===1?"All three goals met. One extra seat at the next election, and three new goals.":`Goal set ${S.gsets} finished. Approval up 5, and three new goals.`);setGoals();
  }
}
const needFor=g=>(g/apvX())**(1/SEAT_CURVE)*FIRST_SEAT;
const secs=f=>f>0?Math.max(15*f/60,baseFps()*f):baseFps()*f;

const UNITS=["million","billion","trillion","quadrillion","quintillion","sextillion","septillion","octillion"];
const GROUPED=new Intl.NumberFormat("en-NZ");
function fmt(x,short){
  if(x<1e6)return GROUPED.format(Math.floor(x));
  if(S.num==="sci")return x.toExponential(2).replace("+","");
  let e=Math.min(UNITS.length-1,Math.floor(Math.log10(x)/3)-2),v=x/10**(6+3*e);
  if(v>=999.995&&e<UNITS.length-1){e++;v/=1000}
  const u=UNITS[e];
  return (v>=1e6?v.toExponential(2):short?v.toFixed(2).replace(".00",""):v.toFixed(2))+" "+(short?({million:"mil",billion:"bil",trillion:"tril",quadrillion:"quad",quintillion:"quint",sextillion:"sextil",septillion:"septil",octillion:"octil"}[u]||u):u);
}
const secondsOf=n=>`${n} ${n===1?"second":"seconds"}`,papersOf=t=>t==="1"?"paper":"papers"; // t is the number as shown
const wait=t=>t<90?secondsOf(Math.ceil(t)):t<5400?`${Math.ceil(t/60)} minutes`:`${Math.round(t/3600)} hours`;
const r1=x=>+x.toFixed(1);
const seatsOf=n=>`${fmt(n)} ${n===1?"seat":"seats"}`,moreSeats=n=>`${fmt(n)} more ${n===1?"seat":"seats"}`,pctOf=n=>fmt(Math.round(n))+"%",times=x=>"× "+(x<1000?x.toFixed(2):fmt(x));
const rateFmt=(x,s)=>x<100?String(+x.toFixed(x<1?2:1)):fmt(x,s);
const plus=n=>(n>0?"+":n<0?"\u2212":"")+fmt(Math.abs(n),true);

/* ============ doing things ============ */
function earn(x){S.forms=Math.max(0,S.forms+x);if(x>0){S.term+=x;S.all+=x}}
const opinion=x=>{S.apv=Math.min(S.ch==="grump"?40:100,Math.max(5,S.apv+x))};

let sheets=0,queued=false;
function stamp(e){
  if(phone&&!side&&tab!=="home")return; // the Beehive is on its own tab here, and that is where stamping is done
  if(S.ch==="hands"){if(!toasts.length&&!toasting)toast("No stamping by hand this term. That's the challenge.");return}
  const v=clickVal();earn(v);S.clicks++;S.tc++;sound("stamp");stampedAt=performance.now();
  const h=$("hive"),on=$("scene"),r=on.getBoundingClientRect(),hr=h.getBoundingClientRect(),key=!e.clientX&&!e.clientY;
  h.classList.add("hit");clearTimeout(stamp.t);stamp.t=setTimeout(()=>h.classList.remove("hit"),70);
  const paper1=S.clicks===1; // the very first one, even with flying paper turned off
  if(paper1||S.paper&&sheets<24){
    const n=document.createElement("div");n.className=paper1?"sheet p1":"sheet";n.textContent=paper1?"Paper 1":"+"+(v<10?+v.toFixed(1):fmt(v,true));
    n.style.left=(key?hr.left+hr.width/2:e.clientX)-r.left-16+"px";n.style.top=(key?hr.top+hr.height/2:e.clientY)-r.top-26+"px";
    n.style.setProperty("--dx",(Math.random()*120-60)+"px");n.style.setProperty("--r",(Math.random()*50-25)+"deg");
    sheets++;on.append(n);setTimeout(()=>{n.remove();sheets--},paper1?2400:950);
  }
  if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}
}
const isOpen=i=>S.ch==="lean"&&i===5?false:i===0||S.own[i]>0||S.own[i-1]>0||(S.ch==="lean"&&i===6&&S.own[4]>0);
// Hire all: open any floor you can afford, then keep taking the best value for money until nothing is affordable
function planAll(){
  const add=DEPTS.map(()=>0),each=DEPTS.map((_,i)=>deptEach(i)),own=[...S.own],base=DEPTS.map(D=>D.c*fx().cost),price=i=>unit(i,own[i],base[i]),now=own.map((_,i)=>price(i));let left=S.forms,gain=0,n=0;
  const open=i=>!(S.ch==="lean"&&i===5)&&(i===0||own[i]>0||own[i-1]>0||(S.ch==="lean"&&i===6&&own[4]>0));
  for(;n<5000;n++){
    let best=-1;for(let i=0;i<add.length;i++)if(now[i]<=left&&open(i)){if(!own[i]){best=i;break}if(best<0||now[i]/each[i]<now[best]/each[best])best=i}
    if(best<0)break;left-=now[best];own[best]++;add[best]++;gain+=each[best];now[best]=price(best);
  }
  return {add,n,gain};
}
function hireAll(){
  const p=planAll();if(!p.n){toast("Not enough papers to hire anyone yet.");return}
  let got=0,floors=0;p.add.forEach((n,i)=>{if(n&&hire(i,n,true)){got+=n;floors++;lastHire=Date.now()}});
  sound("buy");toast(`Hired ${GROUPED.format(got)} ${got===1?"person":"people"} on ${floors} ${floors===1?"floor":"floors"}. That's ${rateFmt(p.gain)} more a second.`);allAt=0;paint();
}
let allAt=0,allPlan={n:0,gain:0};
function hire(i,how=bulk,quiet){
  if(!isOpen(i))return false;
  const n=buyN(i,how),c=costOf(i,n);if(S.forms<c)return false;
  S.forms-=c;S.own[i]+=n;lights();if(!quiet){sound("buy");lastHire=Date.now();paint()}return true;
}
function reform(id){
  const u=UPS.find(u=>u.id===id);if(!u||S.ups.includes(id)||S.forms<upCost(u)||noReforms())return;
  S.forms-=upCost(u);S.ups.push(id);sound("buy");toast(`Reform passed: ${u.n}`);paint();
}
function passAll(quiet){ // cheapest first, for as long as the papers last
  let n=0,last="";if(noReforms())return;
  for(;;){const u=mults().left.find(u=>u.show(S)&&upCost(u)<=S.forms);if(!u)break;S.forms-=upCost(u);S.ups.push(u.id);last=u.n;n++}
  if(n&&!quiet){sound("buy");toast(n===1?`Reform passed: ${last}`:`${n} reforms passed`)}
  if(n&&!quiet)paint();
}
/* a partner's minister */
// S.guest: {m, at, w}. at is ask while the box is waiting, in once you've said yes, and backed after one silly thing. w: seconds until the next. Gone by the election.
// They bring their own chair, so they never use one of your seats. S.met: the ones who have asked, so new ones come first
const guest=()=>S.guest?GUESTS[S.partner].find(m=>m.id===S.guest.m):null;
const spell=([a,b])=>a+Math.random()*(b-a); // seconds, from a range
function askSeat(){ // straight after you choose a partner. The first partner who can ask always does, so that everybody meets it. carryOn() shows the box
  const all=GUESTS[S.partner];if(!all||!oppOn()||S.ch==="chairs"||S.met.length&&Math.random()>=GUEST.odds)return;
  const fresh=all.filter(m=>!S.met.includes(m.id)),from=fresh.length?fresh:all,m=from[Math.floor(Math.random()*from.length)];
  S.guest={m:m.id,at:"ask",w:0};
}
function offerSeat(){
  const m=guest(),p=partner();
  show(`<h2>One more thing</h2><p>${p.n} would like a seat at the cabinet table. They've brought their own minister, and their own chair.</p>
   <p style="margin-top:8px"><b>${m.n}.</b> Responsible for ${m.d}.</p><p style="margin-top:8px">If they do something silly, it will cost you approval.</p>
   <button class="opt" data-x="y"><b>Make room at the table</b>${m.does}, until the election, or until they go.</button><button class="opt" data-x="n"><b>Keep the table as it is</b>They'll understand. They'll say so on breakfast radio.</button>`,x=>{
    S.met=[...S.met.filter(id=>id!==m.id),m.id];S.guest=x==="y"?{m:m.id,at:"in",w:Math.random()<GUEST.good?1e9:spell(GUEST.first)}:null;
    save();$("dlg").close();if(x==="y"){sound("buy");toast(`Welcome to cabinet, ${m.n}.`)}else flash("table");paint();
  },true,{sure:true});
}
function seatOut(){ // they go, and take any trouble of theirs with them
  S.guest=null;if(S.gaffe!=="guest")return;S.gaffe=null;if(S.brief==="gaffe"){S.brief=null;S.nextBrief=60;tray()}
}
function guestTick(dt){ // only while you're governing and watching
  const G=S.guest;if(!G||G.at==="ask"||S.gaffe||S.talks||S.camp!==null||document.hidden||(G.w=Math.max(0,G.w-dt))>0)return;
  if(G.at==="backed"){const m=guest();seatOut();opinion(GUEST.out);strip(m.bye+".");sound("wrong");toast(`The ${m.n} did it again, and has gone. ${effect({a:GUEST.out})}.`);save();return}
  S.gaffe="guest";S.nextGaffe=Math.max(S.nextGaffe,300);if(S.brief===null)S.nextBrief=Math.min(S.nextBrief,3); // your own ministers wait their turn
}
function guestBrief(){
  const m=guest();return {t:`${m.n} in trouble`,p:`They ${m.oops}.`,o:[
    ["Back them",{a:GUEST.back,note:"they stay, for now"},null,()=>{S.guest={...S.guest,at:"backed",w:spell(GUEST.again)}}],
    ["Let them go",{a:GUEST.go,note:"their help stops"},null,()=>{S.guest=null;strip(m.bye+".")}]]};
}
// Each cabinet seat can change hands once a term. Whoever is brought in to replace a minister stays until the election, so approval can't be stood down to nothing.
// A seat that hasn't been filled yet this term is filled first, and doesn't count as a change
const replacing=()=>S.vacant>0&&slots()-S.cab.length<=S.vacant; // is the next minister appointed a replacement?
function vacate(id){S.cab=S.cab.filter(x=>x!==id);S.subs=S.subs.filter(x=>x!==id);S.vacant++;forget(id)}
function appoint(id){
  const on=S.cab.includes(id);
  if(on){if(S.subs.includes(id))return;vacate(id);if(S.gaffe===id){S.gaffe=null;if(S.brief==="gaffe"){S.brief=null;S.nextBrief=60;tray()}}opinion(-5);toast("Minister stood down. Approval down 5 points.")}
  else{if(S.cab.length>=slots())return;if(replacing()){S.vacant--;S.subs=[...S.subs,id]}S.cab=[...S.cab,id];sound("buy");toast("Appointed: "+MINISTERS.find(m=>m.id===id).n)}
  save();paint();
}
const slots=()=>SLOTS.filter(n=>S.seats>=n).length+(law("car")?1:0);
function refill(s){ // one more announcement every three minutes, until three are waiting
  while(s>0&&S.annN<ANN.max){const u=Math.min(s,S.annCd);S.annCd-=u;s-=u;if(S.annCd<=1e-9){S.annN++;S.annCd=S.annN<ANN.max?ANN.every:0}}
}
/* announcements */
// Three on offer: one for each place, and one of each kind once The Other Lot are here. Players see what and where, and find out the rest.
// S.cards: the ids on offer, kept so that closing the box doesn't deal again. S.said: ids already offered, oldest first
const topic=id=>TOPICS.find(T=>T.id===id),sayOf=id=>SAYS.find(C=>C.id===id),placeOf=C=>PLACES.find(P=>P.id===C.at),anyOf=a=>a[Math.floor(Math.random()*a.length)];
function cards(){
  if(S.cards.length<PLACES.length){
    const kinds=["good","plan",oppOn()?"swipe":"good"];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
    S.cards=PLACES.map((P,i)=>{const pool=SAYS.filter(C=>C.at===P.id&&C.k===kinds[i]),fresh=pool.filter(C=>!S.said.includes(C.id)),old=pool.map(C=>[S.said.indexOf(C.id),C]).sort((a,b)=>a[0]-b[0]);return (fresh.length?anyOf(fresh):anyOf(old.slice(0,2))[1]).id});
    S.said=[...S.said.filter(id=>!S.cards.includes(id)),...S.cards];
  }
  return S.cards.map(sayOf);
}
const newHere=()=>S.terms<2&&!S.laws.length; // nothing goes badly wrong in a first term
const canSulk=()=>S.partner&&S.partner!=="alone"&&!walked()&&!S.sulk&&!S.talks;
function fate(C){ // how it goes: up, flat, down, back, sulk or rival
  if(Math.random()<placeOf(C).good)return "up";
  if(C.at==="press"||newHere())return "flat";if(C.at==="email")return "down";
  return anyOf(["down","down","back","back",...canSulk()?["sulk","sulk","sulk"]:[],...oppOn()?["rival"]:[]]);
}
// Why you can't announce right now, or null if you can. The buttons always answer, so they never look broken
const annStop=()=>S.annN<1?`You can announce again in ${wait(S.annCd)}.`:null;
const moved=was=>{const d=Math.round(S.apv)-Math.round(was);return d?`Approval ${d>0?"up":"down"} ${Math.abs(d)}`:S.apv>=(S.ch==="grump"?40:100)-.5?"Approval is already full":"Approval hasn't moved"}; // as the meter shows it
const lose=(x,most=ANN.worst)=>opinion(-Math.min(x,most,Math.max(0,S.apv-ANN.floor))); // an announcement can't sink a government
let annOpen=false;
function announce(at="press",how){
  const no=annStop();if(no){toast(no);return false}
  const C=cards().find(C=>C.at===at),P=placeOf(C),T=topic(C.k),was=S.apv,x=lineX(T),L=Math.max(1,fx().ann);how??=fate(C);
  if(S.annN===ANN.max)S.annCd=ANN.every;S.annN--;S.ta++;S.cards=[];if(at==="email")refill(ANN.quick); // an email takes no time
  let head=C.up,say="";
  if(how==="up"||how==="back"||how==="sulk"||how==="rival"){
    const part=how==="up"?1:.5;if(how!=="rival")opinion(Math.min(ANN.most,L*T.a*P.lift*x*part));say=moved(was);
    const opp=S.opp;if(how!=="rival"){if(C.k==="plan"){S.plan=Math.min(ANN.planMax,S.plan+ANN.plan*x);say="Every floor speeds up"}if(C.k==="swipe"){rival(-ANN.swipe*P.lift*x);const d=Math.round(opp)-Math.round(S.opp);say=d>0?`${RIVAL} drop ${d}`:"They can't go any lower"}}
    if(how==="back")S.turn={id:C.id,w:ANN.turn,a:S.apv-was+Math.min(8,L*.4),o:opp-S.opp};
    if(how==="rival"){rival(ANN.rival);head=anyOf(ON_AIR.rival);say=`${RIVAL} gain ${ANN.rival}`}
    if(how==="sulk"){S.sulk={w:ANN.sulk,ask:true};head=anyOf(ON_AIR.sulk).replace("{P}",partner().n);if(S.brief===null)S.nextBrief=Math.min(S.nextBrief,3)}
  }else{head=C.down;if(how==="down")lose(L*(at==="email"?.5:1));say=moved(was)}
  strip(`${head}. ${say}.`);sound(how==="up"||how==="back"?"ribbon":how==="flat"?"bell":"wrong");paint();return true;
}
function annTick(dt){ // what comes back later. Only while you're watching
  if(document.hidden)return;
  if(S.sulk&&(S.sulk.w-=dt)<=0){S.sulk=null;if(S.brief==="sulk"){S.brief=null;laterBrief()}tray();toast(`${partner().n} have got over it.`)}
  if(S.turn&&(S.turn.w-=dt)<=0){
    const {id,a,o}=S.turn,C=sayOf(id),was=S.apv;S.turn=null;lose(a,99);if(C.k==="plan")S.plan=0;if(o>0)rival(o);strip(`${C.back}. ${moved(was)}.`);sound("wrong");
  }
}
function sulkBrief(){
  return {t:"Your partner heard it on the radio",p:`${partner().n} found out from talkback, like everybody else. They've stopped helping.`,o:[
    ["Say sorry",{a:-ANN.sorry,note:"they help again"},null,()=>{S.sulk=null}],
    ["Say it wasn't an announcement",{note:`no help for ${wait(S.sulk.w)}`},null,()=>{S.sulk={...S.sulk,ask:false}}]]};
}
function annMenu(){
  if(!shown("desk")||(S.tut>=0&&$("announce").hidden))return;why=null;const L=lineNow();
  show(`<h2>Announce something</h2><p class="annS"><span class="pips" aria-hidden="true">${"<i></i>".repeat(ANN.max)}</span><span id="annS"></span></p>
   ${L?`<p class="hugh" id="hugh"><b>${L.n}.</b> ${topic(L.works).n} counts double. ${L.why}. Anything else counts half.</p>`:""}
   ${cards().map(C=>`<button class="opt topic${L?.works===C.k?" best":""}" data-x="${C.at}"><b>${C.n}</b>${L?`<small>${topic(C.k).n}</small>`:""}<span>${placeOf(C).n}</span></button>`).join("")}
   <button class="opt" data-x="ok"><b>Back to the game</b></button>`,x=>{if(x==="ok"||announce(x))$("dlg").close()},false,{sure:true});
  annOpen=true;paintAnn();($("dlg").querySelector(".topic.best")||$("dlg").querySelector(".topic")).focus({preventScroll:true});
}
function paintAnn(){
  const d=$("dlg");if(!annOpen||!d.open||!d.querySelector(".annS"))return;
  txt(d.querySelector("#annS"),annReady());d.querySelectorAll(".pips i").forEach((e,k)=>cls(e,"on",k<S.annN));
  d.querySelectorAll(".topic").forEach(b=>{const no=!!annStop();cls(b,"off",no);if(b._off!==no){b._off=no;b.setAttribute("aria-disabled",no)}});
}
const annReady=()=>S.annN<1?`Ready in ${clock(S.annCd)}`:S.annN>=ANN.max?`${S.annN} ready, full`:`${S.annN} ready, next in ${clock(S.annCd)}`;
function urgency(){
  if(S.urgCd>0)return;if(S.talks){toast("No urgency in caretaker mode. Sign a coalition agreement first.");return}const f=fx();
  S.urg=f.urgLen;S.urgCd=f.urgCd;S.tu++;flash("urgency");opinion(-f.urgA);sound("bell");toast(`The House is in urgency. Triple processing for ${wait(f.urgLen)}.`);paint();
}
const wt=id=>MINISTERS.find(m=>m.id===id).n;
const rival=x=>{if(oppOn())S.opp=Math.min(95,Math.max(3,S.opp+x))};
const FIRST_BRIEF="School kids are visiting";
function brief(){ // the briefing on the desk: an ordinary one, the current scandal, or a minister in trouble
  if(S.brief==="scandal"){
    const {i,at}=S.scandal,X=SCANDALS[i],cost=3+2*at;
    return {t:X.n,p:X.s[at],o:[["Front up and end it",{a:-cost},null,()=>{if(at)S.weathered++;S.scandal=null;toast(X.n+" is over.");flash("ended")}],
      ["Ride it out",{note:law("calm")?"40% it blows over":at<3?"40% it blows over, or it grows":"40% it blows over, or it blows up"+(canLose()?": \u22121 confidence":"")},null,()=>{
        if(Math.random()<.4){if(at)S.weathered++;S.scandal=null;toast(X.n+" blew over.")}
        else if(law("calm"))toast(X.n+" is going nowhere. Neither are the reporters.");
        else if(at<3){S.scandal={i,at:at+1};rival(3);toast(X.n+" is growing.")}
        else{const c=trust(-1,"blown");S.scandal=null;opinion(-15);rival(12);remember("blown");flash("blown");sound("wrong");toast(X.n+` blew up. Approval down 15 points${c?`, and confidence down ${-c}`:""}.`)}}]]};
  }
  if(S.brief==="gaffe"){
    const id=S.gaffe;if(id==="guest")return guestBrief();
    return {t:"Trouble on breakfast radio",p:`Your ${wt(id)} ${GAFFES[id]}.`,o:[["Back them",{a:-5},null,()=>{}],
      ["Stand them down",{a:4,o:-3,note:"seat empties"},null,()=>vacate(id)]]};
  }
  if(S.brief==="ask")return {t:"Question time, 2:00pm",p:`${RIVAL} have three questions for you. ${S.relaxed?"Go in whenever you are ready.":"Go in before the bells stop, while your officials are still briefing you."}`,o:[["Go in, fully briefed",{note:`up to +6 approval, rivals −${-3*OPP.askRight*(law("wit")?2:1)}`},null,askMe],["Send a junior minister",{o:OPP.skip},null,()=>{remember("skip");clueSkip()}]]};
  if(S.brief==="sulk")return sulkBrief();
  if(S.brief==="talks")return {t:"Nobody has the numbers",p:dropped()<HUNG.drops?"You're running a caretaker government. The longer you hold out, the less your partners ask for, and the less voters like it.":"You're running a caretaker government. Your partners have made their final offer.",o:[["Go to the coalition talks",{note:"no reforms, urgency or Budget until you sign"},null,()=>{}]]};
  if(S.brief==="trail"){
    const X=trailTale();if(X)return meetBrief(X);
    const L=TRAIL[S.trail],cut=e=>{if(e.g)return {g:e.g.map(cut)};const x={...e};if(!oppOn())delete x.o;return x};
    return {t:L.t,p:L.p,o:L.o.map(([t,e])=>[t,cut(e),null,()=>{S.trail=null}])};
  }
  if(S.brief==="tale")return taleBrief();if(S.brief==="bill")return billBrief();if(S.brief==="favour")return favourBrief();
  if(S.brief==="clue")return clueBrief();
  if(S.brief==="invite")return inviteBrief();
  if(S.brief==="place"){
    const {i,k}=S.place,L=LOCAL[k],n=REGIONS[i].n;
    return {t:`${n}: ${L.t.replace(/^(A|The) /,x=>x.toLowerCase())}`,p:L.p.replace("{R}",n),o:L.o.map(([t,e])=>[t,{...bigger(e),place:n},null,()=>{cheer(i,e.m);if(e.m<0&&S.moods[i]<REG.grumpy){remember("grumpy");flash("grumpy",n)}}])};
  }
  const B=bigBriefs[S.brief]??={...BRIEFS[S.brief],o:BRIEFS[S.brief].o.map(([t,e,...x])=>[t,bigger(e),...x])};
  // the very first one: nobody has papers to spare yet, so being honest is free and the other answer pays half
  return early()&&!S.briefs&&B.t===FIRST_BRIEF?{...B,o:B.o.map(([t,e,...x])=>[t,{...e,f:e.f<0?0:e.f/2},...x])}:B;
}
// Briefings come about half as often as the list was written for, so each one counts for more
const OWN=["tale","clue","invite","bill","favour"]; // these are for you, so the Diary Secretary leaves them alone
const bigBriefs=[],bigger=e=>e.g?{...e,g:e.g.map(bigger)}:{...e,...e.f?{f:e.f*2}:{},...e.a?{a:Math.sign(e.a)*Math.round(Math.abs(e.a)*1.5)}:{}};
const laterBrief=()=>{S.nextBrief=S.camp>0?TERM.stop:GAP.brief+Math.random()*GAP.more},laterAsk=()=>{S.askT=0;S.nextAsk=GAP.ask+Math.random()*120};
function late(){ // the bells stopped and you were somewhere else
  const e=OPP.late;opinion(e.a);rival(e.o);S.brief=null;laterAsk();laterBrief();
  sound("wrong");toast(`2:00pm. You walked in unprepared: ${effect(e)}.`);strip(LATE[Math.floor(Math.random()*LATE.length)]);clueSkip();tray();paint();
}
const remember=g=>{if(oppOn())S.grudges=[...S.grudges.filter(x=>x!==g),g].slice(-3)};
function forget(id){if(!here(id))S.trip=S.trip.filter(v=>v.m!==id);remember("sacked");flash("sacked");const e={...S.exp};delete e[id];S.exp=e}
// The most a choice could take. A gamble has to be able to cover its worse side
const priceOf=e=>Math.max(0,...(e.g||[e]).map(x=>-secs(Math.min(0,x.f||0))));
function gamble(o){ // a 50/50 choice comes down on one side
  if(!o.g)return o;
  const win=Math.random()<.5,e=o.g[win?0:1];if(win)S.gwins++;toast(`${win?"It paid off":"It did not pay off"}: ${effect(e)}`);return e;
}
function answer(k){
  if(S.brief===null||!brief().o[k])return;
  if(S.brief==="talks"){if(!$("dlg").open)openTalks();return}
  if(S.brief==="bill"&&S.bill.at==="draft"&&k===0){pickBill();return}
  const short=priceOf(brief().o[k][1])-S.forms;if(short>0){toast(`You need ${fmt(Math.ceil(short))} more papers for that.`);return}
  if(typeof S.brief==="string"){
    const [,o,,act]=brief().o[k],e=gamble(o);if(e.f)earn(secs(e.f));opinion(e.a||0);rival(e.o||0);act(e);
    if(S.brief==="gaffe")S.gaffe=null;if(S.brief==="ask")laterAsk();S.brief=S.place=null;S.briefs++;S.tb++;laterBrief();tray();paint();return;
  }
  const [,o,next]=brief().o[k];
  // choices that cost you popularity can come back to bite
  if(oppOn()&&!S.scandal&&(o.a||0)<=-6&&Math.random()<.3){S.scandal={i:Math.floor(Math.random()*SCANDALS.length),at:0};sound("scandal");toast(`Someone has noticed: ${SCANDALS[S.scandal.i].n}`)}
  const e=gamble(o);
  earn(secs(e.f||0));opinion(e.a||0);
  S.seen=[...S.seen,S.brief].slice(-14);S.lastBrief=S.brief;S.brief=null;S.briefs++;S.tb++;
  S.follow=next?BRIEFS.findIndex(b=>b.id===next):null;
  laterBrief();tray();paint();
}
/* ---- question time ---- */
let round=null;
function askMe(){
  if($("dlg").open)return;
  const pool=QUESTIONS.map((_,i)=>i).filter(i=>!S.asked.includes(i)&&i!==CLUE_Q),pick=[];
  while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  if(clueAsked()){pick[0]=CLUE_Q;clueSeen()}
  S.asked=[...S.asked,...pick].slice(-30);round={pick,n:0,right:0,timer:0};sound("bell");askNext();
}
function askNext(){
  const deb=round.deb,Q=(deb?DEBATE:QUESTIONS)[round.pick[round.n]],secs=15;
  show(`<p class="kick">${deb?`Leaders' debate, round ${round.n+1} of 3. ${RIVAL} say:`:`Question ${round.n+1} of 3, from ${RIVAL}${S.pm?` to ${esc(S.pm)}`:""}`}</p><h2>${S.pm?Q.q.replace("the Prime Minister",()=>esc(S.pm)):Q.q}</h2>${S.relaxed?"":`<div class="clock"><i style="animation-duration:${secs}s"></i></div>`}
   ${Object.entries(deb?DEBATE_REPLIES:REPLIES).map(([k,t])=>`<button class="opt" data-x="${k}"><b>${t}</b></button>`).join("")}`,k=>reply(k),false,{out:false,sure:true});
  $("dlg").querySelector(".opt").focus();
  round.left=S.relaxed?0:secs*1000;round.at=0;askClock();
}
// The seconds for a reply only pass while the tab is on screen, as the bells before question time do, and the bar waits with them
function askClock(){
  if(!round?.left)return;clearTimeout(round.timer);
  const bar=$("dlg").querySelector(".clock i");if(bar)bar.style.animationPlayState=document.hidden?"paused":"";
  if(!document.hidden){round.at=Date.now();round.timer=setTimeout(()=>round&&reply(null),round.left)}
  else if(round.at){round.left=Math.max(1,round.left-(Date.now()-round.at));round.at=0}
}
document.addEventListener("visibilitychange",askClock);
function reply(k){
  clearTimeout(round.timer);round.left=0;
  const deb=round.deb,Q=(deb?DEBATE:QUESTIONS)[round.pick[round.n]],ok=k===Q.k,up=deb?3:2,down=deb?2:1,hit=deb?-6:OPP.askRight*(law("wit")?2:1),back=deb?5:OPP.askWrong;
  if(ok){round.right++;opinion(up);rival(hit)}else{opinion(-down);rival(back)}
  round.n++;const last=round.n===3,right=round.right;let prize="";
  if(last&&right===3&&deb)S.debates++;
  if(last&&right===3&&!deb){const f=Math.max(50,baseFps()*300);earn(f);S.aces++;flash("aces");prize=` Three from three earns ${fmt(f)} papers.`}
  sound(ok?"buy":"wrong");
  show(`<p class="kick">${ok?"That worked":k?"That did not land":"Out of time"}</p><h2>${ok?Q.r:k?`They wanted ${{a:"a straight answer",d:"a dodge",j:"a joke",f:"figures",v:"a vision",c:"charm"}[Q.k]}.`:deb?"The moderator moves on without you.":"The Speaker moves on without you."}</h2>
   <p>${last?`You got ${right} of 3. ${RIVAL} are on ${Math.round(S.opp)}%, and you are on ${Math.round(S.apv)}%.${prize}`:ok?`Approval up ${up}, and your rivals slip ${-hit}.`:`Approval down ${down}, and your rivals gain ${back}.`}</p>
   <button class="opt" data-x="next"><b>${last?deb?"Back to the campaign":"Back to work":deb?"Next round":"Next question"}</b></button>`,()=>{if(!last)askNext();else if(deb){round=null;if(canVote())callElection();else $("dlg").close()}else $("dlg").close()},false,{sure:true});
  $("dlg").querySelector(".opt").focus();
}
// Closing the box before the third answer, with Escape, costs what sending a junior minister does. Otherwise a hard question has a free way out
function walkOut(){const e={o:OPP.skip};rival(e.o);remember("skip");sound("wrong");toast(`You left question time early: ${effect(e)}.`);paint()}
function debate(){
  if(S.debated||!oppOn())return;
  S.debated=true;const pool=DEBATE.map((_,i)=>i),pick=[];while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  round={deb:true,pick,n:0,right:0,timer:0};sound("bell");save();askNext();
}
function campaign(dt){ // the Opposition, question time, scandals and ministers in trouble
  if(!oppOn())return;
  S.termT+=dt;
  const push=Math.min(OPP.maxPush,(S.terms-1)*OPP.perTerm+S.termT/60*OPP.perMinute),aim=Math.min(85,Math.max(5,OPP.rest+(55-S.apv)*OPP.pull+Math.max(0,S.apv-OPP.poppyAt)*OPP.poppy+push));
  S.opp+=(aim-S.opp)*(1-Math.exp(-OPP.speed*dt));
  if((S.nextMove-=dt*(S.camp>0?2:1))<=0){
    const [a,b]=OPP.launch,[c,d]=OPP.every;S.nextMove=c+Math.random()*(d-c);
    const old=S.grudges.length&&Math.random()<.6?S.grudges[0]:null;if(old)S.grudges=S.grudges.slice(1); // half the time they have something on you
    const up=Math.round(a+Math.random()*(b-a)+Math.max(0,lead())*OPP.comeback)+(old?3:0);rival(up);
    const line=lineOn()?newLine():null;strip(`${old?`${RIVAL} ${GRUDGES[old]}`:line||`${RIVAL} ${LAUNCHES[Math.floor(Math.random()*LAUNCHES.length)]}`}. Up ${up} points, for now.`);
  }
  if(lineOn()&&!S.line&&S.age>=TERM.first)strip(newLine()+"."); // he takes his first line once you're governing
  if(S.scandal){opinion(-.02*(S.scandal.at+1)*dt)}
  if(!round&&S.brief!=="ask")S.nextAsk-=dt; // once it runs out, question time is next into the in-tray
  // the clock waits while a box, a tip or the walkthrough is open, or the game is in the background
  if(S.brief==="ask"&&!S.relaxed&&!tip&&S.tut<0&&!$("dlg").open&&!document.hidden&&(S.askT-=Math.min(dt,1))<=0)late();
  if(S.cab.length&&!S.gaffe&&(S.nextGaffe-=dt)<=0){S.nextGaffe=480+Math.random()*300;S.gaffe=S.cab[Math.floor(Math.random()*S.cab.length)]}
}
function releaseBird(){
  if(document.querySelector(".bird"))return;
  const said=`A kererū has landed. ${TOUCH?"Tap it":S.keys?"Press K":"Use its button"} to catch it.`;
  const b=document.createElement("button"),gone=()=>{b.remove();if($("sr").textContent===said)$("sr").textContent=""};b.className="bird"; // cleared, so the next one is read out too
  b.setAttribute("aria-label","Catch the kererū");
  b.innerHTML=`<svg viewBox="0 0 96 74" aria-hidden="true"><path d="M4 48 30 36 34 48Z" fill="#23514B"/><ellipse cx="48" cy="42" rx="25" ry="16" fill="#2F6F66"/><path d="M34 48c8 14 30 13 37-4-10 5-26 6-37 4Z" fill="#fff"/><circle cx="72" cy="31" r="10" fill="#3D7A5F"/><circle cx="75" cy="29" r="2.6" fill="#C5283D"/><path d="m81 31 9 3-9 3Z" fill="#C5283D"/><path class="wing" d="M34 36C30 14 44 4 54 2c2 14 6 26 4 36Z" fill="#6A4A6E"/><path d="M80 40h15v11H80z" fill="#FBFCF9"/><path d="m80 40 7.5 6 7.5-6" fill="none" stroke="#8C4A33" stroke-width="1.5"/></svg>`;
  b.onclick=()=>{
    gone();S.birds++;S.tk++;sound("bird");
    if(Math.random()<.5){S.fever=fx().fever;if(S.birds%5===0)flash("bird");toast(`The kererū is full of fermented berries. Seven times the processing for ${Math.round(S.fever)} seconds.`)}
    else{const g=Math.max(50,baseFps()*300);earn(g);toast(`The kererū dropped a lost mailbag: ${fmt(g)} papers.`)}
    paint();
  };
  $(phone?"game":"scene").append(b);$("sr").textContent=said;sound("land");setTimeout(gone,15000);
}

function callElection(){
  if(S.camp>0){debate();return}
  const g=seatGain();if(g<1||!canCall())return;
  if(!canVote()){
    show(`<h2>Call an election?</h2><p>That starts a <b>${TERM.camp/60} minute campaign</b>. Then the polls open, and wait until you're ready.</p>
     <ul class="plain"><li>The House rises, so question time stops and briefings become campaign stops.</li><li>Announcements lift approval by ${PHASES.camp.fx.ann} more points.</li>${oppOn()?`<li>${RIVAL} launch policies twice as often. You can debate them once.</li>`:""}<li>Your floors keep working, so you may win more by polling day.</li>${budgetDue()?"<li><b>You haven't picked a Budget.</b> Once the campaign starts, it's too late for this term.</li>":""}${billLive()?`<li><b>${billOf().n} hasn't had its vote.</b> It's lost once the campaign starts.</li>`:""}</ul>
     <p style="margin-top:8px">On current numbers you would gain <b>${seatsOf(g)}</b>. You can't call it off.</p>
     <button class="opt" data-x="camp"><b>Start the campaign</b>Hoardings go up overnight. Half are vandalised by breakfast.</button>
     <button class="opt" data-x="no"><b>Keep governing</b>Rule out an early election, then refuse to rule it out.</button>`,x=>{$("dlg").close();if(x==="camp")startCampaign()},false,{sure:true});
    return;
  }
  show(`<h2>Go to the polls?</h2><p>On current numbers you gain <b>${seatsOf(g)}</b>. Your cabinet stays.${memoLine()?` ${memoLine()}`:""}</p>${dealTable(g)}${oppOn()?`<p style="margin-top:8px">${pollText()}</p>`:""}${willHang(g)?`<p style="margin-top:8px"><b>Expect a hung Parliament.</b> You'd be short of 61 seats, so you would start in caretaker mode and negotiate with a partner.</p>`:""}${S.ch?`<p style="margin-top:8px">Your challenge, “${CHALLENGES.find(c=>c.id===S.ch).n}”, needs ${seatsOf(dareNeeds())}. ${g>=dareNeeds()?"This would complete it.":"This would end it unfinished."}</p>`:""}${swept()?`<p style="margin-top:8px">Meeting all three goals earned one of those seats.</p>`:""}
   <button class="opt" data-x="go"><b>Open the polls</b>Bring your own pen. Someone always takes the pen.</button>${oppOn()&&!S.debated?`
   <button class="opt" data-x="debate"><b>Debate ${RIVAL} first</b>Three rounds, once a term. A good night moves the polls.</button>`:""}
   <button class="opt" data-x="no"><b>Not yet</b>One more lap of the mall.</button>`,x=>{
    if(x==="go")runElection();else if(x==="debate")debate();else $("dlg").close();
  },false,{sure:true});
}
function pollText(){
  const l=Math.round(lead()),x=pollX(lead()),p=Math.round(Math.abs(x-1)*100);
  return `You are on ${Math.round(S.apv)}% and ${RIVAL} are on ${Math.round(S.opp)}%. ${x>1?`A lead this big wins ${p}% more seats.`:x===1?"Your lead is big enough to win your full seats.":l>=0?`The race is close, which costs you ${p}% of your seats. A 20 point lead wins them all.`:`You are behind, which costs you ${p}% of your seats.`}${S.apv>OPP.poppyAt?" Tall poppy syndrome is setting in: above 75% approval, they gain on you.":""}`;
}
const daresOn=()=>S.done||S.dares||S.chDone.length>0; // after the ending. dares: this save had started one before that was the rule
const dareNeeds=()=>Math.max(5,Math.ceil(S.seats/10));
const clauseNeeds=()=>S.laws.length<FINISHED?CLAUSE_SEATS:HOUSE_SEATS+CLAUSE_STEP*S.laws.length; // seats for the next clause
const lawsDue=()=>S.seats<clauseNeeds()||S.conf<CONF.need||S.laws.length>=CLAUSES.length?0:1; // one at a time, however many seats you hold
// One of the first clauses, on trial from halfway. It's offered once, and only before the first is written
const trialDue=()=>!S.trial&&!S.laws.length&&!S.done&&S.seats>=TRIAL_SEATS&&S.seats<CLAUSE_SEATS&&S.tut<0&&!S.picks&&!S.pending&&!S.talks;
function pickTrial(){
  if(!trialDue()||$("dlg").open)return;const at=Date.now();
  show(`<h2 tabindex="-1">Put a clause on trial</h2><p>You're halfway to writing one, so the House will let you try a draft. It lasts until you write your first clause.</p><div class="buds">${DRAFTS.map(c=>`<button class="opt bud" data-x="${c.id}"><b>${c.n}</b><span class="joke">${c.t.q}</span><span class="gain"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="${ARROW.up}"/></svg><span>${c.t.d}</span></span><span class="full">Written in full: ${c.t.f}</span></button>`).join("")}</div><button class="opt later" data-x="no"><b>Decide later</b></button>`,x=>{
    if(x==="no")$("dlg").close();else if(Date.now()-at>300)putOnTrial(x); // so a double click on the way in can't choose for you
  });
  $("dlg").querySelector("h2").focus({preventScroll:true});
}
function putOnTrial(id){
  const c=DRAFTS.find(c=>c.id===id);if(!trialDue()||!c)return;
  S.trial=id;strip(c.t.h+".");sound("ribbon");save();$("dlg").close();paint();toast(`“${c.n}” is on trial. ${c.t.d}.`);
}
function newTerm(){return {budget:null,offer:null,lastBudget:budgetOf()?.id||null,forms:0,term:0,partner:null,urg:0,urgCd:S.urgCd,annCd:ANN.every,annN:1,cards:[],sulk:null,turn:null,plan:0,fever:0,brief:null,nextBrief:45,nextBird:60,
  memo:[],begun:0,promise:null,lastVow:S.promise,gsets:0,tb:0,tk:0,tu:0,tc:0,ta:0,tlow:100,follow:null,
  opp:OPP.start,termT:0,age:0,camp:null,trail:null,talks:null,deal:null,bill:null,give:null,line:null,nextMove:240,nextAsk:200,scandal:null,gaffe:null,nextGaffe:420,vacant:0,subs:[],guest:null,trip:[],place:null,debated:false}}
function convene(){
  if(!lawsDue())return;
  if(S.laws.length===FINISHED-1&&clueDue()){cluesFirst(convene);return}
  show(`<h2>Hold a constitutional convention?</h2><p>You will write <b>one clause</b>. In return you give up all ${fmt(S.seats)} seats, your cabinet and its experience, and everything in the building. You keep your honours, completed challenges, regional projects and every clause${confShown()?", and start with full confidence":""}.${onTrial()?" The draft you have on trial ends.":""}</p>
   <button class="opt" data-x="go"><b>Call the convention</b>Tea and scones are booked. The scones have a subcommittee.</button><button class="opt" data-x="no"><b>Not yet</b>Keep governing for now.</button>`,x=>{
    if(x==="go")runConvention();else $("dlg").close();
  },false,{sure:true});
}
function runConvention(){
  if(!lawsDue())return;
  S.ch=S.nextCh=null;taleBack();Object.assign(S,newTerm(),{own:DEPTS.map(()=>0),ups:[],hs:0,hr:0,urgCd:0,apv:55,seats:0,conf:CONF.max,cab:[],exp:{},picks:1,pending:false,goals:[]});
  sound("bell");lights();tray();save();paint();pickLaw();
}
function pickLaw(){
  const left=CLAUSES.filter(c=>!law(c.id));if(!S.picks||!left.length){S.picks=0;$("dlg").close();return}
  show(`<p class="kick">${S.picks} ${S.picks===1?"clause":"clauses"} to write. ${S.laws.length} of ${S.laws.length<FINISHED?FINISHED:CLAUSES.length} done.</p><h2>Add a clause</h2>${left.map(c=>`<button class="opt" data-x="${c.id}"><b>${c.n}</b>${c.d}${onTrial()===c?" You've had the draft. This is the whole thing.":""}</button>`).join("")}`,id=>{
    if(law(id))return;S.laws=[...S.laws,id];S.picks--;
    if(S.picks){save();pickLaw();$("dlg").scrollTop=0;return}
    const h=headStart(0);S.own=h.own;S.ups=h.ups;S.hs=h.hs;S.hr=h.hr;setGoals(!(S.gentle&&part()===3));lights();setTab("hire"); // a new player may not have had a promise yet, and the partner is enough for one term
    save();paint();
    if(!finish()&&!partCard())$("dlg").close();
  },true,{sure:true});
}
// Five clauses finish the game, and it ends once. Saves from when it took eight get their ending the next time they open
function finish(){if(S.p1||S.picks||!S.done&&S.laws.length<FINISHED)return false;S.done=true;save();paint();ending();return true}
// Whatever has to happen before play goes on: after opening a save, and after closing a box
function carryOn(){if(broken){if(!$("dlg").open)stopped();return}if(paused){if(!$("dlg").open)elsewhere();return}if(S.picks)pickLaw();else if(S.pending)coalition();else if(S.guest?.at==="ask")offerSeat();else if(!finish()&&!partCard()){fall();backNote()}}
/* ---- legacy page ---- */
const headlines=()=>LEGACY.filter(l=>l[0](S)).slice(0,5).map(l=>l[1](S));
function drawLegacy(){
  const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),F='"Overpass Variable",Overpass,sans-serif';
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},say=(t,x,y,size,wt,col,al="left")=>{g.font=`${wt} ${size}px ${F}`;g.fillStyle=col;g.textAlign=al;g.fillText(t,x,y)};
  const lines=(t,max,size,wt)=>{g.font=`${wt} ${size}px ${F}`;const o=[];let l="";for(const w of t.split(" ")){const n=l?l+" "+w:w;if(g.measureText(n).width>max&&l){o.push(l);l=w}else l=n}o.push(l);return o};
  const sky=g.createLinearGradient(0,0,0,560);sky.addColorStop(0,"#1C4A58");sky.addColorStop(.6,"#4A8088");sky.addColorStop(1,"#E8C79B");g.fillStyle=sky;g.fillRect(0,0,W,560);
  const hill=(p,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,560);p.forEach((y,i)=>g.lineTo(i*W/(p.length-1),y));g.lineTo(W,560);g.fill()};
  hill([430,370,420,350,410,360,425],"#527C78");hill([480,440,475,430,480,445,470],"#2C5B54");
  g.save();g.translate(614,137);g.scale(1.08,1.08); // the building on screen, with the floors you reached lit
  const shade=g.createLinearGradient(13,0,387,0);[[0,"rgba(16,41,43,.5)"],[.3,"rgba(255,255,255,.1)"],[.62,"rgba(16,41,43,0)"],[1,"rgba(16,41,43,.55)"]].forEach(a=>shade.addColorStop(...a));
  document.querySelectorAll("#hiveSvg .bld path,#hiveSvg .bld circle").forEach(e=>{
    const a=k=>e.getAttribute(k),f=+e.dataset.f,w=+e.dataset.w;if(f>9||a("clip-path")||/^b\d$/.test(e.parentNode.id))return;
    const p=new Path2D(a("d")||undefined);if(!a("d"))p.arc(+a("cx"),+a("cy"),+a("r"),0,7);
    const fill=e.matches(".win")?f<=S.best&&(w*7+f*3)%16<13?"#F5BE1E":"#2C4A55":e.matches(".lamp")?"#FFF3C9":a("fill")||(a("stroke")?"none":"#000");
    if(fill!=="none"){g.fillStyle=/^url/.test(fill)?shade:fill;g.globalAlpha=+a("opacity")||1;g.fill(p);g.globalAlpha=1}
    if(a("stroke")){g.strokeStyle=a("stroke");g.lineWidth=+a("stroke-width")||1;g.stroke(p)}
  });
  g.restore();
  if(S.pm){ // shrink the name until it fits beside the building
    let z=78,ls;const fits=()=>{ls=lines(S.pm,530,z,900);return ls.length<=2&&ls.every(l=>g.measureText(l).width<=530)};while(!fits()&&z>24)z-=2;
    say("The legacy of",60,120,34,600,"#FBFCF9");const gap=ls.length>1?z:0,top=ls.length>1?196-(78-z)*.5:228;ls.forEach((t,i)=>say(t,56,top+i*gap,z,900,"#FBFCF9"));
  }else{say("The legacy of a",60,120,34,600,"#FBFCF9");["government","of papers"].forEach((t,i)=>say(t,56,196+i*78,78,900,"#FBFCF9"))}
  say(`${S.terms} ${S.terms===1?"term":"terms"} in office${S.seats?`, ${S.seats} ${S.seats===1?"seat":"seats"}`:""}`,60,330,30,700,"#F5BE1E");
  box(0,560,W,H-560,"#FBFCF9");box(0,560,W,14,"#8C4A33");
  const foot=H-306;let y=640;headlines().every((t,i)=>{const sz=i?33:46,ls=lines(t,W-120,sz,i?700:900);if(y+(ls.length-1)*sz*1.16>foot-14)return false; // no room left for this one
    ls.forEach(l=>{say(l,60,y,sz,i?700:900,"#10292B");y+=sz*1.16});return y+=i?16:22});
  box(0,foot,W,H-foot,"#1E5A49");
  [["Papers processed",fmt(S.all)],["Clauses written",`${S.laws.length} of ${CLAUSES.length}`],["Honours",`${S.hon.length} of ${HONOURS.length}`],["Promises kept",fmt(S.kept)],["Scandals survived",fmt(S.weathered)],["Kererū caught",fmt(S.birds)]].forEach(([a,b],i)=>{const x=60+(i%3)*330,yy=foot+66+Math.floor(i/3)*92;say(b,x,yy,b.length>14?31:38,900,"#FBFCF9");say(a,x,yy+32,23,600,"#CFE3D8")});
  box(0,H-84,W,84,"#10292B");say(`Play Beehive at ${VISITS.site}/beehive`,60,H-31,30,800,"#F5BE1E");say("A work of satire",W-40,H-32,22,500,"#CFE3D8","right");
  return c;
}
// Shares the picture through the device's own share sheet. The game isn't told where it went, and counts nothing.
// Only the picture: an iPhone given words as well sent those and left the picture behind. So the game's address is drawn on it
const canShare=f=>{try{return !!f&&!!navigator.canShare?.({files:[f]})}catch{return false}};
const shareLegacy=file=>navigator.share({files:[file]})
  .catch(e=>{if(e.name!=="AbortError")toast("This browser wouldn't share it. You can save it as a picture instead.")}); // AbortError: they closed the sheet
async function legacy(next){ // next: in the last scene, where to go afterwards
  try{await Promise.all([500,700,900].map(w=>document.fonts.load(w+' 40px "Overpass Variable"',"Aaāū")))}catch{}
  const pic=drawLegacy(),url=pic.toDataURL("image/png"),blob=await new Promise(done=>pic.toBlob(done)),file=blob&&new File([blob],"beehive-legacy.png",{type:"image/png"}),can=canShare(file); // made ready now, because a browser only shares straight after a press
  show(`<h2>Your legacy${S.done?"":" so far"}</h2><img class="legacy" src="${url}" alt="${esc("Front page. "+headlines().join(". "))}">${can?'<button class="opt sign" data-x="share"><b>Share it</b></button>':""}<a class="opt save" href="${url}" download="beehive-legacy.png"><b>Save as a picture</b></a>${TOUCH&&!can?'<p style="margin-top:8px">If nothing happens, press and hold the picture to save it.</p>':""}<button class="opt" data-x="x"><b>${next?"Back to your desk":"Close"}</b></button>`,x=>{if(x==="share")shareLegacy(file);else if(next)next();else $("dlg").close()},!!next);if(next){$("dlg").scrollTop=0;const h=$("dlg").querySelector("h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
}
const esc=t=>t.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
// At 0 confidence there's a snap election. It waits for any other box, and only comes up while you're here
function fall(){
  if(!fallDue()||$("dlg").open||document.hidden||paused)return;
  const g=snapGain(),n=S.seats+g,go=S.cab.slice(whatIf({seats:n},slots)),line=t=>`<p style="margin-top:8px">${t}</p>`;sound("wrong");
  show(`<h2>The House has lost confidence in you</h2><p>The vote was close, until it was counted. There's an election, and it's today.</p>
   ${line(`With no campaign, you win half the seats you usually would. You also lose ${Math.round(CONF.hit*100)}% of the seats you hold. On current numbers you ${g?`${g<0?"lose":"gain"} <b>${seatsOf(Math.abs(g))}</b>`:"<b>hold what you have</b>"}. ${memoLine(true)}`)}${dealTable(g,true)}
   ${go.length?line(`Losing their seat too: your ${go.map(wt).join(" and your ")}.`):""}${willHang(g)?line("<b>Expect a hung Parliament.</b> You'd be short of 61 seats, so you would start in caretaker mode and negotiate with a partner."):""}${S.ch?line("Your challenge ends unfinished."):""}
   ${line(`The House can't do this again before term ${S.terms+1+CONF.spare}.`)}
   <button class="opt" data-x="go"><b>Go to the polls</b>Smile. There are cameras.</button>`,()=>runElection(true),true,{sure:true}); // it arrives by itself, perhaps while Enter is held on a floor
}
// A browser that runs short of room may clear what a site has stored, saved games included. Once there's an election's worth to lose, ask it not to.
// Firefox puts the question to the player, which is why this waits for an election, asks once a visit and stops after three. The others decide by themselves
const ASKED=KEY+"-kept";let askedNow=false;
function keepStorage(){
  if(askedNow||!navigator.storage?.persist)return;askedNow=true;
  let n=0;try{n=+localStorage.getItem(ASKED)||0}catch{}if(n>=3)return;
  navigator.storage.persisted().then(ok=>{if(ok)return;try{localStorage.setItem(ASKED,n+1)}catch{}return navigator.storage.persist()}).catch(()=>{});
}
function runElection(snap=false){
  if(snap&&!fallDue())return;
  const g=snap?snapGain():seatGain(),before=S.seats;if(g<1&&!snap)return;const why=madeBy(snap),lost=snap?Math.floor(seatGain(true)*CONF.half)-g:0;
  if(!snap&&promise()?.kept(S))S.kept++;
  const hung=willHang(g),how=snap?"fell":hung?"hung":!oppOn()?"election":lead()>=60?"landslide":lead()<0?"behind":"election";if(!snap&&oppOn()){if(lead()>=60)S.slides++;if(lead()<0)S.upsets++}
  const exp={...S.exp};S.cab.forEach(id=>exp[id]=Math.min(5,(exp[id]||0)+1));
  if(!snap&&S.ch&&g>=dareNeeds()){if(!S.chDone.includes(S.ch))S.chDone=[...S.chDone,S.ch];toast(`Challenge complete: ${CHALLENGES.find(c=>c.id===S.ch).n}. Everything is 10% faster for good.`)}
  S.ch=S.nextCh;S.nextCh=null;taleBack();
  Object.assign(S,newTerm(),headStart(before+g),{apv:55,seats:before+g,terms:S.terms+1,pending:!hung,exp,conf:snap?CONF.after:Math.min(CONF.max,S.conf+1),...snap?{fell:S.fell+1,fellT:S.terms+1}:{}});opinion(0);
  S.cab=S.cab.slice(0,slots()); // some ministers have lost their seats too
  if(hung){S.talks={t:0};S.brief="talks"}
  setGoals();
  lights();tray();save();keepStorage();paint();night(g,before,()=>{if(hung)hangs(g);else coalition(before);flash(how)},lost,why);
}
const outcome=g=>!g?"You won no new seats":g<0?`You lost ${seatsOf(-g)}`:`You won ${moreSeats(g)}`;
function hangs(g){
  show(`<h2>A hung Parliament</h2><p>${outcome(g).replace(/(\d.*)/,"<b>$1</b>")} and hold ${fmt(S.seats)} of 120. Nobody has 61, so nobody can govern yet.</p>
   <p style="margin-top:8px">You're the caretaker until you sign a deal. Floors work at ${PHASES.care.fx.all*100}%, with no reforms, urgency or Budget. Your first 100 days start when you sign.</p>
   <button class="opt" data-x="talk"><b>Start the coalition talks</b>Four partners, one round table, two kinds of biscuit.</button><button class="opt" data-x="wait"><b>Let them stew</b>They'll drop a demand each minute, and you'll lose ${HUNG.cost} approval each time.</button>`,x=>{
    if(x==="talk")openTalks();else{$("dlg").close();setTab("hire")}
  });
}
function coalition(before=S.seats){ // only asks who with. The result has had its own screen
  const maj=S.seats>=61,first=maj&&before<61;
  const opts=(maj?[ALONE]:[]).concat(PARTNERS);
  show(`<h2>Form a government${esc(withComma())}</h2>
   <p>${maj?`You hold ${fmt(S.seats)} seats, an outright majority. ${first?"Under this voting system that was not supposed to happen. ":""}Partners are now optional.`:`You hold ${fmt(S.seats)} of 120 seats. You need 61 to govern alone, so choose a partner for this term.`}</p>
   ${opts.map(p=>`<button class="opt" data-x="${p.id}"><b>${p.n}</b>${p.d}</button>`).join("")}`,id=>{
    S.partner=id;S.pending=false;askSeat();save();$("dlg").close();setTab("hire");paint();
  },true,{sure:true});
}
let must=false,sureAt=0;
// forced: the only way out is a choice. o.sure: a choice in this box can't be undone. It opens on its heading, not on a button, and a choice in its
// first 300 ms doesn't count, so a second Enter or a double click on the way in can't make it for you.
// A box's last button is its way out, and stays at the foot of the box while a long one scrolls behind it (.wayout in style.css). o.out:false when the last button is just another choice
const titled=()=>{const h=$("dlg").querySelector("h2");if(h){h.id=h.id||"dlgH";attr($("dlg"),"aria-labelledby",h.id)}else $("dlg").removeAttribute("aria-labelledby")}; // a screen reader calls a box by its own heading
function show(html,cb,forced=false,o={}){
  const d=$("dlg");hush();annOpen=false;briefBox="";boxEls=[];must=forced;sureAt=o.sure?Date.now():0;d.innerHTML=html;cls(d,"wide3",!!d.querySelector(".buds"));cls(d,"house",!!d.querySelector(".eve"));cls(d,"brief",!!o.brief);
  titled();
  if(!forced&&o.out!==false&&d.lastElementChild?.matches("button.opt"))d.lastElementChild.classList.add("wayout");
  d.onclick=e=>{const b=e.target.closest("[data-x]");if(b&&!(sureAt&&e.isTrusted&&Date.now()-sureAt<=300))cb(b.dataset.x)};
  if(!d.open){const on=document.activeElement;fromTray=$("tray").contains(on)||fromTray&&on===document.body;d.showModal();d.scrollTop=0}
  if(sureAt){const h=d.querySelector("h2");h.tabIndex=-1;h.focus({preventScroll:true})}
  keepStill();
}
// While a box or the welcome is open, the page behind it stays put, and is where you left it afterwards.
// iPhones scroll a page even when it's told not to, so swipes only count on something inside the box that can move that way. Two fingers can always zoom
let pinned=null,swipeY=0;
function keepStill(){
  const on=$("dlg").open||S.tut===0&&!$("coach").hidden;if(on===(pinned!==null))return;
  if(on)pinned=phone?0:scrollY; // see level()
  document.documentElement.classList.toggle("held",on);
  if(!on){const y=pinned;pinned=null;if(scrollY!==y)scrollTo({top:y,behavior:"instant"})}
}
{const d=$("dlg"),shut=d.close.bind(d);d.close=()=>{shut();keepStill()}} // at once, so whatever comes next can move the page
// Whatever takes the focus in a box comes clear of the way out pinned at its foot. A few goes, as browsers don't agree on how a larger text size is measured
$("dlg").addEventListener("focusin",e=>{
  const d=$("dlg"),out=d.querySelector(".wayout");if(!out||out.contains(e.target))return;
  for(let i=0;i<4;i++){const over=e.target.getBoundingClientRect().bottom+8-out.getBoundingClientRect().top;if(over<=0)break;d.scrollTop+=over}
});
document.addEventListener("touchstart",e=>{swipeY=e.touches[0].clientY},{passive:true});
document.addEventListener("touchmove",e=>{
  if(pinned===null&&!phone||e.touches.length>1||(window.visualViewport?.scale||1)>1.01||!e.cancelable)return;
  if(Math.abs(e.touches[0].clientY-swipeY)<6||e.target.matches?.("[type=range]"))return; // a finger that wobbles is still a tap
  const up=e.touches[0].clientY<swipeY,box=$("dlg").open?$("dlg"):pinned!==null?$("coach"):document.body;
  for(let el=e.target;el&&box.contains(el);el=el.parentElement){const room=el.scrollHeight-el.clientHeight;if(room>1&&/auto|scroll/.test(getComputedStyle(el).overflowY)&&(up?el.scrollTop<room-1:el.scrollTop>0))return}
  e.preventDefault();
},{passive:false});
$("dlg").addEventListener("cancel",e=>{if(must)e.preventDefault()});
addEventListener("keydown",e=>{if(must&&e.key==="Escape"&&$("dlg").open)e.preventDefault()},true); // browsers let a page refuse to close a box only once, then shut it anyway. Stopping the key means it never shuts, so it can't flicker
$("dlg").addEventListener("close",()=>{if(!$("dlg").open)hush();keepStill();if(round){clearTimeout(round.timer);if(!round.deb&&round.n<3)walkOut();round=null}{const f=afterBox;afterBox=null;if(f&&!$("dlg").open){f();if($("dlg").open)return}}/* an answer from the briefing's box. If it opened a box of its own, the rest waits for that one to shut */carryOn();if(fromTray&&!$("dlg").open){fromTray=false;const on=document.activeElement;if(byKeys&&(on===document.body||$("dlg").contains(on)))landTray()}});
const toasts=[],TOAST_MAX=6;let toasting=false;
function toast(t){if(S.tut>0&&!/saves/.test(t))return; // the tour card has the floor
  if(!toasts.includes(t)){toasts.push(t);if(toasts.length>TOAST_MAX)toasts.shift()} // messages queue instead of replacing each other. Only a few wait, newest kept, so what's on screen is never long out of date
  if(!toasting)nextToast()}
// Where a message sits. On the Beehive tab: under the headlines. On a phone's other tabs: at the foot of the page, because the buttons used most are at the top. It stands on whatever is lowest there, or on a tip.
// On a computer: under the paper counter and any boosts, so it covers neither those nor the news. The bar grows with a long headline, so paint() checks again
const boxes=(...e)=>e.filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());
function placeToast(){
  const n=$("toast"),low=phone&&!side&&tab!=="home";cls(n,"low",low);
  if(!low){css(n,"bottom","auto");css(n,"top",Math.round(Math.max(5,...(phone?boxes($("mh"),$("newsbar")):boxes($("count").closest(".tally"),$("boost"))).map(r=>r.bottom+6)))+"px");return}
  let y=Math.min(...(squat?boxes($("tabs")):boxes($("campN"),$("nx"),$("tabs"))).map(r=>r.top));for(const r of boxes($("coach")))if(r.bottom>y-40&&r.top>innerHeight/3)y=r.top;
  css(n,"top","auto");css(n,"bottom",Math.round(innerHeight-y+8)+"px");
}
// Each one stays for at least four seconds, and longer when there's more to read. Up to three that are waiting share a box, a line each, so a queue of six is through in about a quarter of a minute
const toastFor=t=>Math.max(t===FORM.vote?6000:4000,4000+(t.length-60)*50);
function nextToast(){
  if(eve){setTimeout(nextToast,500);return} // nobody would see them behind election night
  const n=$("toast"),now=toasts.splice(0,1);toasting=!!now.length;
  if(!toasting){n.classList.remove("show");n.removeAttribute("tabindex");return}
  while(toasts.length&&now.length<3&&now.join().length+toasts[0].length<=160)now.push(toasts.shift());
  if(now.length<2)n.textContent=now[0];else n.replaceChildren(...now.map(t=>{const p=document.createElement("p");p.textContent=t;return p}));
  n.tabIndex=0;onToast=false;placeToast();n.classList.add("show");
  setTimeout(toastDone,Math.max(...now.map(toastFor),toastFor(now.join(" "))));
}
function toastDone(){if(onToast||document.activeElement===$("toast"))setTimeout(toastDone,300);else nextToast()} // it also stays while the keyboard is on it, or a mouse has been moved onto it
/* ---- where the mouse is ---- */
// Messages and headlines wait while a mouse is on them. Browsers send a move for a mouse that hasn't gone anywhere, when the page changes under it, so only a new position counts. A mouse left lying there holds nothing up.
// Clicks go through a message to whatever is behind it, so the mouse has to be looked for, and one that's busy stamping there isn't reading
let onToast=false,clickedAt=-1e9,mouseAt=null;
addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse")return;const at=e.clientX+","+e.clientY,was=mouseAt;mouseAt=at;if(was===null||was===at)return;
  overNews=$("newsbar").contains(e.target);if(!toasting||performance.now()-clickedAt<1500)return;
  const r=$("toast").getBoundingClientRect();onToast=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
},{passive:true});
addEventListener("pointerdown",()=>{clickedAt=performance.now();onToast=false},true);

/* ============ drawing ============ */
// The building, measured from a photo taken on the forecourt. Each floor is a ring: y = its height at the front, a = half its width, s = how far it curves down at the sides.
// A ring stops END degrees either side of the front instead of running round the back, so every ledge finishes in a square corner
function drawHive(){
  const cx=200,ink="#10292B",stone="#C9C3B4",pale="#E2DDD0",shade="#7D7669",rad=Math.PI/180,END=66,wide=Math.sin(END*rad),dip=1-Math.cos(END*rad),f1=n=>+n.toFixed(1);
  const at=(r,t)=>[cx+r.a*Math.sin(t*rad)/wide,r.y+r.s*(1-Math.cos(t*rad))/dip],P=p=>f1(p[0])+" "+f1(p[1]);
  const mix=(p,q,k)=>({y:p.y+(q.y-p.y)*k,a:p.a+(q.a-p.a)*k,s:p.s+(q.s-p.s)*k}),shift=(r,down,out=0)=>({y:r.y+down,a:r.a+out,s:r.s});
  const arc=(r,t,over)=>`A${f1(r.a/wide)} ${f1(r.s/dip)} 0 0 ${over} ${P(at(r,t))}`;
  const band=(lo,hi,t0=-END,t1=END)=>`M${P(at(lo,t0))}L${P(at(hi,t0))}${arc(hi,t1,1)}L${P(at(lo,t1))}${arc(lo,t0,0)}Z`;
  const path=(d,fill,more="")=>`<path d="${d}" fill="${fill}"${more}/>`;
  const lines=(lo,hi,n,w,col,lim=END-1)=>{let d="";for(let i=0;i<=n;i++){const t=-lim+i*2*lim/n;d+=`M${P(at(lo,t))}L${P(at(hi,t))}`}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`};
  const wins=(f,lo,hi,gap,t0=.6-END,t1=END-.6,n=16,from=0)=>{let o="";const step=(t1-t0)/n;for(let w=0;w<n;w++)o+=`<path class="win" data-f="${f}" data-w="${from+w}" d="${band(lo,hi,t0+w*step+gap/2,t0+(w+1)*step-gap/2)}"/>`;return o};
  // square posts standing out from a wall: each one's face, over the side of it you can see, which is the one nearer the middle. out: how far they stand
  const posts=(lo,hi,n,w,out,face,side,t0=.8-END,t1=END-.8)=>{let front="",flank="";for(let i=0;i<=n;i++){
    const t=t0+i*(t1-t0)/n,p=at(lo,t),q=at(hi,t),h=w/2*(.45+.55*Math.cos(t*rad*1.15)),d=-Math.sin(t*rad*1.2)*out,e=d>0?h:-h;
    front+=`M${f1(p[0]-h)} ${f1(p[1])}L${f1(q[0]-h)} ${f1(q[1])}h${f1(2*h)}L${f1(p[0]+h)} ${f1(p[1])}Z`;
    if(Math.abs(d)>.3)flank+=`M${f1(p[0]+e)} ${f1(p[1])}L${f1(q[0]+e)} ${f1(q[1])}h${f1(d)}L${f1(p[0]+e+d)} ${f1(p[1])}Z`}
    return path(flank,side)+path(front,face)};
  let s=`<defs><linearGradient id="round"><stop offset="0" stop-color="${ink}" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".62" stop-color="${ink}" stop-opacity="0"/><stop offset="1" stop-color="${ink}" stop-opacity=".55"/></linearGradient></defs><g class="bld">`;
  const lit=[]; // everything the light falls across
  // flag, which droops with your approval
  s+=`<path d="M200 46V3" stroke="${pale}" stroke-width="2.4"/><g id="sock"><path d="M201 5h42v22h-42Z" fill="#1B2A6B"/><path d="M201 5h20v11h-20Z" fill="#24367F"/><path d="M201 5l20 11M221 5l-20 11" stroke="#fff" stroke-width="2.4"/><path d="M211 5v11M201 10.500h20" stroke="#fff" stroke-width="4"/><path d="M211 5v11M201 10.500h20" stroke="#C5283D" stroke-width="2"/>${[[232,9.5],[227.5,15],[237,14],[232,22.500]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.9" fill="#C5283D" stroke="#fff" stroke-width=".8"/>`).join("")}</g>`;
  // copper roof, which is level 10: a lid, then a drum with three boxes of louvres standing out from it
  const eave={y:97,a:135,s:25},top={y:59,a:112,s:18},lidLo={y:62,a:72,s:9},lidHi={y:42,a:66,s:8},rib="#55332A",rim="#8C5A48";
  s+=path(band(lidLo,lidHi),"#7A4C3C")+lines(lidLo,lidHi,44,.9,rib)+path(band(shift(lidHi,1.2),shift(lidHi,-1.8,-2)),rim);
  s+=path(band(eave,top),"#6B4336")+lines(eave,top,64,.8,rib)+path(band(shift(top,1),shift(top,-2,-1.5)),rim);
  const boxLo={...mix(eave,top,.12),a:138},boxHi={...shift(top,-3),a:136.5};let w=0;
  for(const [t0,t1,n] of [[-65,-34,5],[-14,13,6],[34,65,5]]){
    s+=path(band(boxLo,boxHi,t0,t1),"#241A1A")+wins(9,mix(boxLo,boxHi,.14),mix(boxLo,boxHi,.84),.5,t0,t1,n,w)+posts(shift(boxLo,1),shift(boxHi,-1.5),n*2,1.7,3,"#5A3A31","#3A2623",t0,t1);w+=n;lit.push(band(boxLo,boxHi,t0,t1))}
  lit.push(band(eave,top));
  // level 9, set back beneath the underside of the roof
  const nLo={y:121,a:118,s:25},nHi={y:103,a:122,s:25},under=shift(eave,1);
  s+=path(band(nLo,nHi),"#1B2F31")+wins(8,mix(nLo,nHi,.1),mix(nLo,nHi,.94),.5)+posts(nLo,nHi,16,3.8,1.5,pale,"#A79F90",.6-END,END-.6);
  s+=path(band(nHi,under),"#8D8577")+lines(nHi,under,16,1,"#6E675B",END-2)+path(band(shift(eave,2.6),shift(eave,-1.5)),"#4B2F27");
  // levels 4 to 8: each steps in from the one below, behind a square-edged ledge, with fins standing out from the glass
  const LIP=5,ys=[270,240,211,182,153,125],as=[190,173,162,152,141,125],ss=[15,20,23,25,26,26],ring=(i,up=0,out=0)=>({y:ys[i]-up,a:as[i]+out,s:ss[i]}),deep=i=>i<5?8:6; // the top ledge is slimmer, to clear level 9's windows
  const ledge=i=>{const lo=ring(i,0,LIP),hi=ring(i,deep(i),LIP);lit.push(band(lo,hi));return path(band(lo,hi),stone)+path(band(ring(i,deep(i)-2,LIP),hi),pale)};
  s+=ledge(0);
  for(let i=0;i<5;i++){
    const lo=ring(i,deep(i),-4),hi=ring(i+1,-3,-3),next=ring(i+1,0,LIP);
    s+=path(band(lo,hi),"#1D3436")+wins(3+i,mix(lo,hi,.03),mix(lo,hi,.97),.8)+posts(ring(i,deep(i)),ring(i+1,-3,1),48,2,3,stone,shade)+path(band(ring(i+1,-3),next),"#5F5C53"); // the last is the underside of the next ledge, in shade
    lit.push(band(ring(i,deep(i)),ring(i+1,-3,1)),band(ring(i+1,-3),next));s+=ledge(i+1);
  }
  s+=path(lit.join(""),"url(#round)");
  // levels 1 to 3: the tall glass hall, with the ends of the floor beams showing above it
  const gLo={y:371,a:176,s:3},gHi={y:276,a:176,s:15};
  s+=path(band(gLo,gHi),"#16292D");
  for(let i=0;i<3;i++)s+=wins(i,mix(gLo,gHi,i/3+.015),mix(gLo,gHi,(i+1)/3-.015),.6);
  s+=path(band(mix(gLo,gHi,.655),mix(gLo,gHi,.69)),"#7A2F2A")+posts(gLo,gHi,32,1.2,0,"#3C5355","")+path(band(ring(0,-6,-2),ring(0,0,LIP)),"#6B6558");
  {let d="";for(let i=0;i<=34;i++){const t=(i/17-1)*(END-1),p=at(ring(0,-.5,2),t),h=.8+1.3*Math.cos(t*rad*1.15);d+=`M${f1(p[0]-h)} ${f1(p[1])}h${f1(2*h)}v7.5h${f1(-2*h)}Z`}s+=path(d,stone)}
  // the columns are blades set end on, so the ones at the sides show their length, and the gap cut through them
  {let front="",flank="",gaps="";for(let i=0;i<=12;i++){const t=(i/6-1)*58.7,p=at({y:372,a:190,s:3},t),q=at(ring(0,-1),t),h=1.9+1.1*Math.cos(t*rad*1.2),d=-17*Math.sin(t*rad*1.27),x=q[0]+(d>0?h:-h),y=k=>f1(q[1]+(p[1]-q[1])*k);
    front+=`M${f1(p[0]-h)} ${f1(p[1])}L${f1(q[0]-h)} ${f1(q[1])}h${f1(2*h)}L${f1(p[0]+h)} ${f1(p[1])}Z`;
    if(Math.abs(d)>.6)flank+=`M${f1(x)} ${y(1)}V${y(0)}h${f1(d)}V${y(1)}Z`;
    if(Math.abs(d)>5)for(const [k0,k1] of [[.08,.26],[.32,.97]])gaps+=`M${f1(x+d*.1)} ${y(k0)}h${f1(d*.52)}V${y(k1)}h${f1(-d*.52)}Z`}
    s+=path(flank,"#A8A192")+path(gaps,"#22383B")+path(front,"#E6E1D5")}
  s+=path(band(gLo,{...ring(0,-1),a:gHi.a}),"url(#round)",' opacity=".6"');
  // terrace, wall and forecourt
  s+=`<path d="M-18 371Q200 366 418 371L404 380Q200 384 -4 380Z" fill="#8E8B80"/><path d="M-18 371Q200 366 418 371V374Q200 369 -18 374Z" fill="${pale}"/><path d="M-20 379H420V389H-20Z" fill="#B7B9B4"/><path d="M-20 379H420V381H-20Z" fill="#D8D9D3"/>`;
  s+=`<path d="M62 388V318M104 388V318M174 388V318M226 388V318M296 388V318M338 388V318" stroke="#F1EFE7" stroke-width="1.500"/>`;
  for(const x of [134,392])s+=`<path d="M${x} 389V306M${x-7} 309h14" stroke="#16292D" stroke-width="2.200"/><circle class="lamp" cx="${x-7}" cy="305" r="3.600"/><circle class="lamp" cx="${x+7}" cy="305" r="3.600"/>`;
  s+=`<path id="base" d="M-20 388H420V392H-20Z" fill="#6E7F6A"/>`;
  for(let i=0;i<4;i++){
    const y=392+i*21;s+=`<g id="b${i}"><path d="M20 ${y}H380V${y+21}H20Z" fill="#7F8A80"/><path d="M20 ${y+17}H380V${y+21}H20Z" fill="#A9AC9D"/>`;
    for(let w=0;w<16;w++)s+=`<path class="win" data-f="${10+i}" data-w="${w}" d="M${30+w*21.500} ${y+4}h16v9h-16Z"/>`;
    s+="</g>";
  }
  s+="</g>";
  $("hiveSvg").innerHTML=s;
  let h="";const R=["#B9563F","#E3DCCB","#7FA3A1","#D8A93A","#C9C3B4"];
  for(let i=0;i<34;i++){const x=(i*97)%790,y=160+((i*53)%60);h+=`<path d="M${x} ${y}v-7l6-5 6 5v7Z" fill="${R[i%5]}" opacity=".75"/>`}
  $("houses").innerHTML=h;
}
let wins=[],litNow=[];
function lights(){ // only touch floors whose number of lit windows has changed
  if(!wins.length){wins=DEPTS.map(()=>[]);document.querySelectorAll(".win").forEach(w=>wins[w.dataset.f].push([w,(w.dataset.w*7+w.dataset.f*3)%16]))}
  S.own.forEach((n,f)=>{const lit=Math.ceil(16*Math.min(1,n/50));if(litNow[f]===lit)return;litNow[f]=lit;for(const [w,k] of wins[f])cls(w,"on",k<lit)});
  let n=0;for(let i=0;i<4;i++)if(S.own[10+i]>0)n=i+1;if(n!==dug)ground();
}
let dug=-1;
// On a phone held upright, the in-tray stands on the two buttons, over the foot of the Beehive. Is there room for a whole briefing there, with enough of the building left to stamp?
// If not it's slim: one line, which opens the briefing in a box (openBrief). Under the buttons, where it used to go, its answers were below the edge of a small phone
// Sideways, the in-tray is under the two buttons, in the page beside the Beehive. A briefing too long for what's left there takes the place of the two buttons until it's answered (.over).
// Then only its words scroll, and the answers stay on the screen (style.css). The one exception is a briefing whose answers leave no room for its heading and a line of its words (.whole):
// until 1.7.2 all of that one scrolled. Now it's the one line too (lined), with the two buttons left where they are, and drawTray() decides
const PEEK=72,STAMPABLE=44,LINE=22; // and at larger text, the longest briefings stop short of the last STAMPABLE pixels and scroll. LINE: a line of a briefing's words, at normal text size
let slim=false,lined=false,drawing=false,drawnSlim=false,drawnFor="",answersHigh=0;const sideRoom=()=>side?[$("p-home").clientWidth,$("p-home").clientHeight,S.big].join():""; // sideways, what a briefing is measured against: when it changes, it's drawn and measured again // answersHigh: how high the answers were when the briefing was last placed: see paint()
function popTray(){
  const t=$("tray"),top=document.documentElement,h=e=>e.getBoundingClientRect(),was=top.classList.contains("over");let on=false,thin=false,over=false,whole=false,room=0,max=0,read=0;
  if(phone&&!side&&!squat){const s=h($("scene")),g=h(document.querySelector(".tally")),a=Math.max(58,h(document.querySelector(".acts")).height);if(!s.height)return;room=Math.floor(s.bottom-g.bottom-a-16);on=!document.body.classList.contains("welcome");thin=on&&room+$("campN").offsetHeight/* so it doesn't change for a campaign */-parseFloat(getComputedStyle(top).getPropertyValue("--tray"))<PEEK;if(on&&!thin)max=room-STAMPABLE}
  slim=thin;cls(top,"pop",on);cls(top,"slim",thin);
  if(side){
    const pane=$("p-home"),c=getComputedStyle(pane);room=pane.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom);if(pane.hidden||room<=0)return; // it can only be measured where it shows. setTab() asks again
    cls(top,"over",false);read=t.scrollTop;t.style.maxHeight="none";over=S.brief!==null&&h(document.querySelector(".desk")).height>room+1; // measured with all the room in the world
    if(over){max=Math.floor(room);pane.scrollTop=0;const r=h(t),a=t.querySelector(".choices"),hd=t.querySelector("h2");whole=!!a&&!!hd&&h(hd).bottom-r.top+LINE*[1,1.12,1.26][S.big]+h(a).height+r.bottom-h(a).bottom>max}
  }
  if(was&&!over)stampedAt=movedAt=performance.now(); // the two buttons are back, perhaps under a thumb that was answering
  cls(top,"over",over);cls(t,"whole",whole);t.style.maxHeight=max>0?max+"px":"";if(read)t.scrollTop=read; // measuring it lost the reader's place
  answersHigh=t.querySelector(".choices")?.offsetHeight||0;
  const at=on?"xMidYMax meet":"xMidYMid meet",v=$("hiveSvg");if(v.getAttribute("preserveAspectRatio")!==at)v.setAttribute("preserveAspectRatio",at); // it stands on the buttons, not in the middle of the sky
  if(whole&&!drawing)drawTray(true); // it fitted when it was drawn, and now it would have to scroll whole: the two buttons have grown, or an answer has. So it's the one line from here
}
function ground(){ // show dug-out basements, then line the lawn and hills up with the foot of the building
  popTray();if(slim!==drawnSlim||side&&sideRoom()!==drawnFor)drawTray(); // the text size or the window has changed what there's room for
  let n=0;for(let i=0;i<4;i++)if(S.own[10+i]>0)n=i+1;
  if(n!==dug){dug=n;for(let i=0;i<4;i++)$("b"+i).style.display=i<n?"":"none";$("hiveSvg").setAttribute("viewBox",`-22 0 444 ${392+n*21}`)}
  const sc=$("scene").getBoundingClientRect();if(!sc.height)return;const y=sc.bottom-$("base").getBoundingClientRect().bottom;
  document.querySelector(".lawn").style.height=y+28+"px";document.querySelector(".hills").style.bottom=y+10+"px";
}
function noReform(){ // an empty Reforms tab: why, and what brings the next one
  if(S.ups.length>=UPS.length)return ["Every reform has passed",`All ${UPS.length} are in place until the next election. Officials have asked what happens now.`];
  const t="No reforms on the table";if(!S.own.some(n=>n>=TIERS[0].at))return [t,"Hire 10 of any role to draft its first reform."];
  const cost=i=>costOf(i,nextTier(i)-S.own[i]),i=S.own.map((_,i)=>i).filter(i=>isOpen(i)&&nextTier(i)).sort((a,b)=>cost(a)-cost(b))[0];
  return [t,i===undefined?"The rest turn up as you process more papers.":`Level ${LV(i)}, ${DEPTS[i].n.toLowerCase()}, drafts its ${S.own[i]<TIERS[0].at?"first":"next"} reform at ${nextTier(i)} staff. You have ${S.own[i]?GROUPED.format(S.own[i]):"none yet"}.`];
}
function houseSvg(count,under){ // 120 seats, with a number in the middle and a few words below it
  const rows=[16,20,24,28,32],pts=[];
  rows.forEach((n,r)=>{for(let k=0;k<n;k++){const a=Math.PI*(1-k/(n-1)),R=88+r*28;pts.push([a,215+R*Math.cos(a),218-R*Math.sin(a)])}});
  pts.sort((a,b)=>b[0]-a[0]);
  return pts.map((p,i)=>`<circle class="seat" data-i="${i}" cx="${p[1].toFixed(1)}" cy="${p[2].toFixed(1)}" r="6"/>`).join("")+
   `<text x="215" y="192" text-anchor="middle" fill="#FBFCF9" font-size="38" font-weight="900" id="${count}"></text><text x="215" y="214" text-anchor="middle" fill="#CFE3D8" font-size="15" font-weight="600" id="${under}">61 to govern alone</text>`;
}
function drawChamber(){
  $("chamber").innerHTML=houseSvg("chN","chM");seatEls=[...$("chamber").querySelectorAll(".seat")];
}
const deptEls=[];
function buildLists(){
  DEPTS.forEach((D,i)=>{
    const b=document.createElement("button");b.className="dept";b.title=D.d+"\n\nShift-click hires 10. Ctrl-click hires as many as you can afford. Hold to keep hiring.";
    hold(b,()=>hire(i),170);b.onclick=e=>{if(!held||!e.detail)hire(i,e.shiftKey?10:e.ctrlKey||e.metaKey?"max":bulk)}; // a click from the keyboard never ends a hold
    b.innerHTML=`<span class="lv">${LV(i)}</span><span class="mid"><span class="nm"></span><span class="rt"></span><span class="togo" hidden><em></em><span><i></i></span></span><span class="ds"></span></span><span class="price"></span>`;
    $("depts").append(b);deptEls.push({b,nm:b.querySelector(".nm"),ds:b.querySelector(".ds"),rt:b.querySelector(".rt"),go:b.querySelector(".togo"),goT:b.querySelector(".togo em"),goB:b.querySelector(".togo i"),pr:b.querySelector(".price")});
  });
  const more=document.createElement("button");more.id="more";more.className="more";more.hidden=true;more.innerHTML='<i></i><span id="moreN"></span>';$("depts").append(more);
  more.onclick=()=>{const all=shownRows();glide(all[more.classList.contains("end")?0:all.length-1].b,more.classList.contains("end")?"start":"end")};
  $("depts").addEventListener("scroll",below,{passive:true});addEventListener("scroll",()=>{if(tab==="hire")below()},{passive:true});
  HONOURS.forEach(h=>{const d=document.createElement("div");d.className="hon";d.innerHTML=`<b>${h[0]}</b><span>${h[1]}</span>`;$("hons").append(d)});
}
function effect(e){
  if(e.g)return `50/50: ${effect(e.g[0])} or ${effect(e.g[1])}`;
  return [e.f?`${plus(secs(e.f))} papers`:"",e.a?`${e.a>0?"+":"\u2212"}${Math.abs(e.a)} approval`:"",e.o?`rivals ${e.o>0?"+":"\u2212"}${Math.abs(e.o)}`:"",e.m?`${e.place} ${e.m>0?"+":"\u2212"}${Math.abs(e.m)}`:"",e.v?`${e.v>0?"+":"\u2212"}${Math.round(Math.abs(e.v)*MARK.each*100)}% at the polls`:"",e.c?`${e.c>0?"+":"\u2212"}${Math.abs(e.c)} confidence`:"",e.note||""].filter(Boolean).join(", ");
}
/* ---- the keyboard's place ---- */
// Answering a briefing, passing a reform or appointing a minister takes away the button that was pressed. The keyboard's place went with it, and the next Tab began again at the top of the page.
// So a list that's about to be redrawn asks keepPlace() first, and calls what it gives back once the list is right again. You land on the same button if it still says the same thing, or on the next one after it, or on a heading when nothing is left.
// Only when it was done with a key or a screen reader, so a mouse or a finger never makes an outline appear
let byKeys=false,typed=false; // typed: a real keyboard has been used. The one on a phone's screen only ever types in a box
addEventListener("keydown",e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey)byKeys=true;if(!e.target.matches?.("input,textarea"))typed=true},true);addEventListener("pointerdown",()=>{byKeys=false},true);
addEventListener("click",e=>{if(e.isTrusted&&!e.detail)byKeys=true},true); // a press that counts no clicks came from a key or a screen reader
const landOn=el=>{if(!el?.getClientRects().length)return false;if(!el.matches("button"))el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:"nearest"});return true};
function keepPlace(box,key,heading){
  const on=document.activeElement;if(!byKeys||on===box||!box.contains(on))return ()=>{};
  const ids=[...box.querySelectorAll(`[data-${key}]`)].map(b=>b.dataset[key]),at=ids.indexOf(on.dataset[key]),was=on.classList.contains("in"); // in: a minister in cabinet
  return ()=>{
    const now=id=>box.querySelector(`[data-${key}="${id}"]:enabled`),same=now(ids[at]);
    landOn(same&&same.classList.contains("in")===was?same:at<0?null:[...ids.slice(at+1),...ids.slice(0,at).reverse()].map(now).find(b=>b&&!b.classList.contains("in")))||landOn(heading());
  };
}
const landTray=()=>landOn($("tray").querySelector("h2,p"))||landOn($("hive")); // an empty in-tray isn't drawn on a phone
let fromTray=false; // was the box on screen opened by a key pressed in the in-tray?
for(const id of ["tray","ups","cabs"])$(id).addEventListener("keydown",e=>{if(e.repeat&&e.key==="Enter")e.preventDefault()}); // holding Enter down mustn't press whatever comes next

let trayWas="",landedAt=0; // what the in-tray says, and since when
function tray(){
  const on=document.activeElement,inside=byKeys&&$("tray").contains(on),was=trayWas,k=on?.dataset?.k;drawTray();
  if(inside&&!(was&&was===trayWas&&landOn($("tray").querySelector(`[data-k="${k}"]`))))landTray(); // the same paper drawn again, or the next one
}
function drawTray(force){drawing=true;try{ // force: popTray() has found that all of it would have to scroll
  popTray();drawnSlim=slim;drawnFor=sideRoom();lined=false;const t=$("tray");t.classList.remove("line");t.classList.toggle("empty",S.brief===null);t.classList.toggle("note",!!S.scandal);
  if(S.brief===null){trayWas="";shutBrief();t.innerHTML="<p style='margin:0'>"+(S.scandal?`${SCANDALS[S.scandal.i].n} is in the news, and costing you approval.`:S.sulk?`${partner().n} aren't speaking to you. They'll get over it.`:"In-tray empty. Enjoy it while it lasts.")+"</p>";return}
  const B=brief();if(trayWas!==B.t+B.p){trayWas=B.t+B.p;landedAt=performance.now();t.scrollTop=0;shutBrief()}t.classList.toggle("hot",typeof S.brief==="string"&&S.brief!=="place"&&S.brief!=="ask"&&!OWN.includes(S.brief));
  const bell=S.brief==="ask"&&!S.relaxed?'<em class="bell"></em>':""; // counting down to question time
  const line=`<h2>${B.t}</h2><button class="slip">Open<span class="sr"> this briefing. </span>${bell}</button>`;
  t.innerHTML=slim?line:`<h2>${B.t}${bell}</h2><p>${B.p}</p><div class="choices">${B.o.map((o,k)=>`<button data-k="${k}"${B.o.length<2?' class="wide"':""}>${o[0]}<span></span></button>`).join("")}</div>`;
  if(side&&!slim&&!$("p-home").hidden){ // would all of it have to scroll? It's measured with the bells counting and every answer saying what you're short of, so the answer doesn't change as papers come and go
    if(force!==true){t.querySelector(".bell")?.append("30s to go");t.querySelectorAll(".choices span").forEach((n,k)=>{const e=B.o[k][1],cost=priceOf(e);n.textContent=effect(e)+(cost>0?`. You need ${fmt(Math.ceil(cost),true)} more`:"")});popTray()}
    if(force===true||t.classList.contains("whole")){lined=true;t.classList.add("line");t.innerHTML=line}}
  trayEls=[...t.querySelectorAll(".choices span")];trayFx();if(side)popTray(); // sideways, where it sits depends on how long it is, so it's placed once it's drawn
  }finally{drawing=false}
}
// The briefing in a box, for a phone whose in-tray is one line: the same words and the same answers. briefBox: which briefing it shows (as trayWas), or "" when it's shut
let briefBox="",boxEls=[],afterBox=null; // afterBox: the answer pressed in it, to count when it has shut
const shutBrief=()=>{if(briefBox&&briefBox!==trayWas&&$("dlg").open)$("dlg").close()}; // the briefing it was showing has gone, or another has taken its place
function openBrief(){
  if(S.brief===null||$("dlg").open)return;const B=brief();
  show(`<h2>${B.t}${S.brief==="ask"&&!S.relaxed?'<em class="bell"></em>':""}</h2><p>${B.p}</p><div class="pair">${B.o.map((o,k)=>`<button class="opt" data-x="${k}"><b>${o[0]}</b><span></span></button>`).join("")}</div><button class="opt later" data-x="later"><b>Decide later</b></button>`,x=>{
    const d=$("dlg"),k=+x,was=briefBox,o=was===trayWas&&S.brief!==null&&brief().o[k];if(!o){d.close();return} // "Decide later", or it has gone
    if(priceOf(o[1])>S.forms){answer(k);return} // it says what you're short of, and the box stays
    afterBox=()=>{if(S.brief!==null&&trayWas===was)answer(k)};d.close(); // it counts once the box has shut, as if pressed in the in-tray: some answers open a box of their own, and those do nothing while one is open
  },false,{sure:true,brief:true});
  briefBox=trayWas;boxEls=[...$("dlg").querySelectorAll(".opt:not(.later) span")];trayFx();
}
function trayFx(){if(S.brief==="ask")for(const bell of document.querySelectorAll(briefBox?"#tray .bell,#dlg .bell":"#tray .bell")){txt(bell,`${Math.ceil(S.askT)}s to go`);cls(bell,"soon",S.askT<=10)}
  if(S.brief!==null)for(const els of briefBox===trayWas?[trayEls,boxEls]:[trayEls])els.forEach((s,k)=>{
  const [name,e]=brief().o[k],short=priceOf(e)-S.forms,b=s.parentNode,label=b.firstChild.firstChild||b.firstChild;if(S.brief==="bill"&&label.data!==name)label.data=name;txt(s,effect(e)+(short>0?`. You need ${fmt(Math.ceil(short),true)} more`:""));
  cls(b,"off",short>0);if(b._off!==(short>0)){b._off=short>0;b.setAttribute("aria-disabled",b._off)}
})}
// What a reform improves: a floor, stamping or the whole building. The Reforms page is in that order, then by floor. Pass all still goes cheapest first
const UPS_FOR=["Make a floor faster","Make stamping count for more","Improve the whole building"],floorOf=u=>u.dept??u.helps,upsFor=u=>floorOf(u)!=null?0:u.m||u.p?1:2,upsOrder=u=>upsFor(u)*100+(floorOf(u)??0);
let upsAt=0,allGives="",cabAt=0,upsSig=null,cabSig=null,seatSig=null,seatEls=[],upEls=[],trayEls=[];
// These remember what they last wrote, so an unchanged value never touches the page
const txt=(n,t)=>{if(n._t===t)return;n._t=t;const c=n.firstChild;if(c&&c===n.lastChild&&c.nodeType===3)c.data=t;else n.textContent=t};
const cls=(n,c,on)=>{on=!!on;const k="_c"+c;if(n[k]!==on){n[k]=on;n.classList.toggle(c,on)}};
const hid=(n,v)=>{if(n.hidden!==v)n.hidden=v},dis=(n,v)=>{if(n.disabled!==v)n.disabled=v};
const css=(n,k,v)=>{if(n["_"+k]!==v){n["_"+k]=v;k[0]==="-"?n.style.setProperty(k,v):n.style[k]=v}};
const step200=x=>`scaleX(${Math.round(x*200)/200})`; // steps too small to see, but far fewer redraws
const ANN_BAR=$("announce").querySelector("i"),URG_BAR=$("urgency").querySelector("i");
const html=(n,t)=>{if(n._h!==t){n._h=t;n.innerHTML=t}};
// Rows get shorter until nine fill the screen. After that they keep their size and the list scrolls
let rowText=null,dense=false,narrow=false,mini=false,small=false,beside=false,fitSig="",rowsWere=0,showT,lastHire=0;
const NINE=9,calm=matchMedia("(prefers-reduced-motion:reduce)");
function rowSays(i,n){ // what you have, and what the button would add
  const el=deptEls[i];
  const each=deptEach(i),mine=each*S.own[i],slim=narrow||beside;el.n=S.own[i];el.k=n;el.gain=`+${rateFmt(each*n,true)} a second`;
  const o=S.own[i],k=TIERS.findIndex(T=>o<T.at),from=k>0?TIERS[k-1].at:0; // the step the people you have are working towards, which is also when the next reform turns up
  hid(el.go,!o||k<0);if(o&&k>=0){css(el.goB,"transform",`scaleX(${Math.max(.04,(o-from)/(TIERS[k].at-from)).toFixed(3)})`);txt(el.goT,`${small||beside?"":"Next: "}${DEPTS[i].grow[k]} at ${TIERS[k].at}`)}
  html(el.rt,S.own[i]?`<b>${mini?"Have":"You have"} ${GROUPED.format(S.own[i])}</b>${slim?`, ${rateFmt(mine,true).replace(" ","\u00a0")}/s`:`, making ${rateFmt(mine,dense)} a second`}`:`<b>You have none yet</b>${helped(i)?`, Treasury pays ${Math.round(helped(i)*100)}%`:""}`);
}
rowText=()=>DEPTS.forEach((_,i)=>{if(!deptEls[i].b.hidden&&isOpen(i))rowSays(i,buyN(i))});
function fit(n){
  const sig=[n,innerWidth,innerHeight,S.big,$("nx").hidden,$("bulk").hidden,$("depts").offsetWidth>0].join();
  if(sig!==fitSig){
    fitSig=sig;const box=$("depts"),pane=$("p-hire"),z=[1,1.12,1.26][S.big],at=box.scrollTop;
    narrow=box.offsetWidth<530;cls(pane,"slim",narrow);mini=box.offsetWidth<300;small=box.offsetWidth<360||!phone&&narrow;const mid=deptEls[0].rt.parentNode.clientWidth;cls(pane,"mini",mini); // by the width of the panel, so large text counts too
    cls(box,"dense",false);cls(box,"long",false);cls(box,"tiny",false);cls(box,"beside",beside=false);cls(box,"bare",side&&mid<140);
    deptEls.forEach(e=>e.n=null);if(rowText)rowText();
    cls(pane,"tight",false);css(box,"--max","none");
    const space=()=>pane.getBoundingClientRect().bottom-box.getBoundingClientRect().top-pane.scrollTop;
    dense=box.getBoundingClientRect().height>space()-10;
    if(dense&&phone){cls(box,"dense",true);cls(pane,"tight",true);css(box,"--rh",(side?48:72)+"px")} // the list scrolls, so every row can be a comfortable size
    else if(dense){
      if(mid>=315){cls(box,"beside",beside=true);deptEls.forEach(e=>e.n=null);rowText()}
      cls(box,"dense",true);cls(pane,"tight",true);const room=space()-6,all=room/n/z,long=n>NINE&&all<56;
      const tall=()=>css(box,"--rh",Math.max(38,Math.min(60,Math.floor((long?(room-34*z)/NINE/z:all)*10)/10))+"px");tall();
      // names that take two lines get their room from the rows that don't
      const nine=shownRows().slice(0,NINE),aim=long?room-34*z:room;
      const trim=()=>{for(let k=0;k<6;k++){const over=nine.at(-1).b.getBoundingClientRect().bottom-nine[0].b.getBoundingClientRect().top-aim,at=parseFloat(box.style.getPropertyValue("--rh"));if(over<=0||at<=34)return over<=0;css(box,"--rh",Math.max(34,at-Math.max(.5,over/n/z*(n>NINE?n/NINE:1)))+"px")}return false};
      if(!trim()){cls(box,"bare",true);tall();if(!trim()){cls(box,"tiny",true);trim()}}
      cls(box,"long",long);css(box,"--foot","0px");if(long){css(box,"--max",Math.floor(room/z)+"px");box.scrollTop=at}
    }
    css($("bulk"),"--gut",(!box.classList.contains("long")?0:box.offsetWidth-box.clientWidth+8)+"px"); // keep Hire all in line with the buttons when the list has a scrollbar
    below();
  }
  if(rowsWere&&n>rowsWere&&(n>NINE||phone)){clearTimeout(showT);showT=setTimeout(showNew,900)} // a new floor has turned up off the screen
  rowsWere=n;
}
const shownRows=()=>deptEls.filter(e=>!e.b.hidden);
function below(){ // how many floors are still to come further down
  const more=$("more");if(!$("depts").classList.contains("long")){hid(more,true);return}
  hid(more,false);const end=more.getBoundingClientRect().top+4,n=shownRows().filter(e=>e.b.getBoundingClientRect().bottom>end).length;
  cls(more,"end",!n);txt($("moreN"),n?`${n} more ${n===1?"floor":"floors"} below`:"Back to level 1");
}
let slid=0; // when a page last scrolled, or was sent somewhere: see remeasure()
const glide=(e,block)=>{slid=Date.now();e.scrollIntoView({block,behavior:calm.matches?"auto":"smooth"})};
function showNew(){ // wait for a pause in hiring, so a button never moves from under someone's finger
  if(tab!=="hire"||$("dlg").open||!phone&&!$("depts").classList.contains("long"))return;
  if(held||Date.now()-lastHire<900){showT=setTimeout(showNew,400);return}
  glide(shownRows().at(-1).b,phone?"nearest":"end");
}
const tabs=[...document.querySelectorAll("[data-tab]")],subs=[...document.querySelectorAll("[data-sub]")];
let dealFor=-1,rateWas=null,perWas=0,frame=0; // each floor's rate is refreshed once a second, or at once when you hire
function paint(){
  frame++;if(document.documentElement.classList.contains("hc")!==highC())looks(); // the device can change its mind, and a browser doesn't always say so to a page that keeps asking
  reveals();paintNext();if(toasting)placeToast();if(lateNews&&!onNews())breakIn(lateNews);if(why&&frame%10===0)paintWhy();
  hid($("whyF"),!S.own.some(n=>n)||S.tut>=0);hid($("whyA"),!shown("apv")||S.tut>=0);
  const fps=speed(),x=boostX();
  const have=fmt(S.forms),papers=papersOf(have);txt($("count"),have);txt($("countL"),papers+" to spend");txt($("bal"),`${have} ${papers}`);
  // approval drifts all the time, so this line waits for a second to pass or a change worth seeing
  const now=fps*x,per=clickVal();if(frame%10===1||!S.all||rateWas===null||Math.abs(now-rateWas)>rateWas*.005||Math.abs(per-perWas)>perWas*.005){rateWas=now;perWas=per;txt($("rate"),!S.all?(TOUCH?"Tap":"Click")+" the Beehive to stamp your first paper.":`${rateFmt(now)} per second. ${rateFmt(per)} per stamp.`)}
  const bs=[];if(S.fever>0)bs.push(`Kererū fever ×7, ${Math.ceil(S.fever)}s`);if(S.urg>0)bs.push(`Urgency ×3, ${Math.ceil(S.urg)}s`);
  if(S.plan>0)bs.push(`New strategy ×1.5, ${Math.ceil(S.plan)}s`);
  hid($("aim"),$("t-elect").hidden||S.terms<2&&!S.seats); // a count of seats means nothing before you've had an election
  if(!$("aim").hidden)txt($("aimT"),aimText());
  if(phone){
    const big=fmt(S.forms),r=rateFmt(rateWas||0),n=$("mhR");txt($("mhC"),big.length>13?fmt(S.forms,true):big);txt(n,rateWas?r.length>8?rateFmt(rateWas||0,true)+" a second":r+" papers a second":papers+" to spend");cls(n,"fast",bs.length); // yellow while something is speeding you up
    hid($("mhA"),!shown("apv"));txt($("mhV"),Math.round(S.apv)+"%");
    const ask=S.brief==="ask"&&!S.relaxed;hid($("homeN"),S.brief===null||tab==="home");txt($("homeS"),ask?Math.ceil(S.askT)+"s":"");cls($("homeN"),"secs",ask);
  }
  hid($("campN"),!phone||S.camp===null||S.tut>=0||!!S.talks);if(!$("campN").hidden)txt($("campN"),S.camp>0?`Campaign: polls open in ${clock(S.camp)}`:"It's polling day. Go when you're ready");
  hid($("boost"),!bs.length);txt($("boost"),bs.join(" and "));
  txt($("apv"),Math.round(S.apv)+"%");txt($("apvx"),`Processing at ${Math.round(apvX()*100)}%`);css($("apvbar"),"transform",`scaleX(${(S.apv/100).toFixed(2)})`);
  css($("sock"),"transform",`rotate(${Math.round((65-S.apv)*(S.apv>65?.17:1.1))}deg)`); // level at 65%. Above that it only lifts a little: no flag flies uphill
  const F=fx();
  const off=(e,no)=>{cls(e,"off",no);if(e.getAttribute("aria-disabled")!==String(!!no))e.setAttribute("aria-disabled",!!no)};
  cls($("announce"),"off",S.annN<1);txt($("announceT"),annReady());if(annOpen)paintAnn();
  css(ANN_BAR,"transform",step200(S.annCd/ANN.every));
  dis($("urgency"),S.urgCd>0||!!S.talks);
  txt($("urgencyT"),S.talks?"Not in caretaker mode":S.urgCd>0?`Ready in ${wait(S.urgCd)}`:`${phone&&S.big?"×3":"Triple"} for ${Math.round(F.urgLen/60)} min, −${r1(F.urgA)} approval`);
  css(URG_BAR,"transform",step200(S.urgCd/F.urgCd));
  trayFx();if(side&&($("tray").querySelector(".choices")?.offsetHeight||0)!==answersHigh)popTray(); // an answer's small print has changed, and taken or given back a line
  txt($("day"),oppOn()?`${RIVAL} are on ${Math.round(S.opp)}%. ${lead()>=0?"You lead":"You trail"} by ${Math.abs(Math.round(S.apv)-Math.round(S.opp))}.${lineNow()?` ${lineNow().n.replace("The Other Leader","Their leader")}.`:""}`:"");
  const cf=confShown();hid($("conf"),!cf);if(cf){$("conf").querySelectorAll("i").forEach((e,k)=>cls(e,"on",k<S.conf));txt($("confS"),` ${confOf(S.conf)}. `)}
  const on=oppOn();$("oppMark").hidden=!on;if(on)css($("oppMark"),"left",Math.round(S.opp)+"%");
  const seat=slots()>S.cab.length,due1=budgetDue();hid($("cabN"),!seat);hid($("budN"),!due1);hid($("govN"),!seat&&!due1);

  const ready=noReforms()?[]:mults().left.filter(u=>u.show(S)),able=canPass(ready),can=able.length;
  hid($("upsN"),!can);
  const rg=regOn();cls($("p-reg"),"shut",!rg);hid($("regK"),rg);if(!rg)txt($("regLock"),S.seats<REG.from?`The map opens when you hold ${REG.from} seats. You have ${fmt(S.seats)} so far, and every election adds more.`:`You have the seats. The map opens in term ${OPENS.reg}.`);
  if($("t-"+tab).hidden)setTab(mainOf(tab)===tab?"hire":mainOf(tab));
  const g=seatGain();hid($("electN"),!lawsDue()&&!trialDue()&&!(g>0&&S.camp===0)&&!(S.camp===null&&canCall()&&g>=(S.seats?Math.max(3,Math.ceil(S.seats*.2)):1)));paintTerm(); // only when it's worth going

  const met=S.goals.filter(g=>g.done).length;txt($("goalN"),`${met}/3`);
  if(tab==="goals"){
    txt($("goalT"),S.gsets?`Goals, set ${S.gsets+1}`:"Goals this term");
    txt($("goalP"),S.gsets?"You've earned the extra seat for this term. Each goal still pays 5 minutes of papers, and finishing the set lifts approval by 5.":"Each goal pays 10 minutes of papers. Finish all three for an extra seat at the next election, and three new goals."+(promise()?` Keep your promise and the next election wins ${VOW_UP*100}% more seats, at least one. Break it, or don't finish it, and voters take ${MARK.vow*MARK.each*100}% off. They used to forget.`:""));
    const vowRow=promise()&&!S.goals.some(g=>g.k==="vow"),VOW='<em class="tag">Promise</em> '; // still running after its set is finished, or made in an older version
    html($("goals"),(vowRow?`<div class="goal${promise().kept(S)?" got":""}"><p><span>${VOW}${promise().d.replace(/\.$/,"")}</span><b>${vowSays()}</b></p></div>`:"")+S.goals.map(g=>{const G=GOALS[g.k],at=Math.min(g.n,G.now(S,g)),vow=g.k==="vow";return `<div class="goal${g.done?" got":""}"><p><span>${vow?VOW:""}${G.t(g)}</span><b>${g.done?"Done":vow&&!promise().at?"Holding":g.k==="bill"&&billLive()?S.bill.at==="first"?"In committee":"Vote to come":g.n===1?"Not yet":`${GROUPED.format(at)} of ${GROUPED.format(g.n)}`}</b></p><div class="gbar"><i style="transform:scaleX(${g.done?1:(at/g.n).toFixed(2)})"></i></div></div>`}).join(""));
    html($("goalX"),(S.ch?`<h3>This term's challenge</h3><p>${CHALLENGES.find(c=>c.id===S.ch).n}. Win ${seatsOf(dareNeeds())} to complete it.</p>`:"")+(season?`<h3>${season.n}</h3><p>Until the season ends, ${season.d}.</p>`:""));
  }
  let rows=0;if(tab==="hire")DEPTS.forEach((D,i)=>{
    const el=deptEls[i],open=isOpen(i),vis=open||(i<2||S.own[i-2]>0);
    hid(el.b,!vis);if(!vis)return;rows++;
    cls(el.b,"locked",!open);
    if(!open){html(el.nm,i>9?"Locked basement":"Vacant floor");if(S.ch==="lean"&&i===5){txt(el.rt,"");txt(el.ds,"No consultants this term. That's the challenge.");html(el.pr,"Closed");dis(el.b,true);cls(el.b,"can",false);return}txt(el.rt,"");txt(el.ds,`Staff level ${LV(i-1)} first.`);html(el.pr,"Closed");dis(el.b,true);cls(el.b,"can",false);return}
    const n=buyN(i),c=costOf(i,n),ok=S.forms>=c;
    // left: what you have. Button: what you would get, and what it costs
    const nt=nextTier(i);html(el.nm,D.n+(nt&&!dense&&innerWidth>600&&S.own[i]?` <span>reform at ${nt}</span>`:""));txt(el.ds,D.d);
    if(el.n!==S.own[i]||el.k!==n||(frame+i)%10===0)rowSays(i,n);
    if(el.pr._h!=="row"){el.pr.innerHTML="<span></span><small></small>";el.pr._h="row";el.p=[...el.pr.children]}
    const says=`Hire ${GROUPED.format(n)} for ${fmt(c,true)}`;txt(el.p[0],says);txt(el.p[1],el.gain);cls(el.pr,"lots",says.length>20||el.gain.length>20);cls(el.pr,"most",says.length>23); // the longest prices need smaller letters on a small phone
    dis(el.b,!ok);cls(el.b,"can",ok);
  });
  if(rows){
    if(!$("bulk").hidden&&Date.now()>=allAt){allAt=Date.now()+500;allPlan=planAll()}
    html($("hireAll"),`Hire all${allPlan.n?` ${GROUPED.format(allPlan.n)}`:""}<small>${allPlan.n?`+${rateFmt(allPlan.gain,true)} a second`:"Not enough papers yet"}</small>`);cls($("hireAll"),"ready",allPlan.n);cls($("hireAll"),"lots",$("hireAll").lastChild.textContent.length>21);
    fit(rows);
  }
  if(tab==="ups"){
    ready.sort((a,b)=>upsOrder(a)-upsOrder(b));
    const none=ready.length?null:noReform(),sig=ready.map(u=>u.id).join()+(PHASES[phase()].off||"")+(none||"");
    let place;const shut=S.ch==="quo"?"quo":S.talks?"care":"";if((shut||sig)!==upsSig){place=keepPlace($("ups"),"u",()=>$("ups").querySelector("h2,h3"));upsSig=shut||sig;$("ups").innerHTML=shut==="care"?"<h2>No reforms in caretaker mode</h2><p>Sign a coalition agreement first. Your first 100 days start then.</p>":shut?"<h2>No reforms this term</h2><p>That's the challenge.</p>":ready.length?ready.map((u,k)=>`${k&&upsFor(u)===upsFor(ready[k-1])?"":`<h3 class="upg">${UPS_FOR[upsFor(u)]}</h3>`}<button class="up${upsFor(u)?"":" fl"}" data-u="${u.id}">${upsFor(u)?`<span><b>${u.n}</b>${u.d}</span>`:`<span class="lv">${LV(floorOf(u))}</span><span><b>${DEPTS[floorOf(u)].n}</b>${u.does}<i>${u.n}</i></span>`}<span class="price">Pass for ${fmt(upCost(u),true)}<small></small></span></button>`).join(""):`<h2>${none[0]}</h2><p>${none[1]}</p>`;upEls=[...$("ups").querySelectorAll(".up")];upsAt=0}
    if(Date.now()>=upsAt){upsAt=Date.now()+1000;upEls.forEach((b,k)=>txt(b.querySelector("small"),reformGives(ready[k])));allGives=can?result({ups:[...S.ups,...able.map(u=>u.id)]}):""}
    upEls.forEach((b,k)=>{const ok=upCost(ready[k])<=S.forms;b.disabled=!ok;b.classList.toggle("can",ok)});place?.();
    dis($("passAll"),!can);txt($("passAll"),can?`Pass ${can===1?"the 1 reform":`all ${can} reforms`} you can afford${allGives?`: ${allGives}`:""}`:"No affordable reforms yet");txt($("upsNote"),`${S.ups.length} of ${UPS.length} passed this term.${phase()==="first"?` ${PHASES.first.off*100}% off for ${clock(TERM.first-S.age)} more, as it's your first 100 days.`:""}`);
  }
  if(tab==="bud")paintBudget();
  if(tab==="cab"){
    const n=slots(),sig=n+"|"+S.guest?.m+S.guest?.at+"|"+S.cab+"|"+S.subs+"|"+S.vacant+"|"+JSON.stringify(S.exp)+"|"+S.trip.map(v=>v.m+v.i);
    txt($("cabTitle"),n?`Cabinet: ${S.cab.length} of ${n} ${n===1?"seat":"seats"} filled`:"No cabinet yet");
    const nx=SLOTS.find(x=>S.seats<x);html($("cabText"),(n?"Ministers stay on through elections. They get 10% better with each election they serve through, up to 50%. Standing one down costs 5 approval and their experience, and each seat can change hands once a term."+(replacing()?" <b>Whoever you appoint next stays until the election.</b>":""):"Win your first election to appoint a minister.")+(nx&&n?` The next cabinet seat opens at ${seatsOf(nx)} in the House.`:""));
    if(sig!==cabSig){const place=keepPlace($("cabs"),"m",()=>$("cabTitle"));cabSig=sig;const g=S.guest?.at!=="ask"&&guest();$("cabs").innerHTML=(g?`<div class="up in guest"><span><b>${g.n}</b>From ${partner().n}. Responsible for ${g.d}. <strong>${g.does}.</strong></span><span class="price">On loan<small>until the election</small></span></div>`:"")+MINISTERS.map(m=>{const on=S.cab.includes(m.id),stays=S.subs.includes(m.id);return `<button class="up${on?" in":S.cab.length<n?" can":""}" data-m="${m.id}" ${stays||!on&&S.cab.length>=n?"disabled":""}><span><b>${m.n}</b>${m.d}${on&&(m.fx||m.id==="auto")&&S.exp[m.id]?` <strong>${S.exp[m.id]*10}% better with experience.</strong>`:""}${here(m.id)?"":` <strong>Away in ${REGIONS[tripOf(m.id).i].n}.</strong>`}</span><span class="price">${stays?"Staying put":on?"Stand down":"Appoint"}<small>${stays?"until the election":on?"\u22125 approval":""}</small></span></button>`}).join("");cabAt=0;place()}
    if(Date.now()>=cabAt){cabAt=Date.now()+1000;$("cabs").querySelectorAll("button.up").forEach((b,k)=>{const m=MINISTERS[k];if(!S.cab.includes(m.id))txt(b.querySelector("small"),ministerGives(m))})}
  }
  if(tab==="elect"){
    txt($("elTitle"),`Term ${S.terms}`);txt($("chN"),fmt(S.seats,true));
    if(seatSig!==S.seats+"+"+g){seatSig=S.seats+"+"+g;seatEls.forEach((c,i)=>{c.classList.toggle("held",i<S.seats);c.classList.toggle("next",i>=S.seats&&i<S.seats+g)})}
    const over=S.seats-HOUSE_SEATS;
    txt($("elText"),(over>0?`Every seat is yours, plus ${fmt(over)} overhang ${over===1?"seat":"seats"} in the corridor. `:"")+(g?`An election today would win ${moreSeats(g)}.`:"You have not processed enough this term to win a seat."));
    const many=`${moreSeats(g)}`,duel=oppOn()&&!S.debated;
    dis($("callEl"),S.camp>0?!duel:g<1||!canCall());
    txt($("callEl"),S.camp>0?duel?`Debate ${RIVAL}`:`Polls open in ${clock(S.camp)}`:g<1?"Election not winnable yet":!canCall()?`You can call an election in ${clock(TERM.call-S.age)}`:canVote()?S.terms<TERM.from?`Call an election for ${many}`:`Open the polls for ${many}`:"Call an election");
    let nb=baseGain()+1;const cur=gainFrom(nb-1);while(gainFrom(nb)<=cur)nb++;const need=needFor(nb);
    txt($("elNext"),`The next seat needs ${fmt(need)} papers this term at current approval. You have processed ${fmt(S.term)}${fps>0&&need>S.term&&(need-S.term)/fps<172800?`, so about ${wait((need-S.term)/fps)} to go`:""}.`);
    hid($("elDeal"),g<1);if(g&&frame%10===1||g!==dealFor){dealFor=g;html($("elDeal"),g?dealTable(g):"")}
    $("polls").hidden=!oppOn();
    const due=lawsDue(),dr=onTrial(),off=trialDue();$("conBox").hidden=S.seats<TRIAL_SEATS&&!dr&&!S.laws.length;
    if(!$("conBox").hidden){
      txt($("conH"),S.done?`The constitution: ${S.laws.length} of ${CLAUSES.length} clauses`:`The constitution: ${S.laws.length} of ${FINISHED} clauses`);
      const wary=S.seats>=clauseNeeds()&&S.conf<CONF.need;
      txt($("conT"),S.laws.length>=CLAUSES.length?"Every clause is written. There is nothing left to add, and no room in the margins.":off?`At ${CLAUSE_SEATS} seats you can trade them all for a clause that changes the rules for good. You're halfway, so the House will let you put one on trial first.`:wary?"You have the seats. The House isn't sure about you. Win an election to get its confidence back.":(due?`Your ${fmt(S.seats)} seats will buy a clause that changes the rules for good. You write one at a time, and start again from no seats.`:`At ${clauseNeeds()} seats you can trade them all for a clause that changes the rules for good. ${S.done?`Each clause needs ${CLAUSE_STEP} more seats than the last.`:"Every clause costs the same."}`)+(S.done?"":` Write ${FINISHED} to finish it.`));
      dis($("conB"),!due&&!off);txt($("conB"),off?"Put a clause on trial":due?"Hold a constitutional convention":wary?"Needs full confidence":`Needs ${clauseNeeds()} seats`);$("conB").hidden=S.laws.length>=CLAUSES.length;
      html($("conL"),(dr?`<div class="hon try"><b>${dr.n}</b><span>${dr.t.d}. Written in full: ${dr.t.f}.</span></div>`:"")+S.laws.map(id=>{const c=CLAUSES.find(c=>c.id===id);return `<div class="hon"><b>${c.n}</b><span>${c.d}</span></div>`}).join(""));
    }
    $("dareBox").hidden=!daresOn();
    if(daresOn()){
      txt($("dareT"),`Take on a restriction for a whole term. Win ${fmt(dareNeeds())} or more seats at the end of it, and everything is 10% faster for good. ${S.chDone.length} of ${CHALLENGES.length} complete.`);
      html($("dares"),CHALLENGES.map(c=>{const st=S.ch===c.id?"On now":S.nextCh===c.id?"Next term":S.chDone.includes(c.id)?"Complete":"Choose";return `<button class="up${st==="Choose"?" can":st==="Next term"||st==="On now"?" in":""}" data-c="${c.id}" ${st==="On now"||st==="Complete"?"disabled":""}><span><b>${c.n}</b>${c.d}</span><span class="price">${st}</span></button>`}).join(""));
      hid($("dareQ"),!S.ch);
    }
    if(oppOn()){
      txt($("pollT"),pollText());css($("pollA"),"transform",`scaleX(${(S.apv/100).toFixed(2)})`);css($("pollB"),"transform",`scaleX(${(S.opp/100).toFixed(3)})`);txt($("pollAn"),Math.round(S.apv)+"%");txt($("pollBn"),Math.round(S.opp)+"%");
    }
    hid($("memoBox"),S.terms<2);const mem=memories();txt($("memoT"),mem.length?"It counts at your next election. Then they forget.":"Nothing yet. It won't last.");
    html($("memo"),mem.map(x=>`<li class="${x[3]?"up1":""}"><span><b>${x[0]}</b>${x[1]?`<small>${x[1]}</small>`:""}</span><strong>${x[2]}</strong></li>`).join(""));
    txt($("elSeat"),perSeat()+"%");txt($("elRule"),`After your first term, you can call one from ${TERM.call/60} minutes in, and a ${TERM.camp/60} minute campaign comes first.`);
    const p=partner();txt($("elPartner"),S.talks?"None yet. Coalition talks are under way.":walked()?`${p.n} walked out. You get nothing from them until the next election.`:p.n?`${p.n}. ${S.deal?p.dd:p.d}${S.deal?.length?` You agreed to: ${S.deal.map(i=>`${p.wants[i].n.replace(/^./,x=>x.toLowerCase())} (${p.wants[i].d.toLowerCase().replace(/\.$/,"")})`).join("; ")}.`:""}${S.give?.how==="gave"&&S.give.who===p.id?` This term they also got: ${favour().n.replace(/^./,x=>x.toLowerCase())} (${favour().d.toLowerCase().replace(/\.$/,"")}).`:""}`:"None this term. You can choose one after the next election.");
  }
  if(tab==="reg")paintRegions();
  if(tab==="hon"){txt($("honTitle"),`${S.hon.length} of ${HONOURS.length} honours`);[...$("hons").children].forEach((d,i)=>d.classList.toggle("no",!S.hon.includes(i)))}
  if(tab==="rec")paintRecord(F);
  if(tab==="set")paintSettings();
  if(frame%10===0||tab!==stopFor)scrollStop();
}
// Safari can't scroll a page from the keyboard unless something on it takes the focus. So when a page has nothing to press, such as Honours, the page itself does
let stopFor="";
function scrollStop(){
  stopFor=tab;const n=$("p-"+tab),press=[...n.querySelectorAll("button:enabled,input,summary,a[href]")].some(e=>e.getClientRects().length);
  if(!press)attr(n,"tabindex",0);else if(document.activeElement!==n)n.removeAttribute("tabindex");
}
/* ---- settings and record ---- */
function paintRecord(F){
  const put=(id,rows)=>html($(id),rows.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join("")),pc=x=>pctOf(x*100);
  txt($("legT"),`The front page${S.done?"":" so far"}, ready to save as a picture.`);
  put("recA",[["Papers, all time",fmt(S.all)],["Papers, this term",fmt(S.term)],["Stamped by hand",fmt(S.clicks)],["Staff",fmt(S.own.reduce((a,b)=>a+b,0))]]);
  put("recB",[["Briefings answered",S.briefs],["Promises kept",S.kept],["Term goals met",S.gdone],["Perfect question times",S.aces],["Challenges complete",S.chDone.length],["Clauses written",S.laws.length],["Regional projects",built()],["Ministerial visits",S.trips],["Breaking news incidents",S.incidents],["Kererū caught",S.birds]]);
  put("recC",[["From seats","+"+pc(seatX(S.seats)-1)],["From honours","+"+S.hon.length+"%"],["Hiring cost",pc(F.cost)],["Speed while away",`${pc(F.away)}, up to ${F.cap} hours`]]);
  const told=Object.keys(S.past).length;hid($("taleBox"),!taleOn()&&!told);txt($("taleT"),`Stories, ${told} of ${TALES.length}`);
  html($("taleL"),TALES.map(T=>{const last=taleLast(T),met=last||S.beat?.id===T.id||S.tales.some(x=>x.id===T.id);return `<div class="hon${last?"":" no"}"><b>${met?T.n:"???"}</b><span>${last||(met?"Not over yet.":"You haven't met this one.")}</span></div>`}).join(""));
}
const attr=(n,k,v)=>{v=String(v);if(n.getAttribute(k)!==v)n.setAttribute(k,v)};
// Until you touch the High contrast switch, it goes along with the device: if that asks for more contrast, you get it
const MORE=matchMedia("(prefers-contrast:more)"),highC=()=>S.contrast||!S.hcSet&&MORE.matches;
const SWITCHES={ // what each one says when it's on and off
  hcB:[highC,"Bolder colours","Usual colours"],relB:[()=>!S.relaxed,"Answers are timed","Take your time"],
  skyB:[()=>S.sky,"Rain, wind and dark","Always fine"],papB:[()=>S.paper,"Paper everywhere","A tidy office"],
  barB:[()=>S.bar,"Shows what you're working towards","You know what to do"],
  nitB:[()=>!S.quick,"Every region, one by one","Straight to the result"],
  kbdB:[()=>S.keys,"One key does one thing","Letters do nothing"]};
function savedText(){ // how long ago the browser last kept the game
  if(!canSave)return damaged&&!rescued?"A damaged save is still here, and this game won't be saved over it. Load the page again to save the damaged one as a file.":"This browser is blocking it. Save a copy to keep your game.";
  const s=Math.max(0,Math.round((Date.now()-savedAt)/1000)),m=Math.floor(s/60);
  return `Saved ${s<5?"just now":m?`${m} ${m===1?"minute":"minutes"} ago`:`${s} seconds ago`}, in ${APPLE==="safari"?"Safari. It can delete this if you're away for a week":"this browser"}.`;
}
function paintSettings(){
  const u=formUrl(),v=Math.round(S.vol*100);attr($("formB"),"href",u);
  if(document.activeElement!==$("pmSet")&&$("pmSet").value!==S.pm)$("pmSet").value=S.pm;
  if(+$("vol").value!==v)$("vol").value=v;css($("vol"),"--v",v+"%");attr($("vol"),"aria-valuetext",v?v+"%":"Off");attr($("spk"),"aria-checked",v>0);
  hid($("homeB"),APPLE!=="safari");cls($("keep"),"bad",!canSave);txt($("keepT"),canSave?"Your game is saved":"Your game isn't being saved");txt($("keepS"),savedText());
  hid($("lastB"),!lastGame);if(lastGame)txt($("lastS"),`${gameIs(lastGame.g)}. Put away ${ago(lastGame.at)}, when ${WHY[lastGame.why]}.`);
  [...$("bigB").children].forEach((b,i)=>attr(b,"aria-pressed",S.big===i));[...$("numB").children].forEach((b,i)=>attr(b,"aria-pressed",(S.num==="sci")===!!i));
  hid($("kbdB"),TOUCH&&!typed&&S.keys); // no use on a phone, until it turns out to have a keyboard
  for(const id in SWITCHES){const [on,yes,no]=SWITCHES[id],o=on();attr($(id),"aria-checked",o);txt($(id).querySelector("small span"),o?"On. ":"Off. ");txt($(id+"D"),o?yes:no)}
}
// Two of the tabs hold several sections. `tab` is always the section on screen
const GROUPS={gov:["cab","bud","reg"],prog:["goals","hon","rec"]},PANES=["home","hire","ups","cab","bud","reg","elect","goals","hon","rec","set"],lastSub={};
const mainOf=t=>Object.keys(GROUPS).find(g=>GROUPS[g].includes(t))||t;
const way=t=>{const g=mainOf(t);return g===t||mainOf(tab)===g?$("t-"+t):$("t-"+g)}; // the button to press next to get there
const subsOf=g=>GROUPS[g].filter(t=>!$("t-"+t).hidden);
function setTab(t){
  if(t==="home"&&!phone)return; // a computer shows the Beehive all the time
  if(GROUPS[t]){const on=subsOf(t);t=on.find(x=>$(x+"N")?.matches(".dot:not([hidden])"))||(on.includes(lastSub[t])?lastSub[t]:on[0])||"hire"} // go where something is waiting, or back to where you were
  if(squat&&t!==tab)$("game").scrollTop=0; // here the pages share one scroll
  tab=t;const g=mainOf(t);if(g!==t)lastSub[g]=t;
  tabs.forEach(b=>{const on=b.dataset.tab===g;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
  subs.forEach(b=>{const on=b.dataset.sub===t;b.classList.toggle("away",mainOf(b.dataset.sub)!==g);b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
  if(g!==t)attr($("subs"),"aria-label",g==="gov"?"Government":"Progress");$("subs").hidden=g===t;$("game").classList.toggle("at-home",t==="home");PANES.forEach(k=>$("p-"+k).hidden=k!==t);if(t==="home")popTray();if(t==="set")save();paint(); // so what Settings says about saving is true
}
function setBulk(n){bulk=n;document.querySelectorAll("#bulk [data-n]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.n===String(n)));paint()}
function paintTerm(){ // where you are in the term
  const on=S.terms>=TERM.from&&S.tut<0;hid($("term"),!on);if(!on)return;
  const ph=phase(),at=Math.max(0,["first","gov","camp","poll"].indexOf(ph)),fill=[S.age/TERM.first,(S.age-TERM.first)/(TERM.call-TERM.first),S.camp===null?0:1-S.camp/TERM.camp];
  const left=ph==="care"?dropped()<HUNG.drops?clock(HUNG.every-S.talks.t%HUNG.every):"":ph==="first"?clock(TERM.first-S.age):ph==="camp"?clock(S.camp):ph==="gov"&&!canCall()?clock(TERM.call-S.age):"";
  [...$("term").children].forEach((e,i)=>{
    const p=PHASES[[ph==="care"?"care":"first","gov",at===3?"poll":"camp"][i]],now=i===Math.min(at,2);cls(e,"now",now);if(now)attr(e,"aria-current","step");else e.removeAttribute("aria-current");
    css(e.firstElementChild,"transform",`scaleX(${i<Math.min(at,2)?1:i>at?0:Math.min(1,Math.max(0,fill[i])).toFixed(2)})`);
    txt(e.lastElementChild,(phone||S.big?p.s:p.n)+(now&&left?` ${left}`:""));
  });
}
const printed=[]; // topical headlines come from short lists, so rest each one for a while
let lastNews="",flashT=0;
const lately=[]; // don't repeat recent incidents
function breaking(){ // an incident nobody planned, with a small effect
  const pool=BREAKING.filter(b=>!lately.includes(b)&&(oppOn()||!b.e.o)),b=pool[Math.floor(Math.random()*pool.length)];
  lately.push(b);if(lately.length>18)lately.shift();
  const e=bigger(b.e);earn(secs(e.f||0));opinion(e.a||0);rival(e.o||0);S.incidents++;
  strip(`${b.t}. ${effect(e).replace(/^./,x=>x.toUpperCase())}.`);
}
function flash(k,R=""){const l=FLASH[k];strip(l[Math.floor(Math.random()*l.length)].replace("{R}",R)+".")} // news of something you did
function strip(t){
  if(S.tut>=0||document.hidden)return;
  $("sr").textContent="Breaking news: "+t;if(onNews())lateNews=t;else breakIn(t);
}
function breakIn(t){lateNews=null;$("newsbar").classList.add("breaking");txt($("newsTag"),"Breaking");flashT=Date.now()+Math.max(13000,headline(t,12500)+500)}
// A phone's strip holds three or four lines, and a small one on its side hasn't the width for much on each. A headline with more lines than that is shown a few whole lines at a time, and turns over until the next one comes: no line is ever cut in half.
// All its words stay in the page, for a screen reader and for whoever looks it up, and style.css does the hiding. headline() says how long it needs to be read through once
const PAGE=4000;let turns=null; // turns: how many lines are on each page (per), how high a line is (px), which page is showing (i), when it turns (at) and when the next one fades in (swap)
function headline(t,time=10500){const n=$("news");n.textContent=t;n.style.opacity=1;return layNews(time)}
function layNews(time=10500){
  const n=$("news"),bar=$("newsbar"),high=e=>e.getBoundingClientRect().height;turns=null;n.style.removeProperty("--gone");n.style.removeProperty("--show");bar.classList.remove("turns");
  const hold=phone&&!squat?+getComputedStyle(n).getPropertyValue("--lines"):0;if(!hold||!n.firstChild)return 0;
  const g=document.createRange();g.selectNodeContents(n);let lines=0,last=-1e9;for(const r of [...g.getClientRects()].filter(r=>r.width).sort((a,b)=>a.top-b.top))if(r.top-last>r.height/2){lines++;last=r.top} // a letter the font hasn't got sits a pixel or two off its line, and isn't a line of its own
  const all=high(n);if(lines<2||!all)return 0;
  // every line is measured, not worked out from the style sheet: browsers don't agree on how high a line of 14.95 pixels is, nor on how a larger text size is measured
  const line=all/lines,s=getComputedStyle(bar),room=high(bar)-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom),fit=Math.max(1,Math.min(hold,Math.floor((room+1)/line))),pages=Math.ceil(lines/fit);if(pages<2)return 0;
  bar.classList.add("turns");n.style.setProperty("--show","10px");const px=line*10/high(n),per=Array.from({length:pages},(_,i)=>Math.floor(lines/pages)+(i<lines%pages)),ms=Math.max(PAGE,time/pages); // px: a line, in the pixels the style sheet counts in
  turns={per,px,i:0,ms,at:Date.now()+ms,swap:0};showPage();return pages*ms;
}
function showPage(){const t=turns,n=$("news");n.style.setProperty("--gone",t.per.slice(0,t.i).reduce((a,x)=>a+x,0)*t.px+"px");n.style.setProperty("--show",t.per[t.i]*t.px+"px")}
function turnNews(){
  const t=turns,now=Date.now(),n=$("news");if(!t)return;
  if(t.swap){if(now<t.swap)return;t.swap=0;t.i=(t.i+1)%t.per.length;showPage();n.style.opacity=1;t.at=now+t.ms}
  else if(now>=t.at){n.style.opacity=0;t.swap=now+350}
}
// A headline stays while the keyboard is on it, or a mouse has been moved onto it, so there's time to read it. Breaking news that turns up meanwhile waits, and is next
let lateNews=null,overNews=false; // see "where the mouse is"
const onNews=()=>overNews&&$("newsbar").matches(":hover")||$("newsbar").matches(":focus-visible");
let firstNews=false;
// This week's headlines, inspired by the real news. They're in a file beside the game, so they can change without a release. Without it, players get the usual news.
// Each one starts on the Monday in `since`, and stops after PRESS.days if nobody has taken it out by then. The file's `rested` list is never read here
let week=[];
const thisWeek=()=>week.filter(w=>{const age=Date.now()-new Date(w.since+"T00:00");return age>=0&&age<PRESS.days*864e5}).map(w=>w.t);
async function readWeek(){
  if(document.hidden||!location.protocol.startsWith("http"))return; // a copy opened from a folder has no file to read
  try{const r=await fetch((BETA?"../":"")+PRESS.file,{cache:"no-cache",credentials:"omit"});if(!r.ok)return;const {on}=await r.json();
    week=on.filter(w=>typeof w?.t==="string"&&w.t.length<=PRESS.long&&typeof w.since==="string").slice(0,PRESS.max)}catch{}
}
function news(){
  if(Date.now()<flashT||onNews())return;$("newsbar").classList.remove("breaking");txt($("newsTag"),"News");
  const pool=(Math.random()<.5?QUOTES:NEWS).filter(n=>n[0](S)).flatMap((n,i)=>n[1]).filter(x=>x!==lastNews),early=S.all<100?NEWS[0][1].filter(x=>x!==lastNews):pool;
  const now=S.all<100||S.tut>=0||Math.random()<.5?[]:[...thisWeek(),...TOPICAL.filter(n=>n[0](S)).flatMap(n=>n[1])].filter(x=>!printed.includes(x)),list=now.length?now:early;
  lastNews=list[Math.floor(Math.random()*list.length)];if(now.length){printed.push(lastNews);if(printed.length>12)printed.shift()}
  if(firstNews&&S.tut<0){firstNews=false;lastNews=FIRST_NEWS}
  const n=$("news");turns=null;n.style.opacity=0;setTimeout(()=>{if(Date.now()<flashT)return;const long=headline(lastNews.replace("{PM}",()=>pmOr("Prime Minister")));if(long>10500)flashT=Date.now()+long},350); // one with three pages or more stays until it's been read through
}

/* ============ help for new players ============ */
const early=()=>(S.guide===1||S.guide===3)&&S.terms===1,guided=()=>S.bar;
// Hire all and Pass all arrive with the first election win. Nobody who had them loses them: not a game begun before that was the rule, nor someone who says they know how to play
const earned=()=>S.guide!==3||S.terms>1;
// In a new player's first term, each part of the screen turns up when it starts to matter
const SHOW={
  ups:()=>S.tut<0||S.tut>=3||S.ups.length>0,apv:()=>S.tips.includes("apv")||tip?.id==="apv"||S.ta>0,desk:()=>S.tips.includes("apv")||S.ta>0||S.briefs>0,
  bulk:()=>S.own[0]>=10,goals:()=>S.own[2]>0,day:()=>S.own[2]>0,urg:()=>SHOW.desk(),hon:()=>S.own[1]>0,elect:()=>S.own[3]>0||seatGain()>0
};
const shown=k=>!early()||SHOW[k]();
let booted=false;
const reveal=(el,k)=>unveil(el,shown(k));
function unveil(el,on){if(el.hidden===on){el.hidden=!on;el.classList.toggle("new",on&&booted)}}
function reveals(){
  reveal($("t-ups"),"ups");reveal($("t-elect"),"elect");reveal($("t-hon"),"hon");reveal($("t-rec"),"hon");
  reveal($("bulk"),"bulk");reveal($("t-goals"),"goals");reveal($("announce"),"desk");reveal($("tray"),"desk");reveal($("urgency"),"urg");
  for(const t of ["t-cab","t-reg"])unveil($(t),S.terms>1||S.seats>0); // there's no government to look at until you've won an election, even if you skipped the walkthrough. A new constitution takes your seats, but not these
  unveil($("hireAll"),earned());unveil($("passAll"),earned());
  unveil($("t-bud"),S.tut<0&&S.terms>=budgetFrom());unveil($("t-gov"),subsOf("gov").length>0);cls($("tabs"),"four",$("t-gov").hidden&&!$("t-elect").hidden);unveil($("t-prog"),subsOf("prog").length>0);
  cls($("top"),"pre",!shown("apv"));booted=true;
}
// What you're aiming for, on the main screen. The whole game in one line
function aimText(){
  const n=S.laws.length,s=fmt(S.seats);
  return S.done?"Constitution finished":lawsDue()?`Ready to write clause ${n+1} of ${FINISHED}`:S.seats>=clauseNeeds()?"Win an election to get the House back":n?`${n} of ${FINISHED} clauses. ${s} of ${clauseNeeds()} seats for the next`:S.seats<61?`${s} of 61 seats to govern alone`:`${s} of ${clauseNeeds()} seats to write your first clause`;
}
// What the bar shows. In your first term that's a goal: whatever costs least and moves you on. After that you know how hiring and reforms work, so it only speaks up when something needs you
let pollsT=0; // the term it last said an election was worth calling. It doesn't take that back when approval wobbles
const isWary=()=>S.seats>=clauseNeeds()&&S.conf<CONF.need,worthIt=g=>g>=(S.terms<=2||isWary()?1:Math.max(3,Math.ceil(S.seats*.2))); // is an election worth pointing out?
function nextUp(){
  const first=S.terms<2;
  const F=S.forms,fps=speed()*boostX(),click=clickVal();
  const buy=(c,t,o)=>{const left=c-F;return {t,...o,x:F/c,ready:left<=0,n:left<=0?"Ready now":`${fmt(F)} of ${fmt(c,true)} papers`+(left>click*99&&fps>0&&left/fps<5400?`, about ${wait(left/fps)}`:"")}};
  if(S.talks)return {t:"Form a government",n:"You are in caretaker mode until you do",tab:"home",at:()=>$("tray"),x:1,ready:true};
  if(lawsDue())return {t:"Write a clause",n:`Your seats will buy clause ${S.laws.length+1}`+(S.done?"":` of ${FINISHED}`),tab:"elect",at:()=>tab==="elect"?$("conB"):$("t-elect"),x:1,ready:true};
  if(trialDue())return {t:"Put a clause on trial",n:"Try a draft before you write one",tab:"elect",at:()=>tab==="elect"?$("conB"):$("t-elect"),x:1,ready:true};
  if(slots()>S.cab.length)return {t:"Appoint a minister",n:"You have a free cabinet seat",tab:"cab",at:()=>tab==="cab"?$("cabs").querySelector(".can"):way("cab"),x:1,ready:true};
  if(budgetDue())return {t:"Pick a Budget",n:"Treasury has three on the table",tab:"bud",at:()=>tab==="bud"?$("budB"):way("bud"),x:1,ready:true};
  if(S.brief==="bill"&&S.bill.at==="draft")return {t:"Pick a bill",n:"The Backbencher has written three",tab:"home",at:()=>$("tray"),x:1,ready:true};
  const ref=noReforms()?[]:mults().left.filter(u=>u.show(S)).sort((a,b)=>a.c-b.c)[0];
  const rc=ref&&upCost(ref),pass=ref&&ref.c?()=>buy(rc,ref.n,{tab:"ups",at:()=>tab==="ups"?document.querySelector(`[data-u="${ref.id}"]`):$("t-ups")}):null;
  if(first&&pass&&rc<=F)return {...pass(),n:"Reform, ready to pass"};
  if(regOn()){const left=S.works.map((n,i)=>i).filter(i=>S.works[i]<3),i=left.length?left.reduce((a,b)=>workCost(b)<workCost(a)?b:a):-1; // the cheapest one, once you can pay for it
    if(i>=0&&workCost(i)<=F)return {t:"Fund a regional project",n:`In ${REGIONS[i].n}. The bonus is for good`,tab:"reg",go:()=>{regSel=i;paint()},on:()=>regSel===i,at:()=>tab==="reg"?$("regFund"):way("reg"),x:1,ready:true}}
  const g=seatGain(),wary=isWary(),back=wary?" and 1 confidence":"";if(g>0&&S.camp===0)return {t:"Open the polls",n:`Worth ${seatsOf(g)}${back} now`,tab:"elect",at:()=>tab==="elect"?$("callEl"):$("t-elect"),x:1,ready:true};
  if((worthIt(g)||g>0&&pollsT===S.terms)&&S.camp===null&&canCall()){pollsT=S.terms;return {t:"Call an election",n:`Worth ${seatsOf(g)}${back} now. Waiting wins more`,tab:"elect",at:()=>tab==="elect"?$("callEl"):$("t-elect"),x:1,ready:true}}
  if(!first)return null;
  if(S.apv<45&&shown("desk")&&S.annN>0)return {t:"Announce something",n:"Approval is low, so work is slow",tab:"home",at:()=>$("announce"),x:1,ready:true};
  const list=pass?[[rc,pass]]:[];
  const i=S.own.findIndex((n,i)=>!n&&isOpen(i));
  if(i>=0){const c=costOf(i,1);list.push([c,()=>buy(c,DEPTS[i].n,{tab:"hire",at:()=>tab==="hire"?deptEls[i].b:$("t-hire")})])}
  let k=0;for(let i=DEPTS.length-1;i>=0&&k<3;i--)if(S.own[i]&&isOpen(i)&&nextTier(i)){
    k++;const at=nextTier(i),c=costOf(i,at-S.own[i]),one=costOf(i,1);
    list.push([c,()=>({...buy(one,DEPTS[i].grow[TIERS.findIndex(T=>T.at===at)],{tab:"hire",at:()=>tab==="hire"?deptEls[i].b:$("t-hire")}),x:S.own[i]/at,n:`${S.own[i]} of ${at} on level ${LV(i)}`})]);
  }
  return list.length?list.reduce((a,b)=>b[0]<a[0]?b:a)[1]():{t:S.done?"Keep governing":"Win more seats",n:aimText(),tab:"elect",at:()=>tab==="elect"?$("callEl"):$("t-elect"),x:0,ready:false};
}
let nxNow=null,nxAt=0;
// Once you're on the right page with the thing itself in view, the bar has nowhere to take you. Then it's a label, and nothing about it says press me
const sight=()=>({top:Math.max(0,$("mh").getBoundingClientRect().bottom),bottom:$("tabs").getBoundingClientRect().top}); // what you can see of a squat page
const inView=el=>{const r=el.getBoundingClientRect(),box=squat?el.closest(".scene,.lobby")&&sight():phone&&el.closest(".pane")?.getBoundingClientRect();return box?r.top>=box.top-1&&r.bottom<=box.bottom+1:phone||r.top>=130&&r.bottom<=innerHeight-80};
const nextGoes=q=>{if(q.tab!==tab&&(phone||q.tab!=="home")||q.on&&!q.on())return true;const el=q.at();return !!el&&!inView(el)};
function paintNext(){
  const hide=!guided()||(S.tut>=0&&S.tut<TOUR.length-1)||!phone&&$("dlg").open;
  nxNow=hide?null:nextUp();const q=nxNow;
  if($("nx").hidden===!!q){$("nx").hidden=!q;movedAt=performance.now()}
  cls(document.body,"guided",guided()&&S.tut<0);cls(document.body,"touring",S.tut>=0);
  if(!q)return;
  txt($("nxT"),q.t);txt($("nxN"),q.n);css($("nxB"),"transform",`scaleX(${Math.min(1,q.x).toFixed(3)})`);
  const now=Date.now();if(now>=nxAt||q.t+tab!==$("nx")._for){nxAt=now+250;$("nx")._for=q.t+tab;const go=nextGoes(q);cls($("nx"),"flat",!go);attr($("nx"),"aria-disabled",!go)}
}
const smooth=()=>{slid=Date.now();return matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"};
function goNext(){
  const q=nxNow;if(!q||!nextGoes(q))return;if(q.tab&&q.tab!==tab)setTab(q.tab);q.go?.();
  const el=q.at();if(!el)return;
  if(!inView(el))el.scrollIntoView({block:"center",behavior:smooth()});
  el.classList.remove("wave");void el.offsetWidth;el.classList.add("wave");
}

let phone=false,side=false,squat=false; // see shape()
let tourAt=null,tourEl=null,ready=false,tip=null,tipGap=0;
function endTour(skipped){if(!replay&&S.clicks&&S.terms===1)firstNews=true;const knows=skipped&&S.tut===0;if(knows){S.guide=0;S.bar=false;booted=false}S.tut=-1;tourAt=null;tipGap=Date.now()+4000;save();paint();tour();if(skipped)toast(knows?"Good to have you back. The tour is in Settings if you want it.":"Tour skipped. You can replay it from Settings.")}
// On a phone the welcome is two screens, then three steps: stamp, hire, and what the Next bar is for. It introduces reforms itself
let naming=false,wantTab=null;
const PH_STEPS=[1,2,5];
function nextStep(){
  if(S.tut<0)return;if(!S.tut&&phone&&!naming){naming=true;tour();$("pmNew").focus({preventScroll:true});return}
  if(!S.tut)S.gentle=true;naming=false;if(phone&&S.tut===2)S.tut=4;if(++S.tut>=TOUR.length)endTour();else{save();tour()}}
// Where to point for something that's on another tab: that tab's button
function reach(el){
  if(!phone||!el||el.getClientRects().length)return el;const p=el.closest(".pane");
  return p&&p.id!=="p-home"?way(p.id.slice(2)):$("t-home");
}
function closeTip(){if(tip){S.tips.push(tip.id);tip=null;tipGap=Date.now()+8000;save();tour()}}
function startTour(){S.guide=S.guide||2;if(S.terms<=2)S.bar=true;S.tut=1;tourAt=null;tip=null;replay=true;naming=false;scrollTo(0,0);tour()}
let replay=false;
function tour(){
  const card=$("coach"),ring=$("ring");keepStill();
  if($("dlg").open||paused){hid(card,true);hid(ring,true);return}
  let c=null;
  if(S.tut>=0){
    if(phone&&S.tut>2&&S.tut<TOUR.length-1)S.tut=TOUR.length-1; // two steps that only computers have
    c=TOUR[S.tut];
    if(tourAt!==S.tut){ // arriving at a step
      tourAt=S.tut;if(!S.tut)$("pmNew").value=S.pm;wantTab=null;if(c.enter)c.enter();
      goTo(c);ready=!c.done||replay||c.done(S); // nothing left to do here, so offer a Next button
      paint();
      tourEl=null;
      $("sr").textContent=(typeof c.t==="function"?c.t():c.t)+". "+(typeof c.p==="function"?c.p():c.p);
    }else if(c.done&&!ready&&c.done(S)){nextStep();return}
    goTo(c);
  }else{
    replay=false;
    if(tip&&tip.over()){closeTip();return}
    if(!tip&&Date.now()>tipGap){tip=TIPS.find(t=>!S.tips.includes(t.id)&&!(phone&&S.bar&&t.dup)&&t.when())||null;if(tip)$("sr").textContent=tip.t+". "+(typeof tip.p==="function"?tip.p():tip.p)}
    c=tip;
  }
  dusk(S.tut===0&&!(phone?naming:tab==="set"));
  if(!c){hid(card,true);hid(ring,true);css($("scene"),"--card","");return}
  const on=S.tut>=0;card.hidden=false;
  txt($("coT"),typeof c.t==="function"?c.t():c.t);attr($("coT"),"aria-level",S.tut===0?1:2);$("coName").hidden=S.tut!==0;txt($("coP"),typeof c.p==="function"?c.p():c.p);
  txt($("coN"),on&&S.tut?`${S.tut} of ${TOUR.length-1}`:"");
  $("coGo").hidden=on&&!ready;txt($("coGo"),c.go||(on?"Next":"Got it"));
  $("coSkip").hidden=!on||S.tut===TOUR.length-1;txt($("coSkip"),c.skip||"Skip tour");
  $("coHow").hidden=!on||S.tut!==0;const bring=APPLE==="home"&&on&&!S.tut&&!naming;$("coBring").hidden=!bring;cls(card,"bringing",bring);
  const bar=on&&c.bar&&!ready?c.bar():null;$("coBar").hidden=!bar;
  if(bar){const v=Math.min(bar[1],Math.floor(bar[0]));css($("coFill"),"transform",`scaleX(${(v/bar[1]).toFixed(3)})`);txt($("coBarT"),`${v} of ${bar[1]} ${bar[2]}`)}
  const first=phone&&S.tut===0;cls(card,"first",first);cls(card,"name",first&&naming);
  if(first){txt($("coGo"),naming?"Start":"Next");$("coName").hidden=!naming;$("coHow").hidden=$("coP").hidden=naming;if(naming){txt($("coT"),"What should we call you?");$("coSkip").hidden=true}}else $("coP").hidden=false;
  if(on&&phone&&S.tut)txt($("coN"),`${PH_STEPS.indexOf(S.tut)+1} of ${PH_STEPS.length}`);
  if(first){for(const k of ["left","top","bottom","right"])css(card,k,"");css(card,"width","");hid(ring,true);css(document.body,"--sheet",card.offsetHeight+"px")}else (phone?placeCard:placeCoach)(reach(c.at&&c.at()),on);keepStill();
}
function goTo(c){ // the tab a step needs, once each time that changes, so you're free to look around
  const t=typeof c.tab==="function"?c.tab():c.tab;if(!t||t===wantTab)return;wantTab=t;if(phone&&tab!==t)justMoved=Date.now()+350;setTab(t);
}
let justMoved=0; // a quick tapper's last tap shouldn't land on whatever the next tab puts there
document.addEventListener("click",e=>{if(e.isTrusted&&Date.now()<justMoved){e.stopPropagation();e.preventDefault()}},true);
// On a phone the card sits just above the tabs, or higher if that would cover what it points at. Sideways, it takes the half you aren't using. Nothing scrolls or slides
function placeCard(el,dim){
  const card=$("coach"),ring=$("ring"),W=innerWidth,H=innerHeight,m=8,top=$("mh").getBoundingClientRect().bottom,foot=$("tabs").getBoundingClientRect();css(card,"right","");css(card,"bottom","");
  const pane=el?.closest(".pane");if(el!==tourEl){tourEl=el;if(squat){if(el?.closest(".scene,.lobby"))$("game").scrollTop+=el.getBoundingClientRect().top-top-8}else if(pane){const r=el.getBoundingClientRect(),q=pane.getBoundingClientRect();if(r.top<q.top||r.bottom>q.top+q.height*.5)pane.scrollTop+=r.top-q.top-14}}
  const b=el&&el.getBoundingClientRect();ring.hidden=!b&&!dim;cls(ring,"dim",dim);cls(ring,"arrow",b&&b.top>44&&!el.closest("#tabs,#mh"));
  const pad=b&&el.closest("#tabs,#mh")?0:4,q=b?{l:Math.max(3,b.left-pad),t:Math.max(3,b.top-pad),r:Math.min(W-3,b.right+pad),b:Math.min(H-3,b.bottom+pad)}:{l:W/2,t:H/2,r:W/2,b:H/2};
  css(ring,"left",q.l+"px");css(ring,"top",q.t+"px");css(ring,"width",q.r-q.l+"px");css(ring,"height",q.b-q.t+"px");
  if(side){
    const mid=$("scene").getBoundingClientRect().right,left=b&&b.left>=mid-4&&!el.closest("#tabs,#mh"),x=left?m:mid+m,w=left?mid-2*m:foot.left-mid-2*m;
    css(card,"width",w+"px");css(card,"left",x+"px");css(card,"top",Math.max(m,H-card.offsetHeight-m)+"px");return;
  }
  const w=Math.min(W-2*m,520);css(card,"width",w+"px");css(card,"left",(W-w)/2+"px");const h=card.offsetHeight;let y=foot.top-h-m;
  if(squat){css(card,"top",Math.round(el?.closest("#tabs")?y:H-h-m)+"px");return} // over the tabs, unless that's what it points at, so there's room above it for the thing itself
  css($("scene"),"--card",dim&&tab==="home"?h+m+"px":""); // the building makes room for it
  if(b&&b.top<foot.top&&b.bottom+20>y&&b.top<y+h&&!el.closest("#hiveSvg")){cls(ring,"arrow",false);const over=b.top-h-26;y=over>=m?over:Math.max(m,Math.min(top+m,b.top-h-6))}
  css(card,"top",Math.round(y)+"px");
}
function dusk(on){ // the first screen: evening, and one light on. It's the building that's already there
  cls(document.body,"welcome",on);const w=document.querySelector('.win[data-f="8"][data-w="9"]');if(w)cls(w,"lone",on);
}
function placeCoach(el,dim){
  const card=$("coach"),ring=$("ring"),W=innerWidth,H=innerHeight,w=card.offsetWidth,h=card.offsetHeight,g=16,m=12;
  let b=el&&el.getBoundingClientRect();
  if(b&&(b.bottom<20||b.top>H-20||!b.width))b=null; // scrolled out of sight
  ring.hidden=!b&&!dim;cls(ring,"dim",dim);cls(ring,"arrow",b&&b.top>44);
  if(document.body.classList.contains("welcome")){const r=$("top").parentNode.getBoundingClientRect();ring.hidden=true;css(card,"left",Math.round(r.left+(r.width-w)/2)+"px");css(card,"top",Math.round(Math.max(m,(H-h)/2))+"px");return} // beside the building, not over it
  const pad=6,q=b?{l:Math.max(0,b.left-pad),t:Math.max(0,b.top-pad),r:Math.min(W,b.right+pad),b:Math.min(H,b.bottom+pad)}:{l:W/2,t:H/2,r:W/2,b:H/2};
  css(ring,"left",q.l+"px");css(ring,"top",q.t+"px");css(ring,"width",q.r-q.l+"px");css(ring,"height",q.b-q.t+"px");
  const fitX=x=>Math.min(W-w-m,Math.max(m,x)),fitY=y=>Math.min(H-h-m,Math.max(m,y)),cx=(q.l+q.r)/2-w/2,cy=(q.t+q.b)/2-h/2;
  let x,y;
  if(!b){x=(W-w)/2;y=dim&&!el?(H-h)/2:H-h-84}
  else if(q.b+g+h+m<=H){x=fitX(cx);y=q.b+g;
    // under the approval panel are the Next bar and the tabs. A card about that panel goes below them, not over them, when there's room
    const keep=["nx","tabs","subs"].map(k=>$(k).getBoundingClientRect()).filter(r=>r.height);
    if(keep.some(r=>r.top<y+h&&r.bottom>y&&r.left<x+w&&r.right>x)){const low=Math.max(...keep.map(r=>r.bottom))+g;if(low+h+m<=H)y=low}
  }
  else if(q.r+g+w+m<=W){x=q.r+g;y=fitY(cy)}
  else if(q.l-g-w-m>=0){x=q.l-g-w;y=fitY(cy)}
  else if(q.t-g-h-m>=0){x=fitX(cx);y=q.t-g-h}
  else{x=fitX(cx);y=(q.t+q.b)/2>H/2?m:H-h-m}
  css(card,"left",Math.round(x)+"px");css(card,"top",Math.round(y)+"px");
}

/* ============ time ============ */
function step(dt){
  const cut=k=>{const u=Math.min(S[k],dt)/dt;S[k]=Math.max(0,S[k]-dt);return u};
  const boost=(1+2*cut("urg"))*(1+6*cut("fever"))*(1+(ANN.planX-1)*cut("plan"));
  earn(baseFps()*boost*dt);cut("urgCd");if(shown("desk"))refill(dt);annTick(dt);
  const F=fx();
  if(shown("apv"))S.apv+=(F.base-S.apv)*(1-Math.exp(-.002*F.decay*dt));opinion(F.rise*dt); // even at 0, this keeps approval inside its limits
  if(S.tut<0&&shown("day")&&(S.nextNews-=dt)<=0){S.nextNews=GAP.news+Math.random()*180;breaking()}
  termTick(dt);campaign(dt);guestTick(dt);regionsTick(dt);
  if(!S.talks&&!document.hidden)for(const x of S.tales)x.w=Math.max(0,x.w-dt); // only time you spend playing counts
  if(billLive()&&S.brief!=="bill"&&!S.talks&&!document.hidden&&(S.bill.w=Math.max(0,S.bill.w-dt))<=0&&S.camp===null)S.nextBrief=Math.min(S.nextBrief,3);
  S.tlow=Math.min(S.tlow,S.apv);
  S.wait+=dt;for(let i=S.best+1;i<DEPTS.length;i++)if(S.own[i]>0){S.best=i;S.wait=0}
  if(!S.goals.length)setGoals();checkGoals();
  staffWork(dt);
  if(S.brief===null&&S.camp!==0&&shown("desk")&&(S.nextBrief-=dt)<=0){
    let k=S.follow;const held=S.follow;
    if(k===null){const pool=BRIEFS.map((_,i)=>i).filter(i=>!BRIEFS[i].id&&!BRIEFS[i].old&&!S.seen.includes(i));k=pool[Math.floor(Math.random()*pool.length)]}
    S.follow=null;S.briefAge=0;
    if(!S.gaffe&&!S.scandal&&!(oppOn()&&S.nextAsk<=0)&&!S.camp){const own=billNext()?"bill":favourNext()?"favour":taleNext(false)?"tale":held!==null?null:clueDue()&&!clueAsked()?"clue":inviteDue()?"invite":taleNext()?"tale":null;if(own){S.follow=held;k=own}else if(held===null&&regOn()&&Math.random()<REG.briefs)k=localBrief()}
    if(S.sulk?.ask&&!S.camp){S.follow=held;k="sulk"}else if(S.gaffe){S.follow=held;k="gaffe"}else if(S.scandal){S.follow=held;k="scandal"}else if(S.camp>0){S.follow=held;k="trail";S.trail=nextStop()}else if(oppOn()&&S.nextAsk<=0){S.follow=held;k="ask";S.askT=GAP.bell;$("sr").textContent="Question time is at 2:00pm. You have 45 seconds to go in."}
    if(early()&&!S.briefs)k=BRIEFS.findIndex(b=>b.t===FIRST_BRIEF); // an easy one to start with
    S.brief=k;tray();$("sr").textContent="New briefing: "+brief().t;if(k==="gaffe"&&S.gaffe==="guest")strip(guest().h+"."); // the news has it as you do
  }
  if((S.tut<0||!early())&&(S.nextBird-=dt)<=0){S.nextBird=(90+Math.random()*90)*F.bird;if(!document.hidden)releaseBird()}
  HONOURS.forEach((h,i)=>{if(!S.hon.includes(i)&&h[2](S)){S.hon.push(i);if(S.tut<0)toast(`Honour awarded: ${h[0]}`)}});
}
const stops=[]; // don't repeat recent campaign stops
function nextStop(){
  const mine=meetStop();if(mine)return mine;
  const pool=TRAIL.map((_,i)=>i).filter(i=>!stops.includes(i)&&(oppOn()||!TRAIL[i].opp)),i=pool[Math.floor(Math.random()*pool.length)];
  stops.push(i);if(stops.length>5)stops.shift();return i;
}
let work=0;
function staffWork(dt){ // ministers who do things for you
  const has=id=>S.cab.includes(id)&&here(id);if(!S.cab.length||S.ch==="chairs")return;
  earn(doorsRate()*dt);
  if(S.brief!==null&&S.brief!=="talks"){S.briefAge+=dt;if(has("diary")&&!OWN.includes(S.brief)&&!(S.brief==="gaffe"&&S.gaffe==="guest")&&(S.brief==="ask"?!S.relaxed&&S.askT<=2:S.briefAge>=10)){const v=o=>o.g?(o.g[0].a||0)/2+(o.g[1].a||0)/2:o.a||0,o=brief().o,k=o.length<2?0:S.brief==="ask"?1:typeof S.brief==="string"&&!["trail","place"].includes(S.brief)||v(o[0][1])>=v(o[1][1])?0:1;if(priceOf(o[k][1])<=S.forms)answer(k)}} // waits, without a word, until you can afford the answer. Its button says how much more it needs
  if((work+=dt)<1)return;work=0;
  if(has("deleg"))passAll(true);
  if(has("chief"))for(let k=0;k<5;k++){
    let best=-1,v=S.forms/10;for(let i=0;i<DEPTS.length;i++)if(isOpen(i)){const c=costOf(i,1);if(c<=v&&(best<0||c/deptEach(i)<costOf(best,1)/deptEach(best)))best=i}
    if(best<0||!hire(best,1,true))break;
  }
}
function away(sec){ // reduced speed and limited hours, both improvable
  S.nextNews=Math.max(S.nextNews,40);
  regionsTick(sec);termTick(sec);
  const F=fx(),t=Math.min(sec,F.cap*3600),g=baseFps()*t*F.away;
  S.wait+=t*F.away;S.urg=S.fever=S.plan=0;S.urgCd=Math.max(0,S.urgCd-sec);S.sulk=S.turn=null;if(S.brief==="sulk"){S.brief=null;laterBrief()}if(shown("desk"))refill(sec);
  if(g<1)return;earn(g);back={g:g+(back?.g||0),at:F.away};
  if(!S.pending&&!S.picks)backNote();
}
// What happened while you were away. If a box is open, or a choice is owed, it waits its turn: carryOn() shows it once that's out of the way
let back=null;
function backNote(){
  if(!back||$("dlg").open)return;const {g,at}=back,list=onDesk();back=null;
  show(`<h2>Back from the bach</h2><p>While you were away the public service kept going at ${Math.round(at*100)}% speed and processed <b class="haul">${fmt(g)} papers.</b></p>
   ${list.length?`<h3>On your desk</h3>${list.map((q,i)=>`<button class="opt lead" data-x="${i}">${$("t-"+mainOf(q.tab)).querySelector("svg").outerHTML}<span><b>${q.t}</b>${q.n}</span></button>`).join("")}`:""}<button class="opt${list.length?" later":""}" data-x="ok"><b>Back to work</b></button>`,x=>{
    $("dlg").close();const q=list[x];if(!q)return;setTab(q.tab);const e=q.at();if(!e)return; // it shows you where. Doing it is up to you
    glide(e,"center");e.classList.remove("wave");void e.offsetWidth;e.classList.add("wave");if(byKeys)landOn(e); // and the keyboard's place comes too
  });
  $("dlg").querySelector("[data-x=ok]").focus({preventScroll:true});
}
// What's ready when you come back. The biggest decision comes first, then what your papers will buy, best value first, then whatever else there's room for.
// It says what's there and never what to do about it. It leaves out what a minister is about to do for you, and any part of the screen a new player hasn't got yet
const HAVE=3; // how many things it lists at most
function onDesk(){
  if(S.tut>=0||S.talks)return [];
  const big=[],buy=[],rest=[],add=(list,t,n,tab,at,x)=>list.push({t,n,tab,at,x}),g=seatGain(),call=()=>$("callEl");
  if(lawsDue())add(big,`Clause ${S.laws.length+1}, ready to write`,"You have the seats for it, and the House","elect",()=>$("conB"));
  if(trialDue())add(big,"A clause to try out","You're halfway to writing your own","elect",()=>$("conB"));
  if(g>0&&S.camp===0)add(big,"The polls are open",`Worth ${seatsOf(g)} on current numbers`,"elect",call);
  if(S.camp===null&&canCall()&&worthIt(g))add(big,`An election worth ${seatsOf(g)}`,"If you called it now","elect",call);
  if(slots()>S.cab.length)add(big,"A free seat in cabinet","Several people have noticed","cab",()=>$("cabs").querySelector(".can"));
  if(budgetDue())add(big,"Three Budgets to pick from","Treasury has left them on your chair","bud",()=>$("budB"));
  const passer=S.cab.includes("deleg")&&here("deleg")&&S.ch!=="chairs",ups=shown("ups")&&!noReforms()&&!passer?canPass(mults().left.filter(u=>u.show(S))):[],ids=[...S.ups,...ups.map(u=>u.id)];
  if(ups.length)add(buy,ups.length===1?"A reform you can afford":`${ups.length} reforms you can afford`,result({ups:ids}),"ups",()=>earned()?$("passAll"):$("ups").querySelector(".can"),whatIf({ups:ids},baseFps)-baseFps());
  const {add:staff,n,gain}=planAll(),next=staff.findIndex((k,i)=>k&&!S.own[i]),say=`+${rateFmt(gain,true)} a second`; // next: the next floor to open. Your papers may open more, but the ones above it aren't on the page yet
  if(next>=0)add(buy,`Your first ${DEPTS[next].n.toLowerCase()}`,`${GROUPED.format(n)} staff, ${say}`,"hire",()=>deptEls[next].b,gain);
  else if(gain>baseFps()*.01)add(buy,`${GROUPED.format(n)} staff you can afford`,say,"hire",()=>earned()?$("hireAll"):$("bulk"),gain); // a few more temps aren't worth a line
  buy.sort((a,b)=>b.x-a.x);
  if(shown("urg")&&S.urgCd<=0&&S.urg<=0)add(rest,"Urgency is ready",`Triple speed for ${wait(fx().urgLen)}, for ${r1(fx().urgA)} approval`,"home",()=>$("urgency"));
  return [...big.splice(0,1),...buy,...big,...rest].slice(0,HAVE);
}
/* ---- feedback ---- */
// Computer, Tablet or Mobile, which are the form's own answers, or nothing when it isn't clear
function device(n=navigator){
  const u=n.userAgent||"",touch=n.maxTouchPoints>1;
  if(/TV|BRAVIA|Tizen|Web0S|PlayStation|Xbox|Nintendo/i.test(u))return "";
  if(/iPad|Tablet|PlayBook|Silk(?!.*Mobile)/.test(u))return "Tablet";
  if(/iPhone|iPod/.test(u)||/Mobile/.test(u)||n.userAgentData?.mobile)return "Mobile";
  if(/Android/.test(u))return "Tablet";
  if(/Macintosh/.test(u))return touch?"Tablet":"Computer"; // an iPad says it's a Mac, but Macs have no touchscreen
  if(/Windows NT|CrOS/.test(u))return "Computer";
  return /Linux/.test(u)&&!touch?"Computer":""; // Android tablets asking for the desktop site say they're Linux
}
// Only the version, the term and the kind of device. Never the prime minister's name, or anything else from the save
function formUrl(n){
  const d=device(n),add=(k,v)=>`&${k}=${encodeURIComponent(v)}`;
  return FORM.url+(d?add(FORM.device,d):"")+add(FORM.version,`Version ${VERSION}${BETA?" Beta":""}, term ${S.terms}`);
}
function mentionForm(){ // once, after the first election, when nothing else is going on
  if(S.terms!==2||S.age<10||S.told.includes("vote")||S.tut>=0||tip||toasting||held||$("dlg").open||document.hidden)return;
  S.told=[...S.told,"vote"];save();toast(FORM.vote);
}
/* ---- the visitor count ---- */
// Only the live game counts: not the beta, a downloaded copy, or a browser that a test is driving.
// It says that the game was opened, by someone new or not, and from which site. After that, only the first time a player gets each of the MILES.
// Never the prime minister's name, or anything else from the save. about() and PRIVACY.md tell players all of this, so change them if this changes.
const COUNTING=!BETA&&!!VISITS.key&&location.hostname===VISITS.site&&!navigator.webdriver;
let visitNo="",visitAt=0; // a visit's number is made up, is never stored, and changes after an hour with nothing to count
function report(eventName,more){
  if(!COUNTING)return;
  const now=Date.now();if(now-visitAt>3600000)visitNo=Math.floor(now/1000)+String(Math.floor(Math.random()*1e8)).padStart(8,"0");visitAt=now;
  // this is what Aptabase's own web library sends, less the player's language. If it's blocked, or they're offline, it goes uncounted
  try{fetch(`https://${VISITS.key.split("-")[1].toLowerCase()}.aptabase.com/api/v0/event`,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json","App-Key":VISITS.key},
    body:JSON.stringify({timestamp:new Date(now).toISOString(),sessionId:visitNo,eventName,systemProps:{isDebug:false,appVersion:VERSION,sdkVersion:"beehive@1.0.0"},props:{device:device()||"Other",...more}})}).catch(()=>{})}catch{}
}
function reportMiles(){for(const s of MILES)if(!S.miles.includes(s.id)&&s.at(S)){S.miles=[...S.miles,s.id];report(s.id)}} // noted even when nobody's counting, so a copy opened in the live game isn't counted for old news
function reportOpen(){let from="";try{from=new URL(document.referrer).hostname}catch{}report("opened",{who:newcomer?"new":"back",...from&&from!==VISITS.site?{from}:{}})}
function about(){ // behind the version, in Settings
  show(`<div class="log"><h2>About Beehive</h2><p class="ver">Version ${VERSION}${BETA?" Beta":""}</p>${COUNTING?`<h3>What we count</h3><p>So we know what to fix, we can see:</p><ul><li>when the game is opened, whether you're new, and which site you came from</li><li>your country and region, and your kind of device and browser</li><li>how far you've got</li></ul><p>Never your name, and no cookies. Aptabase adds it up for us.</p>`:""}
   <h3>The small print</h3><p>A work of satire. The parties, projects and briefings are invented. So are the headlines, though some are inspired by real news. Nothing here is connected to the New Zealand Government. The kererū is real and does behave like that.</p></div><button class="opt" data-x="ok" autofocus><b>Back to the game</b></button>`,()=>$("dlg").close());
}
/* ---- iPhones and iPads ---- */
// Safari can delete a game that hasn't been opened for a week, but not one that's opened from the Home Screen. That one starts empty, so a copy has to come along.
// "safari": a tab in Safari, not another browser or an app's own. "home": opened from the Home Screen. Anything else is "", including Safari on a Mac, which has no Home Screen
function onApple(n=navigator){
  const u=n.userAgent||"";
  if(!(/iPhone|iPod|iPad/.test(u)||/Macintosh/.test(u)&&n.maxTouchPoints>1))return ""; // an iPad says it's a Mac
  if(n.standalone)return "home";
  return n.standalone===false&&/Version\/\d.* Safari\//.test(u)&&!/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA|DuckDuckGo|Ddg|YaBrowser|Brave/.test(u)?"safari":"";
}
const APPLE=onApple(),OPENED=Date.now();
function keepBox(saved=false){
  if(!S.told.includes("home")){S.told=[...S.told,"home"];save()} // however it was opened, it needn't open by itself again
  const step=(d,b,t)=>`<li><svg viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg><span><b>${b}</b> ${t}</span></li>`;
  const rest=step("M16 2l7 7-2.5 2.5L18 9v11h-4V9l-2.5 2.5L9 9zM5 13h6v4H9v9h14v-9h-2v-4h6v17H5z","Tap Share,","then Add to Home Screen")+step("M10 3h12v2h4l2 6H4l2-6h4zM5 13h22l2 5.5H3zM3 20.5h26V29h-6v-6h-5v6H3z","Open Beehive there,","then open your copy");
  show(saved?`<h2>Two steps to go</h2><p>Your copy is with your downloads, in the Files app.</p><ol class="how">${rest}</ol><button class="opt" data-x="n"><b>Back to the game</b>These steps are in Settings too.</button>`
   :`<h2>Keep your government</h2><p>If you stay away for a week, Safari can delete your game. No select committee, no submissions. On your Home Screen, it stays put.</p><ol class="how">${step("M5 4h18l5 5v19H5zM10 4v8h11V4zM9 17v11h14V17z","Save a copy","with the button below")}${rest}</ol><button class="opt sign" data-x="s"><b>Save a copy</b>So this government comes with you.</button><button class="opt" data-x="n"><b>Not now</b>You can do this any time in Settings.</button>`,
   x=>{if(x==="s"){saveCopy();keepBox(true)}else $("dlg").close()},false,{sure:true}); // not that it can't be undone: it opens by itself, so a tap meant for the game mustn't answer it
}
function mentionHome(){ // once, in Safari on an iPhone or iPad, after the first election and a minute's play, when nothing else is going on
  if(APPLE!=="safari"||S.terms<2||S.age<60||Date.now()-OPENED<60000||S.told.includes("home")||S.tut>=0||tip||toasting||held||$("dlg").open||document.hidden)return;
  keepBox();
}
// What's new: once per release, to everyone who has played before. Kept outside the save, so starting over doesn't bring it back.
// A beta is there to be tried, so it also shows it to new players, and again to everyone each time the beta is updated
const SEEN=STORE+"seen";
// Older entries had no version, so they count as 0.x
const isFix=c=>!c.ver.endsWith(".0"),VERSION=CHANGES[0].ver;
function whatsNew(first=false){ // the latest release, under any fixes to it. first: it opened by itself, ahead of the welcome
  const part=(h,a)=>a?`<h3>${h}</h3><ul>${a.map(t=>`<li>${t}</li>`).join("")}</ul>`:"",list=CHANGES.slice(0,CHANGES.findIndex(c=>!isFix(c))+1);
  show(`<div class="log"><h2>What's new in Beehive</h2>${first?"<p>First time here? Close this and a short walkthrough will show you how to play.</p>":""}${list.map(c=>`<p class="ver">Version ${c.ver}${c.n?`: ${c.n}`:""}</p>`+part("New",c.add)+part("Better",c.better)+part("Fixed",c.fix)).join("")}</div><button class="opt" data-x="ok" autofocus><b>${first?"Start playing":"Back to the game"}</b></button>`,()=>$("dlg").close());
}
function newsOnce(){ // waits its turn behind any other box
  let seen="";try{seen=localStorage.getItem(SEEN)||""}catch{}
  if(BETA?seen===BETA:!CHANGES.some(c=>c.v>(+seen||0)&&!isFix(c)))return; // fixes wait, and are listed with the next release that isn't one. A beta remembers its mark instead of the build count
  if($("dlg").open){$("dlg").addEventListener("close",()=>newsOnce(),{once:true});return}
  try{localStorage.setItem(SEEN,BETA||CHANGES[0].v)}catch{}
  whatsNew(BETA&&S.tut===0);
}
/* ---- Budget day ---- */
const budgetFrom=()=>S.gentle?OPENS.bud:BUDGET.from;
const budgetDue=()=>S.terms>=budgetFrom()&&S.tut<0&&!S.budget&&S.camp===null&&!S.picks&&!S.talks;
const budgetOf=(B=S.budget)=>BUDGETS.find(b=>b.id===B),worth=n=>OLD_BUDGET.curve[n]; // S.budget is an id, or a list from an older save
const budgetName=()=>budgetOf()?.n||(S.budget?"The Budget":"None");
function budgetFx(B=S.budget){return Array.isArray(B)?Object.assign({},...OLD_BUDGET.areas.map((A,i)=>A.fx(worth(B[i])))):budgetOf(B)?.fx||null}
// One Budget of each kind, or something else if a kind has run out. Kept in the save, so there's no second go
function onTable(){
  const ok=id=>{const b=budgetOf(id);return !!b&&b.id!==S.lastBudget&&(!b.can||b.can(S))},keep=(S.offer||[]).filter(ok);
  if(keep.length>=BUDGET.kinds.length)return keep;
  const o=BUDGET.kinds.map(k=>{const i=keep.findIndex(id=>budgetOf(id).kind===k);return i<0?null:keep.splice(i,1)[0]});
  const deal=k=>{const p=BUDGETS.filter(b=>ok(b.id)&&!o.includes(b.id)&&(!k||b.kind===k));return p.length?p[Math.floor(Math.random()*p.length)].id:null};
  BUDGET.kinds.forEach((k,i)=>o[i]??=keep.shift()||deal(k));o.forEach((id,i)=>{if(!id)o[i]=deal()});
  S.offer=o;save();return o;
}
const ARROW={up:"M6 1l5 6H8v4H4V7H1z",dn:"M6 11L1 5h3V1h4v4h3z"};
const tradeOff=b=>[["up","You get"],["dn","It costs you"]].map(([k,t])=>`<span class="${k==="up"?"gain":"loss"}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="${ARROW[k]}"/></svg><span><span class="sr">${t}: </span>${b[k]}<span class="sr">.</span></span></span>`).join("");
let budSig=null;
function paintBudget(){
  const due=budgetDue(),late=S.camp!==null,sig=[S.terms,S.budget,due,late,!!S.talks].join("|");if(sig===budSig)return;budSig=sig;const b=budgetOf();
  txt($("budH"),S.budget?"This term's Budget":S.talks?"No Budget yet":late?"No Budget this term":"It's Budget day");hid($("budB"),!due);
  html($("budT"),b?`<div class="budnow"><b>${b.n}</b><span class="joke">${b.q}</span>${tradeOff(b)}</div><p>It lasts until the next election. Then Treasury will have three more.</p>`
    :S.budget?`<ul class="split">${OLD_BUDGET.areas.map((A,i)=>`<li><b>${A.n}, $${S.budget[i]}b</b><span>${S.budget[i]?A.say(worth(S.budget[i])):"Nothing"}</span></li>`).join("")}</ul><p>These bonuses last until the next election. Then Treasury will have three new Budgets, and you pick one.</p>`
    :S.talks?"A caretaker government can't deliver a Budget. Sign a coalition agreement first."
    :late?"The campaign has started, so it's too late to deliver one. Treasury will have three more after the election."
    :"Treasury has put three Budgets on the table. Pick one. It lasts until the next election.");
}
function pickBudget(){
  if(!budgetDue()||$("dlg").open)return;
  const last=budgetOf(S.lastBudget),at=Date.now();
  show(`<h2 tabindex="-1">Pick a Budget</h2><p>Treasury has put three on the table. Yours lasts until the next election.</p><div class="buds">${onTable().map(budgetOf).map(b=>`<button class="opt bud" data-x="${b.id}"><b>${b.n}</b><span class="joke">${b.q}</span>${tradeOff(b)}</button>`).join("")}</div>
   ${last?`<p class="gone">You had ${last.n.replace("The","the")} last term, so it's off the table.</p>`:""}<button class="opt later" data-x="no"><b>Decide later</b></button>`,x=>{
    if(x==="no")$("dlg").close();else if(Date.now()-at>300)deliver(x); // so a double click on the way in can't choose for you
  });
  $("dlg").querySelector("h2").focus({preventScroll:true}); // not on the first card, where a stray Space would pick it
}
function deliver(id){
  const b=budgetOf(id);if(!budgetDue()||!b||!S.offer?.includes(id))return;
  S.budget=id;S.offer=null;S.budgets++;if(b.once)opinion(b.once);
  strip(b.h[Math.floor(Math.random()*b.h.length)]+".");sound("ribbon");save();$("dlg").close();paint();toast(`${b.n} is delivered. ${b.up}.`);
}
/* ---- the two "Why?" panels ---- */
let why=null; // what the open panel shows, refreshed once a second
function panel(body,buttons,act){
  show(`<div class="why-in"></div>${buttons}<button class="opt" data-x="ok"><b>Back to the game</b></button>`,x=>{if(x==="ok")$("dlg").close();else act(x)});
  why=body;paintWhy();$("dlg").scrollTop=0;$("dlg").querySelector("[data-x=ok]").focus({preventScroll:true});
}
function paintWhy(){const n=why&&$("dlg").open&&$("dlg").querySelector(".why-in");if(n){html(n,why());titled(); // another box may have just taken its place
  const b=$("dlg").querySelector("[data-x=ann] span");if(b)txt(b,annReady())}}
$("dlg").addEventListener("close",()=>{if($("dlg").open)return;why=null;annOpen=false;briefBox="";boxEls=[]}); // it says so a moment later, and another box may be open by then
function formSteps(){ // from staff alone to the full rate, one thing at a time, so the steps always multiply out exactly
  const none={ups:[],apv:50,laws:[],trial:null,seats:0,hon:[],chDone:[],partner:null,cab:[],works:S.works.map(()=>0),budget:null,bill:null,give:null,guest:null},sn=season,o=[];
  const at=()=>whatIf(none,baseFps);season=null;
  try{
    let was=at();o.push(["Your staff",(n=>`${fmt(n)} ${n===1?"person":"people"}, before anything else`)(S.own.reduce((a,b)=>a+b,0)),was]);
    const put=(k,n,t,always)=>{if(k==="season")season=sn;else delete none[k];const now=at(),x=was?now/was:1;was=now;if(always||Math.abs(x-1)>.0005)o.push([n,t,x])};
    put("ups","Reforms",`${S.ups.length} passed`);put("apv","Approval",`${Math.round(S.apv)}%. Halfway is normal speed`);put("laws","The constitution",`${S.laws.length} written`);put("trial","The clause on trial",onTrial(S)?.n);
    put("seats","Seats",`${fmt(S.seats)} in the House`);put("hon","Honours",`${S.hon.length} awarded`);put("chDone","Challenges",`${S.chDone.length} complete`);
    put("partner","Coalition",partner().n);if(["gave","walked"].includes(S.give?.how)){const out=walked();if(out||S.give.how==="gave")put("give",out?`${asker().n} walked out`:favour().n,out?"What they gave you is gone until the election":`What you agreed with ${asker().n.replace(/^The/,"the")}. ${favour().d}`,true);else delete none.give}else delete none.give;if(S.guest?.at!=="ask")put("guest",guest()?.n,"On loan until the election");else delete none.guest;put("cab","Cabinet","Ministers who speed up the floors");put("budget",budgetName(),"Until the next election");put("bill",billOf()?.n,"Law until the next election");put("works","Regional projects",`${built()} built`);put("season","The season",sn?.n);
    return o;
  }finally{season=sn}
}
function advice(){ // whatever pays for itself soonest, counting the wait to afford it
  if(S.talks)return {t:"Form a government",n:"You are in caretaker mode until you do.",tab:"home",at:()=>$("tray"),x:1,ready:true};
  if(slots()>S.cab.length)return {t:"Appoint a minister",n:"You have a free cabinet seat, and it costs nothing.",tab:"cab",at:()=>$("cabs").querySelector(".can")};
  if(budgetDue())return {t:"Pick a Budget",n:"Treasury has three on the table. Yours lasts until the next election.",tab:"bud",at:()=>$("budB")};
  if(trialDue())return {t:"Put a clause on trial",n:"It costs nothing, and lasts until you write your first.",tab:"elect",at:()=>$("conB")};
  const f=baseFps();if(!f)return null;let best=null;
  const put=(c,gain,t,tab,at)=>{if(!(gain>0))return;const back=c/gain,score=back+Math.max(0,c-S.forms)/f;if(!best||score<best.score)best={score,t,tab,at,n:`${S.forms>=c?"You can afford it now. It":`It costs ${fmt(c,true)} papers,`} adds ${rateFmt(gain,true)} a second and pays for itself in ${wait(Math.max(1,back))}.`}};
  DEPTS.forEach((D,i)=>{if(isOpen(i))put(costOf(i,1),deptEach(i),S.own[i]?`Hire on level ${LV(i)}, ${D.n.toLowerCase()}`:`Open level ${LV(i)}, ${D.n.toLowerCase()}`,"hire",()=>deptEls[i].b)});
  if(!noReforms())mults().left.filter(u=>u.show(S)).forEach(u=>put(upCost(u),whatIf({ups:[...S.ups,u.id]},baseFps)-f,`Pass “${u.n}”`,"ups",()=>$("ups").querySelector(`[data-u="${u.id}"]`)));
  return best;
}
const row=(a,b,c,cl="")=>`<li class="${cl}"><span><b>${a}</b>${b?`<small>${b}</small>`:""}</span><strong>${c}</strong></li>`;
function formsPanel(){
  const f=baseFps(),all=speed()*boostX(),doors=doorsRate(),st=formSteps(),A=advice(),fl=S.own.map((n,i)=>[i,n*deptEach(i)/f]).filter(a=>a[1]>=.005).sort((a,b)=>b[1]-a[1]).slice(0,4);
  return `<h2>${rateFmt(all)} papers a second</h2>${A?`<h3>Best thing to do next</h3><p><b>${A.t}.</b> ${A.n}</p>`:""}<h3>How it adds up</h3><p>Start with your staff, then multiply by everything helping or slowing them.</p>
   <ul class="sum">${st.map((s,i)=>row(s[0],s[1],i?times(s[2]):rateFmt(s[2],true),i&&s[2]<1?"down":"")).join("")}${S.urg>0?row("Urgency",`${secondsOf(Math.ceil(S.urg))} left`,"× 3.00"):""}${S.fever>0?row("Kererū fever",`${secondsOf(Math.ceil(S.fever))} left`,"× 7.00"):""}${S.plan>0?row("New strategy",`${secondsOf(Math.ceil(S.plan))} left`,"× 1.50"):""}${doors?row(wt("auto"),"Added at the end, for stamping by hand",`+${rateFmt(doors,true)}`):""}${row("Altogether","",`${rateFmt(all,true)} a second`,"total")}</ul>
   <h3>Which floors do the most</h3><ul class="share">${fl.map(([i,p])=>`<li><span>${LV(i)}. ${DEPTS[i].n}</span><i><u style="width:${Math.round(p*100)}%"></u></i><b>${Math.round(p*100)}%</b></li>`).join("")}</ul>`;
}
function whyForms(){
  if(!S.own.some(n=>n)||$("dlg").open)return;
  panel(formsPanel,`<button class="opt" data-x="go"><b>Take me to the best next step</b></button>`,()=>{
    const A=advice();$("dlg").close();if(!A)return;setTab(A.tab);const e=A.at();if(!e)return;glide(e,"center");e.classList.add("look");setTimeout(()=>e.classList.remove("look"),2600);
  });
}
function drift(){ // where approval is heading, and what is taking it there
  const F=fx(),k=.002*F.decay,from=sources().filter(x=>x[1]?.base).map(x=>[x[0],x[1].base]),sc=S.scandal?-.02*(S.scandal.at+1):0,cap=S.ch==="grump"?40:100;
  if(F.rise)from.push(["Rising by itself",F.rise/k]);if(sc)from.push([`The scandal: ${SCANDALS[S.scandal.i].n}`,sc/k]);
  const to=Math.min(cap,Math.max(5,F.base+(F.rise+sc)/k));return {to,from,k,cap,perMin:(F.base-S.apv)*k*60+(F.rise+sc)*60};
}
function apvPanel(){
  const a=Math.round(S.apv),D=drift(),to=Math.round(D.to),still=Math.abs(S.apv-D.to)<1.5,m=Math.abs(D.perMin),one=whatIf({apv:S.apv+1},baseFps)-baseFps(),F=fx(),B=budgetOf();
  return `<h2>Approval is ${a}%</h2><p>${still?`It has settled. It will stay near ${to}% until something changes.`:`It is ${D.to<S.apv?"slipping":"climbing"} towards <b>${to}%</b>, by about ${m<.95?"less than a point":`${r1(m)} ${r1(m)===1?"point":"points"}`} a minute.`}</p>
   <h3>Where it settles, left alone</h3><ul class="sum">${row("To begin with","Every government starts here",FX0.base)}${D.from.map(x=>row(x[0],"",pts(x[1]),x[1]<0?"down":"")).join("")}${row("Settles at",D.cap===40?"This term's challenge stops it at 40%":"",`${r1(D.to)}%`,"total")}</ul>
   ${Math.abs(F.decay-1)>.005?`<p style="margin-top:8px">It moves ${Math.round(Math.abs(1-F.decay)*100)}% ${F.decay<1?"slower":"faster"} than usual.</p>`:""}
   <h3>What it's worth</h3><p>At ${a}% every floor works at ${Math.round(apvX()*100)}% speed.${one>0?` One more point is worth ${rateFmt(one,true)} papers a second.`:""} Higher approval also wins more seats.${oppOn()?` ${pollText()}`:""}</p>
   ${confShown()?`<h3>The confidence of the House</h3><p>You have <b>${confOf(S.conf)}</b>.${S.lostTo&&S.conf<CONF.max?` Last lost to: ${memoSays(S.lostTo).replace(/^The/,"the")}.`:""} ${S.conf<CONF.max?"Win an election to get 1 back. ":""}A convention needs all ${CONF.need}. At 0 there's a snap election${spared()?`, but not before term ${S.fellT+CONF.spare}`:""}.</p>`:""}
   <h3>What you can do</h3><p>Popular briefing choices and good answers in question time lift it. Announcements usually do. Going into urgency costs ${r1(F.urgA)}.</p>${B?.about?`<p style="margin-top:8px"><b>${B.n}:</b> ${B[B.about][0].toLowerCase()+B[B.about].slice(1)}.</p>`:""}`;
}
function whyApv(){if(!shown("apv")||$("dlg").open)return;panel(apvPanel,`<button class="opt" data-x="ann"><b>Announce something</b><span></span></button>`,()=>annMenu())}
let canSave=true,savedAt=Date.now(),warned=false,paused=false;
// Only one tab may play at a time, otherwise two tabs would overwrite each other's save.
const ME=Math.random().toString(36).slice(2),TAB=KEY+"-tab";let named=true; // named: the browser took this tab's name
function mine(){
  let o=ME;if(named)try{o=localStorage.getItem(TAB)||ME}catch{}
  if(o!==ME&&!paused){paused=true;S.pending=false;S.picks=0;if(round){clearTimeout(round.timer);round=null}elsewhere()}
  return !paused;
}
// Nothing runs or saves in a paused tab, so this box has to stay. A browser lets a second or third Escape close any box, and carryOn() puts it straight back
const elsewhere=()=>show('<h2>Playing in another tab</h2><p>This tab is paused so the two do not overwrite each other. Your progress is safe.</p><button class="opt" data-x="r"><b>Play here instead</b></button>',()=>location.reload(),true);
// A tab left hidden for two minutes counts as away, just as a closed one does. Its clock stops there, and the gap is settled when you come back.
// It used to carry on at full speed for as long as the tab stayed open, which made every reform for time away pointless on a computer
let last=Date.now(),hidAt=last;
const asleep=()=>document.hidden&&Date.now()-hidAt>120000;
// A browser can refuse a write, or take one and keep nothing. So each is read back, and nothing counts as kept until it is.
// peek: what's there, or undefined when the browser won't say. stow and bin: true once the browser shows it's there, or gone
const peek=k=>{try{return localStorage.getItem(k)}catch{}},stow=(k,v)=>{try{localStorage.setItem(k,v)}catch{}return peek(k)===v},bin=k=>{try{localStorage.removeItem(k)}catch{}return peek(k)===null};
// A game changing places is two writes: the save, and the last game. A browser could refuse the second, or the page close in between, and then one government was in neither.
// So both are written down first, in one go, under MOVE. Until that's there nothing has changed. Once it is, the change will happen: now, at the next save,
// or when the page next opens, however often it's cut short. The two games are written from it, in whichever order fits, and MOVE goes last. It is never a game to play
const MOVE=KEY+"-move";let jammed=false,myMove=[]; // jammed: the browser won't say what's under MOVE, so this tab writes no more games. myMove: the change this tab made or opened with, word for word, with and without its spare room
function midMove(){ // the change that was cut short, as {main, last}. null: there isn't one. false: the browser won't say
  const raw=peek(MOVE);if(raw==null)return raw===null?null:false;
  try{const j=JSON.parse(raw),o=JSON.parse(j.last);clean(JSON.parse(j.main));clean(o.s);if(WHY[o.why]){j.raw=raw;return j}}catch{}
  return bin(MOVE)?null:false; // not one of ours
}
function endMove(){ // finishes it. True when nothing is left half done
  if(jammed)return false;const j=midMove();if(!j)return j===null;
  if(!myMove.includes(j.raw)){paused=true;elsewhere();return false} // somebody else's change: the game in this tab isn't the one it brings in, so saving here would write over it
  for(let i=0,l,m;i<2;i++){l=l||stow(LAST,j.last);m=m||stow(KEY,j.main);if(l&&m){if(!bin(MOVE))return false;myMove=[];return true}} // twice: a browser that's nearly full takes the smaller game first, and then has room for the other
  return false;
}
// damaged: a save that couldn't be opened, just as it was found. rescued: there's a copy of it, in the browser or in a file the player was given
let damaged=null,rescued=false;
// May the save be written over? Not while it's a damaged one that nobody has a copy of, and not while a change of games is half done
const canWrite=()=>(!damaged||rescued||(rescued=stow(KEY+"-unreadable",damaged)))&&endMove();
function wrote(ok){if(ok){canSave=true;savedAt=Date.now()}else{canSave=false;if(!warned){warned=true;toast("This browser is blocking saves. Save a copy from Settings.")}}return ok}
function save(){ // true once the browser has the game
  if(broken||!mine())return false;S.t=asleep()?last:Date.now(); // an idle tab's clock has stopped, and the save says when, in case the tab is closed before you come back
  return wrote(canWrite()&&stow(KEY,JSON.stringify(S)));
}
// Nothing used to catch a mistake in the game's clock. It would go wrong ten times a second, half-finished each time, and keep saving the result over a good save.
// Now three in a row stop the game and its saving, and a box says so. It can't be closed, because nothing behind it is running. One stumble is let go
let broken=null,stumbles=0; // broken: what went wrong, once the game has stopped
const stopped=()=>show(`<h2>The game has stopped</h2><p>Something went wrong, and it isn't your fault. The game has stopped, so it can't save over the game you had. ${savedText()}</p><p style="margin-top:8px">Loading the page again usually puts it right. If it keeps happening, please tell us what you were doing, with Tell the Beehive in Settings.</p><p style="margin-top:8px">What went wrong: ${esc(broken)}</p>
 <button class="opt" data-x="r"><b>Load the page again</b></button><button class="opt" data-x="copy"><b>Save a copy first</b>A file of your game as it is now.</button>`,x=>{if(x==="copy"){download(JSON.stringify(S),"beehive-save");toast(COPIED)}else location.reload()},true);
// What the browser tab says while you're looking at another one: polls, question time or the briefing that's waiting. In view it's the game's own name, which is what a bookmark keeps
const TITLE=document.title;
function tabSays(){
  const t=!document.hidden||paused||broken||S.tut>=0?"":S.camp===0?"The polls are open":S.brief==="ask"?"Question time":S.brief!==null&&shown("desk")?`Briefing: ${brief().t}`:"",want=t?`${t} | Beehive${BETA?" Beta":""}`:TITLE;
  if(document.title!==want)document.title=want;
}
function loop(){
  level();if(paused||broken||asleep())return;
  try{
    const now=Date.now(),dt=Math.max(0,(now-last)/1000);last=now;
    if(dt>120)away(dt);else if(dt>0&&(!eve||eve.done))step(dt); // the new term starts once every region is in
    if(document.hidden)tabSays();else{fall();weather(dt);paint();tour();mentionForm();mentionHome();reportMiles()}
    stumbles=0;
  }catch(e){console.error(e);if(++stumbles>=3){broken=String(e&&e.message||e).slice(0,120);stopped()}}
}

/* ============ wiring ============ */
let held=false,holdT,holdI; // press and hold repeats; the click that ends a hold is ignored
function hold(el,fn,ms){el.addEventListener("pointerdown",e=>{
  if(e.button)return;held=false;clearTimeout(holdT);clearInterval(holdI);
  holdT=setTimeout(()=>{held=true;holdI=setInterval(()=>fn(e),ms)},400);
})}
for(const ev of ["pointerup","pointercancel","blur"])addEventListener(ev,()=>{clearTimeout(holdT);clearInterval(holdI);if(held)holdT=setTimeout(()=>{held=false},300)}); // the click that ends a hold comes straight after letting go. Then the hold is over
hold($("hive"),stamp,180);
$("hive").addEventListener("click",e=>{if(!held||!e.detail)stamp(e)});
// after a mouse click, let go of the button so Space goes back to stamping
document.addEventListener("click",e=>{if(e.detail&&!$("dlg").open)e.target.closest("button,summary,a,#newsbar")?.blur()});
const KEYS=[["Space","Stamp a paper (or hold the mouse down)"],["1 to 9, 0","Hire on levels 1 to 10"],["Shift + 1 to 4","Hire in basements B1 to B4"],["M","Change how many you hire at once"],["H","Hire all: the best hires you can afford"],["R","Pass every reform you can afford"],["F","See where your papers come from"],["W","See why approval is moving"],["A","Choose something to announce, then 1 to 3"],["N","Announce it at the press conference, straight away"],["B","Pick a Budget, once a term"],["U","Go into urgency"],["Z and X","Answer a briefing, left or right"],["K","Catch the kererū"],["T","Take question time, when it's in the in-tray"],["G","Go to the regions"],["Q and E","Previous and next tab"],["?","Show this list"]];
const keyList=()=>`<dl class="keys">${KEYS.map(k=>`<dt>${k[0]}</dt><dd>${k[1]}</dd>`).join("")}</dl>`;
const help=()=>S.keys?show(`<h2>Keyboard shortcuts</h2>${keyList()}<button class="opt" data-x="ok"><b>Close</b></button>`,()=>$("dlg").close()):
  show(`<h2>Keyboard shortcuts</h2><p>These are off. Tab, Enter, Space and Escape still work.</p><button class="opt" data-x="on"><b>Turn them on</b></button><button class="opt later" data-x="ok"><b>Close</b></button>`,x=>{if(x==="on"){S.keys=true;save();paint();help()}else $("dlg").close()});
document.addEventListener("keydown",e=>{
  if(S.keys&&annOpen&&$("dlg").open&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-3]$/.test(e.key)){$("dlg").querySelectorAll(".topic")[e.key-1]?.click();return}
  if(e.ctrlKey||e.metaKey||e.altKey||$("dlg").open||e.target.matches("textarea,input"))return;
  if(S.tut===0&&!$("coach").hidden){ // the welcome covers the game as a box does, so the game's keys wait. Escape isn't an answer to it: only its two buttons are
    if(e.key===" "&&!e.target.closest("button,summary"))e.preventDefault();
    if(e.key==="Enter"&&!e.repeat&&!$("coGo").hidden&&!e.target.closest("button"))$("coGo").click();
    return;
  }
  if(e.key===" "){if(e.target.closest("button,summary"))return;e.preventDefault();if(!e.repeat)stamp(e);return}
  const d=/^Digit(\d)$/.exec(e.code);
  if(d&&S.keys){const n=+d[1];if(e.shiftKey){if(n>=1&&n<=4)hire(9+n)}else hire(n?n-1:9);return}
  if(e.repeat)return;
  if(!$("coach").hidden){
    if(e.key==="Escape"){S.tut>=0?endTour(true):closeTip();return}
    if(e.key==="Enter"&&!$("coGo").hidden&&!e.target.closest("button")){$("coGo").click();return}
  }
  if(!S.keys)return; // everything below is a shortcut. What's above works with them off too, apart from the numbers
  const go=k=>{const i=tabs.findIndex(b=>b.dataset.tab===mainOf(tab));for(let n=1;n<tabs.length;n++){const b=tabs[(i+k*n+tabs.length*n)%tabs.length];if(!b.hidden){setTab(b.dataset.tab);break}}};
  const f={m:()=>{if(!shown("bulk"))return;const b=[...document.querySelectorAll("#bulk [data-n]")],i=b.findIndex(x=>x.dataset.n===String(bulk));b[(i+1)%b.length].click()},
    r:()=>shown("ups")&&earned()&&passAll(),h:()=>shown("bulk")&&earned()&&hireAll(),f:whyForms,w:whyApv,b:pickBudget,a:annMenu,n:()=>shown("desk")&&announce(),u:()=>shown("urg")&&urgency(),z:()=>answer(0),x:()=>answer(1),k:()=>document.querySelector(".bird")?.click(),t:()=>S.brief==="ask"&&answer(0),g:()=>regOn()&&setTab("reg"),q:()=>go(-1),e:()=>go(1),"?":help}[e.key.toLowerCase()];
  if(f)f();
});
$("hive").addEventListener("keydown",e=>{if(e.repeat&&(e.key==="Enter"||e.key===" "))e.preventDefault()});
$("budB").onclick=pickBudget;$("aim").onclick=()=>$("t-elect").click();$("mhP").onclick=()=>{if(S.tut<0)whyForms()};$("mhA").onclick=()=>{if(S.tut<0)whyApv()};$("whyF").onclick=whyForms;$("whyA").onclick=whyApv;$("announce").onclick=e=>{if(sure||!e.detail)annMenu()};$("urgency").onclick=e=>{if(sure||!e.detail)urgency()};$("callEl").onclick=callElection;
// Where the in-tray pops up over the Beehive, or sideways takes the place of the two buttons, a briefing can land under a thumb that's busy stamping or announcing. So a press only answers it if it began on the in-tray, half a second after the last stamp and a second after the briefing landed. After three seconds any press does, so tapping again and again always gets an answer
let stampedAt=-1e9,meant=true;const popped=()=>document.documentElement.matches(".pop,.over");
// When the bar comes or goes, Announce and Urgency move. For three seconds after that, a press straight after a stamp was meant for the Beehive
let movedAt=-1e9,sure=true;
for(const k of ["announce","urgency"])$(k).addEventListener("pointerdown",()=>{const now=performance.now(),up=now-movedAt;sure=up>=3000||now-stampedAt>=500&&(up>=400||k==="announce");if(!sure)stampedAt=now}); // Announce only opens a box, so it needn't wait
$("hive").addEventListener("pointerdown",()=>{stampedAt=performance.now();meant=false});
$("tray").addEventListener("pointerdown",()=>{const now=performance.now(),up=now-landedAt;meant=!popped()||up>=1000&&now-stampedAt>=500||up>=3000;if(!meant)stampedAt=now});
$("tray").onclick=e=>{if((slim||lined)&&S.brief!==null){if(meant||!e.detail)openBrief();return} // anywhere on the line opens it
  const b=e.target.closest("[data-k]");if(b&&(meant||!e.detail||!popped()))answer(+b.dataset.k)};
$("ups").onclick=e=>{const b=e.target.closest("[data-u]");if(b)reform(b.dataset.u)};
$("bulk").onclick=e=>{const b=e.target.closest("[data-n]");if(b)setBulk(+b.dataset.n||b.dataset.n)};$("hireAll").onclick=hireAll;
[tabs,subs].forEach(set=>set.forEach((b,i)=>{const id=b=>b.dataset.tab||b.dataset.sub,ok=b=>!b.hidden&&!b.classList.contains("away");
  b.onclick=()=>{const t=id(b);if(phone&&mainOf(tab)===t)(squat?$("game"):$("p-"+tab)).scrollTo({top:0,behavior:smooth()});else setTab(t)}; // pressing the open tab goes back to its top
  b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){let j=i;do j=(j+d+set.length)%set.length;while(!ok(set[j]));setTab(id(set[j]));set[j].focus({preventScroll:true})}}}));
$("passAll").onclick=()=>passAll();$("cabs").onclick=e=>{const b=e.target.closest("[data-m]");if(b)appoint(b.dataset.m)};
const pickOne=(id,f)=>$(id).onclick=e=>{const b=e.target.closest("button");if(b){f([...$(id).children].indexOf(b));save();paint()}},flip=(id,f)=>$(id).onclick=()=>{f();save();paint()};
pickOne("bigB",i=>{S.big=i;looks()});pickOne("numB",i=>S.num=i?"sci":"words");flip("hcB",()=>{S.contrast=!highC();S.hcSet=true;looks()});flip("skyB",()=>{S.sky=!S.sky;weather()});flip("papB",()=>S.paper=!S.paper);flip("barB",()=>S.bar=!S.bar);flip("nitB",()=>S.quick=!S.quick);flip("kbdB",()=>S.keys=!S.keys);
flip("relB",()=>{S.relaxed=!S.relaxed;if(S.brief==="ask")tray()});
$("conB").onclick=()=>trialDue()?pickTrial():convene();$("legB").onclick=()=>legacy();$("dares").onclick=e=>{const b=e.target.closest("[data-c]");if(b){S.nextCh=S.nextCh===b.dataset.c?null:b.dataset.c;save();paint()}};$("dareQ").onclick=()=>{S.ch=null;toast("Challenge dropped. No harm done.");save();paint()};$("keyB").onclick=help;$("tourB").onclick=startTour;
const rename=e=>{S.pm=tidyName(e.target.value);save()};
$("pmNew").oninput=$("pmSet").oninput=rename;$("pmNew").onblur=()=>{if(pinned!==null)scrollTo(0,pinned)}; // the keyboard may have pushed the page up
$("pmNew").onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();e.target.blur();nextStep()}};
$("pmSet").onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)e.target.blur()};
$("pmSet").onchange=()=>toast(S.pm?`The letterhead now says ${S.pm}.`:"The letterhead now just says Prime Minister.");
$("nx").onclick=goNext;$("coGo").onclick=()=>S.tut>=0?nextStep():closeTip();$("coSkip").onclick=()=>endTour(true);
/* ---- phones ---- */
// Up to 900px wide, or up to 500px tall, the game is one tab at a time and the page never moves. style.css draws it from two classes, and a few parts change places here
// The sideways layout needs the width of a phone on its side. A computer zoomed to 300% or 400% is just as short, but far narrower. That's squat: the upright layout, with everything between the top bar and the tabs scrolling together
const PHONE=matchMedia("(max-width:900px),(max-height:500px)"),SIDE=matchMedia("(max-height:500px) and (min-width:560px)"),LOW=matchMedia("(max-height:500px)");
let shapedW=0;
function shape(){
  const p=PHONE.matches,s=p&&SIDE.matches,q=!s&&LOW.matches;if(shapedW&&p===phone&&s===side&&q===squat)return;
  if(shapedW===innerWidth&&TOUCH)return; // a phone that keeps its width hasn't turned: that's only the keyboard
  shapedW=innerWidth;phone=p;side=s;squat=q;const c=document.documentElement.classList;c.toggle("ph",p);c.toggle("side",s);c.toggle("squat",q);
  if(p){$("game").append($("campN"),$("nx"),$("tabs"));$("mhI").append($("t-prog"),$("t-set"));$("mhA").append($("apvM"));$("elTerm").append($("term"),$("day"))}
  else{$("top").append($("campN"),$("nx"),$("tabs"));$("tabs").append($("t-prog"),$("t-set"));$("mrow").prepend($("apvM"));document.querySelector(".approval").append($("term"),$("day"))}
  (s?$("p-home"):$("scene")).append(document.querySelector(".desk"));
  $("t-home").hidden=!p;css($("coach"),"width","");fitSig="";tourEl=null;
  if(!p&&tab==="home")setTab("hire");
}
const reshape=()=>{const now=()=>[phone,side,squat].join(),was=now();shape();if(was!==now()){paint();tour()}};
addEventListener("resize",reshape);for(const q of [PHONE,SIDE,LOW])q.addEventListener("change",reshape); // Firefox and Safari can send "resize" before the queries above have caught up
for(const ev of ["resize","scroll"])addEventListener(ev,()=>{if(!$("coach").hidden)tour()},{passive:true});
// A phone's page never scrolls, but an iPhone can leave it scrolled by the height of the clock: after it's turned and turned back, or when you come back to a game on the Home Screen.
// It looks right, but every tap lands that far from the finger, so only something as big as the Beehive still works. This puts it back, unless it moved to make room for the keyboard or for a zoom
function level(){
  const v=window.visualViewport;if(!phone||!(scrollX||scrollY||v?.offsetLeft||v?.offsetTop)||(v?.scale||1)>1.01||document.activeElement?.matches("#pmNew,#pmSet"))return;
  scrollTo({left:0,top:0,behavior:"instant"});
}
// Safari on an iPhone measures the page part way through a turn, while it's still wide. Then it can keep those heights when the page narrows, so a button's words wrap and hang out of the bottom.
// Once a turn has settled, this takes away everything with words in it and puts it back before anything is drawn, so it's all measured again. Not while someone is typing, or the keyboard would close, and it waits for a page that's still scrolling, or it would stop short
const lying=()=>innerWidth>innerHeight;
let settling=[],lay=lying(),turnedAt=0;
function remeasure(){
  if(!phone||document.activeElement?.matches("#pmNew,#pmSet"))return;
  if(lay!==lying()){lay=!lay;turnedAt=Date.now()}if(Date.now()-turnedAt>3000)return; // nothing has turned
  if(Date.now()-slid<150){settling.push(setTimeout(remeasure,200));return}
  const g=$("game"),at=[g,...g.querySelectorAll(".pane:not([hidden]),.tray")].map(n=>[n,n.scrollTop]);
  g.classList.add("anew");g.offsetHeight;g.classList.remove("anew");for(const [n,y] of at)n.scrollTop=y;
}
addEventListener("scroll",()=>{slid=Date.now()},{capture:true,passive:true});
addEventListener("resize",()=>{settling.forEach(clearTimeout);settling=[60,350,1000].map(t=>setTimeout(remeasure,t))}); // a slow phone can still be turning after the first
const groundWatch=new ResizeObserver(ground);groundWatch.observe($("scene"));groundWatch.observe($("hive")); // the buttons below can change height too
new ResizeObserver(()=>layNews()).observe($("newsbar")); // a turned phone, or a new text size, and the headline has other lines
$("vol").oninput=e=>{S.vol=e.target.value/100;paint()};$("vol").onchange=()=>{if(S.vol)S.loud=S.vol;sound("ribbon");save()};
flip("spk",()=>{S.vol=S.vol?0:S.loud;sound("ribbon")});
function looks(){const c=document.documentElement.classList;c.toggle("big1",S.big===1);c.toggle("big2",S.big===2);c.toggle("hc",highC())}
function download(text,name,type="application/json"){ // name: without the date and the ending
  const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement("a"),d=new Date(),two=n=>String(n).padStart(2,"0");
  a.href=u;a.download=`${name}-${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}.${type==="application/json"?"json":"txt"}`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}
const saveCopy=()=>{save();download(JSON.stringify(S),"beehive-save")},COPIED="Copy saved. Check your downloads.";
$("exp").onclick=()=>{saveCopy();toast(COPIED)};$("homeB").onclick=()=>keepBox();
/* ---- your last game ---- */
// Starting over, or opening a copy, used to erase the game being played, with no way back. It's now put away in the browser, and Settings can bring it back.
// Only one is kept, the latest, so a box says when another will be pushed out. Bringing one back swaps the two, so that loses nothing
const LAST=KEY+"-last",WHY={over:"you started over",copy:"you opened a copy",swap:"you brought the other one back"};
let lastGame=null; // {at, why, g}: when it was put away, what for, and the game
function readLast(raw=peek(LAST)){lastGame=null;try{const o=JSON.parse(raw);if(o&&WHY[o.why])lastGame={at:+o.at||0,why:o.why,g:clean(o.s)}}catch{}}
const hasGame=g=>g.all>0||g.terms>1, // a game with nothing in it isn't worth keeping, or asking about
  willKeep=()=>hasGame(S)&&canSave; // will the game being played be put away?
// In plain words, for Settings. A box needs esc(), because the name is the player's own
const gameIs=(g,papers)=>`${g.pm?g.pm+", ":""}term ${fmt(g.terms)}, ${fmt(g.seats)} ${g.seats===1?"seat":"seats"}${papers?`, ${fmt(g.all)} papers processed`:""}`;
const ago=t=>{const m=Math.floor((Date.now()-t)/60000),h=Math.floor(m/60),d=Math.floor(h/24),n=(x,w)=>`${x} ${w}${x===1?"":"s"} ago`;return m<1?"just now":h<1?n(m,"minute"):d<1?n(h,"hour"):n(d,"day")};
// Puts another game in play. Nothing is touched until the new one is ready to write.
// why: the box promised to keep the game being played, so it's put away as the last game ("over", "copy" or "swap"). The two change places under MOVE, or not at all.
// Without it the game being played just goes. lone: the new one is the last game itself, and that copy goes only once the browser has this one.
// Says "kept" when the browser has all of it, "loose" when the new game is only in this tab, and "" when nothing has changed
const BLOCKED=", but this browser is blocking saves.";
function bringIn(game,why,lone){
  if(broken||!mine())return "";
  const at=Date.now();game.t=at;const main=JSON.stringify(game);let ok;
  if(why){
    S.t=asleep()?last:at;const old=JSON.stringify({at,why,s:S}),j=JSON.stringify({main,last:old});
    // It goes in first with room to spare, as much as both games, so a browser that takes it has room to finish the job. Then the spare room is given back
    const big=j+" ".repeat(main.length+old.length),on=canWrite()&&(stow(MOVE,big)||!bin(MOVE)&&(peek(MOVE)===big||(jammed=true)&&false)); // not taken, and not seen to be gone either: unless it's there after all, stop writing
    if(!on){if(jammed)wrote(false);else toast("This browser wouldn't keep the game you're playing, so nothing has changed.");return ""}
    myMove=[j,big];stow(MOVE,j);
    readLast(old);S=game;ok=endMove();
  }else{S=game;ok=canWrite()&&stow(KEY,main);if(ok&&lone&&bin(LAST))lastGame=null}
  canSave=ok;if(ok)savedAt=at;else warned=true; // the message that follows says so
  return ok?"kept":"loose";
}
const pushedOut=()=>lastGame?`<p style="margin-top:8px"><b>Only one is kept.</b> The one there now goes for good: ${esc(gameIs(lastGame.g))}.</p>`:"";
$("lastB").onclick=()=>{
  if(!lastGame||$("dlg").open||paused)return;const {g}=lastGame;
  const go=()=>useSave(g,"Your last game is back.",hasGame(S)&&"swap",true);
  if(!hasGame(S)){go();return} // nothing to lose
  show(`<h2>Bring back your last game?</h2><p>It replaces the game in this browser. That one is kept as your last game instead, so you can swap back.</p><p style="margin-top:8px"><b>Your last game:</b> ${esc(gameIs(g,true))}<br><b>In this browser:</b> ${esc(gameIs(S,true))}</p>
   <button class="opt" data-x="y"><b>Bring it back</b></button><button class="opt" data-x="n"><b>Keep playing this one</b></button>`,x=>{$("dlg").close();if(x==="y")go()},false,{sure:true});
};
const readSave=t=>{t=t.replace(/^\uFEFF/,"").trim();return clean(JSON.parse(t[0]==="{"?t:atob(t)))}; // older versions gave out codes; one pasted into a text file still opens
function useSave(game,said="Copy opened.",why,lone){
  game.miles=MILES.map(s=>s.id).filter(id=>game.miles.includes(id)||S.miles.includes(id)); // so nothing is counted twice
  const how=bringIn(game,why,lone);if(!how)return;
  booted=false;looks();tourAt=tip=back=null;replay=false;last=Date.now();toasts.length=0;lights();tray();setBulk(1);toast(how==="kept"?said:said.replace(/\.$/,BLOCKED));
  carryOn();
}
$("imp").onclick=$("coBring").onclick=()=>$("file").click();
$("file").onchange=async e=>{
  const f=e.target.files[0];if(!f)return;let game;
  try{if(f.size>1e6)throw Error("too big");game=readSave(await f.text())}catch{toast("That isn't a copy of a Beehive game. Your game hasn't changed.");return}finally{e.target.value=""}
  if($("dlg").open||paused)return;
  if(!hasGame(S)){useSave(game);return} // nothing to lose
  const k=willKeep();
  show(`<h2>Open this copy?</h2><p>It replaces the game in this browser${k?", which is kept as your last game. Settings can bring it back":""}.</p>${k?pushedOut():""}<p style="margin-top:8px"><b>In the copy:</b> ${esc(gameIs(game,true))}<br><b>In this browser:</b> ${esc(gameIs(S,true))}</p>
   <button class="opt" data-x="y"><b>Open the copy</b></button><button class="opt" data-x="n"><b>Keep playing this one</b></button>`,x=>{$("dlg").close();if(x==="y")useSave(game,"Copy opened.",k&&"copy")},false,{sure:true});
};
$("wipe").onclick=()=>{const k=willKeep();show(`<h2>Start over?</h2>${k?`<p>You'll begin again with no seats, honours or papers. This game is kept as your last game, and Settings can bring it back.</p>${pushedOut()}<button class="opt" data-x="y"><b>Start over</b></button>`:`<p>This erases your seats, honours and papers in this browser. It can't be undone.</p><button class="opt" data-x="y"><b>Erase and start over</b></button>`}<button class="opt" data-x="n"><b>Keep my game</b></button>`,x=>{
  $("dlg").close();if(x!=="y")return;const {vol,loud,big,contrast,hcSet,keys,sky,relaxed,paper,num,told,quick,miles}=S,how=bringIn(Object.assign(fresh(),{vol,loud,big,contrast,hcSet,keys,sky,relaxed,paper,num,told,quick,miles}),k&&"over");
  if(how){toasts.length=0;tourAt=tip=back=null;replay=naming=false;lights();tray();setBulk(1);setTab(phone?"home":"hire");toast("New government sworn in"+(how==="kept"?".":BLOCKED))}},false,{sure:true})};
addEventListener("pagehide",save);document.addEventListener("visibilitychange",()=>{if(document.hidden){hidAt=Date.now();save()}else mine();tabSays()});

named=stow(TAB,ME); // a browser that kept an older tab's name and won't take this one would say "Playing in another tab" for good. It can't save either, so there's nothing to protect
drawHive();drawChamber();buildLists();drawMap();drawWeather();
let gone=0,newcomer=true;
// A change of games that was cut short comes first, before anything is read, credited or saved. The game to open is the one it was bringing in, whether or not the browser can finish the writing yet
const pend=midMove();jammed=pend===false;if(pend)myMove=[pend.raw];
try{const raw=pend?pend.main:localStorage.getItem(KEY);if(raw){newcomer=false;S=clean(JSON.parse(raw));gone=(Date.now()-S.t)/1000}}catch{
  S=fresh();damaged=peek(KEY)||null;if(damaged)rescued=stow(KEY+"-unreadable",damaged); // keep a copy rather than overwrite it. Without one, canWrite() leaves the damaged save where it is
}
if(pend)canSave=endMove();
// It used to be set aside without a word, and a new game started as if nothing had happened
const tellDamaged=()=>show(`<h2>Your saved game couldn't be opened</h2><p>Something damaged it, and it isn't your fault. ${rescued||!damaged?"The damaged copy has been kept, and a new game has started.":"This browser wouldn't keep a spare copy, so the damaged one is still here. A new game has started, but it won't be saved over it."}</p><p style="margin-top:8px">If you saved a copy earlier, Settings can open it.${lastGame?" Your last game is there too.":""} Please tell us this happened, with Tell the Beehive in Settings, so we can stop it.</p>
 <button class="opt" data-x="file"><b>Save the damaged copy as a file</b>${rescued||!damaged?"In case it can be mended later.":"Then the new game can be saved in its place."}</button><button class="opt" data-x="ok"><b>Start the new game</b></button>`,x=>{$("dlg").close();if(x==="file"){download(damaged,"beehive-save-damaged","text/plain");rescued=true;toast(COPIED)}});
readLast(pend?pend.last:undefined);looks();shape();weather();setInterval(()=>{season=seasonOn(new Date())},600000);
lights();tray();setBulk(1);setTab(phone?"home":"hire");news();
if(gone>60)away(gone);
if(damaged)tellDamaged();
if(!$("dlg").open)carryOn(); // if it is, closing it does this
$("verS").textContent=`Version ${VERSION}${BETA?" Beta":""}`;if(newcomer&&!BETA){try{localStorage.setItem(SEEN,CHANGES[0].v)}catch{}}else newsOnce(); // nothing is news to a new player, unless they've come to try the beta
reportOpen();
$("newB").onclick=()=>whatsNew();$("infoB").onclick=()=>about();
setInterval(loop,100);setInterval(save,10000);setInterval(news,11000);setInterval(turnNews,200);readWeek();setInterval(readWeek,3600000);
