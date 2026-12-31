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
  billGoal(); // before the save, so a game opened from it doesn't hold a goal the campaign has ruled out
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
// An election held this instant, worked out without holding it. The table, the box that offers it and the election itself all read this,
// so none of them can promise what another won't deliver. It changes nothing: not the game, not the sums kept by mults(), not the dice
function electionPlan(snap=false,g=snap?snapGain():seatGain()){
  const n=S.seats+g,hung=willHang(g),needs=!snap&&S.ch?dareNeeds():0,done=needs>0&&g>=needs,head=whatIf({ch:S.nextCh,seats:n},()=>headStart(n));
  const exp={...S.exp};S.cab.forEach(id=>exp[id]=Math.min(5,(exp[id]||0)+1)); // ministers learn, even the ones about to lose their seats
  const places=whatIf({seats:n},slots),cab=S.cab.slice(0,places),conf=snap?CONF.after:Math.min(CONF.max,S.conf+1); // the first appointed stay, as many as there are places for
  const after={...newTerm(),own:head.own,ups:head.ups,exp,cab,chDone:done&&!S.chDone.includes(S.ch)?[...S.chDone,S.ch]:S.chDone,ch:S.nextCh,seats:n,terms:S.terms+1,apv:S.nextCh==="grump"?40:55,conf};
  if(hung)after.talks={t:0}; // you would start in caretaker mode
  const [bonus,rate]=whatIf(after,()=>[seatBonus(),speed()]);
  return {snap,g,seats:n,hung,alone:n>=61,places,cab,out:S.cab.slice(places),exp,conf,dare:needs?{needs,done}:null,head,bonus,rate};
}
const seatBonus=()=>Math.round((seatX(S.seats)-1)*100);
function electionDeal(g,snap=false){ // [what, now, after]
  const p=electionPlan(snap,g),n=p.seats,h=p.head,sum=a=>a.reduce((x,y)=>x+y,0);
  const o=[["Seats, kept for good",fmt(S.seats),fmt(n)],["Extra speed from seats","+"+pctOf(seatBonus()),"+"+pctOf(p.bonus)]];
  if(p.places!==slots())o.push(["Cabinet seats",slots(),p.places]);
  if(confShown())o.push(["Confidence",confOf(S.conf),confOf(p.conf)]);
  if(snap)return [...o,["Papers a second",rateFmt(speed(),true),rateFmt(p.rate,true)]];
  if(S.terms>=budgetFrom())o.push(["Budget",budgetName().replace(/^The | Budget$/g,"").replace("Budget","Set"),"Three to pick from"]);
  o.push(["Staff",fmt(sum(S.own)),fmt(h.hs)],["Reforms",S.ups.length,h.hr],["Papers to spend",fmt(S.forms,true),"0"],["Papers a second",rateFmt(speed(),true),rateFmt(p.rate,true)]);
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
// A convention is still writing its clause. The part it leads to hasn't begun, so nothing is set up for the old one: no goals, promise, bill, favour or story
const choosing=()=>S.picks>0;
// The first goal of a term is a promise, picked for you: not last term's, not one the challenge rules out, and not staying out of urgency when it won't be ready for ages anyway
function newVow(){
  if(S.promise||S.terms<2||!opens("vow")||billTerm()||choosing())return;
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
  if(choosing())return;if(S.gsets)return moreGoals();
  const side=SIDE_GOALS.filter(g=>!(S.ch==="hands"&&g.k==="stamp")&&!(S.ch==="grump"&&g.k==="loved"));
  const first=(S.own.findIndex((n,i)=>!n&&!(S.ch==="lean"&&i===5))+DEPTS.length+1)%(DEPTS.length+1),again=S.laws.length||S.best>=DEPTS.length-1; // second time around, aim a little past the head start
  let next=Math.min(DEPTS.length-1,again?Math.max(4,first+2):Math.max(S.terms>1?S.best+1:4,first)),crew=Math.max(0,next-3);
  if(S.ch==="lean"){if(next===5)next=6;if(crew===5)crew=4}
  const n=[25,50,75,100].find(n=>n>S.own[crew])||150;
  S.goals=[{k:"open",i:next,n:1},{k:"staff",i:crew,n},{...side[(S.terms-1)%side.length]}];
  if(S.own[next])S.goals[0]={k:"staff",i:next,n:S.own[next]+25}; // every floor is open already
  if(vow&&billTerm()&&!promise())S.goals[0]={k:"bill",n:1};else if(vow){newVow();if(promise())S.goals[0]={k:"vow",n:promise().of||1}}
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
const swapGoal=()=>{const was=S.goals;setGoals(false);S.goals=[S.goals[0],...was.slice(1)]}; // the first goal gives way to another. The other two stay as they are
function billGoal(){const w=S.goals[0];if(w?.k==="bill"&&!w.done&&billLost())swapGoal()} // it can't pass any more, so something else takes its place
function checkGoals(){
  if(choosing())return;
  const w=S.goals[0],P=w?.k==="vow"&&promise();
  if(P&&!w.done&&P.kept(S)===false){swapGoal();remember("promise");toast(`Promise broken. That's ${pcMark(-MARK.vow)} at the next election.`)}
  billGoal();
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

