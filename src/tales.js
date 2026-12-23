/* ============ stories that remember ============ */
// A story is a briefing that comes back. The words are here and the numbers are in PAY, so balance changes in one place.
// Saves refer to stories and their parts by id, so never rename or reuse one.
// quiet: the headline if nobody notices. bang: the headline when it blows up. hit: the headline when a warning was real. act: clauses written before it can start
// from: first term. share: chance that a free slot starts one. most: how many can wait at once. term: new ones a term. wait, dig, mend: seconds before one comes back,
// comes back after digging in, and needs cleaning up. caught: chance a shortcut is noticed. blow: chance digging in blows up. staff, soft: what each person on B1 takes off opening the bunker, and the most they can
const TALE={from:2,share:.5,most:3,term:1,wait:[480,1380],dig:[300,900],mend:[100,300],caught:.65,blow:.75,staff:.02,soft:.8};
// a = approval, v = marks voters remember, c = confidence, m = the region's mood
const PAY={
 straight:{a:-5,note:"comes good later"},short:{a:6,v:1,note:"may return"},
 credit:{v:2},share:{v:1,c:1},
 own:{a:-6,v:-1},dig:{a:3,note:"may return"},
 blame:{v:-5,c:-1},sack:{v:-2,c:-2},
 open:{a:-3,m:-8},carry:{g:[{a:3},{a:-10,m:-20,note:"clean-up"}]},fix:{a:-5,v:1,m:15},force:{a:2,m:-6,note:"may return"}
};
const TALES=[
 {id:"ferry",act:0,n:"The ferry",
  start:{t:"The ferry has stopped",p:"It is between the islands. That is all anyone can confirm.",straight:"Fund the repair",short:"Promise it by Friday"},
  good:{t:"The ferry is running",p:"On time, both ways, twice. People have started filming it.",credit:"Wave from the deck",share:"Thank the engineers"},
  caught:{t:"It is Friday",p:"The ferry has not moved. A reporter has, and is holding a calendar.",own:"Admit you made it up",dig:"Ask which Friday"},
  blow:{t:"Friday has an anniversary",p:"The passengers have formed a town. It has a mayor, and the mayor has a microphone.",blame:"Row out and apologise",sack:"Blame the tide"},
  quiet:"Ferry starts by itself. Government praised for its patience",
  bang:"Town between the islands elects mayor. Government not invited",
  end:{good:"The ferry still runs. People set their watches by it, which is a first.",own:"You told the truth about the ferry. It still comes up, fondly.",blow:"There is a town between the islands now. It votes against you.",quiet:"The ferry fixed itself, and you never mentioned it again."}},
 {id:"app",act:0,n:"The app",
  start:{t:"There should be an app for that",p:"Officials built a website, and it works. A consultant wants an app.",straight:"Keep the website",short:"Launch the app, on stage"},
  good:{t:"The website is still up",p:"Someone paid a bill on it in four minutes. They've written to ask if that's allowed.",credit:"Read the letter out",share:"Name the team who built it"},
  caught:{t:"The app needs an update",p:"The update needs a password. The password is in the app.",own:"Bring back the website",dig:"Launch an app that helps"},
  blow:{t:"The app has locked everyone out",p:"That includes you, the Treasury and the people who make the app.",blame:"Apologise, by post",sack:"Blame the last version"},
  quiet:"App deleted by accident. Services improve",
  bang:"Nation logged out. Nobody remembers the password",
  end:{good:"The website still works. Nobody has redesigned it, out of respect.",own:"The app is gone. One official keeps it on an old phone.",blow:"The app still sends one notification a year. Nobody can make it stop.",quiet:"Nobody remembers the app. That was its best feature."}},
 {id:"date",act:0,n:"The date",
  start:{t:"A simple question",p:"A reporter wants to know what year the harbour crossing will open.",straight:"Say you don't know",short:"Say a year"},
  good:{t:"You were quoted accurately",p:"“I don't know” is your most trusted sentence. It's on a mug.",credit:"Sign the mugs",share:"Send mugs to the engineers"},
  caught:{t:"It is the year",p:"The ribbon is here, and so are the scissors. The crossing is a very good drawing.",own:"Say the year was a guess",dig:"Open the drawing"},
  blow:{t:"Forty people came to the opening",p:"They are parked at the edge of the harbour, looking at it.",blame:"Go down and say sorry",sack:"Blame the calendar"},
  quiet:"Reporter retires. Question retires too",
  bang:"Harbour crossing opens on time, on paper",
  end:{good:"The crossing has no date, and people respect that.",own:"You guessed a year, then said so. The mug is in a museum.",blow:"Forty people still meet at the harbour each year. They bring a cake.",quiet:"Nobody asked about the date again. You still think about it."}},
 {id:"stadium",act:0,n:"The stadium",
  start:{t:"New stadium proposal",p:"It has a roof, or a price. Not both.",straight:"Say no, kindly",short:"Commission a scale model"},
  good:{t:"The old ground has reopened",p:"They fixed it for a tenth of the price. It has a roof and everything.",credit:"Kick the first ball",share:"Let the groundskeeper kick it"},
  caught:{t:"The scale model has grown",p:"It seats 4,000. A band has asked to book it.",own:"Stop building the model",dig:"Call it stage one"},
  blow:{t:"The scale model needs a roof",p:"It has cost more than the stadium, and it's on the site for the stadium.",blame:"Refund the band yourself",sack:"Blame the scale"},
  quiet:"Scale model wins award, goes home with designer",
  bang:"Model stadium passes cost of stadium. Stadium takes it well",
  end:{good:"The old ground is full every Saturday. The groundskeeper has her own stand.",own:"The model stopped at 4,000 seats. It turns out that's a very good size.",blow:"There is no stadium. There is a model of one, and it has parking.",quiet:"The scale model is in a school hall. It seats thirty, if they're small."}},
 {id:"saving",act:0,n:"The efficiency",
  start:{t:"Consultants find an efficiency",p:"It is you.",straight:"Thank them, and hold the door",short:"Hire them to find another"},
  good:{t:"Staff have found a saving",p:"It was the consultants.",credit:"Announce the saving",share:"Shout the staff lunch"},
  caught:{t:"They found another efficiency",p:"It is the invoice for the first one.",own:"Pay it, and publish it",dig:"Hire a second firm to check"},
  blow:{t:"The two firms have merged",p:"They reviewed each other and recommend more of both. The invoice has volumes.",blame:"Read it out in the House",sack:"Blame a spreadsheet"},
  quiet:"Consultants bill wrong government. Other government pays",
  bang:"Consultants review consultants, recommend consultants",
  end:{good:"The consultants never came back. Two of them applied for the mailroom.",own:"You published the invoice. It was shortlisted for a short story prize.",blow:"The consultants own level 6 now. You pay rent.",quiet:"The consultants' report was never finished. It was very efficient."}},
 {id:"tea",act:0,n:"The tea fund",
  start:{t:"The tea fund is short",p:"By $11.40. The staffroom would like a word.",straight:"Pay it, and say it was you",short:"Commission a review"},
  good:{t:"The tea fund has a surplus",p:"It's $4. Morale hasn't been this high since the good trolley.",credit:"Tell the nation",share:"Buy the good biscuits"},
  caught:{t:"The tea fund review reports back",p:"It cost $84,000 and recommends biscuits.",own:"Say it was a bad idea",dig:"Accept it in principle"},
  blow:{t:"The tea fund inquiry",p:"It is 900 pages long. Everyone has been interviewed, including the kettle.",blame:"Give evidence, bring milk",sack:"Blame the kettle"},
  quiet:"Tea fund balances. Nobody asks how",
  bang:"Tea fund inquiry hears from kettle. Kettle calm under pressure",
  end:{good:"The tea fund is four dollars ahead. It's the strongest surplus in the country.",own:"You called the tea review a bad idea. The staffroom named a mug after you.",blow:"The tea fund inquiry sits every Tuesday. It gets through a lot of tea.",quiet:"The $11.40 was behind the toaster."}},
 // Warnings from the regions, which used to be the bunker's own release. {R} is a region
 {id:"bounce",act:0,warn:1,n:"The trampolines",
  start:{t:"A trampoline warning",p:"Strong winds are due in {R}. So are trampolines."},hit:"Trampolines reach {R}. Several bounce on",
  mend:{t:"The clean-up",p:"Every trampoline in {R} is in the wrong garden.",fix:"Return the trampolines",force:"Set up a taskforce"},
  blow:{t:"The trampoline taskforce reports",p:"It has met nine times. The trampolines have met once, and are now a park.",blame:"Carry one home yourself",sack:"Blame the taskforce"},
  bang:"Trampoline taskforce opens park. Taskforce surprised",
  end:{open:"{R} was ready for the trampolines. The trampolines were not.",own:"Every trampoline in {R} went home. One sends a card.",blow:"{R} has a trampoline park. It was never consented.",quiet:"The trampolines never reached {R}. They're still out there."}},
 {id:"possum",act:0,warn:1,n:"The possum",
  start:{t:"A possum near a substation",p:"A possum in {R} has found a large switch."},hit:"Lights out in {R}. Possum unavailable for comment",
  mend:{t:"The clean-up",p:"{R} is running on one long extension cord.",fix:"Find the switch",force:"Set up a taskforce"},
  blow:{t:"The possum taskforce reports",p:"It recommends a longer extension cord. The possum made a submission.",blame:"Go up and flip the switch",sack:"Blame the possum"},
  bang:"Possum makes submission. Committee finds it persuasive",
  end:{open:"The lights stayed on in {R}. The possum has moved into policy.",own:"You found the switch in {R}. It was labelled.",blow:"{R} is still on the extension cord. Please don't trip.",quiet:"The possum looked at the switch and thought better of it."}},
 {id:"drill",act:0,warn:1,n:"The drill",
  start:{t:"This may be a drill",p:"Someone booked a drill in {R}. The email is missing."},hit:"Drill in {R} taken for the real thing. Rated better than a drill",
  mend:{t:"The clean-up",p:"All of {R} is still under a table.",fix:"Send the all-clear",force:"Set up a taskforce"},
  blow:{t:"The drill taskforce reports",p:"Only the person who booked the drill can end it. They are under a table.",blame:"Knock on every table",sack:"Blame the missing email"},
  bang:"Drill enters third week. Organiser still under table",
  end:{open:"The drill in {R} went perfectly. Nobody is sure it was one.",own:"{R} came out from under the tables. A few went back.",blow:"{R} still eats dinner under the table. It's quite cosy.",quiet:"The drill in {R} was cancelled. The email about that is missing too."}},
 {id:"fog",act:0,warn:1,n:"The fog",
  start:{t:"Fog, with intentions",p:"Fog has reached {R}. It has a one-way ticket."},hit:"Fog closes airport in {R}. Fog offered use of lounge",
  mend:{t:"The clean-up",p:"Stranded travellers in {R} have eaten all the scones.",fix:"Send scones",force:"Set up a taskforce"},
  blow:{t:"The fog taskforce reports",p:"It couldn't find the fog. Then it couldn't find the airport.",blame:"Bake until it lifts",sack:"Blame visibility"},
  bang:"Fog taskforce lost in fog. Second taskforce formed",
  end:{open:"The fog passed through {R}. It left a good review.",own:"You sent scones to {R}. People now ask when the fog is due.",blow:"The fog taskforce is still in {R}. Somewhere.",quiet:"The fog missed its connection to {R}."}},
 {id:"digger",act:0,warn:1,n:"The digger",
  start:{t:"A digger beside the internet",p:"It has parked on {R}'s “do not dig” sign."},hit:"Internet down in {R}. Neighbours meet, get on well",
  mend:{t:"The clean-up",p:"{R} is offline and starting to enjoy it.",fix:"Reconnect them anyway",force:"Set up a taskforce"},
  blow:{t:"The digging taskforce reports",p:"It dug up the sign to check what it said.",blame:"Fill the hole in yourself",sack:"Blame the sign"},
  bang:"Digging taskforce hits internet again, for completeness",
  end:{open:"The digger in {R} was moved. The sign got a medal.",own:"{R} is back online. The neighbours still meet, but they text first.",blow:"{R} communicates by hole now.",quiet:"The digger driver in {R} read the sign."}},
 {id:"snow",act:0,warn:1,n:"The snow",
  start:{t:"Snow, more or less",p:"{R} may get snow, or “something white”."},hit:"Snow settles on {R}. Good jersey deployed",
  mend:{t:"The clean-up",p:"{R} is closed until its one snow plough is found.",fix:"Look in the shed",force:"Set up a taskforce"},
  blow:{t:"The snow taskforce reports",p:"It found three more sheds.",blame:"Pick up a shovel",sack:"Blame the shed"},
  bang:"Snow taskforce seeks plough, finds sheds",
  end:{open:"{R} was ready for the snow. It has kept the jersey on.",own:"The plough was in the shed. {R} has forgiven the shed.",blow:"{R} has four sheds and no plough.",quiet:"It was blossom."}}
];
// Which two buttons each part of a story has, the straight way first, and how it ends if that button ends it
const STEPS={start:["straight","short"],warn:["open","carry"],good:["credit","share"],caught:["own","dig"],mend:["fix","force"],blow:["blame","sack"]};
const ENDS={credit:"good",share:"good",own:"own",fix:"own",open:"open",blame:"blow",sack:"blow"};
const taleOf=id=>TALES.find(T=>T.id===id),taleKeys=()=>STEPS[S.beat.b==="start"&&taleOf(S.beat.id).warn?"warn":S.beat.b];
const inR=(s,r)=>s.replaceAll("{R}",REGIONS[r]?.n||"the regions"),between=([a,b])=>a+Math.random()*(b-a);
const taleOn=()=>S.terms>=TALE.from&&S.tut<0;
function taleNew(){ // a story to start, or nothing. Once every one has been told they come round again, longest ago first
  if(S.begun>=TALE.term||S.tales.length>=TALE.most||Math.random()>=TALE.share)return null;
  const all=TALES.filter(T=>T.act<=S.laws.length),told=Object.keys(S.past),again=all.every(T=>told.includes(T.id));
  let pool=all.filter(T=>(!T.warn||regOn()&&confOn())&&!S.tales.some(x=>x.id===T.id)&&(again||!told.includes(T.id)));
  if(again)pool=pool.sort((a,b)=>told.indexOf(a.id)-told.indexOf(b.id)).slice(0,3);
  const T=pool[Math.floor(Math.random()*pool.length)];if(!T)return null;
  S.begun++;return {id:T.id,b:"start",r:T.warn?Math.floor(Math.random()*REGIONS.length):-1};
}
function taleNext(fresh=true){ // puts a story on the desk if there's one to tell. One that's due comes first. fresh: a new one may start
  if(!taleOn()||S.talks)return false;
  const due=S.tales.find(x=>x.w<=0),x=due||fresh&&taleNew();if(!x)return false;
  if(due)S.tales=S.tales.filter(y=>y!==due);
  S.beat={id:x.id,b:x.b,r:x.r,flip:Math.random()<.5};
  if(x.b==="blow"){sound("wrong");strip(inR(taleOf(x.id).bang,x.r)+".")}
  return true;
}
// People on level B1 make opening the bunker cheaper. Whole points, so it reads like every other briefing
const bunkerHelp=()=>Math.min(TALE.soft,S.own[10]*TALE.staff);
function talePay(k){ // what a button really does today
  const real=e=>{
    if(e.g)return {...e,g:e.g.map(real)};
    const x={...e};if(x.m)x.place="mood";
    if(x.c){const least=spared()?1:0;x.c=x.c>0?Math.min(x.c,CONF.max-S.conf):confOn()?-Math.min(-x.c,Math.max(0,S.conf-least)):0} // only what can be won or lost
    return x;
  },x=real(PAY[k]),h=k==="open"?bunkerHelp():0;
  if(h){x.a=Math.round(x.a*(1-h));x.m=Math.round(x.m*(1-h));x.note=`staff soften it ${Math.round(h*100)}%`}
  return x;
}
function taleBrief(){
  const {id,b,r,flip}=S.beat,B=taleOf(id)[b],words={open:S.own[10]>0?"Open the bunker":"Share one torch",carry:"Carry on as normal"};
  const o=taleKeys().map(k=>[B[k]||words[k],talePay(k),null,e=>taleMove(k,e)]);
  return {t:inR(B.t,r),p:inR(B.p,r),o:flip?o.reverse():o}; // the order is mixed up, so people read them
}
function taleMove(k,e){ // what your answer leads to: a part that comes later, or an end
  const {id,r}=S.beat,T=taleOf(id),later=(b,w)=>{S.tales=[...S.tales,{id,b,r,w:between(w)}]};
  const done=end=>{const {[id]:_,...past}=S.past,{[id]:__,...spot}=S.spot;S.past={...past,[id]:end};S.spot=r<0?spot:{...spot,[id]:r}}; // the latest goes last
  S.beat=null;recall("tale:"+id,e.v||0);if(e.c)trust(e.c,"tale:"+id);if(e.m&&r>=0)cheer(r,e.m);
  if(k==="straight")later("good",TALE.wait);
  else if(k==="short"&&Math.random()<TALE.caught)later("caught",TALE.wait);
  else if((k==="dig"||k==="force")&&Math.random()<TALE.blow)later("blow",TALE.dig);
  else if(k==="short"||k==="dig"){strip(T.quiet+".");done("quiet")}
  else if(k==="force")done("own"); // the taskforce sorted it out. It did happen, so it can't end as if it hadn't
  else if(k==="carry"){if(e.m){sound("wrong");strip(inR(T.hit,r)+".");later("mend",TALE.mend)}else done("quiet")}
  else{done(ENDS[k]);if(ENDS[k]==="blow")remember("blown")}
}
function taleBack(){ // an election clears the desk, so a story that's open goes back in the queue
  if(S.brief!=="tale"||!S.beat)return;
  const {id,b,r}=S.beat;S.tales=[...S.tales,{id,b,r,w:0}];S.beat=S.brief=null;
}
const taleLast=T=>S.past[T.id]?inR(T.end[S.past[T.id]],S.spot[T.id]):"";
const ended=(s,how)=>Object.values(s.past).filter(x=>x===how).length;
function cleanTales(o,f,num){ // what a save says about stories, with anything odd left out
  const has=(x,k)=>x&&typeof x==="object"&&Object.hasOwn(x,k),part=x=>{const T=x&&taleOf(x.id);return T&&typeof x.b==="string"&&has(STEPS,x.b)&&x.b!=="warn"&&has(T,x.b)?T:null};
  const at=(T,r)=>!T.warn?-1:Number.isInteger(r)&&REGIONS[r]?r:0;
  const B=o.brief==="tale"&&!f.talks?part(o.beat):null;f.beat=B?{id:B.id,b:o.beat.b,r:at(B,o.beat.r),flip:!!o.beat.flip}:null;if(B)f.brief="tale";
  f.tales=[];for(const x of Array.isArray(o.tales)?o.tales:[]){const T=part(x);if(T&&T!==B&&!f.tales.some(y=>y.id===T.id))f.tales.push({id:T.id,b:x.b,r:at(T,x.r),w:num(x.w,0,0,TALE.wait[1])})}
  f.past={};f.spot={};if(o.past&&typeof o.past==="object")for(const id of Object.keys(o.past)){const T=taleOf(id),end=o.past[id];if(!T||typeof end!=="string"||!has(T.end,end))continue;f.past[id]=end;if(T.warn)f.spot[id]=at(T,o.spot?.[id])} // in the order they ended
}

