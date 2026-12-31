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
[tabs,subs].forEach(set=>set.forEach(b=>{const id=b=>b.dataset.tab||b.dataset.sub,ok=b=>!b.hidden&&!b.classList.contains("away");
  b.onclick=()=>{const t=id(b);if(phone&&mainOf(tab)===t)(squat?$("game"):$("p-"+tab)).scrollTo({top:0,behavior:smooth()});else setTab(t)}; // pressing the open tab goes back to its top
  b.onkeydown=e=>{ // the arrows, Home and End stay in the list this tab is in now. Up and Down are for a list that stands on its end
    if(e.ctrlKey||e.metaKey||e.altKey)return;const row=b.parentNode,up=row.getAttribute("aria-orientation")==="vertical",list=set.filter(x=>x.parentNode===row&&ok(x)),n=list.length,at=list.indexOf(b);
    const to={ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:n-1,...up&&{ArrowDown:at+1,ArrowUp:at-1}}[e.key];if(to===undefined)return;
    e.preventDefault();const next=list[(to+n)%n];if(next!==b){setTab(id(next));next.focus({preventScroll:true})}}}));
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
  if(s)$("tabs").setAttribute("aria-orientation","vertical");else $("tabs").removeAttribute("aria-orientation");
  $("t-home").hidden=!p;css($("coach"),"width","");fitSig="";tourEl=null;
  if(!p&&tab==="home")setTab("hire");
  rove();
}
// Moving a tab drops the keyboard's place, so it's put back: on the same tab or, if that has gone, on the open one
const reshape=()=>{const now=()=>[phone,side,squat].join(),was=now(),on=document.activeElement?.closest("[role=tab]");shape();if(was!==now()){paint();tour();if(on&&document.activeElement!==on)(on.hidden?tabs.find(b=>b.tabIndex===0&&!b.hidden):on)?.focus({preventScroll:true})}};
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
