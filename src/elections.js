// What a player weighs up in an offer. More seats than it said is no reason to ask again. Fewer is, and so is any of the rest changing
const sameOffer=(p,q)=>p.g>=q.g&&p.hung===q.hung&&p.alone===q.alone&&p.places===q.places&&p.conf===q.conf&&p.dare?.done===q.dare?.done;
function noSeat(){ // the only seat on offer went while its box was open. Say so, rather than leave a button that does nothing
  show(`<h2>No seat to win right now</h2><p>The numbers moved while you were deciding. At <b>${Math.round(S.apv)}%</b> approval, the papers you've processed this term no longer win a seat.</p>
   <p style="margin-top:8px">${S.camp===0?"The polls stay open, so you": "You"} can try again once the Election tab shows a seat to win.</p>
   <button class="opt" data-x="no"><b>Back to your desk</b>The voters will wait. They're queueing for a sausage anyway.</button>`,()=>$("dlg").close());
}
function callElection(moved=false){ // moved: the last offer changed before it was taken, so this one says so
  if(fallDue()){fall(true);return} // the House gets in first. An election you call would hand its confidence back
  if(S.camp>0){debate();return}
  const g=seatGain();if(!canCall())return;if(g<1){if(moved===true)noSeat();return}
  if(!canVote()){
    show(`<h2>Call an election?</h2><p>That starts a <b>${TERM.camp/60} minute campaign</b>. Then the polls open, and wait until you're ready.</p>
     <ul class="plain"><li>The House rises, so question time stops and briefings become campaign stops.${taleOwn()?" This part's own story can still reach you.":""}</li><li>Announcements lift approval by ${PHASES.camp.fx.ann} more points.</li>${oppOn()?`<li>${RIVAL} launch policies twice as often. You can debate them once.</li>`:""}<li>Your floors keep working, so you may win more by polling day.</li>${budgetDue()?"<li><b>You haven't picked a Budget.</b> Once the campaign starts, it's too late for this term.</li>":""}${billLive()?`<li><b>${billOf().n} hasn't had its vote.</b> It's lost once the campaign starts.</li>`:""}</ul>
     <p style="margin-top:8px">On current numbers you would gain <b>${seatsOf(g)}</b>. You can't call it off.</p>
     <button class="opt" data-x="camp"><b>Start the campaign</b>Hoardings go up overnight. Half are vandalised by breakfast.</button>
     <button class="opt" data-x="no"><b>Keep governing</b>Rule out an early election, then refuse to rule it out.</button>`,x=>{
      if(x!=="camp")$("dlg").close();else if(fallDue())fall(true);else if(seatGain()<1)noSeat();else{$("dlg").close();startCampaign()}
    },false,{sure:true});
    return;
  }
  const q=electionPlan(false,g); // what this box promises
  show(`<h2>Go to the polls?</h2>${moved===true?`<p style="margin-bottom:8px"><b>The numbers moved while you were deciding.</b> These are the new ones.</p>`:""}<p>On current numbers you gain <b>${seatsOf(g)}</b>. ${S.terms<2?`Floors, reforms and papers reset. Seats and honours stay.${S.gentle?"":" Your first minister comes next term."}`:`Your seats ${S.cab.length?"and cabinet ":""}stay.`}${memoLine()?` ${memoLine()}`:""}${promise()?.kept(S)?" A kept promise wins at least one extra seat.":""}</p>${dealTable(g)}${oppOn()?`<p style="margin-top:8px">${pollText()}</p>`:""}${q.hung?`<p style="margin-top:8px"><b>Expect a hung Parliament.</b> You'd be short of 61 seats, so you would start in caretaker mode and negotiate with a partner.</p>`:""}${q.dare?`<p style="margin-top:8px">Your challenge, “${CHALLENGES.find(c=>c.id===S.ch).n}”, needs ${seatsOf(q.dare.needs)}. ${q.dare.done?"This would complete it.":"This would end it unfinished."}</p>`:""}${swept()?`<p style="margin-top:8px">Meeting all three goals earned one of those seats.</p>`:""}
   <button class="opt" data-x="go"><b>Open the polls</b>Bring your own pen. Someone always takes the pen.</button>${oppOn()&&!S.debated?`
   <button class="opt" data-x="debate"><b>Debate ${RIVAL} first</b>Three rounds, once a term. A good night moves the polls.</button>`:""}
   <button class="opt" data-x="no"><b>Not yet</b>One more lap of the mall.</button>`,x=>{
    if(x==="go")openPolls(q);else if(x==="debate")debate();else $("dlg").close();
  },false,{sure:true});
}
// The floors keep working and approval keeps slipping while the box is open, so look again before taking the offer.
// If what it promised has gone, show the new offer and let them choose again. Papers a second drifting is not a reason
function openPolls(q){
  if(fallDue()){fall(true);return}
  if(!canVote())return;
  const p=electionPlan();
  if(p.g<1)noSeat();else if(!sameOffer(p,q))callElection(true);else runElection();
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
function newTerm(){return {budget:null,offer:null,lastBudget:budgetOf()?.id||null,forms:0,term:0,partner:null,urg:0,urgCd:S.urgCd,annCd:ANN.every,annN:1,cards:[],sulk:null,turn:null,turns:[],plan:0,fever:0,brief:null,nextBrief:45,nextBird:60,
  memo:[],begun:0,promise:null,lastVow:S.promise,gsets:0,tb:0,tk:0,tu:0,tc:0,ta:0,tlow:100,follow:null,
  opp:OPP.start,termT:0,age:0,camp:null,trail:null,talks:null,deal:null,bill:null,give:null,line:null,nextMove:240,nextAsk:200,scandal:null,gaffe:null,nextGaffe:420,vacant:0,subs:[],guest:null,trip:[],place:null,debated:false,round:null}}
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
    if(S.brief==="bill"||S.brief==="favour")S.brief=null;S.promise=S.bill=S.give=null;S.goals=[];S.gsets=0; // the new part starts here, once. A save from when the game didn't wait may have the old part's goals, promise or bill in it
    const h=headStart(0);S.own=h.own;S.ups=h.ups;S.hs=h.hs;S.hr=h.hr;setGoals(!(S.gentle&&part()===3));lights();setTab("hire"); // a new player may not have had a promise yet, and the partner is enough for one term
    save();paint();
    if(!finish()&&!partCard())$("dlg").close();
  },true,{sure:true});
}
// Five clauses finish the game, and it ends once. Saves from when it took eight get their ending the next time they open
function finish(){if(S.p1||S.picks||!S.done&&S.laws.length<FINISHED)return false;S.done=true;save();paint();ending();return true}
// Whatever has to happen before play goes on: after opening a save, and after closing a box
function carryOn(){if(broken){if(!$("dlg").open)stopped();return}if(paused){if(!$("dlg").open)elsewhere();return}if(S.picks)pickLaw();else if(S.pending)coalition();else if(S.guest?.at==="ask")offerSeat();else if(!finish()&&!partCard()){resumeRound();if(!$("dlg").open){fall();backNote()}}} // a round the page shut on comes back before a fall, as it would have finished before one
/* ---- legacy page ---- */
// Best match first, five at most. A story you finished goes fourth, because the fifth is the one that gives way when there's no room
const headlines=()=>{const on=LEGACY.filter(l=>l[0](S)),tale=on.find(l=>l[2]),top=on.filter(l=>l!==tale).slice(0,5);if(tale)top.splice(3,2,tale,top[3]);return top.map(l=>l[1](S))};
const SHEET={w:1080,h:1350,foot:1350-306,font:'"Overpass Variable",Overpass,sans-serif'};
const wrapped=(g,t,max,size,wt)=>{g.font=`${wt} ${size}px ${SHEET.font}`;const o=[];let l="";for(const w of t.split(" ")){const n=l?l+" "+w:w;if(g.measureText(n).width>max&&l){o.push(l);l=w}else l=n}o.push(l);return o};
// What the front page says. The picture and the words under it both come from here, so they can't disagree: a headline there's no room for is in neither
function frontPage(){
  const g=document.createElement("canvas").getContext("2d"),heads=[];let y=640;
  headlines().every((t,i)=>{const sz=i?33:46,wt=i?700:900,ls=wrapped(g,t,SHEET.w-120,sz,wt);if(y+(ls.length-1)*sz*1.16>SHEET.foot-14)return false; // no room left for this one
    heads.push({t,ls,sz,wt,y});return y+=ls.length*sz*1.16+(i?16:22)});
  return {over:S.pm?"The legacy of":"The legacy of a",name:S.pm||"government of papers",time:`${S.terms} ${S.terms===1?"term":"terms"} in office${S.seats?`, ${S.seats} ${S.seats===1?"seat":"seats"}`:""}`,heads,
    stats:[["Papers processed",fmt(S.all)],S.done?["Constitution finished",`${S.laws.length} of ${CLAUSES.length} clauses`]:["Clauses written",`${S.laws.length} of ${FINISHED}`],["Honours",`${S.hon.length} of ${HONOURS.length}`],["Promises kept",fmt(S.kept)],["Scandals survived",fmt(S.weathered)],["Kererū caught",fmt(S.birds)]]};
}
// The same page as words, for a screen reader, and for anyone who can't read print this small on a phone
const pageWords=f=>{const list=a=>`<ul class="plain">${a.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`;
  return `<div class="words"><h3>The front page in words</h3><p><b>${esc(`${f.over} ${f.name}`)}</b><br>${f.time}</p>${list(f.heads.map(h=>h.t))}${list(f.stats.map(([a,b])=>`${a}: ${b}`))}</div>`};
function drawLegacy(f=frontPage()){
  const {w:W,h:H,foot,font:F}=SHEET,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},say=(t,x,y,size,wt,col,al="left")=>{g.font=`${wt} ${size}px ${F}`;g.fillStyle=col;g.textAlign=al;g.fillText(t,x,y)};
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
    let z=78,ls;const fits=()=>{ls=wrapped(g,f.name,530,z,900);return ls.length<=2&&ls.every(l=>g.measureText(l).width<=530)};while(!fits()&&z>24)z-=2;
    say(f.over,60,120,34,600,"#FBFCF9");const gap=ls.length>1?z:0,top=ls.length>1?196-(78-z)*.5:228;ls.forEach((t,i)=>say(t,56,top+i*gap,z,900,"#FBFCF9"));
  }else{say(f.over,60,120,34,600,"#FBFCF9");["government","of papers"].forEach((t,i)=>say(t,56,196+i*78,78,900,"#FBFCF9"))}
  say(f.time,60,330,30,700,"#F5BE1E");
  box(0,560,W,H-560,"#FBFCF9");box(0,560,W,14,"#8C4A33");
  f.heads.forEach(({ls,sz,wt,y})=>ls.forEach((l,i)=>say(l,60,y+i*sz*1.16,sz,wt,"#10292B")));
  box(0,foot,W,H-foot,"#1E5A49");
  f.stats.forEach(([a,b],i)=>{const x=60+(i%3)*330,yy=foot+66+Math.floor(i/3)*92;say(b,x,yy,b.length>14?31:38,900,"#FBFCF9");say(a,x,yy+32,23,600,"#CFE3D8")});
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
  const says=frontPage(),pic=drawLegacy(says),url=pic.toDataURL("image/png"),blob=await new Promise(done=>pic.toBlob(done)),file=blob&&new File([blob],"beehive-legacy.png",{type:"image/png"}),can=canShare(file); // made ready now, because a browser only shares straight after a press
  show(`<h2>Your legacy${S.done?"":" so far"}</h2><img class="legacy" src="${url}" alt="The front page: a drawing of the Beehive, with the game's address at the foot. The rest is in words below.">${can?'<button class="opt sign" data-x="share"><b>Share it</b></button>':""}<a class="opt save" href="${url}" download="beehive-legacy.png"><b>Save as a picture</b></a>${TOUCH&&!can?'<p style="margin-top:8px">If nothing happens, press and hold the picture to save it.</p>':""}${next?"":pageWords(says)}<button class="opt" data-x="x"><b>${next?"Back to your desk":"Close"}</b></button>${next?pageWords(says):""}`,x=>{if(x==="share")shareLegacy(file);else if(next)next();else $("dlg").close()},!!next);if(next){$("dlg").scrollTop=0;const h=$("dlg").querySelector("h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
}
const esc=t=>t.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
// At 0 confidence there's a snap election. It waits for any other box, and only comes up while you're here
function fall(over=false){ // over: in place of the box that's open, which was offering an ordinary election
  if(!fallDue()||$("dlg").open&&over!==true||document.hidden||paused)return;
  const p=electionPlan(true),g=p.g,go=p.out,line=t=>`<p style="margin-top:8px">${t}</p>`;sound("wrong");
  show(`<h2>The House has lost confidence in you</h2><p>The vote was close, until it was counted. There's an election, and it's today.</p>
   ${line(`With no campaign, you win half the seats you usually would. You also lose ${Math.round(CONF.hit*100)}% of the seats you hold. On current numbers you ${g?`${g<0?"lose":"gain"} <b>${seatsOf(Math.abs(g))}</b>`:"<b>hold what you have</b>"}. ${memoLine(true)}`)}${dealTable(g,true)}
   ${go.length?line(`Losing their seat too: your ${go.map(wt).join(" and your ")}.`):""}${p.hung?line("<b>Expect a hung Parliament.</b> You'd be short of 61 seats, so you would start in caretaker mode and negotiate with a partner."):""}${S.ch?line("Your challenge ends unfinished."):""}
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
  if(!snap&&fallDue()){fall(true);return} // a fall that's due is the only election there is, and it happens once
  if(snap&&!fallDue())return;
  const p=electionPlan(snap),g=p.g,before=S.seats;if(g<1&&!snap)return;const why=madeBy(snap),lost=snap?Math.floor(seatGain(true)*CONF.half)-g:0;
  if(!snap&&promise()?.kept(S))S.kept++;
  const hung=p.hung,how=snap?"fell":hung?"hung":!oppOn()?"election":lead()>=60?"landslide":lead()<0?"behind":"election";if(!snap&&oppOn()){if(lead()>=60)S.slides++;if(lead()<0)S.upsets++}
  if(p.dare?.done){if(!S.chDone.includes(S.ch))S.chDone=[...S.chDone,S.ch];toast(`Challenge complete: ${CHALLENGES.find(c=>c.id===S.ch).n}. Everything is 10% faster for good.`)}
  S.ch=S.nextCh;S.nextCh=null;taleBack();
  Object.assign(S,newTerm(),headStart(before+g),{apv:55,seats:before+g,terms:S.terms+1,pending:!hung,exp:p.exp,conf:p.conf,...snap?{fell:S.fell+1,fellT:S.terms+1}:{}});opinion(0);
  S.cab=p.cab; // some ministers have lost their seats too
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
