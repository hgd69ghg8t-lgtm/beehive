let must=false,sureAt=0;
// forced: the only way out is a choice. o.sure: a choice in this box can't be undone. It opens on its heading, not on a button, and a choice in its
// first 300 ms doesn't count, so a second Enter or a double click on the way in can't make it for you.
// A box's last button is its way out, and stays at the foot of the box while a long one scrolls behind it (.wayout in style.css). o.out:false when the last button is just another choice
const titled=()=>{const h=$("dlg").querySelector("h2");if(h){h.id=h.id||"dlgH";attr($("dlg"),"aria-labelledby",h.id)}else $("dlg").removeAttribute("aria-labelledby")}; // a screen reader calls a box by its own heading
function show(html,cb,forced=false,o={}){
  const d=$("dlg");hush();annOpen=false;briefBox="";boxEls=[];must=forced;sureAt=o.sure?Date.now():0;d.innerHTML=html;cls(d,"wide3",!!d.querySelector(".buds"));cls(d,"house",!!d.querySelector(".eve"));cls(d,"brief",!!o.brief);
  titled();
  if(!forced&&o.out!==false&&d.lastElementChild?.matches("button.opt"))d.lastElementChild.classList.add("wayout");
  d.onclick=e=>{const b=e.target.closest("[data-x]");if(b&&!(sureAt&&e.isTrusted&&Date.now()-sureAt<=300))cb(b.dataset.x)};
  if(!d.open){const on=document.activeElement;fromTray=$("tray").contains(on)||fromTray&&on===document.body;d.showModal();d.scrollTop=0}
  if(sureAt){const h=d.querySelector("h2");h.tabIndex=-1;h.focus({preventScroll:true})}
  keepStill();
}
// While a box or the welcome is open, the page behind it stays put, and is where you left it afterwards.
// iPhones scroll a page even when it's told not to, so swipes only count on something inside the box that can move that way. Two fingers can always zoom
let pinned=null,swipeY=0;
function keepStill(){
  const on=$("dlg").open||S.tut===0&&!$("coach").hidden;if(on===(pinned!==null))return;
  if(on)pinned=phone?0:scrollY; // see level()
  document.documentElement.classList.toggle("held",on);
  if(!on){const y=pinned;pinned=null;if(scrollY!==y)scrollTo({top:y,behavior:"instant"})}
}
{const d=$("dlg"),shut=d.close.bind(d);d.close=()=>{shut();keepStill()}} // at once, so whatever comes next can move the page
// Whatever takes the focus in a box comes clear of the way out pinned at its foot. A few goes, as browsers don't agree on how a larger text size is measured
$("dlg").addEventListener("focusin",e=>{
  const d=$("dlg"),out=d.querySelector(".wayout");if(!out||out.contains(e.target))return;
  for(let i=0;i<4;i++){const over=e.target.getBoundingClientRect().bottom+8-out.getBoundingClientRect().top;if(over<=0)break;d.scrollTop+=over}
});
document.addEventListener("touchstart",e=>{swipeY=e.touches[0].clientY},{passive:true});
document.addEventListener("touchmove",e=>{
  if(pinned===null&&!phone||e.touches.length>1||(window.visualViewport?.scale||1)>1.01||!e.cancelable)return;
  if(Math.abs(e.touches[0].clientY-swipeY)<6||e.target.matches?.("[type=range]"))return; // a finger that wobbles is still a tap
  const up=e.touches[0].clientY<swipeY,box=$("dlg").open?$("dlg"):pinned!==null?$("coach"):document.body;
  for(let el=e.target;el&&box.contains(el);el=el.parentElement){const room=el.scrollHeight-el.clientHeight;if(room>1&&/auto|scroll/.test(getComputedStyle(el).overflowY)&&(up?el.scrollTop<room-1:el.scrollTop>0))return}
  e.preventDefault();
},{passive:false});
$("dlg").addEventListener("cancel",e=>{if(must)e.preventDefault()});
addEventListener("keydown",e=>{if(must&&e.key==="Escape"&&$("dlg").open)e.preventDefault()},true); // browsers let a page refuse to close a box only once, then shut it anyway. Stopping the key means it never shuts, so it can't flicker
$("dlg").addEventListener("close",()=>{if(!$("dlg").open)hush();keepStill();{const f=afterBox;afterBox=null;if(f&&!$("dlg").open){f();if($("dlg").open)return}}/* an answer from the briefing's box. If it opened a box of its own, the rest waits for that one to shut */carryOn();if(fromTray&&!$("dlg").open){fromTray=false;const on=document.activeElement;if(byKeys&&(on===document.body||$("dlg").contains(on)))landTray()}});
const toasts=[],TOAST_MAX=6;let toasting=false;
function toast(t){if(S.tut>0&&!/saves/.test(t))return; // the tour card has the floor
  if(!toasts.includes(t)){toasts.push(t);if(toasts.length>TOAST_MAX)toasts.shift()} // messages queue instead of replacing each other. Only a few wait, newest kept, so what's on screen is never long out of date
  if(!toasting)nextToast()}
// Where a message sits. On the Beehive tab: under the headlines. On a phone's other tabs: at the foot of the page, because the buttons used most are at the top. It stands on whatever is lowest there, or on a tip.
// On a computer: under the paper counter and any boosts, so it covers neither those nor the news. The bar grows with a long headline, so paint() checks again
const boxes=(...e)=>e.filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());
function placeToast(){
  const n=$("toast"),low=phone&&!side&&tab!=="home";cls(n,"low",low);
  if(!low){css(n,"bottom","auto");css(n,"top",Math.round(Math.max(5,...(phone?boxes($("mh"),$("newsbar")):boxes($("count").closest(".tally"),$("boost"))).map(r=>r.bottom+6)))+"px");return}
  let y=Math.min(...(squat?boxes($("tabs")):boxes($("campN"),$("nx"),$("tabs"))).map(r=>r.top));for(const r of boxes($("coach")))if(r.bottom>y-40&&r.top>innerHeight/3)y=r.top;
  css(n,"top","auto");css(n,"bottom",Math.round(innerHeight-y+8)+"px");
}
// Each one stays for at least four seconds, and longer when there's more to read. Up to three that are waiting share a box, a line each, so a queue of six is through in about a quarter of a minute
const toastFor=t=>Math.max(t===FORM.vote?6000:4000,4000+(t.length-60)*50);
function nextToast(){
  if(eve){setTimeout(nextToast,500);return} // nobody would see them behind election night
  const n=$("toast"),now=toasts.splice(0,1);toasting=!!now.length;
  if(!toasting){n.classList.remove("show");n.removeAttribute("tabindex");return}
  while(toasts.length&&now.length<3&&now.join().length+toasts[0].length<=160)now.push(toasts.shift());
  if(now.length<2)n.textContent=now[0];else n.replaceChildren(...now.map(t=>{const p=document.createElement("p");p.textContent=t;return p}));
  n.tabIndex=0;onToast=false;placeToast();n.classList.add("show");
  setTimeout(toastDone,Math.max(...now.map(toastFor),toastFor(now.join(" "))));
}
function toastDone(){if(onToast||document.activeElement===$("toast"))setTimeout(toastDone,300);else nextToast()} // it also stays while the keyboard is on it, or a mouse has been moved onto it
/* ---- where the mouse is ---- */
// Messages and headlines wait while a mouse is on them. Browsers send a move for a mouse that hasn't gone anywhere, when the page changes under it, so only a new position counts. A mouse left lying there holds nothing up.
// Clicks go through a message to whatever is behind it, so the mouse has to be looked for, and one that's busy stamping there isn't reading
let onToast=false,clickedAt=-1e9,mouseAt=null;
addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse")return;const at=e.clientX+","+e.clientY,was=mouseAt;mouseAt=at;if(was===null||was===at)return;
  overNews=$("newsbar").contains(e.target);if(!toasting||performance.now()-clickedAt<1500)return;
  const r=$("toast").getBoundingClientRect();onToast=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
},{passive:true});
addEventListener("pointerdown",()=>{clickedAt=performance.now();onToast=false},true);

