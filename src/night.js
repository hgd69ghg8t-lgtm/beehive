
/* ============ election night ============ */
// The result is saved before any of this starts. It only shows what has already happened
const NIGHT={few:3,start:900,each:900,slow:1600,last:3,close:8,settle:400}; // fewest regions, then milliseconds: before the first, between them, and between the last few when it's close to 61. settle: how long the final screen ignores a second tap meant for Skip
// What each region says when it goes well, in the same order as REGIONS
const DECLARES=["Northland declares from a boat.","Auckland declares, once it finds a park.","Waikato declares by cycleway.","Bay of Plenty is with you. So is the kiwifruit.","Gisborne says it declared first, on principle.","Taranaki counts, surfs, then counts again.","Manawatū-Whanganui is with you, by a gumboot.","Hawke's Bay declares in a very nice font.","Wellington's result blew away. A copy was found.","Tasman walked its result in. It took three days.","Nelson declares in full sun, and mentions it.","Marlborough's result came on the ferry. It came.","West Coast's votes are in, and drying.","Canterbury goes straight for you.","Otago declares from a couch.","Southland declares over cheese rolls."];
const DEPARTS=["{R} has voted for somebody else, and brought a plate.","{R} thanks you for your service, slowly.","{R} would like it known that it's not angry.","{R} asked for a recount, to enjoy it again.","{R} has gone another way, and left a note.","{R} says it's not you. It's quite a lot of you.","{R} has returned your hoardings, neatly stacked.","{R} wishes you well in whatever you do next."];
const STAYS="{R} hasn't moved.";
// Rounds a list of shares to whole numbers that add up to exactly total
function wholeShares(raw,total){
  const o=raw.map(Math.floor);let left=total-o.reduce((a,b)=>a+b,0);const by=raw.map((x,i)=>[x-o[i],i]).sort((a,b)=>b[0]-a[0]);
  for(let k=0;left>0;k++,left--)o[by[k%by.length][1]]++;
  for(let k=by.length-1;left<0;k=(k||by.length)-1,left++)o[by[k][1]]--;
  return o;
}
// Shares a change in seats between n regions, smallest first. Happier ones give more and lose fewer. who: which regions may declare, in the order that settles a tie
function shareSeats(change,n,who=REGIONS.map((_,i)=>i),moods=null){
  const up=change>=0,all=Math.abs(change),like=i=>!moods?1:(10+(up?moods[i]:100-moods[i]))**2;
  const on=[...who].sort((a,b)=>like(b)-like(a)).slice(0,n);if(!on.length)return [];
  if(all<=on.length)return on.map((region,k)=>({region,seats:k<all?(up?1:-1):0})).reverse();
  const sum=on.reduce((a,i)=>a+like(i),0),part=wholeShares(on.map(i=>all*like(i)/sum),all);
  part.forEach((n,k)=>{if(!n){part[part.indexOf(Math.max(...part))]--;part[k]=1}}); // everyone who declares has at least one
  return on.map((region,k)=>({region,seats:(up?1:-1)*part[k]})).sort((a,b)=>Math.abs(a.seats)-Math.abs(b.seats));
}
const declaring=n=>Math.min(REGIONS.length,Math.max(NIGHT.few,n));
function tonight(change,lost=0){ // who declares what. lost: seats a fallen government gives up, before it wins any back
  const moods=regOn()?S.moods:null,who=REGIONS.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const won=change+lost;if(!lost||!won)return shareSeats(change,declaring(Math.abs(change)),who,moods);
  const n=declaring(lost+won),k=Math.min(lost,n-1,Math.max(1,n-won,Math.round(n*lost/(lost+won)))),out=shareSeats(-lost,k,who,moods);
  return [...out,...shareSeats(won,n-k,who.filter(i=>!out.some(x=>x.region===i)),moods)];
}
// What made the result: [what, a few words more, seats]. They add up to the change in seats
function madeBy(snap=false){
  const o=[],add=(t,d,n)=>{if(n)o.push([t,d,n])},base=baseGain(),full=seatGain(snap);
  if(base>0){
    const x=base*(oppOn()?pollX(lead()):1),polled=Math.max(1,Math.floor(x+1e-9)),got=gainFrom(base,snap),l=lead();
    add("Papers processed this term",`${fmt(S.term)}, at ${Math.round(S.apv)}% approval`,base);
    add(l<0?"Trailing in the polls":polled<base?"A close race in the polls":"Your lead in the polls",`You ${Math.round(S.apv)}%, ${RIVAL} ${Math.round(S.opp)}%`,polled-base);
    const by={};for(const [id,n] of S.memo)by[id]=(by[id]||0)+n;
    const m=Object.entries(by).filter(e=>e[1]).map(([id,n])=>[memoSays(id),"Voters remembered",n]),v=vowMarks(snap),sum=marks(snap);if(v)m.push([`Your promise: ${promise().n}`,"Not kept",v]);
    if(m.length){const k=sum?(markX(snap)-1)/sum:MARK.each,w=wholeShares(m.map(e=>x*e[2]*k),got-polled);m.forEach((e,i)=>add(e[0],e[1],w[i]))}
    add(`Your promise: ${promise()?.n}`,"Kept",full-got-(swept()?1:0));if(swept())add("Goals","All three met",1);
  }
  if(snap){const half=Math.floor(full*CONF.half);add("No time to campaign","Half the usual seats",half-full);add("Losing the confidence of the House",`${Math.round(CONF.hit*100)}% of the seats you held`,snapGain()-half)}
  return o;
}
const signed=n=>n?`${n<0?"\u2212":"+"}${fmt(Math.abs(n))}`:"0";
let eve=null; // the night on screen now
function hush(){clearTimeout(eve?.timer);eve=null} // whenever its box closes or gives way to another
function night(change,before,next,lost,why){ // lost and why: worked out before the term was reset
  const list=tonight(change,lost),e={list,i:0,at:before,change,end:before+change,next,why,done:0,timer:0};
  show(`<div class="eve"><header><h2 id="eveT">Election night</h2><p id="eveS">The polls have closed.</p></header>
   <svg class="chamber" id="eveC" viewBox="0 0 430 232" aria-hidden="true">${houseSvg("eveN","eveM")}</svg>
   <div class="booth" id="eveB"><div class="call" id="eveD"><p>Counting has started. So has the sausage sizzle.</p></div><ol class="ins" id="eveL"></ol></div>
   <button class="opt go" data-x="skip" id="eveG"><b>Skip to the result</b></button></div>`,()=>{
    if(!e.done)settle(e);else if(performance.now()-e.done>NIGHT.settle){hush();next()}
  },true);
  eve=e;  e.seats=[...$("dlg").querySelectorAll(".seat")];e.seats.forEach((c,i)=>c.classList.toggle("held",i<before));tallyEve(e);
  // make the card tall enough for the longest of tonight's lines, so nothing moves while it counts
  const C=E("eveD"),B=E("eveB"),was=C.innerHTML;let tall=0;list.forEach((_,k)=>{C.innerHTML=callOf(e,k);tall=Math.max(tall,C.offsetHeight)});C.innerHTML=was;C.style.minHeight=tall+"px";
  B.classList.toggle("short",B.scrollHeight>B.clientHeight+1); // no room for the list, so leave it out rather than cut it off
  if(S.quick||calm.matches)settle(e);else{E("eveG").focus({preventScroll:true});e.timer=setTimeout(()=>declare(e),NIGHT.start)}
}
const E=id=>document.getElementById(id); // these come and go, so don't remember them
function callOf(e,k){ // what the region that declares k-th says
  const {region,seats}=e.list[k],n=REGIONS[region].n;
  return `<h3>${n}<b>${signed(seats)}</b></h3><p>${seats>0?DECLARES[region]:(seats?DEPARTS[k%DEPARTS.length]:STAYS).replace("{R}",n)}</p>`;
}
function tallyEve(e){
  E("eveN").textContent=fmt(e.at,true);const left=61-e.at,over=e.at-HOUSE_SEATS;
  E("eveM").textContent=left>0?`${left} short of 61`:over>0?`${fmt(over)} in the corridor`:"A majority";
}
function seatsTo(e,to,mark){ // only touches the seats that change
  for(const c of e.now||[])c.classList.remove("fresh","lost");e.now=[];
  const a=Math.min(HOUSE_SEATS,Math.min(e.at,to)),b=Math.min(HOUSE_SEATS,Math.max(e.at,to)),won=to>e.at;
  for(let i=a;i<b;i++){const c=e.seats[i];c.classList.toggle("held",won);if(mark){c.classList.add(won?"fresh":"lost");e.now.push(c)}}
  e.at=to;
}
function declare(e){
  if(eve!==e)return;if(document.hidden){e.timer=setTimeout(()=>declare(e),300);return} // it waits while you're away
  if(e.i>=e.list.length){settle(e);return}
  const {region,seats}=e.list[e.i],says=callOf(e,e.i++);
  seatsTo(e,e.at+seats,true);sound("count",2**(e.i/12));tallyEve(e);E("eveS").textContent=`${e.i} of ${e.list.length} regions are in`;
  E("eveD").className="call"+(seats<0?" out":"");E("eveD").innerHTML=says;
  E("eveL").insertAdjacentHTML("beforeend",`<li${seats<0?' class="out"':""}><span>${REGIONS[region].n}</span><b>${signed(seats)}</b></li>`);
  const left=e.list.length-e.i;e.timer=setTimeout(()=>declare(e),Math.abs(e.end-61)<=NIGHT.close&&left<=NIGHT.last?NIGHT.slow:NIGHT.each);
}
function settle(e){ // the final screen, however you got here
  clearTimeout(e.timer);e.done=performance.now();sound("vote");
  seatsTo(e,e.end,false);tallyEve(e);const maj=e.end>=61;
  E("eveT").textContent=outcome(e.change);E("eveS").textContent=e.end>HOUSE_SEATS?`You hold ${fmt(e.end)} seats, in a House of ${HOUSE_SEATS}.`:`You hold ${fmt(e.end)} of ${HOUSE_SEATS}.`;
  E("eveB").innerHTML=`<h3>What made it</h3><ul class="made">${e.why.map(([t,d,n])=>`<li${n<0?' class="out"':""}><span><b>${t}</b><small>${d}</small></span><strong>${signed(n)}</strong></li>`).join("")}</ul>`;
  E("eveG").classList.add("sign");E("eveG").innerHTML=`<b>${maj?"Form a government":S.talks?"Nobody has 61 seats":"Choose a partner"}</b>`;
  const h=E("eveT");h.tabIndex=-1;h.focus({preventScroll:true});
}