/* ---- clues ---- */
// Six small ones, in this order, each seen once. S.clue counts them. The second is a question in the House
const CLUES=[
 {t:"The mailroom has a question",p:"Des Patch can't find Paper 1. He says you stamped it very quickly.",when:s=>s.terms>=2,
  o:[["Say you read every word",{a:2}],["Ask what it was",{a:-1}]],news:"Mailroom finds Paper 1 filed under “done”. Paper 1 not in “done”."},
 {ask:true,when:s=>s.terms>=4,skip:"Junior minister asked if Paper 1 was read. Junior minister reads the question again."},
 {t:"A call from the archive",p:"Archie Vist says Box 1 is open, and very light. It should have a paper in it.",when:s=>s.laws.length>=1,
  o:[["Ask him to keep looking",{a:1}],["Tell him to close the box",{a:-1}]]},
 {t:"Philippa Buster has read the rules",p:"A government's first paper is meant to be read out loud. Yours wasn't.",when:s=>s.laws.length>=2,
  o:[["Promise to find it",{a:2}],["Say it was implied",{a:-2}]]},
 {t:"Hugh Turn wants to see Paper 1",p:"He says he would have read it. He also says he would have signed it.",when:s=>s.laws.length>=3,
  o:[["Release it, once it's found",{a:3}],["Release it, mostly in black",{a:-3,f:90}]]},
 {t:"Archie Vist has found it",p:"It was on loan, to you. He'll bring it up when you write the last clause.",when:s=>s.laws.length>=4,
  o:[["Ask what it says",{note:"makes a headline"},"Archivist asked what paper says. Archivist suggests reading it."],["Say you're busy",{note:"makes a headline"},"Prime Minister too busy for paper. Archivist says that's what happened last time."]]}
];
const CLUE_Q=QUESTIONS.findIndex(q=>q.clue);
const clueDue=()=>S.done||S.tut>=0?null:CLUES[S.clue]?.when(S)?CLUES[S.clue]:null;
const clueAsked=()=>!!clueDue()?.ask; // the next question time has the clue in it
const clueBrief=()=>({...CLUES[S.clue],o:CLUES[S.clue].o.map(([t,e,n])=>[t,e,null,()=>clueSeen(n)])});
function clueSeen(news=CLUES[S.clue].news){S.clue++;if(news)strip(news)}
function clueSkip(){if(clueAsked())clueSeen(CLUES[S.clue].skip)} // a junior minister went, or nobody was ready, so it makes the news instead
// Before the last clause, any you haven't seen come one at a time, then go()
function cluesFirst(go){
  if(S.brief==="clue"){S.brief=null;laterBrief();tray()}
  const C=clueDue();if(!C){go();return}
  const Q=QUESTIONS[CLUE_Q],o=C.ask?Object.entries(REPLIES).map(([k,t])=>[t,{},null,k]):clueBrief().o,next=()=>{save();paint();cluesFirst(go)};
  show(`<p class="kick">Before the convention</p><h2 tabindex="-1">${C.ask?S.pm?Q.q.replace("the Prime Minister",()=>esc(S.pm)):Q.q:C.t}</h2>${C.ask?"":`<p>${C.p}</p>`}${o.map((x,i)=>`<button class="opt" data-x="${i}"><b>${x[0]}</b>${effect(x[1])}</button>`).join("")}`,i=>{
    const [,e,,act]=o[i];
    if(C.ask){clueSeen();if(act===Q.k){show(`<p class="kick">That worked</p><h2>${Q.r}</h2><button class="opt" data-x="next"><b>Next</b></button>`,next,true);return}}
    else{if(e.f)earn(secs(e.f));opinion(e.a||0);act()}
    next();
  },true);
}

