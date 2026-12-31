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
function endTour(skipped){if(!replay&&S.clicks&&S.terms===1)firstNews=true;const knows=skipped&&S.tut===0;toured=knows?"knew it":skipped?"skipped":"finished";if(knows){S.guide=0;S.bar=false;booted=false}S.tut=-1;tourAt=null;tipGap=Date.now()+4000;save();paint();tour();if(skipped)toast(knows?"Good to have you back. The tour is in Settings if you want it.":"Tour skipped. You can replay it from Settings.")}
// On a phone the welcome is two screens, then three steps: stamp, hire, and what the Next bar is for. It introduces reforms itself
let naming=false,wantTab=null,toured=""; // toured: how the tour ended, for the visitor count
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

