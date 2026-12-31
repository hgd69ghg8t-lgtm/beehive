
/* ============ the regions ============ */
// x and y place each region on the honeycomb. Each project stage adds fx again, d says what one stage does.
// Saves refer to regions by position, so keep the order.
const REGIONS=[
 {n:"Northland",s:"NTL",x:2.5,y:0,d:"everything processes 4% faster",fx:{all:1.04},w:["A boat ramp","A longer boat ramp","A boat"]},
 {n:"Auckland",s:"AKL",x:3,y:1,d:"levels 1 to 5 process 15% faster",fx:{lo:1.15},w:["A bus lane","A longer bus lane","A bus"]},
 {n:"Waikato",s:"WKO",x:3.5,y:2,d:"everything processes 4% faster",fx:{all:1.04},w:["A cycleway","Joining up the cycleway","A bell for the cycleway"]},
 {n:"Bay of Plenty",s:"BOP",x:4.5,y:2,d:"approval settles 1 point higher",fx:{base:1},w:["A very large kiwifruit","A viewing platform for the fruit","Night lights on the fruit"]},
 {n:"Gisborne",s:"GIS",x:5.5,y:2,d:"stamps count 20% more",fx:{click:1.2},w:["A bench for watching the sunrise","A second bench","An alarm clock for the benches"]},
 {n:"Taranaki",s:"TKI",x:3,y:3,d:"hiring costs 2% less",fx:{cost:.98},w:["A surf lay-by","A pie cart in the lay-by","A lay-by for the pie cart queue"]},
 {n:"Manawatū-Whanganui",s:"MWT",x:4,y:3,d:"urgency is ready 5 minutes sooner",fx:{urgCd:-300},w:["A gumboot-throwing lane","A windbreak for the gumboots","A lost property office for gumboots"]},
 {n:"Hawke's Bay",s:"HKB",x:5,y:3,d:"announcements lift approval by a point more",fx:{ann:1},w:["An art deco bus shelter","An art deco letterbox","An art deco pothole"]},
 {n:"Wellington",s:"WGN",x:4.5,y:4,d:"levels 6 and up process 10% faster",fx:{hi:1.1},w:["A handrail","A handrail for the handrail","A sheltered bench, location disputed"]},
 {n:"Tasman",s:"TAS",x:1,y:5,d:"kererū visit 5% more often",fx:{bird:.95},w:["A walking track","A track to the track","A rest from the track"]},
 {n:"Nelson",s:"NSN",x:2,y:5,d:"approval settles 1 point higher",fx:{base:1},w:["A sunshine counter","A shade sail","A shade counter"]},
 {n:"Marlborough",s:"MBH",x:3,y:5,d:"work while you're away runs 3 points faster",fx:{away:.03},w:["Seats at the ferry terminal","A ferry timetable","A more accurate ferry timetable"]},
 {n:"West Coast",s:"WTC",x:.5,y:6,d:"approval slips 5% more slowly",fx:{decay:.95},w:["A rain gauge","A larger rain gauge","A roof for the rain gauge"]},
 {n:"Canterbury",s:"CAN",x:1.5,y:6,d:"everything processes 4% faster",fx:{all:1.04},w:["A very straight road","A bend","A sign warning of the bend"]},
 {n:"Otago",s:"OTA",x:1,y:7,d:"hiring costs 2% less",fx:{cost:.98},w:["A scarf library","A curling rink","Insulation for one student flat"]},
 {n:"Southland",s:"STL",x:0,y:7,d:"kererū fever lasts 2 seconds longer",fx:{fever:2},w:["A cheese roll laboratory","A cheese roll hall of fame","A national cheese roll grid"]}
];
const REG={from:10,cost:1e7,grow:1.5,stage:4, // unlock at this many seats; project price, growth per project built, and per stage
  grumpy:40,happy:70,rest:50,perWork:6,pull:.3,speed:.0015, // moods settle at rest, plus perWork a project, plus pull per point of approval over 55
  thanks:12,envy:1,trip:240,visit:20,briefs:.3}; // mood for funding, mood lost everywhere else, seconds away, mood for a visit, share of briefings that are regional