/* ---- the last scene ---- */
// S.p1 is 0 until it has been played to the end. After that it also says what you told the archivist, and whether you read the new paper
const P1={seen:1,claim:2,read:4,invite:8}; // invite: finished before this scene was written, so it waits to be asked for
// Once a term, or each time the game opens, until they say yes
let notToday=0;
const inviteDue=()=>S.p1===P1.invite&&S.tut<0&&notToday!==S.terms;
const inviteBrief=()=>({t:"Archie Vist has found something",p:"It's Paper 1. It has your stamp on it.",o:[["Ask him up",{note:"opens the last scene"},null,()=>{S.p1=0;setTimeout(()=>{if(!$("dlg").open)carryOn()})}],["Not today",{note:"he'll ask again"},null,()=>{notToday=S.terms}]]});
const COUNT=["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen"];
const termsN=()=>`${fmt(S.terms)} ${S.terms===1?"term":"terms"}`;
const INK=`<svg viewBox="0 0 120 92" aria-hidden="true"><g fill="none" stroke="currentColor"><rect x="3" y="3" width="114" height="86" rx="7" stroke-width="5"/><rect x="10" y="10" width="100" height="72" rx="3" stroke-width="1.6"/></g><path fill="currentColor" transform="translate(39 13) scale(1.32)" d="M4 29h24v-4H4zM7 23h18l-1-6H8zM9 15h14l-2-6H11zM13 7h6l-1-4h-4z"/><text x="60" y="73" text-anchor="middle" font-size="17" font-weight="900" letter-spacing="1.5" fill="currentColor">SIGNED</text></svg>`;
function page(old,marks){ // the constitution, or Paper 1, which is the same thing
  return `<div class="page${old?" old":""}"><b>${old?"Paper 1":"The constitution"}</b><ol>${S.laws.map(id=>`<li>${CLAUSES.find(c=>c.id===id).n}</li>`).join("")}</ol><div class="inks">${marks.map(m=>`<i class="ink ${m}">${INK}</i>`).join("")}</div></div>`;
}
function pastLines(){ // up to five endings, the latest first, with something that went well and something that didn't if there are any
  const all=Object.keys(S.past).reverse().map(taleOf),is=(...k)=>all.find(T=>k.includes(S.past[T.id])),pick=[...new Set([is("good","open"),is("blow","own"),...all].filter(Boolean))].slice(0,5);
  return all.filter(T=>pick.includes(T)).map(taleLast);
}
function ending(){
  let flags=P1.seen;sound("bell");const ask=!S.told.includes("end");
  const scene=(html,cb)=>{show(html,cb,true);$("dlg").scrollTop=0;$("dlg").querySelector("h2")?.focus({preventScroll:true})};
  const h=t=>`<h2 tabindex="-1">${t}</h2>`,b=(x,t,d="")=>`<button class="opt" data-x="${x}"><b>${t}</b>${d}</button>`;
  const one=()=>scene(`${h("The constitution is finished")}<p>${COUNT[S.laws.length]} clauses, in ${termsN()}. It needs your stamp, and then it's law.</p>${page(false,[])}${b("go","Stamp it")}`,()=>{
    const d=$("dlg"),btn=d.querySelector(".opt");if(btn._used)return;btn._used=true;btn.setAttribute("aria-disabled",true);sound("stamp");
    d.querySelector(".inks").innerHTML=`<i class="ink land">${INK}</i>`;const was=d.firstChild;setTimeout(()=>{if(d.open&&d.firstChild===was)two()},1100);
  });
  const two=()=>scene(`${h("It's already stamped")}<p>The ink won't take. There's a stamp under yours, and it's the same stamp.</p>${page(false,["under","fades"])}${b("go","Look closer")}`,three);
  const three=()=>scene(`${h("Paper 1")}<p>Archie Vist has come up from the basement. He waits until you're sitting down.</p><p style="margin-top:8px">It's the constitution. Your ${COUNT[S.laws.length].toLowerCase()} clauses are all there, in your order. You stamped it on your first day, about a minute after you arrived.</p>${page(true,["under"])}${b("yes","Say you read it")}${b("no","Say you didn't")}`,x=>{
    if(x==="yes")flags|=P1.claim;
    scene(`${h(x==="yes"?"“Then you'll know how it ends,” says Archie Vist.":"“Nobody has,” says Archie Vist. “You're the first to say so.”")}${b("go","Ask what it means")}`,four);
  });
  const four=()=>{
    const past=pastLines(),fell=S.fell?`The House lost confidence in you ${S.fell===1?"once":S.fell+" times"}. It has asked for it back.`:"",list=[...past,fell].filter(Boolean);
    scene(`${h("It has been law the whole time")}<p>The elections, the ${fmt(S.all)} papers and the biscuits were all, strictly speaking, optional.</p>${list.length?`<h3>What you did with the time</h3><ul class="plain">${list.map(t=>`<li>${t}</li>`).join("")}</ul>`:""}${b("go","See the front page")}`,()=>legacy(six));
  };
  const six=()=>scene(`${h("There's a new paper on your desk")}<p>Des Patch says there's no rush.</p>${b("read","Read it first")}${b("stamp","Stamp it")}`,x=>{
    if(x==="read")flags|=P1.read;else sound("stamp");
    if(ask)S.told=[...S.told,"end"];const left=CLAUSES.length-S.laws.length;
    scene(`${h(x==="read"?"“This paper confirms that you have read this paper.” You stamp it.":`Filed. See you in ${termsN()}.`)}${ask?`<p>${FORM.end}</p>`:""}${b("stay","Keep governing",left?`There ${left===1?"is 1 clause":`are ${left} clauses`} left to write, challenge terms to try, and always more papers.`:"There are always more papers.")}`,()=>{S.p1=flags;save();$("dlg").close();paint()});
  });
  one();
}
