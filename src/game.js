/* ============ time ============ */
function step(dt){
  const cut=k=>{const u=Math.min(S[k],dt)/dt;S[k]=Math.max(0,S[k]-dt);return u};
  const had=S.plan,boost=(1+2*cut("urg"))*(1+6*cut("fever"))*(1+(ANN.planX-1)*cut("plan"));annSpend(had-S.plan); // whose strategy seconds those were, for taking one back
  earn(baseFps()*boost*dt);cut("urgCd");if(shown("desk"))refill(dt);annTick(dt);
  const F=fx();
  if(shown("apv"))S.apv+=(F.base-S.apv)*(1-Math.exp(-.002*F.decay*dt));opinion(F.rise*dt); // even at 0, this keeps approval inside its limits
  if(S.tut<0&&shown("day")&&(S.nextNews-=dt)<=0){S.nextNews=GAP.news+Math.random()*180;breaking()}
  termTick(dt);campaign(dt);guestTick(dt);regionsTick(dt);
  if(!S.talks&&!choosing()&&!document.hidden)for(const x of S.tales)x.w=Math.max(0,x.w-dt); // only time you spend playing counts
  if(billLive()&&S.brief!=="bill"&&!S.talks&&!document.hidden&&(S.bill.w=Math.max(0,S.bill.w-dt))<=0&&billDue()&&!deskFirst())S.nextBrief=Math.min(S.nextBrief,3); // only when the next opening is the bill's. Pulled in behind a scandal you're riding out, it brought the scandal back every 3 seconds
  S.tlow=Math.min(S.tlow,S.apv);
  S.wait+=dt;for(let i=S.best+1;i<DEPTS.length;i++)if(S.own[i]>0){S.best=i;S.wait=0}
  if(!S.goals.length)setGoals();checkGoals();
  staffWork(dt);
  if(S.brief===null&&!choosing()&&S.camp!==0&&shown("desk")&&(S.nextBrief-=dt)<=0){ // nothing lands, and this wait stands still, while a clause is being chosen: it would belong to the part that's ending
    const k=S.brief=deskNext();S.briefAge=0;tray();
    $("sr").textContent="New briefing: "+brief().t+(k==="ask"&&!S.relaxed?`. You have ${GAP.bell} seconds to go in.`:""); // said once, and the bells only when they're ringing
    if(k==="gaffe"&&S.gaffe==="guest")strip(guest().h+"."); // the news has it as you do
  }
  if((S.tut<0||!early())&&(S.nextBird-=dt)<=0){S.nextBird=(90+Math.random()*90)*F.bird;if(!document.hidden)releaseBird()}
  HONOURS.forEach((h,i)=>{if(!S.hon.includes(i)&&h[2](S)){S.hon.push(i);if(S.tut<0)toast(`Honour awarded: ${h[0]}`)}});
}
// What gets the desk next, the most pressing first. Each line only looks, and takes nothing from where it waits unless it's the one that wins.
// So a story, a bill, a favour or a follow-up that loses its turn is still there, once, for the next opening. Nothing above a line may be put below it without checking that
// What goes ahead of a bill, a favour and a story, if anything does. It only looks. A scandal you ride out stays here, so nothing may hurry the desk along while this has an answer
// "tale" is the last part's own story, opening or replying. It waits for the four lines above it and for a bill stage that's due, which dies if the campaign starts first, and for nothing else.
// So while a bill stage is due this answers as it always did, and step() can still ask it whether the next opening is the bill's
function deskFirst(){
  if(early()&&!S.briefs)return BRIEFS.findIndex(b=>b.t===FIRST_BRIEF); // an easy one to start with
  if(S.sulk?.ask&&!S.camp)return "sulk";
  if(S.gaffe)return "gaffe";
  if(S.scandal)return "scandal";
  if(!billDue()&&taleFirst())return "tale";
  if(S.camp>0)return "trail";
  if(oppOn()&&S.nextAsk<=0)return "ask";
  return null;
}
function deskNext(){
  const k=deskFirst();
  if(k==="trail")S.trail=nextStop();if(k==="ask")S.askT=GAP.bell;if(k==="tale")taleNext(true,true); // only the winner takes anything
  if(k!==null)return k;
  if(billNext())return "bill";if(favourNext())return "favour";if(taleNext(false))return "tale"; // each of these says no before it touches anything
  if(S.follow!==null){const k=S.follow;S.follow=null;return k} // what your last answer led to
  if(clueDue()&&!clueAsked())return "clue";
  if(inviteDue())return "invite";
  if(taleNext())return "tale"; // a new story uses its turn for the term only here, where it's sure of the desk
  if(regOn()&&Math.random()<REG.briefs)return localBrief();
  const pool=BRIEFS.map((_,i)=>i).filter(i=>!BRIEFS[i].id&&!BRIEFS[i].old&&!S.seen.includes(i));return pool[Math.floor(Math.random()*pool.length)];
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
    let best=-1,v=S.forms*CHIEF;for(let i=0;i<DEPTS.length;i++)if(isOpen(i)){const c=costOf(i,1);if(c<=v&&(best<0||c/deptEach(i)<costOf(best,1)/deptEach(best)))best=i}
    if(best<0||!hire(best,1,true))break;
  }
}
function away(sec){ // reduced speed and limited hours, both improvable
  S.nextNews=Math.max(S.nextNews,40);
  regionsTick(sec);termTick(sec);
  const F=fx(),t=Math.min(sec,F.cap*3600),g=baseFps()*t*F.away;
  S.wait+=t*F.away;S.urg=S.fever=S.plan=0;S.urgCd=Math.max(0,S.urgCd-sec);S.sulk=S.turn=null;S.turns=[];if(S.brief==="sulk"){S.brief=null;laterBrief()}if(shown("desk"))refill(sec);
  if(g<1)return;earn(g);back={g:g+(back?.g||0),at:F.away};
  if(!S.pending&&!S.picks)backNote();
}
// What happened while you were away. If a box is open, or a choice is owed, it waits its turn: carryOn() shows it once that's out of the way
let back=null;
function backNote(){
  if(!back||$("dlg").open)return;const {g,at}=back,list=onDesk();back=null;
  show(`<h2>Back from the bach</h2><p>While you were away the public service kept going at ${Math.round(at*100)}% speed and processed <b class="haul">${fmt(g)} papers.</b></p>
   ${list.length?`<h3>On your desk</h3>${list.map((q,i)=>`<button class="opt lead" data-x="${i}">${$("t-"+mainOf(q.tab)).querySelector("svg").outerHTML}<span><b>${q.or?"Or "+q.t.replace(/^./,x=>x.toLowerCase()):q.t}</b>${q.n}</span></button>`).join("")}`:""}<button class="opt${list.length?" later":""}" data-x="ok"><b>Back to work</b></button>`,x=>{
    $("dlg").close();const q=list[x];if(!q)return;setTab(q.tab);const e=q.at();if(!e)return; // it shows you where. Doing it is up to you
    glide(e,"center");e.classList.remove("wave");void e.offsetWidth;e.classList.add("wave");if(byKeys)e===$("tray")?landTray():landOn(e); // and the keyboard's place comes too. In the in-tray that's its heading, so a screen reader reads it
  });
  $("dlg").querySelector("[data-x=ok]").focus({preventScroll:true});
}
// What's ready when you come back. Whatever is pressing comes first, then the biggest decision, then the best thing your papers will buy, then any other decisions.
// Staff and reforms are each counted with all your papers, so the second one says "or", and gives way to a decision: it's another way to spend the same papers.
// It says what's there and never what to do about it. It leaves out what a minister is about to do for you, and any part of the screen a new player hasn't got yet
const HAVE=3; // how many things it lists at most
function pressing(){ // the one row for what won't keep: what the in-tray has, in the words of what kind of thing it is. The in-tray tells you the rest
  const row=(t,n,at=()=>$("tray"))=>({t,n,tab:"home",at});
  if(S.talks)return row("Coalition talks, unfinished","You're in caretaker mode until someone signs");
  if(fallDue())return row("The House has lost confidence in you","It didn't wait for you to unpack",()=>phone?$("mhA"):$("conf"));
  const k=S.brief,own=k==="scandal"||k===null&&S.scandal;if(!shown("desk")||k===null&&!own)return null;
  // your Diary Secretary is about to answer it, perhaps before you've read this
  if(k!==null&&S.cab.includes("diary")&&here("diary")&&S.ch!=="chairs"&&!OWN.includes(k)&&!(k==="gaffe"&&S.gaffe==="guest")&&k!=="ask"&&brief().o.every(o=>priceOf(o[1])<=S.forms))return S.scandal?row("A scandal, still running","It didn't go away when you did"):null;
  if(own)return row("A scandal, still running","It didn't go away when you did");
  if(k==="gaffe")return row("A minister in the news","Not for anything they announced");
  if(k==="ask")return row("Question time",S.relaxed?"They can wait. They've been practising":"The bells are ringing");
  return row(k==="trail"?"A campaign stop to make":"A briefing to answer",S.scandal?"And the scandal is still running":"It has waited very patiently");
}
function onDesk(){
  if(S.tut>=0)return [];
  const now=pressing();if(S.talks||fallDue())return [now]; // nothing else can be got at first: the talks hold up the rest, and a lost vote opens the election as soon as this shuts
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
  buy.sort((a,b)=>b.x-a.x);if(buy[1])buy[1].or=true;
  if(shown("urg")&&S.urgCd<=0&&S.urg<=0)add(rest,"Urgency is ready",`Triple speed for ${wait(fx().urgLen)}, for ${r1(fx().urgA)} approval`,"home",()=>$("urgency"));
  return [...now?[now]:[],...big.splice(0,1),...buy.splice(0,1),...big,...buy,...rest].slice(0,HAVE);
}
