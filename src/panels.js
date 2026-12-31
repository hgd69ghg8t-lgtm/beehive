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
// Only the live game counts: not the beta, a downloaded copy, a browser that a test is driving, or one of the owner's own, which about() can leave out.
// It says that the game was opened, by someone new or not, and from which site; that a player is back on a later day, and roughly how long it's been;
// each of the MILES, the first time a player gets there; and what went wrong, if the game stops itself.
// Never the prime minister's name, or anything else from the save. about() and PRIVACY.md tell players all of this, so change them if this changes.
const COUNTING=!BETA&&!!VISITS.key&&location.hostname===VISITS.site&&!navigator.webdriver;
const UNCOUNTED=STORE+"uncounted",leftOut=()=>{try{return localStorage.getItem(UNCOUNTED)==="1"}catch{return false}}; // kept outside the save, so starting over or opening a copy doesn't change it
let visitNo="",visitAt=0; // a visit's number is made up, is never stored, and changes after an hour with nothing to count
function report(eventName,more){
  if(!COUNTING||leftOut())return;
  const now=Date.now();if(now-visitAt>3600000)visitNo=Math.floor(now/1000)+String(Math.floor(Math.random()*1e8)).padStart(8,"0");visitAt=now;
  // this is what Aptabase's own web library sends, less the player's language. If it's blocked, or they're offline, it goes uncounted
  try{fetch(`https://${VISITS.key.split("-")[1].toLowerCase()}.aptabase.com/api/v0/event`,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json","App-Key":VISITS.key},
    body:JSON.stringify({timestamp:new Date(now).toISOString(),sessionId:visitNo,eventName,systemProps:{isDebug:false,appVersion:VERSION,sdkVersion:"beehive@1.0.0"},props:{device:device()||"Other",...more}})}).catch(()=>{})}catch{}
}
function reportMiles(){for(const s of MILES)if(!S.miles.includes(s.id)&&s.at(S)){S.miles=[...S.miles,s.id];report(s.id,s.id==="tour_over"&&toured?{tour:toured}:{})}} // noted even when nobody's counting, so a copy opened in the live game isn't counted for old news
function reportOpen(){let from="";try{from=new URL(document.referrer).hostname}catch{}report("opened",{who:newcomer?"new":"back",...from&&from!==VISITS.site?{from}:{}})}
// Back on a later day by the player's own clock, and at least four hours on, so playing past midnight isn't coming back. was: when they last played
// Only roughly how long, because nobody needs to know it was 43 days. The first time is told apart, as one keen player could be all the others
const GAPS=[[2,"1 day"],[7,"2 to 6 days"],[30,"7 to 29 days"],[Infinity,"30 days or more"]];
function reportBack(was,now=Date.now()){
  const day=t=>new Date(t).setHours(0,0,0,0),n=Math.round((day(now)-day(was))/864e5);if(!(n>0&&now-was>=144e5))return;
  const first=!S.miles.includes("came_back");if(first)S.miles=[...S.miles,"came_back"];
  report("came_back",{gap:GAPS.find(g=>n<g[0])[1],time:first?"first":"again"});
}
// What went wrong, less the name if it's in there, and where: the function, line and column, in the ways browsers write them. Not the address
const whereIn=stack=>{for(const l of String(stack||"").split("\n")){const m=/^\s*(?:at )?(?:async )?(.*?)[\s(@]*(?:https?|file):\S*?:(\d+):(\d+)\)?\s*$/.exec(l);if(m)return `${(/[\w$.]+/.exec(m[1])||["?"])[0]} ${m[2]}:${m[3]}`.slice(0,80)}return ""};
function reportStop(e){try{let error=String(e&&e.message||e);if(S.pm)error=error.split(S.pm).join("…");const at=whereIn(e&&e.stack);report("stopped",{error:error.slice(0,120),...at?{at}:{}})}catch{}}
function about(){ // behind the version, in Settings. Seven taps on the version there leave this browser out of the count, or put it back. That's for the owner, whose own visits would drown out everyone else's. A link couldn't do it: a game on the Home Screen has nowhere to type one
  show(`<div class="log"><h2>About Beehive</h2><p class="ver">Version ${VERSION}${BETA?" Beta":""}</p>${!COUNTING?"":`<h3>What we count</h3>${leftOut()?"<p>Nothing, in this browser. It's left out, so nothing it does is sent. Tap the version seven times to put it back.</p>":"<p>So we know what to fix, we can see:</p><ul><li>when the game is opened, whether you're new, and which site you came from</li><li>when you come back on another day, and roughly how long it's been</li><li>your country and region, and your kind of device and browser</li><li>how far you've got, tour included</li><li>what went wrong, if the game stops</li></ul><p>Never your name, and no cookies. Aptabase adds it up for us.</p>"}`}
   <h3>The small print</h3><p>A work of satire. The parties, projects and briefings are invented. So are the headlines, though some are inspired by real news. Nothing here is connected to the New Zealand Government. The kererū is real and does behave like that.</p></div><button class="opt" data-x="ok" autofocus><b>Back to the game</b></button>`,()=>$("dlg").close());
  let taps=0;$("dlg").querySelector(".ver").onclick=()=>{if(!COUNTING||++taps<7)return;leftOut()?bin(UNCOUNTED):stow(UNCOUNTED,"1");about()};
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