/* ============ drawing ============ */
// The building, measured from a photo taken on the forecourt. Each floor is a ring: y = its height at the front, a = half its width, s = how far it curves down at the sides.
// A ring stops END degrees either side of the front instead of running round the back, so every ledge finishes in a square corner
function drawHive(){
  const cx=200,ink="#10292B",stone="#C9C3B4",pale="#E2DDD0",shade="#7D7669",rad=Math.PI/180,END=66,wide=Math.sin(END*rad),dip=1-Math.cos(END*rad),f1=n=>+n.toFixed(1);
  const at=(r,t)=>[cx+r.a*Math.sin(t*rad)/wide,r.y+r.s*(1-Math.cos(t*rad))/dip],P=p=>f1(p[0])+" "+f1(p[1]);
  const mix=(p,q,k)=>({y:p.y+(q.y-p.y)*k,a:p.a+(q.a-p.a)*k,s:p.s+(q.s-p.s)*k}),shift=(r,down,out=0)=>({y:r.y+down,a:r.a+out,s:r.s});
  const arc=(r,t,over)=>`A${f1(r.a/wide)} ${f1(r.s/dip)} 0 0 ${over} ${P(at(r,t))}`;
  const band=(lo,hi,t0=-END,t1=END)=>`M${P(at(lo,t0))}L${P(at(hi,t0))}${arc(hi,t1,1)}L${P(at(lo,t1))}${arc(lo,t0,0)}Z`;
  const path=(d,fill,more="")=>`<path d="${d}" fill="${fill}"${more}/>`;
  const lines=(lo,hi,n,w,col,lim=END-1)=>{let d="";for(let i=0;i<=n;i++){const t=-lim+i*2*lim/n;d+=`M${P(at(lo,t))}L${P(at(hi,t))}`}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`};
  const wins=(f,lo,hi,gap,t0=.6-END,t1=END-.6,n=16,from=0)=>{let o="";const step=(t1-t0)/n;for(let w=0;w<n;w++)o+=`<path class="win" data-f="${f}" data-w="${from+w}" d="${band(lo,hi,t0+w*step+gap/2,t0+(w+1)*step-gap/2)}"/>`;return o};
  // square posts standing out from a wall: each one's face, over the side of it you can see, which is the one nearer the middle. out: how far they stand
  const posts=(lo,hi,n,w,out,face,side,t0=.8-END,t1=END-.8)=>{let front="",flank="";for(let i=0;i<=n;i++){
    const t=t0+i*(t1-t0)/n,p=at(lo,t),q=at(hi,t),h=w/2*(.45+.55*Math.cos(t*rad*1.15)),d=-Math.sin(t*rad*1.2)*out,e=d>0?h:-h;
    front+=`M${f1(p[0]-h)} ${f1(p[1])}L${f1(q[0]-h)} ${f1(q[1])}h${f1(2*h)}L${f1(p[0]+h)} ${f1(p[1])}Z`;
    if(Math.abs(d)>.3)flank+=`M${f1(p[0]+e)} ${f1(p[1])}L${f1(q[0]+e)} ${f1(q[1])}h${f1(d)}L${f1(p[0]+e+d)} ${f1(p[1])}Z`}
    return path(flank,side)+path(front,face)};
  let s=`<defs><linearGradient id="round"><stop offset="0" stop-color="${ink}" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".62" stop-color="${ink}" stop-opacity="0"/><stop offset="1" stop-color="${ink}" stop-opacity=".55"/></linearGradient></defs><g class="bld">`;
  const lit=[]; // everything the light falls across
  // flag, which droops with your approval
  s+=`<path d="M200 46V3" stroke="${pale}" stroke-width="2.4"/><g id="sock"><path d="M201 5h42v22h-42Z" fill="#1B2A6B"/><path d="M201 5h20v11h-20Z" fill="#24367F"/><path d="M201 5l20 11M221 5l-20 11" stroke="#fff" stroke-width="2.4"/><path d="M211 5v11M201 10.500h20" stroke="#fff" stroke-width="4"/><path d="M211 5v11M201 10.500h20" stroke="#C5283D" stroke-width="2"/>${[[232,9.5],[227.5,15],[237,14],[232,22.500]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.9" fill="#C5283D" stroke="#fff" stroke-width=".8"/>`).join("")}</g>`;
  // copper roof, which is level 10: a lid, then a drum with three boxes of louvres standing out from it
  const eave={y:97,a:135,s:25},top={y:59,a:112,s:18},lidLo={y:62,a:72,s:9},lidHi={y:42,a:66,s:8},rib="#55332A",rim="#8C5A48";
  s+=path(band(lidLo,lidHi),"#7A4C3C")+lines(lidLo,lidHi,44,.9,rib)+path(band(shift(lidHi,1.2),shift(lidHi,-1.8,-2)),rim);
  s+=path(band(eave,top),"#6B4336")+lines(eave,top,64,.8,rib)+path(band(shift(top,1),shift(top,-2,-1.5)),rim);
  const boxLo={...mix(eave,top,.12),a:138},boxHi={...shift(top,-3),a:136.5};let w=0;
  for(const [t0,t1,n] of [[-65,-34,5],[-14,13,6],[34,65,5]]){
    s+=path(band(boxLo,boxHi,t0,t1),"#241A1A")+wins(9,mix(boxLo,boxHi,.14),mix(boxLo,boxHi,.84),.5,t0,t1,n,w)+posts(shift(boxLo,1),shift(boxHi,-1.5),n*2,1.7,3,"#5A3A31","#3A2623",t0,t1);w+=n;lit.push(band(boxLo,boxHi,t0,t1))}
  lit.push(band(eave,top));
  // level 9, set back beneath the underside of the roof
  const nLo={y:121,a:118,s:25},nHi={y:103,a:122,s:25},under=shift(eave,1);
  s+=path(band(nLo,nHi),"#1B2F31")+wins(8,mix(nLo,nHi,.1),mix(nLo,nHi,.94),.5)+posts(nLo,nHi,16,3.8,1.5,pale,"#A79F90",.6-END,END-.6);
  s+=path(band(nHi,under),"#8D8577")+lines(nHi,under,16,1,"#6E675B",END-2)+path(band(shift(eave,2.6),shift(eave,-1.5)),"#4B2F27");
  // levels 4 to 8: each steps in from the one below, behind a square-edged ledge, with fins standing out from the glass
  const LIP=5,ys=[270,240,211,182,153,125],as=[190,173,162,152,141,125],ss=[15,20,23,25,26,26],ring=(i,up=0,out=0)=>({y:ys[i]-up,a:as[i]+out,s:ss[i]}),deep=i=>i<5?8:6; // the top ledge is slimmer, to clear level 9's windows
  const ledge=i=>{const lo=ring(i,0,LIP),hi=ring(i,deep(i),LIP);lit.push(band(lo,hi));return path(band(lo,hi),stone)+path(band(ring(i,deep(i)-2,LIP),hi),pale)};
  s+=ledge(0);
  for(let i=0;i<5;i++){
    const lo=ring(i,deep(i),-4),hi=ring(i+1,-3,-3),next=ring(i+1,0,LIP);
    s+=path(band(lo,hi),"#1D3436")+wins(3+i,mix(lo,hi,.03),mix(lo,hi,.97),.8)+posts(ring(i,deep(i)),ring(i+1,-3,1),48,2,3,stone,shade)+path(band(ring(i+1,-3),next),"#5F5C53"); // the last is the underside of the next ledge, in shade
    lit.push(band(ring(i,deep(i)),ring(i+1,-3,1)),band(ring(i+1,-3),next));s+=ledge(i+1);
  }
  s+=path(lit.join(""),"url(#round)");
  // levels 1 to 3: the tall glass hall, with the ends of the floor beams showing above it
  const gLo={y:371,a:176,s:3},gHi={y:276,a:176,s:15};
  s+=path(band(gLo,gHi),"#16292D");
  for(let i=0;i<3;i++)s+=wins(i,mix(gLo,gHi,i/3+.015),mix(gLo,gHi,(i+1)/3-.015),.6);
  s+=path(band(mix(gLo,gHi,.655),mix(gLo,gHi,.69)),"#7A2F2A")+posts(gLo,gHi,32,1.2,0,"#3C5355","")+path(band(ring(0,-6,-2),ring(0,0,LIP)),"#6B6558");
  {let d="";for(let i=0;i<=34;i++){const t=(i/17-1)*(END-1),p=at(ring(0,-.5,2),t),h=.8+1.3*Math.cos(t*rad*1.15);d+=`M${f1(p[0]-h)} ${f1(p[1])}h${f1(2*h)}v7.5h${f1(-2*h)}Z`}s+=path(d,stone)}
  // the columns are blades set end on, so the ones at the sides show their length, and the gap cut through them
  {let front="",flank="",gaps="";for(let i=0;i<=12;i++){const t=(i/6-1)*58.7,p=at({y:372,a:190,s:3},t),q=at(ring(0,-1),t),h=1.9+1.1*Math.cos(t*rad*1.2),d=-17*Math.sin(t*rad*1.27),x=q[0]+(d>0?h:-h),y=k=>f1(q[1]+(p[1]-q[1])*k);
    front+=`M${f1(p[0]-h)} ${f1(p[1])}L${f1(q[0]-h)} ${f1(q[1])}h${f1(2*h)}L${f1(p[0]+h)} ${f1(p[1])}Z`;
    if(Math.abs(d)>.6)flank+=`M${f1(x)} ${y(1)}V${y(0)}h${f1(d)}V${y(1)}Z`;
    if(Math.abs(d)>5)for(const [k0,k1] of [[.08,.26],[.32,.97]])gaps+=`M${f1(x+d*.1)} ${y(k0)}h${f1(d*.52)}V${y(k1)}h${f1(-d*.52)}Z`}
    s+=path(flank,"#A8A192")+path(gaps,"#22383B")+path(front,"#E6E1D5")}
  s+=path(band(gLo,{...ring(0,-1),a:gHi.a}),"url(#round)",' opacity=".6"');
  // terrace, wall and forecourt
  s+=`<path d="M-18 371Q200 366 418 371L404 380Q200 384 -4 380Z" fill="#8E8B80"/><path d="M-18 371Q200 366 418 371V374Q200 369 -18 374Z" fill="${pale}"/><path d="M-20 379H420V389H-20Z" fill="#B7B9B4"/><path d="M-20 379H420V381H-20Z" fill="#D8D9D3"/>`;
  s+=`<path d="M62 388V318M104 388V318M174 388V318M226 388V318M296 388V318M338 388V318" stroke="#F1EFE7" stroke-width="1.500"/>`;
  for(const x of [134,392])s+=`<path d="M${x} 389V306M${x-7} 309h14" stroke="#16292D" stroke-width="2.200"/><circle class="lamp" cx="${x-7}" cy="305" r="3.600"/><circle class="lamp" cx="${x+7}" cy="305" r="3.600"/>`;
  s+=`<path id="base" d="M-20 388H420V392H-20Z" fill="#6E7F6A"/>`;
  for(let i=0;i<4;i++){
    const y=392+i*21;s+=`<g id="b${i}"><path d="M20 ${y}H380V${y+21}H20Z" fill="#7F8A80"/><path d="M20 ${y+17}H380V${y+21}H20Z" fill="#A9AC9D"/>`;
    for(let w=0;w<16;w++)s+=`<path class="win" data-f="${10+i}" data-w="${w}" d="M${30+w*21.500} ${y+4}h16v9h-16Z"/>`;
    s+="</g>";
  }
  // With a mouse, only the building takes a click (style.css), and this is its outline: the same rings, with the steps between them filled in, so no gap between two columns is a miss. It starts with the forecourt, the terrace, the flagpole and the lamp that stands clear of the hall. The flag has its own, which droops with it (paint()).
  // They stay outside .bld: the legacy picture would paint them, and a stamp squashes the building, which would duck out from under the next click. ground() adds the basements dug so far
  const nine={y:103,a:124,s:25};
  hull="M-20 379H420V392H-20ZM-18 371Q200 366 418 371L404 380Q200 384 -4 380ZM197 3h6v40h-6ZM381 301h22v9h-22ZM390 305h4v84h-4Z"+band({y:372,a:190,s:3},ring(0,0,LIP))+[0,1,2,3,4,5].map(i=>band(ring(i,0,LIP),ring(i,deep(i),LIP))+(i<5?band(ring(i,0,LIP),ring(i+1,0,LIP)):"")).join("")
    +band(shift(nine,19),nine)+band(nine,{y:98,a:138,s:25})+band({y:99.6,a:138,s:25},{y:56,a:137,s:18})+band(lidLo,shift(lidHi,-1.8));
  s+=`</g><path id="hit" d="${hull}" fill="none"/><path id="hitF" d="M201 5h42v22h-42Z" fill="none"/>`;
  $("hiveSvg").innerHTML=s;
  let h="";const R=["#B9563F","#E3DCCB","#7FA3A1","#D8A93A","#C9C3B4"];
  for(let i=0;i<34;i++){const x=(i*97)%790,y=160+((i*53)%60);h+=`<path d="M${x} ${y}v-7l6-5 6 5v7Z" fill="${R[i%5]}" opacity=".75"/>`}
  $("houses").innerHTML=h;
}
let wins=[],litNow=[];
function lights(){ // only touch floors whose number of lit windows has changed
  if(!wins.length){wins=DEPTS.map(()=>[]);document.querySelectorAll(".win").forEach(w=>wins[w.dataset.f].push([w,(w.dataset.w*7+w.dataset.f*3)%16]))}
  S.own.forEach((n,f)=>{const lit=Math.ceil(16*Math.min(1,n/50));if(litNow[f]===lit)return;litNow[f]=lit;for(const [w,k] of wins[f])cls(w,"on",k<lit)});
  let n=0;for(let i=0;i<4;i++)if(S.own[10+i]>0)n=i+1;if(n!==dug)ground();
}
let dug=-1,hull="";
// On a phone held upright, the in-tray stands on the two buttons, over the foot of the Beehive. Is there room for a whole briefing there, with enough of the building left to stamp?
// If not it's slim: one line, which opens the briefing in a box (openBrief). Under the buttons, where it used to go, its answers were below the edge of a small phone
// Sideways, the in-tray is under the two buttons, in the page beside the Beehive. A briefing too long for what's left there takes the place of the two buttons until it's answered (.over).
// Then only its words scroll, and the answers stay on the screen (style.css). The one exception is a briefing whose answers leave no room for its heading and a line of its words (.whole):
// until 1.7.2 all of that one scrolled. Now it's the one line too (lined), with the two buttons left where they are, and drawTray() decides
const PEEK=72,STAMPABLE=44,LINE=22; // and at larger text, the longest briefings stop short of the last STAMPABLE pixels and scroll. LINE: a line of a briefing's words, at normal text size
let slim=false,lined=false,drawing=false,drawnSlim=false,drawnFor="",answersHigh=0;const sideRoom=()=>side?[$("p-home").clientWidth,$("p-home").clientHeight,S.big].join():""; // sideways, what a briefing is measured against: when it changes, it's drawn and measured again // answersHigh: how high the answers were when the briefing was last placed: see paint()
function popTray(){
  const t=$("tray"),top=document.documentElement,h=e=>e.getBoundingClientRect(),was=top.classList.contains("over");let on=false,thin=false,over=false,whole=false,room=0,max=0,read=0;
  if(phone&&!side&&!squat){const s=h($("scene")),g=h(document.querySelector(".tally")),a=Math.max(58,h(document.querySelector(".acts")).height);if(!s.height)return;room=Math.floor(s.bottom-g.bottom-a-16);on=!document.body.classList.contains("welcome");thin=on&&room+$("campN").offsetHeight/* so it doesn't change for a campaign */-parseFloat(getComputedStyle(top).getPropertyValue("--tray"))<PEEK;if(on&&!thin)max=room-STAMPABLE}
  slim=thin;cls(top,"pop",on);cls(top,"slim",thin);
  if(side){
    const pane=$("p-home"),c=getComputedStyle(pane);room=pane.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom);if(pane.hidden||room<=0)return; // it can only be measured where it shows. setTab() asks again
    cls(top,"over",false);read=t.scrollTop;t.style.maxHeight="none";over=S.brief!==null&&h(document.querySelector(".desk")).height>room+1; // measured with all the room in the world
    if(over){max=Math.floor(room);pane.scrollTop=0;const r=h(t),a=t.querySelector(".choices"),hd=t.querySelector("h2");whole=!!a&&!!hd&&h(hd).bottom-r.top+LINE*[1,1.12,1.26][S.big]+h(a).height+r.bottom-h(a).bottom>max}
  }
  if(was&&!over)stampedAt=movedAt=performance.now(); // the two buttons are back, perhaps under a thumb that was answering
  cls(top,"over",over);cls(t,"whole",whole);t.style.maxHeight=max>0?max+"px":"";if(read)t.scrollTop=read; // measuring it lost the reader's place
  answersHigh=t.querySelector(".choices")?.offsetHeight||0;
  const at=on?"xMidYMax meet":"xMidYMid meet",v=$("hiveSvg");if(v.getAttribute("preserveAspectRatio")!==at)v.setAttribute("preserveAspectRatio",at); // it stands on the buttons, not in the middle of the sky
  if(whole&&!drawing)drawTray(true); // it fitted when it was drawn, and now it would have to scroll whole: the two buttons have grown, or an answer has. So it's the one line from here
}
function ground(){ // show dug-out basements, then line the lawn and hills up with the foot of the building
  popTray();if(slim!==drawnSlim||side&&sideRoom()!==drawnFor)drawTray(); // the text size or the window has changed what there's room for
  let n=0;for(let i=0;i<4;i++)if(S.own[10+i]>0)n=i+1;
  if(n!==dug){dug=n;for(let i=0;i<4;i++)$("b"+i).style.display=i<n?"":"none";$("hiveSvg").setAttribute("viewBox",`-22 0 444 ${392+n*21}`);$("hit").setAttribute("d",hull+(n?`M20 392H380V${392+n*21}H20Z`:""))}
  const sc=$("scene").getBoundingClientRect();if(!sc.height)return;const y=sc.bottom-$("base").getBoundingClientRect().bottom;
  document.querySelector(".lawn").style.height=y+28+"px";document.querySelector(".hills").style.bottom=y+10+"px";
}
function noReform(){ // an empty Reforms tab: why, and what brings the next one
  if(S.ups.length>=UPS.length)return ["Every reform has passed",`All ${UPS.length} are in place until the next election. Officials have asked what happens now.`];
  const t="No reforms on the table";if(!S.own.some(n=>n>=TIERS[0].at))return [t,"Hire 10 of any role to draft its first reform."];
  const cost=i=>costOf(i,nextTier(i)-S.own[i]),i=S.own.map((_,i)=>i).filter(i=>isOpen(i)&&nextTier(i)).sort((a,b)=>cost(a)-cost(b))[0];
  return [t,i===undefined?"The rest turn up as you process more papers.":`Level ${LV(i)}, ${DEPTS[i].n.toLowerCase()}, drafts its ${S.own[i]<TIERS[0].at?"first":"next"} reform at ${nextTier(i)} staff. You have ${S.own[i]?GROUPED.format(S.own[i]):"none yet"}.`];
}
function houseSvg(count,under){ // 120 seats, with a number in the middle and a few words below it
  const rows=[16,20,24,28,32],pts=[];
  rows.forEach((n,r)=>{for(let k=0;k<n;k++){const a=Math.PI*(1-k/(n-1)),R=88+r*28;pts.push([a,215+R*Math.cos(a),218-R*Math.sin(a)])}});
  pts.sort((a,b)=>b[0]-a[0]);
  return pts.map((p,i)=>`<circle class="seat" data-i="${i}" cx="${p[1].toFixed(1)}" cy="${p[2].toFixed(1)}" r="6"/>`).join("")+
   `<text x="215" y="192" text-anchor="middle" fill="#FBFCF9" font-size="38" font-weight="900" id="${count}"></text><text x="215" y="214" text-anchor="middle" fill="#CFE3D8" font-size="15" font-weight="600" id="${under}">61 to govern alone</text>`;
}
function drawChamber(){
  $("chamber").innerHTML=houseSvg("chN","chM");seatEls=[...$("chamber").querySelectorAll(".seat")];
}
const deptEls=[];
function buildLists(){
  DEPTS.forEach((D,i)=>{
    const b=document.createElement("button");b.className="dept";b.title=D.d+"\n\nShift-click hires 10. Ctrl-click hires as many as you can afford. Hold to keep hiring.";
    hold(b,()=>hire(i),170);b.onclick=e=>{if(!held||!e.detail)hire(i,e.shiftKey?10:e.ctrlKey||e.metaKey?"max":bulk)}; // a click from the keyboard never ends a hold
    b.innerHTML=`<span class="lv">${LV(i)}</span><span class="mid"><span class="nm"></span><span class="rt"></span><span class="togo" hidden><em></em><span><i></i></span></span><span class="ds"></span></span><span class="price"></span>`;
    $("depts").append(b);deptEls.push({b,nm:b.querySelector(".nm"),ds:b.querySelector(".ds"),rt:b.querySelector(".rt"),go:b.querySelector(".togo"),goT:b.querySelector(".togo em"),goB:b.querySelector(".togo i"),pr:b.querySelector(".price")});
  });
  const more=document.createElement("button");more.id="more";more.className="more";more.hidden=true;more.innerHTML='<i></i><span id="moreN"></span>';$("depts").append(more);
  more.onclick=()=>{const all=shownRows();glide(all[more.classList.contains("end")?0:all.length-1].b,more.classList.contains("end")?"start":"end")};
  $("depts").addEventListener("scroll",below,{passive:true});addEventListener("scroll",()=>{if(tab==="hire")below()},{passive:true});
  HONOURS.forEach(h=>{const d=document.createElement("div");d.className="hon";d.innerHTML=`<b>${h[0]}</b><span>${h[1]}</span>`;$("hons").append(d)});
}
function effect(e){
  if(e.g)return `50/50: ${effect(e.g[0])} or ${effect(e.g[1])}`;
  return [e.f?`${plus(secs(e.f))} papers`:"",e.a?`${e.a>0?"+":"\u2212"}${Math.abs(e.a)} approval`:"",e.o?`rivals ${e.o>0?"+":"\u2212"}${Math.abs(e.o)}`:"",e.m?`${e.place} ${e.m>0?"+":"\u2212"}${Math.abs(e.m)}`:"",e.v?`${e.v>0?"+":"\u2212"}${Math.round(Math.abs(e.v)*MARK.each*100)}% at the polls`:"",e.c?`${e.c>0?"+":"\u2212"}${Math.abs(e.c)} confidence`:"",e.note||""].filter(Boolean).join(", ");
}
/* ---- the keyboard's place ---- */
// Answering a briefing, passing a reform or appointing a minister takes away the button that was pressed. The keyboard's place went with it, and the next Tab began again at the top of the page.
// So a list that's about to be redrawn asks keepPlace() first, and calls what it gives back once the list is right again. You land on the same button if it still says the same thing, or on the next one after it, or on a heading when nothing is left.
// Only when it was done with a key or a screen reader, so a mouse or a finger never makes an outline appear
let byKeys=false,typed=false; // typed: a real keyboard has been used. The one on a phone's screen only ever types in a box
// The ring round the keyboard's place waits for the same thing. Browsers decide for themselves when to draw it, and an iPhone draws it whenever a box opens, round a choice nobody has made
// Typing in a box doesn't bring it back, as a phone's own keyboard does that: Tab does. A phone starts without it, and a computer as its browser sees fit
const ringOn=on=>document.documentElement.classList.toggle("byhand",!on);ringOn(!TOUCH);
addEventListener("keydown",e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey){byKeys=true;if(e.key==="Tab"||!e.target.matches?.("input,textarea"))ringOn(true)}if(!e.target.matches?.("input,textarea"))typed=true},true);addEventListener("pointerdown",()=>{byKeys=false;ringOn(false)},true);
addEventListener("click",e=>{if(e.isTrusted&&!e.detail){byKeys=true;ringOn(true)}},true); // a press that counts no clicks came from a key or a screen reader
const landOn=el=>{if(!el?.getClientRects().length)return false;if(!el.matches("button"))el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:"nearest"});return true};
function keepPlace(box,key,heading){
  const on=document.activeElement;if(!byKeys||on===box||!box.contains(on))return ()=>{};
  const ids=[...box.querySelectorAll(`[data-${key}]`)].map(b=>b.dataset[key]),at=ids.indexOf(on.dataset[key]),was=on.classList.contains("in"); // in: a minister in cabinet
  return ()=>{
    const now=id=>box.querySelector(`[data-${key}="${id}"]:enabled`),same=now(ids[at]);
    landOn(same&&same.classList.contains("in")===was?same:at<0?null:[...ids.slice(at+1),...ids.slice(0,at).reverse()].map(now).find(b=>b&&!b.classList.contains("in")))||landOn(heading());
  };
}
const landTray=()=>landOn($("tray").querySelector("h2,p"))||landOn($("hive")); // an empty in-tray isn't drawn on a phone
let fromTray=false; // was the box on screen opened by a key pressed in the in-tray?
for(const id of ["tray","ups","cabs"])$(id).addEventListener("keydown",e=>{if(e.repeat&&e.key==="Enter")e.preventDefault()}); // holding Enter down mustn't press whatever comes next

