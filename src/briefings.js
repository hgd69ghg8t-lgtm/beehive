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
    const [,o,,act]=brief().o[k],e=gamble(o),own=S.brief==="tale"&&taleOwn()?.id===S.beat.id;if(e.f)earn(secs(e.f));opinion(e.a||0);rival(e.o||0);act(e);
    if(S.brief==="gaffe")S.gaffe=null;if(S.brief==="ask")laterAsk();S.brief=S.place=null;S.briefs++;S.tb++;laterBrief();
    if(own&&favourDue()){S.nextBrief=Math.min(S.nextBrief,TALE.then);favFirst=true} // the last part's story took the opening a favour was waiting for, and a favour is gone once the campaign starts. So it gets the next one soon
    tray();paint();if(round)save();return; // going in is kept at once, so loading the page again isn't a way out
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
