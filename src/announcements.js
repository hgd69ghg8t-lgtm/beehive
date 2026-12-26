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
// Taking it back. S.turn is the next one due and S.turns those waiting behind it, oldest first, so a second never writes over the first.
// Each is {id,w,a,o,p,q}: the card, seconds to go, the approval and Opposition points to undo, and for a strategy p, the seconds it added that are still unspent, and q, the older strategy seconds that run out before its own.
// Strategy time is used oldest first, so taking one back removes only what that one added and hasn't yet given: time from before it, and from after it, stays.
const annList=()=>[S.turn,...(S.turns||[])].filter(Boolean),annSet=l=>{S.turn=l[0]||null;S.turns=l.slice(1)};
// What a save holds, made safe: every one still waiting, in order. plan is the save's strategy seconds, which p and q can't add up to more than.
// An older save has only turn, with no p. Nobody knows how much of its strategy time that card added, so it takes none back: only the approval and The Other Lot.
function annTurns(turn,more,plan=ANN.planMax){
  const num=(x,d,hi)=>typeof x==="number"&&isFinite(x)?Math.min(hi,Math.max(0,x)):d,out=[];
  for(const U of [turn,...(Array.isArray(more)?more:[])]){
    if(!U||typeof U!=="object"||!sayOf(U.id)?.back||out.length>=ANN.max*2)continue;
    const is=sayOf(U.id).k==="plan",q=is?num(U.q,0,plan):0;
    out.push({id:U.id,w:num(U.w,ANN.turn,ANN.turn),a:num(U.a,0,60),o:num(U.o,0,60),p:is?num(U.p,0,plan-q):0,q});
  }
  return out;
}
function annSpend(sec){ // strategy seconds just used, from step(): the oldest go first
  for(const R of annList()){const d=Math.min(R.q||0,sec);R.q=(R.q||0)-d;R.p=Math.max(0,(R.p||0)-(sec-d))}
}
let annOpen=false;
function announce(at="press",how){
  const no=annStop();if(no){toast(no);return false}
  const C=cards().find(C=>C.at===at),P=placeOf(C),T=topic(C.k),was=S.apv,x=lineX(T),L=Math.max(1,fx().ann);how??=fate(C);
  if(S.annN===ANN.max)S.annCd=ANN.every;S.annN--;S.ta++;S.cards=[];if(at==="email")refill(ANN.quick); // an email takes no time
  let head=C.up,say="";
  if(how==="up"||how==="back"||how==="sulk"||how==="rival"){
    const part=how==="up"?1:.5;if(how!=="rival")opinion(Math.min(ANN.most,L*T.a*P.lift*x*part));say=moved(was);
    const opp=S.opp,had=S.plan;if(how!=="rival"){if(C.k==="plan"){S.plan=Math.min(ANN.planMax,S.plan+ANN.plan*x);say="Every floor speeds up"}if(C.k==="swipe"){rival(-ANN.swipe*P.lift*x);const d=Math.round(opp)-Math.round(S.opp);say=d>0?`${RIVAL} drop ${d}`:"They can't go any lower"}}
    if(how==="back")annSet([...annList(),{id:C.id,w:ANN.turn,a:S.apv-was+Math.min(8,L*.4),o:opp-S.opp,p:S.plan-had,q:S.plan>had?had:0}]); // p is what it really added, which at the nine-minute limit can be nothing
    if(how==="rival"){rival(ANN.rival);head=anyOf(ON_AIR.rival);say=`${RIVAL} gain ${ANN.rival}`}
    if(how==="sulk"){S.sulk={w:ANN.sulk,ask:true};head=anyOf(ON_AIR.sulk).replace("{P}",partner().n);if(S.brief===null)S.nextBrief=Math.min(S.nextBrief,3)}
  }else{head=C.down;if(how==="down")lose(L*(at==="email"?.5:1));say=moved(was)}
  strip(`${head}. ${say}.`);sound(how==="up"||how==="back"?"ribbon":how==="flat"?"bell":"wrong");paint();return true;
}
function annTick(dt){ // what comes back later. Only while you're watching
  if(document.hidden)return;
  if(S.sulk&&(S.sulk.w-=dt)<=0){S.sulk=null;if(S.brief==="sulk"){S.brief=null;laterBrief()}tray();toast(`${partner().n} have got over it.`)}
  const all=annList();if(!all.length)return;
  all.forEach(R=>{R.w-=dt});annSet(all.filter(R=>R.w>0));
  all.forEach((R,i)=>{
    if(R.w>0)return;
    // Approval falls by no more than any announcement can cost, and not below the floor. Only its own unspent strategy time goes, and those behind it had that much less in front of them
    const C=sayOf(R.id),was=S.apv,p=Math.min(R.p||0,S.plan),left=S.plan-p;lose(R.a);S.plan=left<1e-6?0:left;all.slice(i+1).forEach(N=>{N.q=Math.max(0,(N.q||0)-p)});
    if(R.o>0)rival(R.o);strip(`${C.back}. ${moved(was)}.`);sound("wrong");
  });
}
function sulkBrief(){
  return {t:"Your partner heard it on the radio",p:`${partner().n} found out from talkback, like everybody else. They've stopped helping.`,o:[
    ["Say sorry",{a:-ANN.sorry,note:"they help again"},null,()=>{S.sulk=null}],
    ["Say it wasn't an announcement",{note:`no help for ${wait(S.sulk.w)}`},null,()=>{S.sulk={...S.sulk,ask:false}}]]};
}
// What the box advises is the Other Leader's line it would be scored on. annL: the line the open box shows. annAt: when that last changed under the player
const ANN_AGAIN=1000,hughSays=L=>`<b>${L.n}.</b> ${topic(L.works).n} counts double. ${L.why}. Anything else counts half.`;
let annL=null,annAt=0;
function annMenu(){
  if(!shown("desk")||(S.tut>=0&&$("announce").hidden))return;why=null;const L=lineNow();
  show(`<h2>Announce something</h2><p class="annS"><span class="pips" aria-hidden="true">${"<i></i>".repeat(ANN.max)}</span><span id="annS"></span></p>
   ${L?`<p class="hugh" id="hugh">${hughSays(L)}</p>`:""}
   ${cards().map(C=>`<button class="opt topic${L?.works===C.k?" best":""}" data-x="${C.at}" data-k="${C.k}"><b>${C.n}</b>${L?`<small>${topic(C.k).n}</small>`:""}<span>${placeOf(C).n}</span></button>`).join("")}
   <button class="opt" data-x="ok"><b>Back to the game</b></button>`,x=>{
    if(x==="ok"){$("dlg").close();return}
    // He can change his line while the box is open. A press made on the old advice, or within a moment of the new, spends nothing: the box shows the new advice and the player chooses again
    if(!annStop()&&(annAdvice()||Date.now()-annAt<ANN_AGAIN)){toast("The advice just changed. Choose again.");return}
    if(announce(x))$("dlg").close()},false,{sure:true});
  // With none ready the choices are grey and only say when, so the box opens on the one thing that can be done. An iPhone draws the ring wherever a box opens, keyboard or not
  annOpen=true;annL=L?L.id:null;annAt=0;paintAnn();($("dlg").querySelector(annStop()?"[data-x=ok]":".topic.best")||$("dlg").querySelector(".topic")).focus({preventScroll:true});
}
function annAdvice(){ // brings the open box's advice, marked choice and labels up to the line in force, in place: the focus, the order and what's on offer stay. True if it had to
  const d=$("dlg"),L=lineNow(),id=L?L.id:null;if(id===annL)return false;annL=id;annAt=Date.now();
  let h=d.querySelector("#hugh");
  if(L){if(!h){h=document.createElement("p");h.className="hugh";h.id="hugh";d.querySelector(".annS").after(h)}h.innerHTML=hughSays(L);$("sr").textContent=h.textContent}else h?.remove();
  d.querySelectorAll(".topic").forEach(b=>{
    cls(b,"best",L?.works===b.dataset.k);let s=b.querySelector("small");
    if(L){if(!s){s=document.createElement("small");b.querySelector("b").after(s)}s.textContent=topic(b.dataset.k).n}else s?.remove();
  });
  return true;
}
function paintAnn(){
  const d=$("dlg");if(!annOpen||!d.open||!d.querySelector(".annS"))return;annAdvice();
  txt(d.querySelector("#annS"),annReady());d.querySelectorAll(".pips i").forEach((e,k)=>cls(e,"on",k<S.annN));
  d.querySelectorAll(".topic").forEach(b=>{const no=!!annStop();cls(b,"off",no);if(b._off!==no){b._off=no;b.setAttribute("aria-disabled",no)}});
}
const annReady=()=>S.annN<1?`Ready in ${clock(S.annCd)}`:S.annN>=ANN.max?`${S.annN} ready, full`:`${S.annN} ready, next in ${clock(S.annCd)}`;
function urgency(){
  if(S.urgCd>0)return;if(S.talks){toast("No urgency in caretaker mode. Sign a coalition agreement first.");return}const f=fx();
  S.urg=f.urgLen;S.urgCd=f.urgCd;S.tu++;flash("urgency");opinion(-f.urgA);sound("bell");toast(`The House is in urgency. Triple processing for ${wait(f.urgLen)}.`);paint();
}