let trayWas="",landedAt=0; // what the in-tray says, and since when
function tray(){
  const on=document.activeElement,inside=byKeys&&$("tray").contains(on),was=trayWas,k=on?.dataset?.k;drawTray();
  if(inside&&!(was&&was===trayWas&&landOn($("tray").querySelector(`[data-k="${k}"]`))))landTray(); // the same paper drawn again, or the next one
}
function drawTray(force){drawing=true;try{ // force: popTray() has found that all of it would have to scroll
  popTray();drawnSlim=slim;drawnFor=sideRoom();lined=false;const t=$("tray");t.classList.remove("line");t.classList.toggle("empty",S.brief===null);t.classList.toggle("note",!!S.scandal);
  if(S.brief===null){trayWas="";shutBrief();t.innerHTML="<p style='margin:0'>"+(S.scandal?`${SCANDALS[S.scandal.i].n} is in the news, and costing you approval.`:S.sulk?`${partner().n} aren't speaking to you. They'll get over it.`:"In-tray empty. Enjoy it while it lasts.")+"</p>";return}
  const B=brief();if(trayWas!==B.t+B.p){trayWas=B.t+B.p;landedAt=performance.now();t.scrollTop=0;shutBrief()}t.classList.toggle("hot",typeof S.brief==="string"&&S.brief!=="place"&&S.brief!=="ask"&&!OWN.includes(S.brief));
  const bell=S.brief==="ask"&&!S.relaxed?'<em class="bell"></em>':""; // counting down to question time
  const line=`<h2>${B.t}</h2><button class="slip">Open<span class="sr"> this briefing. </span>${bell}</button>`;
  t.innerHTML=slim?line:`<h2>${B.t}${bell}</h2><p>${B.p}</p><div class="choices">${B.o.map((o,k)=>`<button data-k="${k}"${B.o.length<2?' class="wide"':""}>${o[0]}<span></span></button>`).join("")}</div>`;
  if(side&&!slim&&!$("p-home").hidden){ // would all of it have to scroll? It's measured with the bells counting and every answer saying what you're short of, so the answer doesn't change as papers come and go
    if(force!==true){t.querySelector(".bell")?.append("30s to go");t.querySelectorAll(".choices span").forEach((n,k)=>{const e=B.o[k][1],cost=priceOf(e);n.textContent=effect(e)+(cost>0?`. You need ${fmt(Math.ceil(cost),true)} more`:"")});popTray()}
    if(force===true||t.classList.contains("whole")){lined=true;t.classList.add("line");t.innerHTML=line}}
  trayEls=[...t.querySelectorAll(".choices span")];trayFx();if(side)popTray(); // sideways, where it sits depends on how long it is, so it's placed once it's drawn
  }finally{drawing=false}
}
// The briefing in a box, for a phone whose in-tray is one line: the same words and the same answers. briefBox: which briefing it shows (as trayWas), or "" when it's shut
let briefBox="",boxEls=[],afterBox=null; // afterBox: the answer pressed in it, to count when it has shut
const shutBrief=()=>{if(briefBox&&briefBox!==trayWas&&$("dlg").open)$("dlg").close()}; // the briefing it was showing has gone, or another has taken its place
function openBrief(){
  if(S.brief===null||$("dlg").open)return;const B=brief();
  show(`<h2>${B.t}${S.brief==="ask"&&!S.relaxed?'<em class="bell"></em>':""}</h2><p>${B.p}</p><div class="pair">${B.o.map((o,k)=>`<button class="opt" data-x="${k}"><b>${o[0]}</b><span></span></button>`).join("")}</div><button class="opt later" data-x="later"><b>Decide later</b></button>`,x=>{
    const d=$("dlg"),k=+x,was=briefBox,o=was===trayWas&&S.brief!==null&&brief().o[k];if(!o){d.close();return} // "Decide later", or it has gone
    if(priceOf(o[1])>S.forms){answer(k);return} // it says what you're short of, and the box stays
    afterBox=()=>{if(S.brief!==null&&trayWas===was)answer(k)};d.close(); // it counts once the box has shut, as if pressed in the in-tray: some answers open a box of their own, and those do nothing while one is open
  },false,{sure:true,brief:true});
  briefBox=trayWas;boxEls=[...$("dlg").querySelectorAll(".opt:not(.later) span")];trayFx();
}
// Sideways on a short phone, the box may not hold all of it. Its words scroll behind its answers if that leaves room for its heading and a line of them, as popTray() asks of the in-tray. If not, all of it scrolls (whole).
// And while there's more underneath, the box says so (fold): see style.css. Measured from what doesn't move: the foot of the heading, a line, and everything from the foot of the words down
function fitBox(){
  const d=$("dlg");if(!briefBox||!d.open)return;const y=e=>e.getBoundingClientRect().bottom-d.getBoundingClientRect().top-d.clientTop+d.scrollTop,hd=d.querySelector("h2"),p=d.querySelector("p");
  cls(d,"whole",side&&!!hd&&!!p&&y(hd)+LINE*[1,1.12,1.26][S.big]+d.scrollHeight-y(p)>d.clientHeight+1);cls(d,"fold",side&&d.scrollHeight-d.clientHeight-d.scrollTop>1);
}
$("dlg").addEventListener("scroll",fitBox,{passive:true});
function trayFx(){if(S.brief==="ask")for(const bell of document.querySelectorAll(briefBox?"#tray .bell,#dlg .bell":"#tray .bell")){txt(bell,`${Math.ceil(S.askT)}s to go`);cls(bell,"soon",S.askT<=10)}
  if(S.brief!==null)for(const els of briefBox===trayWas?[trayEls,boxEls]:[trayEls])els.forEach((s,k)=>{
  const [name,e]=brief().o[k],short=priceOf(e)-S.forms,b=s.parentNode,label=b.firstChild.firstChild||b.firstChild;if(S.brief==="bill"&&label.data!==name)label.data=name;txt(s,effect(e)+(short>0?`. You need ${fmt(Math.ceil(short),true)} more`:""));
  cls(b,"off",short>0);if(b._off!==(short>0)){b._off=short>0;b.setAttribute("aria-disabled",b._off)}
});if(briefBox)fitBox()} // an answer's small print may have taken a line, or given one back
// What a reform improves: a floor, stamping or the whole building. The Reforms page is in that order, then by floor. Pass all still goes cheapest first
const UPS_FOR=["Make a floor faster","Make stamping count for more","Improve the whole building"],floorOf=u=>u.dept??u.helps,upsFor=u=>floorOf(u)!=null?0:u.m||u.p?1:2,upsOrder=u=>upsFor(u)*100+(floorOf(u)??0);
let upsAt=0,allGives="",cabAt=0,upsSig=null,cabSig=null,seatSig=null,seatEls=[],upEls=[],trayEls=[];
// These remember what they last wrote, so an unchanged value never touches the page
const txt=(n,t)=>{if(n._t===t)return;n._t=t;const c=n.firstChild;if(c&&c===n.lastChild&&c.nodeType===3)c.data=t;else n.textContent=t};
const cls=(n,c,on)=>{on=!!on;const k="_c"+c;if(n[k]!==on){n[k]=on;n.classList.toggle(c,on)}};
const hid=(n,v)=>{if(n.hidden!==v)n.hidden=v},dis=(n,v)=>{if(n.disabled!==v)n.disabled=v};
const css=(n,k,v)=>{if(n["_"+k]!==v){n["_"+k]=v;k[0]==="-"?n.style.setProperty(k,v):n.style[k]=v}};
const step200=x=>`scaleX(${Math.round(x*200)/200})`; // steps too small to see, but far fewer redraws
const ANN_BAR=$("announce").querySelector("i"),URG_BAR=$("urgency").querySelector("i");
const html=(n,t)=>{if(n._h!==t){n._h=t;n.innerHTML=t}};
// Rows get shorter until nine fill the screen. After that they keep their size and the list scrolls
let rowText=null,dense=false,narrow=false,mini=false,small=false,beside=false,fitSig="",rowsWere=0,showT,lastHire=0;
const NINE=9,calm=matchMedia("(prefers-reduced-motion:reduce)");
function rowSays(i,n){ // what you have, and what the button would add
  const el=deptEls[i];
  const each=deptEach(i),mine=each*S.own[i],slim=narrow||beside;el.n=S.own[i];el.k=n;el.gain=`+${rateFmt(each*n,true)} a second`;
  const o=S.own[i],k=TIERS.findIndex(T=>o<T.at),from=k>0?TIERS[k-1].at:0; // the step the people you have are working towards, which is also when the next reform turns up
  hid(el.go,!o||k<0);if(o&&k>=0){css(el.goB,"transform",`scaleX(${Math.max(.04,(o-from)/(TIERS[k].at-from)).toFixed(3)})`);txt(el.goT,`${small||beside?"":"Next: "}${DEPTS[i].grow[k]} at ${TIERS[k].at}`)}
  html(el.rt,S.own[i]?`<b>${mini?"Have":"You have"} ${GROUPED.format(S.own[i])}</b>${slim?`, ${rateFmt(mine,true).replace(" ","\u00a0")}/s`:`, making ${rateFmt(mine,dense)} a second`}`:`<b>You have none yet</b>${helped(i)?`, Treasury pays ${Math.round(helped(i)*100)}%`:""}`);
}
rowText=()=>DEPTS.forEach((_,i)=>{if(!deptEls[i].b.hidden&&isOpen(i))rowSays(i,buyN(i))});
function fit(n){
  const sig=[n,innerWidth,innerHeight,S.big,$("nx").hidden,$("bulk").hidden,$("depts").offsetWidth>0].join();
  if(sig!==fitSig){
    fitSig=sig;const box=$("depts"),pane=$("p-hire"),z=[1,1.12,1.26][S.big],at=box.scrollTop;
    narrow=box.offsetWidth<530;cls(pane,"slim",narrow);mini=box.offsetWidth<300;small=box.offsetWidth<360||!phone&&narrow;const mid=deptEls[0].rt.parentNode.clientWidth;cls(pane,"mini",mini); // by the width of the panel, so large text counts too
    cls(box,"dense",false);cls(box,"long",false);cls(box,"tiny",false);cls(box,"beside",beside=false);cls(box,"bare",side&&mid<140);
    deptEls.forEach(e=>e.n=null);if(rowText)rowText();
    cls(pane,"tight",false);css(box,"--max","none");
    const space=()=>pane.getBoundingClientRect().bottom-box.getBoundingClientRect().top-pane.scrollTop;
    dense=box.getBoundingClientRect().height>space()-10;
    if(dense&&phone){cls(box,"dense",true);cls(pane,"tight",true);css(box,"--rh",(side?48:72)+"px")} // the list scrolls, so every row can be a comfortable size
    else if(dense){
      if(mid>=315){cls(box,"beside",beside=true);deptEls.forEach(e=>e.n=null);rowText()}
      cls(box,"dense",true);cls(pane,"tight",true);const room=space()-6,all=room/n/z,long=n>NINE&&all<56;
      const tall=()=>css(box,"--rh",Math.max(38,Math.min(60,Math.floor((long?(room-34*z)/NINE/z:all)*10)/10))+"px");tall();
      // names that take two lines get their room from the rows that don't
      const nine=shownRows().slice(0,NINE),aim=long?room-34*z:room;
      const trim=()=>{for(let k=0;k<6;k++){const over=nine.at(-1).b.getBoundingClientRect().bottom-nine[0].b.getBoundingClientRect().top-aim,at=parseFloat(box.style.getPropertyValue("--rh"));if(over<=0||at<=34)return over<=0;css(box,"--rh",Math.max(34,at-Math.max(.5,over/n/z*(n>NINE?n/NINE:1)))+"px")}return false};
      if(!trim()){cls(box,"bare",true);tall();if(!trim()){cls(box,"tiny",true);trim()}}
      cls(box,"long",long);css(box,"--foot","0px");if(long){css(box,"--max",Math.floor(room/z)+"px");box.scrollTop=at}
    }
    css($("bulk"),"--gut",(!box.classList.contains("long")?0:box.offsetWidth-box.clientWidth+8)+"px"); // keep Hire all in line with the buttons when the list has a scrollbar
    below();
  }
  if(rowsWere&&n>rowsWere&&(n>NINE||phone)){clearTimeout(showT);showT=setTimeout(showNew,900)} // a new floor has turned up off the screen
  rowsWere=n;
}
const shownRows=()=>deptEls.filter(e=>!e.b.hidden);
function below(){ // how many floors are still to come further down
  const more=$("more");if(!$("depts").classList.contains("long")){hid(more,true);return}
  hid(more,false);const end=more.getBoundingClientRect().top+4,n=shownRows().filter(e=>e.b.getBoundingClientRect().bottom>end).length;
  cls(more,"end",!n);txt($("moreN"),n?`${n} more ${n===1?"floor":"floors"} below`:"Back to level 1");
}
let slid=0; // when a page last scrolled, or was sent somewhere: see remeasure()
const glide=(e,block)=>{slid=Date.now();e.scrollIntoView({block,behavior:calm.matches?"auto":"smooth"})};
function showNew(){ // wait for a pause in hiring, so a button never moves from under someone's finger
  if(tab!=="hire"||$("dlg").open||!phone&&!$("depts").classList.contains("long"))return;
  if(held||Date.now()-lastHire<900){showT=setTimeout(showNew,400);return}
  glide(shownRows().at(-1).b,phone?"nearest":"end");
}
const tabs=[...document.querySelectorAll("[data-tab]")],subs=[...document.querySelectorAll("[data-sub]")];
let dealFor=-1,rateWas=null,perWas=0,frame=0; // each floor's rate is refreshed once a second, or at once when you hire
function paint(){
  frame++;if(document.documentElement.classList.contains("hc")!==highC())looks(); // the device can change its mind, and a browser doesn't always say so to a page that keeps asking
  reveals();paintNext();if(toasting)placeToast();if(lateNews&&!onNews())breakIn(lateNews);if(why&&frame%10===0)paintWhy();
  hid($("whyF"),!S.own.some(n=>n)||S.tut>=0);hid($("whyA"),!shown("apv")||S.tut>=0);
  const fps=speed(),x=boostX();
  const have=fmt(S.forms),papers=papersOf(have);txt($("count"),have);txt($("countL"),papers+" to spend");txt($("bal"),`${have} ${papers}`);
  // approval drifts all the time, so this line waits for a second to pass or a change worth seeing
  const now=fps*x,per=S.paper?0:clickVal();if(frame%10===1||!S.all||rateWas===null||Math.abs(now-rateWas)>rateWas*.005||Math.abs(per-perWas)>perWas*.005){rateWas=now;perWas=per;txt($("rate"),!S.all?(TOUCH?"Tap":"Click")+" the Beehive to stamp your first paper.":`${rateFmt(now)} per second.${per?` ${rateFmt(per)} per stamp.`:""}`)} // the flying paper says what a stamp is worth. With that switched off, this line still does
  const bs=[];if(S.fever>0)bs.push(`Kererū fever ×7, ${Math.ceil(S.fever)}s`);if(S.urg>0)bs.push(`Urgency ×3, ${Math.ceil(S.urg)}s`);
  if(S.plan>0)bs.push(`New strategy ×1.5, ${Math.ceil(S.plan)}s`);
  hid($("aim"),$("t-elect").hidden||S.terms<2&&!S.seats); // a count of seats means nothing before you've had an election
  if(!$("aim").hidden)txt($("aimT"),aimText());
  if(phone){
    const big=fmt(S.forms),r=rateFmt(rateWas||0),n=$("mhR");txt($("mhC"),big.length>13?fmt(S.forms,true):big);txt(n,rateWas?r.length>8?rateFmt(rateWas||0,true)+" a second":r+" papers a second":papers+" to spend");cls(n,"fast",bs.length); // yellow while something is speeding you up
    hid($("mhA"),!shown("apv"));txt($("mhV"),Math.round(S.apv)+"%");
    const ask=S.brief==="ask"&&!S.relaxed;hid($("homeN"),S.brief===null||tab==="home");txt($("homeS"),ask?Math.ceil(S.askT)+"s":"");cls($("homeN"),"secs",ask);
  }
  hid($("campN"),!phone||S.camp===null||S.tut>=0||!!S.talks);if(!$("campN").hidden)txt($("campN"),S.camp>0?`Campaign: polls open in ${clock(S.camp)}`:"It's polling day. Go when you're ready");
  hid($("boost"),!bs.length);txt($("boost"),bs.join(" and "));
  txt($("apv"),Math.round(S.apv)+"%");txt($("apvx"),`Processing at ${Math.round(apvX()*100)}%`);css($("apvbar"),"transform",`scaleX(${(S.apv/100).toFixed(2)})`);
  for(const k of ["sock","hitF"])css($(k),"transform",`rotate(${Math.round((65-S.apv)*(S.apv>65?.17:1.1))}deg)`); // level at 65%. Above that it only lifts a little: no flag flies uphill. hitF: where a click on it counts
  const F=fx();
  const off=(e,no)=>{cls(e,"off",no);if(e.getAttribute("aria-disabled")!==String(!!no))e.setAttribute("aria-disabled",!!no)};
  cls($("announce"),"off",S.annN<1);txt($("announceT"),annReady());if(annOpen)paintAnn();
  css(ANN_BAR,"transform",step200(S.annCd/ANN.every));
  dis($("urgency"),S.urgCd>0||!!S.talks);
  txt($("urgencyT"),S.talks?"Not in caretaker mode":S.urgCd>0?`Ready in ${wait(S.urgCd)}`:`${phone&&S.big?"×3":"Triple"} for ${Math.round(F.urgLen/60)} min, −${r1(F.urgA)} approval`);
  css(URG_BAR,"transform",step200(S.urgCd/F.urgCd));
  trayFx();if(side&&($("tray").querySelector(".choices")?.offsetHeight||0)!==answersHigh)popTray(); // an answer's small print has changed, and taken or given back a line
  txt($("day"),oppOn()?`${RIVAL} are on ${Math.round(S.opp)}%. ${lead()>=0?"You lead":"You trail"} by ${Math.abs(Math.round(S.apv)-Math.round(S.opp))}.${lineNow()?` ${lineNow().n.replace("The Other Leader","Their leader")}.`:""}`:"");
  const cf=confShown();hid($("conf"),!cf);if(cf){$("conf").querySelectorAll("i").forEach((e,k)=>cls(e,"on",k<S.conf));txt($("confS"),` ${confOf(S.conf)}. `)}
  const on=oppOn();$("oppMark").hidden=!on;if(on)css($("oppMark"),"left",Math.round(S.opp)+"%");
  const seat=slots()>S.cab.length,due1=budgetDue();hid($("cabN"),!seat);hid($("budN"),!due1);hid($("govN"),!seat&&!due1);

  const ready=noReforms()?[]:mults().left.filter(u=>u.show(S)),able=canPass(ready),can=able.length;
  hid($("upsN"),!can);
  if(Date.now()>=allAt||allFor!==S){allAt=Date.now()+500;allFor=S;allPlan=planAll()}hid($("hireN"),S.tut>=0||!worthHiring(allPlan)); // worked out twice a second, and at once for another game. The walkthrough does its own pointing
  const rg=regOn();cls($("p-reg"),"shut",!rg);hid($("regK"),rg);if(!rg)txt($("regLock"),S.seats<REG.from?`The map opens when you hold ${REG.from} seats. You have ${fmt(S.seats)} so far, and every election adds more.`:`You have the seats. The map opens in term ${OPENS.reg}.`);
  if($("t-"+tab).hidden)setTab(mainOf(tab)===tab?"hire":mainOf(tab));
  const g=seatGain();hid($("electN"),!lawsDue()&&!trialDue()&&!(g>0&&S.camp===0)&&!(S.camp===null&&canCall()&&g>=(S.seats?Math.max(3,Math.ceil(S.seats*.2)):1)));paintTerm(); // only when it's worth going

  const met=S.goals.filter(g=>g.done).length;txt($("goalN"),`${met}/3`);
  if(tab==="goals"){
    txt($("goalT"),S.gsets?`Goals, set ${S.gsets+1}`:"Goals this term");
    txt($("goalP"),S.gsets?"You've earned the extra seat for this term. Each goal still pays 5 minutes of papers, and finishing the set lifts approval by 5.":"Each goal pays 10 minutes of papers. Finish all three for an extra seat at the next election, and three new goals."+(promise()?` Keep your promise and the next election wins ${VOW_UP*100}% more seats, at least one. Break it, or don't finish it, and voters take ${MARK.vow*MARK.each*100}% off. They used to forget.`:""));
    const vowRow=promise()&&!S.goals.some(g=>g.k==="vow"),VOW='<em class="tag">Promise</em> '; // still running after its set is finished, or made in an older version
    html($("goals"),(vowRow?`<div class="goal${promise().kept(S)?" got":""}"><p><span>${VOW}${promise().d.replace(/\.$/,"")}</span><b>${vowSays()}</b></p></div>`:"")+S.goals.map(g=>{const G=GOALS[g.k],at=Math.min(g.n,G.now(S,g)),vow=g.k==="vow";return `<div class="goal${g.done?" got":""}"><p><span>${vow?VOW:""}${G.t(g)}</span><b>${g.done?"Done":vow&&!promise().at?"Holding":g.k==="bill"&&billLive()?S.bill.at==="first"?"In committee":"Vote to come":g.n===1?"Not yet":`${GROUPED.format(at)} of ${GROUPED.format(g.n)}`}</b></p><div class="gbar"><i style="transform:scaleX(${g.done?1:(at/g.n).toFixed(2)})"></i></div></div>`}).join(""));
    html($("goalX"),(S.ch?`<h3>This term's challenge</h3><p>${CHALLENGES.find(c=>c.id===S.ch).n}. Win ${seatsOf(dareNeeds())} to complete it.</p>`:"")+(season?`<h3>${season.n}</h3><p>Until the season ends, ${season.d}.</p>`:""));
  }
  let rows=0;if(tab==="hire")DEPTS.forEach((D,i)=>{
    const el=deptEls[i],open=isOpen(i),vis=open||(i<2||S.own[i-2]>0);
    hid(el.b,!vis);if(!vis)return;rows++;
    cls(el.b,"locked",!open);
    if(!open){html(el.nm,i>9?"Locked basement":"Vacant floor");if(S.ch==="lean"&&i===5){txt(el.rt,"");txt(el.ds,"No consultants this term. That's the challenge.");html(el.pr,"Closed");dis(el.b,true);cls(el.b,"can",false);return}txt(el.rt,"");txt(el.ds,`Staff level ${LV(i-1)} first.`);html(el.pr,"Closed");dis(el.b,true);cls(el.b,"can",false);return}
    const n=buyN(i),c=costOf(i,n),ok=S.forms>=c;
    // left: what you have. Button: what you would get, and what it costs
    const nt=nextTier(i);html(el.nm,D.n+(nt&&!dense&&innerWidth>600&&S.own[i]?` <span>reform at ${nt}</span>`:""));txt(el.ds,D.d);
    if(el.n!==S.own[i]||el.k!==n||(frame+i)%10===0)rowSays(i,n);
    if(el.pr._h!=="row"){el.pr.innerHTML="<span></span><small></small>";el.pr._h="row";el.p=[...el.pr.children]}
    const says=`Hire ${GROUPED.format(n)} for ${fmt(c,true)}`;txt(el.p[0],says);txt(el.p[1],el.gain);cls(el.pr,"lots",says.length>20||el.gain.length>20);cls(el.pr,"most",says.length>23); // the longest prices need smaller letters on a small phone
    dis(el.b,!ok);cls(el.b,"can",ok);
  });
  if(rows){
    html($("hireAll"),`Hire all${allPlan.n?` ${GROUPED.format(allPlan.n)}`:""}<small>${allPlan.n?`+${rateFmt(allPlan.gain,true)} a second`:"Not enough papers yet"}</small>`);cls($("hireAll"),"ready",allPlan.n);cls($("hireAll"),"lots",$("hireAll").lastChild.textContent.length>21);
    fit(rows);
  }
  if(tab==="ups"){
    ready.sort((a,b)=>upsOrder(a)-upsOrder(b));
    const none=ready.length?null:noReform(),sig=ready.map(u=>u.id).join()+(PHASES[phase()].off||"")+(none||"");
    let place;const shut=S.ch==="quo"?"quo":S.talks?"care":"";if((shut||sig)!==upsSig){place=keepPlace($("ups"),"u",()=>$("ups").querySelector("h2,h3"));upsSig=shut||sig;$("ups").innerHTML=shut==="care"?"<h2>No reforms in caretaker mode</h2><p>Sign a coalition agreement first. Your first 100 days start then.</p>":shut?"<h2>No reforms this term</h2><p>That's the challenge.</p>":ready.length?ready.map((u,k)=>`${k&&upsFor(u)===upsFor(ready[k-1])?"":`<h3 class="upg">${UPS_FOR[upsFor(u)]}</h3>`}<button class="up${upsFor(u)?"":" fl"}" data-u="${u.id}">${upsFor(u)?`<span><b>${u.n}</b>${u.d}</span>`:`<span class="lv">${LV(floorOf(u))}</span><span><b>${DEPTS[floorOf(u)].n}</b>${u.does}<i>${u.n}</i></span>`}<span class="price">Pass for ${fmt(upCost(u),true)}<small></small></span></button>`).join(""):`<h2>${none[0]}</h2><p>${none[1]}</p>`;upEls=[...$("ups").querySelectorAll(".up")];upsAt=0}
    if(Date.now()>=upsAt){upsAt=Date.now()+1000;upEls.forEach((b,k)=>txt(b.querySelector("small"),reformGives(ready[k])));allGives=can?result({ups:[...S.ups,...able.map(u=>u.id)]}):""}
    upEls.forEach((b,k)=>{const ok=upCost(ready[k])<=S.forms;b.disabled=!ok;b.classList.toggle("can",ok)});place?.();
    dis($("passAll"),!can);txt($("passAll"),can?`Pass ${can===1?"the 1 reform":`all ${can} reforms`} you can afford${allGives?`: ${allGives}`:""}`:"No affordable reforms yet");txt($("upsNote"),`${S.ups.length} of ${UPS.length} passed this term.${phase()==="first"?` ${PHASES.first.off*100}% off for ${clock(TERM.first-S.age)} more, as it's your first 100 days.`:""}`);
  }
  if(tab==="bud")paintBudget();
  if(tab==="cab"){
    const n=slots(),sig=n+"|"+S.guest?.m+S.guest?.at+"|"+S.cab+"|"+S.subs+"|"+S.vacant+"|"+JSON.stringify(S.exp)+"|"+S.trip.map(v=>v.m+v.i);
    txt($("cabTitle"),n?`Cabinet: ${S.cab.length} of ${n} ${n===1?"seat":"seats"} filled`:"No cabinet yet");
    const nx=SLOTS.find(x=>S.seats<x);html($("cabText"),(n?"Ministers stay on through elections. They get 10% better with each election they serve through, up to 50%. Standing one down costs 5 approval and their experience, and each seat can change hands once a term."+(replacing()?" <b>Whoever you appoint next stays until the election.</b>":""):"Win your first election to appoint a minister.")+(nx&&n?` The next cabinet seat opens at ${seatsOf(nx)} in the House.`:""));
    if(sig!==cabSig){const place=keepPlace($("cabs"),"m",()=>$("cabTitle"));cabSig=sig;const g=S.guest?.at!=="ask"&&guest();$("cabs").innerHTML=(g?`<div class="up in guest"><span><b>${g.n}</b>From ${partner().n}. Responsible for ${g.d}. <strong>${g.does}.</strong></span><span class="price">On loan<small>until the election</small></span></div>`:"")+MINISTERS.map(m=>{const on=S.cab.includes(m.id),stays=S.subs.includes(m.id);return `<button class="up${on?" in":S.cab.length<n?" can":""}" data-m="${m.id}" ${stays||!on&&S.cab.length>=n?"disabled":""}><span><b>${m.n}</b>${m.d}${on&&(m.fx||m.id==="auto")&&S.exp[m.id]?` <strong>${S.exp[m.id]*10}% better with experience.</strong>`:""}${here(m.id)?"":` <strong>Away in ${REGIONS[tripOf(m.id).i].n}.</strong>`}</span><span class="price">${stays?"Staying put":on?"Stand down":"Appoint"}<small>${stays?"until the election":on?"\u22125 approval":""}</small></span></button>`}).join("");cabAt=0;place()}
    if(Date.now()>=cabAt){cabAt=Date.now()+1000;$("cabs").querySelectorAll("button.up").forEach((b,k)=>{const m=MINISTERS[k];if(!S.cab.includes(m.id))txt(b.querySelector("small"),ministerGives(m))})}
  }
  if(tab==="elect"){
    txt($("elTitle"),`Term ${S.terms}`);txt($("chN"),fmt(S.seats,true));
    if(seatSig!==S.seats+"+"+g){seatSig=S.seats+"+"+g;seatEls.forEach((c,i)=>{c.classList.toggle("held",i<S.seats);c.classList.toggle("next",i>=S.seats&&i<S.seats+g)})}
    const over=S.seats-HOUSE_SEATS;
    txt($("elText"),(over>0?`Every seat is yours, plus ${fmt(over)} overhang ${over===1?"seat":"seats"} in the corridor. `:"")+(g?`An election today would win ${moreSeats(g)}.`:"You have not processed enough this term to win a seat."));
    const many=`${moreSeats(g)}`,duel=oppOn()&&!S.debated;
    dis($("callEl"),S.camp>0?!duel:g<1||!canCall());
    txt($("callEl"),S.camp>0?duel?`Debate ${RIVAL}`:`Polls open in ${clock(S.camp)}`:g<1?"Election not winnable yet":!canCall()?`You can call an election in ${clock(TERM.call-S.age)}`:canVote()?S.terms<TERM.from?`Call an election for ${many}`:`Open the polls for ${many}`:"Call an election");
    let nb=baseGain()+1;const cur=gainFrom(nb-1);while(gainFrom(nb)<=cur)nb++;const need=needFor(nb);
    txt($("elNext"),`The next seat needs ${fmt(need)} papers this term at current approval. You have processed ${fmt(S.term)}${fps>0&&need>S.term&&(need-S.term)/fps<172800?`, so about ${wait((need-S.term)/fps)} to go`:""}.`);
    hid($("elDeal"),g<1);if(g&&frame%10===1||g!==dealFor){dealFor=g;html($("elDeal"),g?dealTable(g):"")}
    $("polls").hidden=!oppOn();
    const due=lawsDue(),dr=onTrial(),off=trialDue();$("conBox").hidden=S.seats<TRIAL_SEATS&&!dr&&!S.laws.length;
    if(!$("conBox").hidden){
      txt($("conH"),S.done?`The constitution: ${S.laws.length} of ${CLAUSES.length} clauses`:`The constitution: ${S.laws.length} of ${FINISHED} clauses`);
      const wary=S.seats>=clauseNeeds()&&S.conf<CONF.need;
      txt($("conT"),S.laws.length>=CLAUSES.length?"Every clause is written. There is nothing left to add, and no room in the margins.":off?`At ${CLAUSE_SEATS} seats you can trade them all for a clause that changes the rules for good. You're halfway, so the House will let you put one on trial first.`:wary?"You have the seats. The House isn't sure about you. Win an election to get its confidence back.":(due?`Your ${fmt(S.seats)} seats will buy a clause that changes the rules for good. You write one at a time, and start again from no seats.`:`At ${clauseNeeds()} seats you can trade them all for a clause that changes the rules for good. ${S.done?`Each clause needs ${CLAUSE_STEP} more seats than the last.`:"Every clause costs the same."}`)+(S.done?"":` Write ${FINISHED} to finish it.`));
      dis($("conB"),!due&&!off);txt($("conB"),off?"Put a clause on trial":due?"Hold a constitutional convention":wary?"Needs full confidence":`Needs ${clauseNeeds()} seats`);$("conB").hidden=S.laws.length>=CLAUSES.length;
      html($("conL"),(dr?`<div class="hon try"><b>${dr.n}</b><span>${dr.t.d}. Written in full: ${dr.t.f}.</span></div>`:"")+S.laws.map(id=>{const c=CLAUSES.find(c=>c.id===id);return `<div class="hon"><b>${c.n}</b><span>${c.d}</span></div>`}).join(""));
    }
    $("dareBox").hidden=!daresOn();
    if(daresOn()){
      txt($("dareT"),`Take on a restriction for a whole term. Win ${fmt(dareNeeds())} or more seats at the end of it, and everything is 10% faster for good. ${S.chDone.length} of ${CHALLENGES.length} complete.`);
      html($("dares"),CHALLENGES.map(c=>{const st=S.ch===c.id?"On now":S.nextCh===c.id?"Next term":S.chDone.includes(c.id)?"Complete":"Choose";return `<button class="up${st==="Choose"?" can":st==="Next term"||st==="On now"?" in":""}" data-c="${c.id}" ${st==="On now"||st==="Complete"?"disabled":""}><span><b>${c.n}</b>${c.d}</span><span class="price">${st}</span></button>`}).join(""));
      hid($("dareQ"),!S.ch);
    }
    if(oppOn()){
      txt($("pollT"),pollText());css($("pollA"),"transform",`scaleX(${(S.apv/100).toFixed(2)})`);css($("pollB"),"transform",`scaleX(${(S.opp/100).toFixed(3)})`);txt($("pollAn"),Math.round(S.apv)+"%");txt($("pollBn"),Math.round(S.opp)+"%");
    }
    hid($("memoBox"),S.terms<2);const mem=memories();const kept=!!promise()?.kept(S),lim=x=>Math.round(Math.abs(x-1)*100)+"%";
    txt($("memoT"),mem.length?"It counts at your next election. Then they forget."+(mem.length>(kept?1:0)?` They remember the last 12, plus any promise. Together those can't take off more than ${lim(MARK.lo)} of the seats you'd win, or add more than ${lim(MARK.hi)}.`:"")+(kept?` A kept promise ${mem.length>1?"is on top of that:":"wins"} ${VOW_UP*100}% more seats, at least one.`:""):"Nothing yet. It won't last.");
    html($("memo"),mem.map(x=>`<li class="${x[3]?"up1":""}"><span><b>${x[0]}</b>${x[1]?`<small>${x[1]}</small>`:""}</span><strong>${x[2]}</strong></li>`).join(""));
    txt($("elSeat"),perSeat()+"%");txt($("elFull"),"+"+pctOf((seatX(HOUSE_SEATS)-1)*100));txt($("elOver"),"+"+pctOf((seatX(HOUSE_SEATS+1)-1)*100));
    txt($("elKeep"),S.cab.length?"Your cabinet stays. ":S.terms<2?"You appoint your first minister next term. ":"");txt($("elFall"),confShown()?` If the House votes you out, you lose ${Math.round(CONF.hit*100)}% of them.`:"");txt($("elRule"),`After your first term, you can call one from ${TERM.call/60} minutes in, and a ${TERM.camp/60} minute campaign comes first.`);
    const p=partner();txt($("elPartner"),S.talks?"None yet. Coalition talks are under way.":walked()?`${p.n} walked out. You get nothing from them until the next election.`:p.n?`${p.n}. ${S.deal?p.dd:p.d}${S.deal?.length?` You agreed to: ${S.deal.map(i=>`${p.wants[i].n.replace(/^./,x=>x.toLowerCase())} (${p.wants[i].d.toLowerCase().replace(/\.$/,"")})`).join("; ")}.`:""}${S.give?.how==="gave"&&S.give.who===p.id?` This term they also got: ${favour().n.replace(/^./,x=>x.toLowerCase())} (${favour().d.toLowerCase().replace(/\.$/,"")}).`:""}`:"None this term. You can choose one after the next election.");
  }
  if(tab==="reg")paintRegions();
  if(tab==="hon"){txt($("honTitle"),`${S.hon.length} of ${HONOURS.length} honours`);[...$("hons").children].forEach((d,i)=>d.classList.toggle("no",!S.hon.includes(i)))}
  if(tab==="rec")paintRecord(F);
  if(tab==="set")paintSettings();
  if(frame%10===0||tab!==stopFor)scrollStop();
}
// Safari can't scroll a page from the keyboard unless something on it takes the focus. So when a page has nothing to press, such as Honours, the page itself does
let stopFor="";
function scrollStop(){
  stopFor=tab;const n=$("p-"+tab),press=[...n.querySelectorAll("button:enabled,input,summary,a[href]")].some(e=>e.getClientRects().length);
  if(!press)attr(n,"tabindex",0);else if(document.activeElement!==n)n.removeAttribute("tabindex");
}
/* ---- settings and record ---- */
function paintRecord(F){
  const put=(id,rows)=>html($(id),rows.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join("")),pc=x=>pctOf(x*100);
  txt($("legT"),`The front page${S.done?"":" so far"}, ready to save as a picture.`);
  put("recA",[["Papers, all time",fmt(S.all)],["Papers, this term",fmt(S.term)],["Stamped by hand",fmt(S.clicks)],["Staff",fmt(S.own.reduce((a,b)=>a+b,0))]]);
  put("recB",[["Briefings answered",S.briefs],["Promises kept",S.kept],["Term goals met",S.gdone],["Perfect question times",S.aces],["Challenges complete",S.chDone.length],["Clauses written",S.laws.length],["Regional projects",built()],["Ministerial visits",S.trips],["Breaking news incidents",S.incidents],["Kererū caught",S.birds]]);
  put("recC",[["From seats","+"+pc(seatX(S.seats)-1)],["From honours","+"+S.hon.length+"%"],["Hiring cost",pc(F.cost)],["Speed while away",`${pc(F.away)}, up to ${F.cap} hours`]]);
  const told=Object.keys(S.past).length;hid($("taleBox"),!taleOn()&&!told);txt($("taleT"),`Stories, ${told} of ${TALES.length}`);
  const open=S.tales.length+(S.beat?1:0),last4=S.laws.length===FINISHED-1&&!S.done&&open>0; // one clause to go. Says that something is unfinished, never what
  html($("taleL"),(last4?`<p class="soon">${open>1?"Some stories aren't over yet. Finish them before the last clause if you want them":"A story isn't over yet. Finish it before the last clause if you want it"} remembered.</p>`:"")+TALES.map(T=>{const last=taleLast(T),met=last||S.beat?.id===T.id||S.tales.some(x=>x.id===T.id);return `<div class="hon${last?"":" no"}"><b>${met?T.n:"???"}</b><span>${last||(met?"Not over yet.":"You haven't met this one.")}</span></div>`}).join(""));
}
const attr=(n,k,v)=>{v=String(v);if(n.getAttribute(k)!==v)n.setAttribute(k,v)};
// Until you touch the High contrast switch, it goes along with the device: if that asks for more contrast, you get it
const MORE=matchMedia("(prefers-contrast:more)"),highC=()=>S.contrast||!S.hcSet&&MORE.matches;
const SWITCHES={ // what each one says when it's on and off
  hcB:[highC,"Bolder colours","Usual colours"],relB:[()=>!S.relaxed,"Answers are timed","Take your time"],
  skyB:[()=>S.sky,"Rain, wind and dark","Always fine"],papB:[()=>S.paper,"Paper everywhere","A tidy office"],
  barB:[()=>S.bar,"Shows what you're working towards","You know what to do"],
  nitB:[()=>!S.quick,"Every region, one by one","Straight to the result"],
  kbdB:[()=>S.keys,"One key does one thing","Letters do nothing"]};
function savedText(){ // how long ago the browser last kept the game
  if(!canSave)return damaged&&!rescued?"A damaged save is still here, and this game won't be saved over it. Load the page again to save the damaged one as a file.":"This browser is blocking it. Save a copy to keep your game.";
  const s=Math.max(0,Math.round((Date.now()-savedAt)/1000)),m=Math.floor(s/60);
  return `Saved ${s<5?"just now":m?`${m} ${m===1?"minute":"minutes"} ago`:`${s} seconds ago`}, in ${APPLE==="safari"?"Safari. It can delete this if you're away for a week":"this browser"}.`;
}
function paintSettings(){
  const u=formUrl(),v=Math.round(S.vol*100);attr($("formB"),"href",u);
  if(document.activeElement!==$("pmSet")&&$("pmSet").value!==S.pm)$("pmSet").value=S.pm;
  if(+$("vol").value!==v)$("vol").value=v;css($("vol"),"--v",v+"%");attr($("vol"),"aria-valuetext",v?v+"%":"Off");attr($("spk"),"aria-checked",v>0);
  hid($("homeB"),APPLE!=="safari");cls($("keep"),"bad",!canSave);txt($("keepT"),canSave?"Your game is saved":"Your game isn't being saved");txt($("keepS"),savedText());
  hid($("lastB"),!lastGame);if(lastGame)txt($("lastS"),`${gameIs(lastGame.g)}. Put away ${ago(lastGame.at)}, when ${WHY[lastGame.why]}.`);
  [...$("bigB").children].forEach((b,i)=>attr(b,"aria-pressed",S.big===i));[...$("numB").children].forEach((b,i)=>attr(b,"aria-pressed",(S.num==="sci")===!!i));
  hid($("kbdB"),TOUCH&&!typed&&S.keys); // no use on a phone, until it turns out to have a keyboard
  for(const id in SWITCHES){const [on,yes,no]=SWITCHES[id],o=on();attr($(id),"aria-checked",o);txt($(id).querySelector("small span"),o?"On. ":"Off. ");txt($(id+"D"),o?yes:no)}
}
// Two of the tabs hold several sections. `tab` is always the section on screen
const GROUPS={gov:["cab","bud","reg"],prog:["goals","hon","rec"]},PANES=["home","hire","ups","cab","bud","reg","elect","goals","hon","rec","set"],lastSub={};
const mainOf=t=>Object.keys(GROUPS).find(g=>GROUPS[g].includes(t))||t;
const way=t=>{const g=mainOf(t);return g===t||mainOf(tab)===g?$("t-"+t):$("t-"+g)}; // the button to press next to get there
const subsOf=g=>GROUPS[g].filter(t=>!$("t-"+t).hidden);
function setTab(t){
  if(t==="home"&&!phone)return; // a computer shows the Beehive all the time
  if(GROUPS[t]){const on=subsOf(t);t=on.find(x=>$(x+"N")?.matches(".dot:not([hidden])"))||(on.includes(lastSub[t])?lastSub[t]:on[0])||"hire"} // go where something is waiting, or back to where you were
  if(squat&&t!==tab)$("game").scrollTop=0; // here the pages share one scroll
  tab=t;const g=mainOf(t);if(g!==t)lastSub[g]=t;
  tabs.forEach(b=>{const on=b.dataset.tab===g;b.setAttribute("aria-selected",on);if(GROUPS[b.dataset.tab])b.setAttribute("aria-controls","p-"+(lastSub[b.dataset.tab]||GROUPS[b.dataset.tab][0]))}); // a group's tab names the section it shows
  subs.forEach(b=>{const on=b.dataset.sub===t;b.classList.toggle("away",mainOf(b.dataset.sub)!==g);b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
  if(g!==t)attr($("subs"),"aria-label",g==="gov"?"Government":"Progress");$("subs").hidden=g===t;$("game").classList.toggle("at-home",t==="home");PANES.forEach(k=>$("p-"+k).hidden=k!==t);if(t==="home")popTray();if(t==="set")save();paint(); // so what Settings says about saving is true
  rove(); // last, because paint() can hide a tab
}
// The Tab key stops once in each list of tabs: on the open one or, in a list where none is open, on the one it stopped at before. A phone has two lists, with Progress and Settings in the top bar
function rove(){
  for(const id of ["tabs","mhI"]){const list=tabs.filter(b=>b.parentNode===$(id)),seen=list.filter(b=>!b.hidden),stop=seen.find(b=>b.getAttribute("aria-selected")==="true")||seen.find(b=>b.tabIndex===0)||seen[0];
    list.forEach(b=>{b.tabIndex=b===stop?0:-1})}
}
function setBulk(n){bulk=n;document.querySelectorAll("#bulk [data-n]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.n===String(n)));paint()}
function paintTerm(){ // where you are in the term
  const on=S.terms>=TERM.from&&S.tut<0;hid($("term"),!on);if(!on)return;
  const ph=phase(),at=Math.max(0,["first","gov","camp","poll"].indexOf(ph)),fill=[S.age/TERM.first,(S.age-TERM.first)/(TERM.call-TERM.first),S.camp===null?0:1-S.camp/TERM.camp];
  const left=ph==="care"?dropped()<HUNG.drops?clock(HUNG.every-S.talks.t%HUNG.every):"":ph==="first"?clock(TERM.first-S.age):ph==="camp"?clock(S.camp):ph==="gov"&&!canCall()?clock(TERM.call-S.age):"";
  [...$("term").children].forEach((e,i)=>{
    const p=PHASES[[ph==="care"?"care":"first","gov",at===3?"poll":"camp"][i]],now=i===Math.min(at,2);cls(e,"now",now);if(now)attr(e,"aria-current","step");else e.removeAttribute("aria-current");
    css(e.firstElementChild,"transform",`scaleX(${i<Math.min(at,2)?1:i>at?0:Math.min(1,Math.max(0,fill[i])).toFixed(2)})`);
    txt(e.lastElementChild,(phone||S.big?p.s:p.n)+(now&&left?` ${left}`:""));
  });
}
const printed=[]; // topical headlines come from short lists, so rest each one for a while
let lastNews="",flashT=0;
const lately=[]; // don't repeat recent incidents
function breaking(){ // an incident nobody planned, with a small effect
  const pool=BREAKING.filter(b=>!lately.includes(b)&&(oppOn()||!b.e.o)),b=pool[Math.floor(Math.random()*pool.length)];
  lately.push(b);if(lately.length>18)lately.shift();
  const e=bigger(b.e);earn(secs(e.f||0));opinion(e.a||0);rival(e.o||0);S.incidents++;
  strip(`${b.t}. ${effect(e).replace(/^./,x=>x.toUpperCase())}.`);
}
function flash(k,R=""){const l=FLASH[k];strip(l[Math.floor(Math.random()*l.length)].replace("{R}",R)+".")} // news of something you did
function strip(t){
  if(S.tut>=0||document.hidden)return;
  $("sr").textContent="Breaking news: "+t;if(onNews())lateNews=t;else breakIn(t);
}
function breakIn(t){lateNews=null;$("newsbar").classList.add("breaking");txt($("newsTag"),"Breaking");flashT=Date.now()+Math.max(13000,headline(t,12500)+500)}
// A phone's strip holds three or four lines, and a small one on its side hasn't the width for much on each. A headline with more lines than that is shown a few whole lines at a time, and turns over until the next one comes: no line is ever cut in half.
// All its words stay in the page, for a screen reader and for whoever looks it up, and style.css does the hiding. headline() says how long it needs to be read through once
const PAGE=4000;let turns=null; // turns: how many lines are on each page (per), how high a line is (px), which page is showing (i), when it turns (at) and when the next one fades in (swap)
function headline(t,time=10500){const n=$("news");n.textContent=t;n.style.opacity=1;return layNews(time)}
function layNews(time=10500){
  const n=$("news"),bar=$("newsbar"),high=e=>e.getBoundingClientRect().height;turns=null;n.style.removeProperty("--gone");n.style.removeProperty("--show");bar.classList.remove("turns");
  const hold=phone&&!squat?+getComputedStyle(n).getPropertyValue("--lines"):0;if(!hold||!n.firstChild)return 0;
  const g=document.createRange();g.selectNodeContents(n);let lines=0,last=-1e9;for(const r of [...g.getClientRects()].filter(r=>r.width).sort((a,b)=>a.top-b.top))if(r.top-last>r.height/2){lines++;last=r.top} // a letter the font hasn't got sits a pixel or two off its line, and isn't a line of its own
  const all=high(n);if(lines<2||!all)return 0;
  // every line is measured, not worked out from the style sheet: browsers don't agree on how high a line of 14.95 pixels is, nor on how a larger text size is measured
  const line=all/lines,s=getComputedStyle(bar),room=high(bar)-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom),fit=Math.max(1,Math.min(hold,Math.floor((room+1)/line))),pages=Math.ceil(lines/fit);if(pages<2)return 0;
  bar.classList.add("turns");n.style.setProperty("--show","10px");const px=line*10/high(n),per=Array.from({length:pages},(_,i)=>Math.floor(lines/pages)+(i<lines%pages)),ms=Math.max(PAGE,time/pages); // px: a line, in the pixels the style sheet counts in
  turns={per,px,i:0,ms,at:Date.now()+ms,swap:0};showPage();return pages*ms;
}
function showPage(){const t=turns,n=$("news");n.style.setProperty("--gone",t.per.slice(0,t.i).reduce((a,x)=>a+x,0)*t.px+"px");n.style.setProperty("--show",t.per[t.i]*t.px+"px")}
function turnNews(){
  const t=turns,now=Date.now(),n=$("news");if(!t)return;
  if(t.swap){if(now<t.swap)return;t.swap=0;t.i=(t.i+1)%t.per.length;showPage();n.style.opacity=1;t.at=now+t.ms}
  else if(now>=t.at){n.style.opacity=0;t.swap=now+350}
}
// A headline stays while the keyboard is on it, or a mouse has been moved onto it, so there's time to read it. Breaking news that turns up meanwhile waits, and is next
let lateNews=null,overNews=false; // see "where the mouse is"
const onNews=()=>overNews&&$("newsbar").matches(":hover")||$("newsbar").matches(":focus-visible");
let firstNews=false;
// This week's headlines, inspired by the real news. They're in a file beside the game, so they can change without a release. Without it, players get the usual news.
// Each one starts on the Monday in `since`, and stops after PRESS.days if nobody has taken it out by then. The file's `rested` list is never read here
let week=[];
const thisWeek=()=>week.filter(w=>{const age=Date.now()-new Date(w.since+"T00:00");return age>=0&&age<PRESS.days*864e5}).map(w=>w.t);
async function readWeek(){
  if(document.hidden||!location.protocol.startsWith("http"))return; // a copy opened from a folder has no file to read
  try{const r=await fetch((BETA?"../":"")+PRESS.file,{cache:"no-cache",credentials:"omit"});if(!r.ok)return;const {on}=await r.json();
    week=on.filter(w=>typeof w?.t==="string"&&w.t.length<=PRESS.long&&typeof w.since==="string").slice(0,PRESS.max)}catch{}
}
function news(){
  if(Date.now()<flashT||onNews())return;$("newsbar").classList.remove("breaking");txt($("newsTag"),"News");
  const pool=(Math.random()<.5?QUOTES:NEWS).filter(n=>n[0](S)).flatMap((n,i)=>n[1]).filter(x=>x!==lastNews),early=S.all<100?NEWS[0][1].filter(x=>x!==lastNews):pool;
  const now=S.all<100||S.tut>=0||Math.random()<.5?[]:[...thisWeek(),...TOPICAL.filter(n=>n[0](S)).flatMap(n=>n[1])].filter(x=>!printed.includes(x)),list=now.length?now:early;
  lastNews=list[Math.floor(Math.random()*list.length)];if(now.length){printed.push(lastNews);if(printed.length>12)printed.shift()}
  if(firstNews&&S.tut<0){firstNews=false;lastNews=FIRST_NEWS}
  const n=$("news");turns=null;n.style.opacity=0;setTimeout(()=>{if(Date.now()<flashT)return;const long=headline(lastNews.replace("{PM}",()=>pmOr("Prime Minister")));if(long>10500)flashT=Date.now()+long},350); // one with three pages or more stays until it's been read through
}

