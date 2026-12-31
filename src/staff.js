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
// Floors gets its dot when hiring is worth the trip, as Election does: a floor to open, or a fifth more papers a second, and something there to press.
// A temp can nearly always be afforded, so "you can hire" alone left it lit 98% of the time in simulated games, which says nothing
const WORTH=.2,worthHiring=p=>p.n>0&&(p.add.some((n,i)=>n&&!S.own[i])||p.gain>=WORTH*baseFps())&&(shown("bulk")&&earned()||DEPTS.some((_,i)=>isOpen(i)&&S.forms>=costOf(i,buyN(i))));
function hireAll(){
  const p=planAll();if(!p.n){toast("Not enough papers to hire anyone yet.");return}
  let got=0,floors=0;p.add.forEach((n,i)=>{if(n&&hire(i,n,true)){got+=n;floors++;lastHire=Date.now()}});
  sound("buy");toast(`Hired ${GROUPED.format(got)} ${got===1?"person":"people"} on ${floors} ${floors===1?"floor":"floors"}. That's ${rateFmt(p.gain)} more a second.`);allAt=0;paint();
}
let allAt=0,allFor=null,allPlan={n:0,gain:0};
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
