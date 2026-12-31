// One simulated player, shared by pacing.js, habits.js and simulation-rules.js. Not a test itself: nothing here runs unless one of those asks.
// simulate(o) runs inside the game's page and plays one whole game from a seed. run(jobs) opens the pages and hands back one row a game.
// Nothing here changes the game players get. Anything that watches or reorders the desk is put on in the test page only.
//
// What a caller chooses (all optional but seed):
//  seed      a whole number. The same seed and choices always give the same game
//  profile   "legacy": the player these tools had up to 1.7.5, kept for comparing old numbers with new. It reaches past the screen in places, listed below
//            "ui": only does what the screen lets a player do, when it lets them
//  activity  "active" stamps and answers all the time, "casual" looks in now and then, "away" is casual and gone for awayFor seconds after every awayEvery
//  way       how decisions are made: careful, canny, random, reckless or ignore (see habits.js). Left out, it takes the first answer, as pacing.js always did
//  budget    random, none, best, or a Budget's id
//  read      seconds a briefing is on the desk before it's answered (ui only)
//  pick      seconds the clause picker, or the trial box, is open before a choice is made (ui only)
//  visits    send a minister to the regions. ui: on for active. legacy: its check never let one go, and that is kept
//  want, build, sayAt   as in pacing.js: clauses to wait for, "doors", where to announce
//  setup     JavaScript run once on the new game, to start from somewhere else: "S.ch='hands'"
//  until     JavaScript that ends the game early when it's true: "S.trips>0". The game ends when the constitution is finished, whichever comes first
//  watch     false leaves the watchers off, to show they change nothing. The counts they keep are then empty
//  before    JavaScript run once before the first step, after the watchers are on. For an experiment's own scheduling, so it never has to live in src/
//  maxMinutes, wallMs   where to give up: minutes of the game's time, and milliseconds of this computer's. Either one stops the game and says so in row.stop
//
// Where legacy reaches past the screen, and ui doesn't:
//  travel    legacy asked !S.trip, and S.trip is a list, so it never sent anyone. ui sends its third minister, when they're in the building, to the grumpiest region with nobody visiting
//  unlocks   Pass all and Hire all arrive with the first election win (earned()). Before that ui passes one reform and hires a few people each time it looks. legacy pressed Pass all from the first second
//  term one  legacy announced before the Announce button was on the screen. ui reads the approval tip first, as the game asks, and waits for the button
//  clauses   legacy chose a clause the instant the box opened and cleared the desk after. ui leaves the box open for `pick` seconds of the game's time, and leaves the desk alone
//  reading   legacy's active player answered in the same half second a briefing landed. ui waits `read` seconds
//  cabinet   legacy wrote ministers straight into the list. ui appoints them
//  challenges  ui doesn't stamp during Hands off. Visits stay allowed during Empty chairs: that is the owner's rule. The game itself holds the others
// Both still stand in for question time, the kererū and urgency with sums of their own, and go straight to the result of an election. Those are the same in both, so they don't explain a difference between them.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execSync}=require('child_process'),{chromium,GAME}=require('./play');