// Regional briefings: one belonging to each region, in the same order, then some that can happen anywhere. m is the region's mood.
const LOCAL=[
 {t:"The signpost at the top",p:"Visitors have photographed it so much that the arrows have faded.",o:[["Repaint the arrows",{f:-40,a:2,m:12}],["Sell the old arrows",{f:80,a:-2,m:-12}]]},
 {t:"Motorway update",p:"The motorway is now a car park. Someone has asked about parking fees.",o:[["Fund a park and ride",{f:-60,a:3,m:14}],["Introduce the fees",{f:120,a:-4,m:-16}]]},
 {t:"The sculpture dispute",p:"A town has commissioned a giant cow. The next town has a bigger one.",o:[["Judge them a tie",{f:-30,a:2,m:12}],["Tax by the metre",{f:80,a:-3,m:-14}]]},
 {t:"Queue for the hot pools",p:"The queue is so relaxed that nobody has moved since Tuesday.",o:[["Pay for another pool",{f:-50,a:3,m:14}],["Charge for the queue",{f:90,a:-3,m:-14}]]},
 {t:"First to see the sun",p:"The region wants it recognised in the timetable, the calendar and on a mug.",o:[["Order the mugs",{f:-35,a:3,m:14}],["Refer it to the clock committee",{f:60,a:-2,m:-10}]]},
 {t:"Surf report",p:"Half the council is at the beach. The other half is checking the report.",o:[["Declare it a site visit",{f:-30,a:3,m:14}],["Schedule meetings at high tide",{f:70,a:-2,m:-12}]]},
 {t:"A gumboot is missing",p:"It was thrown well. Too well. A search party has formed.",o:[["Fund the search",{f:-40,a:3,m:14}],["Declare it a record and move on",{f:60,a:-2,m:-10}]]},
 {t:"Too many apples",p:"The harvest is in. It is also in the hall, the pool and the library.",o:[["Buy the apples for schools",{f:-50,a:4,m:14}],["Ask people to eat faster",{f:60,a:-3,m:-12}]]},
 {t:"Umbrella graveyard",p:"The bins on the waterfront are full of umbrellas, and some are still trying to leave.",o:[["Fund bigger bins",{f:-40,a:2,m:12}],["Rule umbrellas optional",{f:60,a:-2,m:-12}]]},
 {t:"The track is too popular",p:"Walkers are now walking single file past other walkers walking back.",o:[["Widen it",{f:-50,a:3,m:14}],["Make it one way",{f:70,a:-3,m:-12}]]},
 {t:"Sunshine hours recount",p:"Another region claims the title. Nelson has asked for a recount, outdoors.",o:[["Fund the recount",{f:-35,a:2,m:14}],["Share the title",{f:50,a:-2,m:-14}]]},
 {t:"Waiting for the ferry",p:"A queue has formed, held an election and is now self-governing.",o:[["Send coffee",{f:-40,a:3,m:14}],["Recognise the queue",{f:70,a:-3,m:-12}]]},
 {t:"Rain, continued",p:"The region would like it noted that this is not a complaint.",o:[["Send gumboots",{f:-40,a:3,m:14}],["Note it",{f:50,a:-2,m:-10}]]},
 {t:"A corner has been proposed",p:"Drivers on the long straight road are divided. Some have never used one.",o:[["Fund driver training",{f:-45,a:2,m:12}],["Keep it straight",{f:60,a:-2,m:-10}]]},
 {t:"Couch season",p:"The students have moved the couches outside. The couches seem happier.",o:[["Fund a couch amnesty",{f:-45,a:3,m:14}],["License the couches",{f:80,a:-3,m:-14}]]},
 {t:"The cheese roll standard",p:"Two bakeries disagree on which way to roll. Families are divided.",o:[["Host a summit, with samples",{f:-40,a:3,m:14}],["Publish a standard",{f:60,a:-3,m:-14}]]},
 {t:"A bridge with one lane",p:"{R} has a one-lane bridge and two very polite drivers. It has been six hours.",o:[["Fund a second lane",{f:-70,a:3,m:16}],["Fund a sign",{f:50,a:-2,m:-10}]]},
 {t:"The swimming pool vote",p:"{R} wants a new pool. It also wants lower rates. It wants you to sort it out.",o:[["Chip in for the pool",{f:-70,a:3,m:16}],["Praise the old pool",{f:60,a:-3,m:-12}]]},
 {t:"A town slogan",p:"A town in {R} has shortlisted “You're nearly somewhere else”.",o:[["Pay for a better one",{f:-35,a:2,m:12}],["Tell them it's perfect",{f:50,a:-2,m:-12}]]},
 {t:"No bars",p:"Part of {R} has one bar of reception. People are taking turns.",o:[["Build a tower",{f:-70,a:4,m:16}],["Post them a leaflet",{f:60,a:-3,m:-14}]]},
 {t:"The public toilet award",p:"{R} is a finalist. Judges arrive tomorrow.",o:[["Send flowers and a cleaner",{f:-35,a:3,m:14}],["Send your regards",{f:40,a:-2,m:-10}]]},
 {t:"A&P show day",p:"{R} would like you to judge the sponge cakes. There are ninety.",o:[["Judge all ninety",{f:-45,a:4,m:16}],["Judge by email",{f:60,a:-3,m:-14}]]}
];
const POSTCARDS=["with a cheese","sunburnt and in favour of everything","with forty submissions and a jar of chutney","having opened something","with a commemorative tea towel","and will not stop talking about the pies","with a sheep's phone number","in somebody else's jacket"];
const regOn=()=>S.seats>=REG.from&&opens("reg")||S.laws.length>0||S.works.some(n=>n>0);
const built=()=>S.works.reduce((a,b)=>a+b,0);
const workCost=i=>REG.cost*REG.grow**built()*REG.stage**S.works[i];
const avgMood=()=>S.moods.reduce((a,b)=>a+b,0)/REGIONS.length;
const moodWord=m=>m<REG.grumpy?"grumpy":m>=REG.happy?"happy":"content"; // goes by the mood itself, never the number shown
const moodShown=m=>Math.floor(m); // rounded down, so a region just short of 40 or 70 doesn't read as there
const cheer=(i,x)=>{S.moods[i]=Math.min(100,Math.max(0,S.moods[i]+x))};
// What the regions add up to. Worked out again only when a project, or a mood that matters, changes.
let regBag=null,regSig="",regFor=null;
function regFx(){
  if(regFor===S&&regBag&&regBag.works===S.works)return regBag;
  return regSum();
}
function regSum(){
  const lift=regOn()?Math.round((avgMood()-REG.rest)/4*2)/2:0,on=S.works.map((n,i)=>moodWord(S.moods[i])==="grumpy"?0:n),sig=lift+"|"+on;
  if(regFor===S&&sig===regSig&&regBag&&regBag.works===S.works)return regBag;
  const b={base:lift};
  REGIONS.forEach((R,i)=>{for(const k in R.fx)if(on[i])b[k]=TIMES.has(k)?(b[k]??1)*R.fx[k]**on[i]:(b[k]||0)+R.fx[k]*on[i]});
  regFor=S;regSig=sig;return regBag={works:S.works,fx:b,lift};
}
function regionsTick(dt){
  if(!regOn())return;
  const k=1-Math.exp(-REG.speed*dt);
  for(let i=0;i<REGIONS.length;i++)S.moods[i]+=(REG.rest+REG.perWork*S.works[i]+(S.apv-55)*REG.pull-S.moods[i])*k;
  S.trip.forEach(v=>v.t-=dt);const back=S.trip.filter(v=>v.t<=0);
  if(back.length)S.trip=S.trip.filter(v=>v.t>0);
  for(const {m,i} of back){
    S.trips++;cheer(i,REG.visit);
    toast(`Your ${wt(m)} is back from ${REGIONS[i].n} ${POSTCARDS[Math.floor(Math.random()*POSTCARDS.length)]}.`);
  }
  regSum();
}
function fund(i){
  const c=workCost(i),n=S.works[i];if(!regOn()||n>=3||S.forms<c)return;
  S.forms-=c;S.works=S.works.map((w,k)=>k===i?w+1:w);
  REGIONS.forEach((_,k)=>cheer(k,k===i?REG.thanks:-REG.envy));
  sound("ribbon");flash("ribbon",REGIONS[i].n);toast(`Ribbon cut in ${REGIONS[i].n}: ${REGIONS[i].w[n].toLowerCase()}.`);save();paint();
}
const visitor=i=>S.trip.find(v=>v.i===i); // one minister to a region is plenty
// Empty chairs switches ministers off in the building only. A visit is still theirs to make, and still pays: the owner's ruling
function sendTo(m,i){
  if(!here(m)||visitor(i)||!S.cab.includes(m)||!regOn())return;
  S.trip=[...S.trip,{m,i,t:REG.trip}];sound("trip");toast(`Your ${wt(m)} is off to ${REGIONS[i].n} for ${REG.trip/60} minutes.`);save();paint();
}
function localBrief(){ // pick a region, then either its own briefing or a general one
  const i=Math.floor(Math.random()*REGIONS.length),k=Math.random()<.5?i:REGIONS.length+Math.floor(Math.random()*(LOCAL.length-REGIONS.length));
  S.place={i,k};return "place";
}
let regSel=8,hexes=[];
function drawMap(){
  const W=6.5,H=7*.866+1.1547;
  $("map").innerHTML=REGIONS.map((R,i)=>`<button class="hex" data-r="${i}" style="left:${(R.x/W*100).toFixed(2)}%;top:${(R.y*.866/H*100).toFixed(2)}%"><b>${R.s}</b><span class="md"><svg viewBox="0 0 12 12" aria-hidden="true"><path/></svg><span></span></span><em><i></i><i></i><i></i></em></button>`).join("");
  hexes=[...$("map").children].map(b=>({b,n:b.querySelector(".md span"),a:b.querySelector("path"),p:[...b.querySelectorAll("i")]}));
  $("map").onclick=e=>{const b=e.target.closest("[data-r]");if(b){regSel=+b.dataset.r;paint()}};
  $("regFund").onclick=()=>fund(regSel);
  $("regSend").onclick=e=>{const b=e.target.closest("[data-s]");if(b)sendTo(b.dataset.s,regSel)};
}
function paintRegions(){
  const av=avgMood(),lift=regFx().lift;
  txt($("regText"),`Average mood ${moodShown(av)}. ${lift?`Your approval settles ${Math.abs(lift)} ${Math.abs(lift)===1?"point":"points"} ${lift>0?"higher":"lower"} because of it.`:"Cheer the regions up and your approval settles higher."} ${built()} of ${REGIONS.length*3} projects built.`);
  const wide=hexes[0].b.getBoundingClientRect().width/[1,1.12,1.26][S.big];if(wide)css($("map"),"--hx",Math.round(wide)+"px"); // Safari measures "a share of the map" differently once text is enlarged, so the numbers go by this
  hexes.forEach((h,i)=>{
    const m=moodShown(S.moods[i]),w=moodWord(S.moods[i]),c=`hex ${w}${i===regSel?" sel":""}${m>99?" full":""}${visitor(i)?" visit":""}`;if(h.b.className!==c)h.b.className=c;
    attr(h.a,"d",w==="happy"?ARROW.up:w==="grumpy"?ARROW.dn:"");txt(h.n,String(m)); // not by colour alone
    h.p.forEach((p,k)=>p.classList.toggle("on",k<S.works[i]));
    const l=`${REGIONS[i].n}, mood ${m}, ${w}, ${S.works[i]} of 3 projects${visitor(i)?`, ${wt(visitor(i).m)} visiting`:""}`;if(h.b.title!==l){h.b.title=l;h.b.setAttribute("aria-label",l)}{const on=String(i===regSel);if(h.b._on!==on){h.b._on=on;h.b.setAttribute("aria-pressed",on)}}
  });
  const R=REGIONS[regSel],n=S.works[regSel],m=S.moods[regSel],c=workCost(regSel);
  txt($("regName"),R.n);txt($("regMood"),`Mood ${moodShown(m)}, ${moodWord(m)}`);css($("regBar"),"transform",`scaleX(${(m/100).toFixed(2)})`);
  txt($("regWhat"),`Each project here means ${R.d}.${n&&moodWord(m)==="grumpy"?` The projects are closed while the region is grumpy. Get its mood to ${REG.grumpy} to reopen them.`:""}`);
  html($("regList"),R.w.map((w,k)=>`<li class="${k<n?"got":""}"><span>${w}</span><b>${k<n?"Built":k===n?"Next":"Later"}</b></li>`).join(""));
  $("regFund").hidden=n>=3;$("regFund").disabled=S.forms<c;txt($("regFund"),`Fund ${n<3?R.w[n].replace(/^(A|An|The|Seats|Insulation|Night|Joining) /,x=>x.toLowerCase()):""}: ${fmt(c,true)} papers`);txt($("regGives"),n<3?`${projectGives(regSel)||"Built"}, and this region's mood up ${REG.thanks}`:"");
  const v=visitor(regSel),free=S.cab.filter(here),left=v=>wait(Math.max(1,v.t));
  txt($("regTrip"),v?`Your ${wt(v.m)} is here for another ${left(v)}.`:free.length?`Send a minister for ${REG.trip/60} minutes to lift the mood by ${REG.visit}. You can have one in each region, ${S.ch==="chairs"?"and as they do nothing in the building this term, they won't be missed":"but you go without their help until they're back"}.`:S.cab.length?"All your ministers are away.":"Appoint a minister and you can send them to visit.");
  html($("regSend"),v?"":free.map(id=>`<button class="btn" data-s="${id}">${wt(id)}</button>`).join(""));
  const others=S.trip.filter(x=>x!==v);hid($("regAway"),!others.length);
  html($("regAway"),others.length?`<b>${v?"Also away":"Away now"}</b>${others.map(x=>`<br>${wt(x.m)}, ${REGIONS[x.i].n}, back in ${left(x)}`).join("")}`:"");
}