function simulate(o){
  const ui=o.profile==='ui',smart=o.activity==='active',leaves=o.activity==='away',way=o.way||null,plan=o.budget||'random',seed=o.seed,WANT=o.want||1;
  const read=ui?o.read??4:0,pickFor=ui?o.pick??6:0,travels=o.visits??(ui&&smart),code=s=>s?new Function('S','X',`return (${s})`):null;
  let sd=seed*7919+1;Math.random=()=>{sd=sd+0x6D2B79F5|0;let x=Math.imul(sd^sd>>>15,1|sd);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
  const RANK=leaves?['rain','top','feel','lolly','belt','diy','ribbon','birds','roads']:smart?['diy','top','roads','belt','birds','feel','ribbon','lolly','rain']:['top','feel','lolly','belt','diy','ribbon','birds','roads','rain'];
  const DOORS=o.build==='doors',PREF=DOORS?['stamp','pencil','team','kettle','bolt','round','bird','car','mind','nap','view','calm','wit']:['pencil','team','stamp','kettle','bolt','round','bird','car','mind','nap','view','calm','wit'];
  const log=[],f0={},DS=[],HG=[],UR=[],LD=[];let t=0,CB=null,stop=null;
  // X is the row. Counts start at nothing and only ever go up
  const X={terms:[],briefs:0,short:0,beats:0,last:0,falls:0,kept:0,broke:0,passed:0,failed:0,first:0,clauses:[],answers:{},sent:0,pickWait:0,away:0,quickest:null,
    early:{passAll:0,announce:0},campaign:{stops:0,callbacks:0,lastStops:0,lastCallbacks:0},offers:TALES.map(()=>0),replies:TALES.map(()=>0),sentBack:0};
  const min=()=>+(t/60).toFixed(1),bump=(o,k)=>{o[k]=(o[k]||0)+1};

  /* ---- the screen, switched off ---- */
  paint=toast=sound=lights=tray=save=()=>{};show=(x,cb)=>{CB=cb};$('dlg').close=()=>{};flash=()=>{};night=()=>{};strip=()=>{};
  backNote=()=>{back=null}; // the note for coming back wants a real box to put its buttons in
  releaseBird=()=>{if(Math.random()<(smart?.7:.25)){S.birds++;S.tk++;Math.random()<.5?S.fever=fx().fever:earn(Math.max(50,baseFps()*300))}};
  S=fresh();season=null;S.tut=-1;S.gentle=true;
  if(o.setup)code(o.setup)(S,X);

  /* ---- watching, which changes nothing: no random numbers are drawn and nothing in the game is written ---- */
  // The last story is the one that belongs to the last part. It's known here by its place in the list, never by name
  const LAST=TALES.reduce((a,T)=>(T.act||0)>(a.act||0)?T:a),LI=TALES.indexOf(LAST),lastPart=()=>S.laws.length===LAST.act&&!S.done;
  const story={index:LI,partAt:null,openings:0,chances:0,reached:0,lostTo:{},refused:{},dueLostTo:{},offers:0,offerAt:[],answers:[],sentBack:0,outcome:null,endAt:null};
  let cur=null;if(o.watch!==false){
  const kind=k=>typeof k==='number'?'briefing':k==='tale'?'other story':k;
  {const was=deskNext;deskNext=()=>{
    if(!lastPart()){const k=was();if(k==='tale')X.offers[TALES.findIndex(T=>T.id===S.beat.id)]++;return k}
    const q=S.tales.find(x=>x.id===LAST.id),state=S.past[LAST.id]?'told':q?q.w<=0?'due':'waiting':'unopened';
    cur={reached:false,why:null};const k=was(),c=cur,mine=k==='tale'&&S.beat.id===LAST.id;cur=null;
    if(k==='tale')X.offers[TALES.findIndex(T=>T.id===S.beat.id)]++;
    story.openings++;if(mine){story.offers++;story.offerAt.push(min())}
    if(state==='unopened'){story.chances++;if(c.reached)story.reached++;if(!mine)c.reached&&c.why?bump(story.refused,c.why):bump(story.lostTo,kind(k))}
    if(state==='due'&&!mine)bump(story.dueLostTo,kind(k));
    return k}}
  {const was=taleNext;taleNext=(fresh=true,own=false)=>{
    const why=!cur||!fresh?null:!taleOn()||S.talks?'off':S.tales.some(x=>x.w<=0)?null:S.begun>=TALE.term?'one a term':S.tales.length>=TALE.most?'queue full':'chance';
    const r=was(fresh,own);if(cur&&fresh){cur.reached=true;cur.why=r?null:why||'chance'}return r}}
  {const was=taleMove;taleMove=(k,e)=>{const {id,b}=S.beat,i=TALES.findIndex(T=>T.id===id);X.replies[i]++;if(i===LI)story.answers.push([b,k,min()]);
    const r=was(k,e);if(i===LI&&S.past[id]&&story.endAt===null){story.outcome=S.past[id];story.endAt=min()}return r}}
  {const was=taleBack;taleBack=()=>{if(S.brief==='tale'&&S.beat){X.sentBack++;if(S.beat.id===LAST.id)story.sentBack++}return was()}}
  {const was=nextStop;nextStop=()=>{const q=was(),back=typeof q==='string';X.campaign.stops++;if(back)X.campaign.callbacks++;if(lastPart()){X.campaign.lastStops++;if(back)X.campaign.lastCallbacks++}return q}}
  {const was=answer;answer=k=>{const b=S.brief,n=S.briefs,key=typeof b==='number'?'briefing':b,at=b==='bill'?S.bill.at:null;was(k);if(S.briefs>n||b==='bill'&&S.bill?.at!==at)(X.answers[key]??=[0,0])[k]++}}
  {const was=sendTo;sendTo=(m,i)=>{const n=S.trip.length;was(m,i);if(S.trip.length>n)X.sent++}}
  {const was=passAll;passAll=q=>{const n=S.ups.length,hid=!earned();was(q);if(hid&&S.ups.length>n)X.early.passAll++}}
  {const was=announce;announce=(...a)=>{const hid=!shown('desk'),r=was(...a);if(hid&&r)X.early.announce++;return r}}
  }
  if(o.before)code(o.before)(S,X);

  /* ---- decisions ---- */
  const budget=()=>{if(plan==='none')return;if(typeof BUDGETS==='undefined'){deliver(smart?[5,3,2,0,0]:[2,2,2,2,2],true);return}
    let best=plan==='best';if(BUDGETS.some(b=>b.id===plan)){const b=BUDGETS.find(b=>b.id===plan);if(b.can&&!b.can(S))return;if(ui){onTable();if(!S.offer.includes(plan))best=true;else S.offer=[plan]}else S.offer=[plan]}else onTable();
    const of=S.offer;deliver(best?RANK.find(x=>of.includes(x)):of[Math.floor(Math.random()*of.length)])};
  const pick=()=>startBill([...S.bill.of].sort((a,b)=>whatIf({bill:{id:b,at:'law'}},baseFps)-whatIf({bill:{id:a,at:'law'}},baseFps))[0]);
  // safe: voters can spare the approval, nothing else is in the news, and this choice can't start a scandal
  const safe=Q=>typeof Q==='number'&&S.apv>=60&&!S.scandal&&!(brief().o[1][1].a<=-6);
  const risky=Q=>way==='reckless'||way==='random'&&Math.random()<.5||way==='canny'&&safe(Q);
  // the first answer is the straight way and the second is the shortcut, for briefings and scandals. If one can't be paid for, take the other
  // stories: canny takes the shortcut late in a term with confidence to spare, so it helps this election and comes back after it. Careful and canny share the credit when they're short of confidence, and take the blame unless it would bring them down
  const tale=()=>{const b=S.beat.b;let k;if(b==='good')k=S.conf<CONF.max&&way!=='reckless'?1:0;else if(b==='blow')k=way==='reckless'?1:0;else k=way==='reckless'||way==='random'&&Math.random()<.5||way==='canny'&&S.conf>=2&&(S.age>TERM.call*.6||S.camp!==null)?1:0;
    if(k&&b!=='good'&&b!=='blow')X.short++;X.beats++;X.briefs++;X.last=Math.round(t/60);answer(S.beat.flip?1-k:k)};
  // bills, partners and the Other Leader: careful and canny take the advice and agree, reckless does neither, random tosses a coin. ignore is careful, but never picks a bill, leaves the partner in the in-tray and only looks at the sums he was used to
  const extra=()=>{if(way==='ignore'){if(S.brief==='bill')answer(1);return}if(S.brief==='bill'&&S.bill.at==='draft')return pick();const third=S.brief==='bill'&&S.bill.at==='third';answer(!third&&(way==='reckless'||way==='random'&&Math.random()<.5)?1:0);if(third)S.bill.at==='law'?X.passed++:X.failed++};
  const reply=()=>{
    if(!way){if(S.brief==='bill'&&S.bill.at==='draft')pick();else answer(S.brief==='tale'&&S.beat.flip?1:0);return} // pacing.js: the first answer, whatever it is
    if(S.brief==='tale')return tale();if(S.brief==='bill'||S.brief==='favour')return extra();
    const Q=S.brief,n=S.briefs,k=(typeof Q==='number'||Q==='scandal')&&risky(Q)?1:0;let took=k;answer(k);if(S.brief===Q&&S.briefs===n){took=1-k;answer(took)}if(S.briefs>n){X.briefs++;if(took&&(typeof Q==='number'||Q==='scandal'))X.short++}};
  const tick=()=>{t+=.5;step(.5)},wait=sec=>{const cb=CB;for(let i=0;i<sec*2;i++)tick();X.pickWait+=sec;CB=cb}; // a box is open: time passes and nothing is pressed
  const poll=snap=>{
    const g=snap?snapGain():seatGain(),pr=promise();if(DOORS&&S.cab.includes('auto'))DS.push(doorsVal()*skill('auto')/baseFps());
    log.push([(snap?'FALL_L':'ELECT_L')+Math.round(lead()),Math.round(t/60),'+'+g,'apv'+Math.round(S.apv),'promise:'+(pr?pr.kept(S):'-')]);
    const kept=promise()?.kept(S);runElection(snap);X.terms.push(min());if(snap)X.falls++;else if(kept)X.kept++;else if(kept!==undefined)X.broke++;
    if(S.talks){HG.push(S.terms);if(!smart)termTick(61);const P=DOORS?PARTNERS.find(p=>p.id==='farm'):PARTNERS[2],w=asks(P);sign(P.id,w.slice(1))}else{S.partner=DOORS?'farm':S.seats>=61?'alone':'handshake';if('guest'in S)askSeat()}
    S.pending=false;if(S.guest?.at==='ask'){offerSeat();CB('y')}/* from version 1.6.0 */if('askP' in S)S.promise='tray';/* before version 29 */
    [...(DOORS?['auto']:[]),'stat','bird','freeze','deleg','chief','news'].forEach(m=>{if(S.cab.length<slots()&&!S.cab.includes(m)){if(ui)appoint(m);else S.cab=[...S.cab,m]}})};

  /* ---- the game ---- */
  const T0=performance.now(),until=code(o.until),most=60*(o.maxMinutes||60*(smart?40:120)),wall=o.wallMs||0;let deskAt=null;
  while(!S.done&&!(until&&until(S,X))){
    if(t>=most){stop='simtime';break}if(wall&&performance.now()-T0>wall){stop='wall';break}
    tick();if(leaves&&t%(o.awayEvery||1800)===0){away(o.awayFor||43200);X.away+=o.awayFor||43200}
    const cps=ui&&S.ch==='hands'?0:smart?(t%600<200?4:.5):(t<900?3:.1);S.clicks+=cps*.5;S.tc+=cps*.5;earn(clickVal()*cps*.5);
    if(S.brief===null)deskAt=null;else if(deskAt===null)deskAt=t;
    if(S.brief!==null&&S.brief!=='ask'&&(smart||t%60<1)&&t-deskAt>=read){X.quickest=Math.min(X.quickest??1e9,t-deskAt);reply()}
    if((smart?S.annN>0:t%600===0)&&(!ui||shown('desk')))while(S.annN>0){const at=o.sayAt||'any',C=cards(),best=way!=='ignore'&&lineNow()&&C.find(c=>c.k===lineNow().works);if(!announce(at==='any'?(best||C[Math.floor(Math.random()*3)]).at:at))break}/* before version 1.6.0 each topic said what it gave */
    if(budgetDue())budget();
    if((smart?t%5===0:t%600===0)&&S.urgCd<=0&&S.urg<=0&&!S.talks&&S.terms>1&&S.apv-fx().urgA>=(smart?55:40)){S.tu++;S.urg=fx().urgLen;S.urgCd=fx().urgCd;opinion(-fx().urgA);UR.push(1)}
    if(S.brief==='ask'&&(smart||Math.random()<.01)){if(clueAsked())clueSeen();S.brief=null;S.askT=0;S.nextAsk=GAP.ask+60;S.nextBrief=GAP.brief+35;for(let i=0;i<3;i++)if(Math.random()<.75){opinion(2);rival(OPP.askRight)}else{opinion(-1);rival(OPP.askWrong)}}
    if(regOn()&&t%(smart?10:60)===0){
      let i=-1,c=1e999;REGIONS.forEach((_,k)=>{if(S.works[k]<3&&workCost(k)<c){c=workCost(k);i=k}});
      if(i>=0&&c<baseFps()*(smart?90:300)&&c<=S.forms){fund(i);if(built()===1||built()%12===0)log.push(['P'+built(),Math.round(t/60)])}
      if(!ui){if(smart&&!S.trip&&S.cab.length>2)sendTo(S.cab[2],Math.floor(Math.random()*16))} // never true: an empty list isn't nothing. Kept, so old numbers can be made again
      else if(travels&&!S.trip.length&&S.cab.length>2&&here(S.cab[2])){let r=-1;REGIONS.forEach((_,k)=>{if(!visitor(k)&&(r<0||S.moods[k]<S.moods[r]))r=k});if(r>=0)sendTo(S.cab[2],r)}}
    if(oppOn())LD.push(lead());
    if(t%(smart?2:30)===0){
      if(ui&&early()&&!S.tips.includes('apv')&&(S.own[1]>0||S.own[0]>=8))S.tips.push('apv'); // the tip about approval, read and closed. Announcing and briefings follow it
      const byHand=ui&&!earned();
      if(!byHand)passAll(true);else if(shown('ups')&&!noReforms()){const u=mults().left.find(u=>u.show(S)&&upCost(u)<=S.forms);if(u)reform(u.id)}
      for(let k=0;k<(smart?3:byHand?o.byHand||6:60);k++){let b=-1,v=1e999;for(let i=0;i<14;i++)if(isOpen(i)){const c=costOf(i,1)/deptEach(i);if(c<v){v=c;b=i}}const nx=S.own.findIndex(n=>!n);if(nx>0&&costOf(nx,1)<=baseFps()*300)b=nx;if(!hire(b,1,true))break;const key=LV(b);if(!f0[key]){f0[key]=1;log.push(['L'+key,Math.round(t/60)])}}}
    if(typeof trialDue==='function'&&trialDue()&&t%30===0){const id=DRAFTS[seed%DRAFTS.length].id;if(ui)wait(pickFor);putOnTrial(id);log.push(['TRIAL '+id,Math.round(t/60)])}/* from version 1.4.0 */
    if(t%30===0&&lawsDue()>=WANT){
      X.first||=min();X.clauses.push(min());log.push(['CON'+(S.laws.length+lawsDue()),Math.round(t/60),'seats',S.seats,'terms',S.terms]);
      runConvention();while(S.picks){if(ui)wait(pickFor);CB(PREF.find(x=>!law(x)))}if(!ui)S.brief=null;
      if(lastPart())story.partAt=min();log.push(['works',built()])}
    const g=seatGain();if(t%30===0&&(S.camp===0||S.camp===null&&canCall())&&g>=Math.max(S.laws.length?12:3,S.seats*.4)){if(S.terms>=TERM.from&&S.camp!==0){startCampaign();continue}poll(false)}
    if(typeof fallDue==='function'&&fallDue())poll(true);
  }
  const L=LD.length?LD:[0];log.push(['leadavg',Math.round(L.reduce((a,b)=>a+b,0)/L.length),'behind%',Math.round(100*L.filter(x=>x<0).length/L.length),'under20%',Math.round(100*L.filter(x=>x<20).length/L.length)]);
  const end=Math.round(t/60),q=S.tales.find(x=>x.id===LAST.id),onDesk=S.brief==='tale'&&S.beat?.id===LAST.id,lastAns=story.answers.at(-1);
  // what the story missed: openings in the last part that it could have had and didn't, a part of it still waiting at the end, and times an election sent it back
  story.left=S.past[LAST.id]?null:onDesk?'on the desk':q?q.w<=0?'due':'waiting':story.answers.length?'between parts':'never opened';
  story.partMinutes=story.partAt===null?null:+(t/60-story.partAt).toFixed(1);story.gap=lastAns?+(t/60-lastAns[2]).toFixed(1):null; // from its last answer to the finish
  const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);story.missed={unopened:sum(story.lostTo)+sum(story.refused),due:sum(story.dueLostTo),sentBack:story.sentBack};
  return {
    choices:{seed,profile:ui?'ui':'legacy',activity:smart?'active':leaves?'away':'casual',way,budget:plan,read,pick:pickFor,visits:!!travels,want:WANT,build:o.build||'',sayAt:o.sayAt||'any',setup:o.setup||'',until:o.until||'',before:o.before?'yes':''},
    stop:stop||(S.done?'done':'until'),done:S.done,minutes:end,exact:+(t/60).toFixed(2),machineMs:Math.round(performance.now()-T0),
    terms:S.terms,elections:X.terms,falls:X.falls,hung:HG.length,clauses:X.clauses,first:X.first,seats:S.seats,honours:S.hon.length,urgencies:UR.length,
    briefs:X.briefs,short:X.short,beats:X.beats,last:X.last,gap:end-X.last,told:Object.keys(S.past).length,ends:Object.values(S.past),kept:X.kept,broke:X.broke,
    passed:X.passed,failed:X.failed,answers:X.answers,favours:X.answers.favour||[0,0],visits:{sent:X.sent,back:S.trips},campaign:X.campaign,
    stories:{offers:X.offers,replies:X.replies,sentBack:X.sentBack,waiting:S.tales.length},story,early:X.early,pickWait:X.pickWait,quickest:X.quickest,
    awayMinutes:X.away/60,clicks:S.clicks,reforms:S.ups.length,moods:S.moods.map(m=>Math.round(m)), // awayMinutes is time gone, on top of `minutes`, which is time played
   
    outcome:[S.all,S.forms,S.apv,S.seats,S.terms,S.clicks,S.briefs,S.trips,S.laws.join(),S.cab.join(),S.works.join(''),S.moods.map(m=>m.toFixed(3)).join()].join('|'),
    log,doors:DOORS?(D=>[+D[D.length>>1].toFixed(1),+D[D.length-1].toFixed(1)])((DS.length?DS:[0]).sort((a,b)=>a-b)):null,
  };
}

// Which game this is: the commit, whether anything is changed on top of it, and the built page itself, since that is what gets played
const REV=(()=>{
  let commit='unknown',changed='';try{commit=execSync('git rev-parse --short HEAD',{cwd:path.join(__dirname,'..'),stdio:['ignore','pipe','ignore']}).toString().trim();changed=execSync('git status --porcelain -- src index.html',{cwd:path.join(__dirname,'..'),stdio:['ignore','pipe','ignore']}).toString().trim()?'+changes':''}catch(e){}
  return {commit:commit+changed,page:crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'..','index.html'))).digest('hex').slice(0,12)};
})();
const complete=r=>r.stop==='done'||r.stop==='until';
// jobs: a list of choices. Gives back a row each, in the same order. A game that takes longer than `timeout` on this computer, or breaks the page, stops everything with an error.
// A game that gives up (row.stop is simtime or wall) is an error too, unless `partial` says the caller wants to see it
async function run(jobs,{at=2,timeout=180000,partial=false}={}){
  const b=await chromium.launch(),out=[],q=jobs.map((j,i)=>[j,i]);
  try{await Promise.all(Array.from({length:Math.min(at,jobs.length)||1},async()=>{while(q.length){
    const [j,i]=q.shift(),c=await b.newContext(),p=await c.newPage();let broke=null;p.on('pageerror',e=>{broke??=e});await p.goto(GAME);
    let timer;const game=p.evaluate(simulate,j);game.catch(()=>{}); // if it's still going when we give up, closing the browser ends it, and that isn't a second error
    const r=await Promise.race([game,new Promise((_,no)=>{timer=setTimeout(()=>no(Error(`Simulation timed out after ${timeout/1000} seconds: ${JSON.stringify(j)}`)),timeout)})]).finally(()=>clearTimeout(timer));
    if(broke)throw Error(`The game's page broke during ${JSON.stringify(j)}: ${broke.message}`);
    if(!partial&&!complete(r))throw Error(`Simulation incomplete (${r.stop}) after ${r.minutes} minutes of the game: ${JSON.stringify(j)}`);
    out[i]={rev:REV.commit,page:REV.page,...r};await c.close();
  }}))}finally{await b.close()}
  return out;
}
const median=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]}; // the upper middle, as habits.js always took it
// Words after the usual ones, such as profile=ui read=6 json=/tmp/rows.json. Gives back [the plain words, the named ones]
const args=(argv=process.argv.slice(2))=>{const named={},plain=[];for(const a of argv){const m=/^(\w+)=(.*)$/.exec(a);if(m)named[m[1]]=m[2];else plain.push(a)}return [plain,named]};
const tuning=n=>({...(n.profile?{profile:n.profile}:{}),...(n.read?{read:+n.read}:{}),...(n.pick?{pick:+n.pick}:{}),...(n.visits?{visits:n.visits==='yes'}:{})});
module.exports={simulate,run,REV,complete,median,args,tuning};
