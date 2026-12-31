/* ============ stories that remember ============ */
// A story is a briefing that comes back. The words are here and the numbers are in PAY, so balance changes in one place.
// Saves refer to stories and their parts by id, so never rename or reuse one.
// quiet: the headline if nobody notices. bang: the headline when it blows up. hit: the headline when a warning was real. act: clauses written before it can start
// from: first term. share: chance that a free slot starts one. most: how many can wait at once. term: new ones a term. wait, dig, mend: seconds before one comes back,
// comes back after digging in, comes back either way in the last part, and needs cleaning up. caught: chance a shortcut is noticed. blow: chance digging in blows up. staff, soft: what each person on B1 takes off opening the bunker, and the most they can
const TALE={from:2,share:.5,most:3,term:1,wait:[480,1380],dig:[300,900],soon:[120,360],mend:[100,300],caught:.65,blow:.75,staff:.02,soft:.8,then:20};
// a = approval, v = marks voters remember, c = confidence, m = the region's mood. A story's own `pay` changes these for that story alone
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
  end:{open:"{R} was ready for the snow. It has kept the jersey on.",own:"The plough was in the shed. {R} has forgiven the shed.",blow:"{R} has four sheds and no plough.",quiet:"It was blossom."}},
 // One for each part after the first, in part order. act is the clauses written when it can start. soon: it comes back in minutes, because there may be only two terms left
// duo: it's about your partners, so it only begins while you have some. Once begun it runs to its end, whoever is left
// pay: the last one's worst ending costs 1 confidence, not 2. The last clause needs all 3, and 2 down that late was two elections to win back
 {id:"speech",act:1,n:"The long speech",
  start:{t:"The Backbencher has the floor",p:"It has been six hours. She'd like to know what the bill is about.",straight:"Let her finish",short:"Hold the vote while she talks"},
  good:{t:"She has finished",p:"It took nine days. She thanked you, and now she votes for things.",credit:"Thank her in the House",share:"Give her a committee"},
  caught:{t:"The vote is being questioned",p:"She was mid-sentence. Under the rules, so is the country.",own:"Hold the vote again",dig:"Say she was yawning"},
  blow:{t:"She has started again",p:"From the beginning. She has found three more pages and a second wind.",blame:"Sit and listen to all of it",sack:"Blame the clock"},
  quiet:"Speech ends. Nobody can say when",
  bang:"Backbencher starts again from page one. Gallery sends for blankets",
  end:{good:"The Backbencher still speaks for hours. Now it's in your favour.",own:"You held the vote twice. It came out the same, but everyone felt better.",blow:"The Backbencher is still speaking. There's a gift shop.",quiet:"The speech was never minuted. It may not have happened."}},
 {id:"van",act:2,duo:1,n:"The good van",
  start:{t:"Your partners want the good van",p:"There is only one good van. It has a heater.",straight:"Give them the van",short:"Paint it in your colours"},
  good:{t:"The van is back",p:"It has been washed. There's a thank-you card, and most of a quiche.",credit:"Drive it through town",share:"Share the quiche"},
  caught:{t:"Someone has painted over it",p:"The van is now three colours, and booked for two rallies at once.",own:"Buy a second van",dig:"Take the wheels home"},
  blow:{t:"The van has been seen",p:"It's on the front page, on bricks, with both logos.",blame:"Push it back yourself",sack:"Blame the heater"},
  quiet:"Van fails inspection. Both parties take bus",
  bang:"Van found on bricks. Bricks say no comment",
  end:{good:"The van still has a heater. Your partners still wave.",own:"There are two good vans now. Nobody can find the keys to either.",blow:"The van is a café. It serves quiche.",quiet:"Both parties took the bus, and quite liked it."}},
 {id:"folder",act:3,n:"The folder",
  start:{t:"The Other Leader left a folder behind",p:"It's on a bench, and it says “Secret plan”.",straight:"Hand it back, unopened",short:"Have a quick look"},
  good:{t:"The Other Leader says thank you",p:"In public. He looks as surprised as you are.",credit:"Shake hands, on camera",share:"Shake hands, off camera"},
  caught:{t:"The folder was numbered",p:"Page 9 has your lunch on it.",own:"Return page 9, and apologise",dig:"Say it's your page 9"},
  blow:{t:"The folder was the plan",p:"The plan was to see if you'd read it. There is a video.",blame:"Watch the video together",sack:"Blame the bench"},
  quiet:"Rival loses folder. Rival's plan unaffected",
  bang:"Folder video released. Government seen reading with its lips",
  end:{good:"The Other Leader tells people you're decent. He changes his mind on Thursdays.",own:"You gave page 9 back. It had been improved by the gravy.",blow:"The folder video is shown to new members on their first day.",quiet:"The folder was full of blank paper. You've told nobody."}},
 {id:"friday",act:4,soon:1,pay:{blame:{c:0},sack:{c:-1}},n:"The Mail Clerk's contract",
  start:{t:"The mail contract ends on Friday",p:"It has ended every Friday since 2011. The Mail Clerk would like a word.",straight:"Make him permanent",short:"Give him another week"},
  good:{t:"The Mail Clerk is permanent",p:"He has bought a plant. The mailroom is faster now, and has a plant.",credit:"Cut a ribbon for the plant",share:"Water the plant"},
  caught:{t:"It is Friday again",p:"The Mail Clerk has handed in his lanyard. Nobody else knows where anything goes.",own:"Go down and ask him back",dig:"Sort the mail yourself"},
  blow:{t:"The mail has stopped",p:"Every department got another department's mail. Two of them have improved.",blame:"Ring the Mail Clerk, and beg",sack:"Blame the post"},
  quiet:"Friday cancelled. Contract unaffected",
  bang:"Mail goes to wrong departments. Wrong departments write back",
  end:{good:"The Mail Clerk is permanent. He still packs up every Friday, out of habit.",own:"You asked the Mail Clerk back in person. He had never left the building.",blow:"The mail goes to the wrong floors now. It's how the floors met.",quiet:"The Mail Clerk's contract still ends on Friday."}}
];
// Which two buttons each part of a story has, the straight way first, and how it ends if that button ends it
const STEPS={start:["straight","short"],warn:["open","carry"],good:["credit","share"],caught:["own","dig"],mend:["fix","force"],blow:["blame","sack"]};
const ENDS={credit:"good",share:"good",own:"own",fix:"own",open:"open",blame:"blow",sack:"blow"};
const taleOf=id=>TALES.find(T=>T.id===id),taleKeys=()=>STEPS[S.beat.b==="start"&&taleOf(S.beat.id).warn?"warn":S.beat.b];
const inR=(s,r)=>s.replaceAll("{R}",REGIONS[r]?.n||"the regions"),between=([a,b])=>a+Math.random()*(b-a);
const taleOn=()=>S.terms>=TALE.from&&S.tut<0;
// Governing alone, before a partner is chosen, or after they've walked out, there is nobody to want the van
const allied=(s=S)=>PARTNERS.some(p=>p.id===s.partner)&&!(s.give?.how==="walked"&&s.give.who===s.partner),taleFits=(T,s=S)=>!T.duo||allied(s);
// The last part's own story can't wait its turn like the others: the game may be two terms from over. taleOwn: that story, while the last part is being played.
// ownNew: it can begin now. Still one new story a term and the queue's limit, and only its first telling. Both only look
const taleOwn=()=>{const T=TALES.find(T=>T.act===FINISHED-1);return T&&S.laws.length===T.act?T:null};
const ownNew=()=>{const T=taleOwn();return !!T&&S.begun<TALE.term&&S.tales.length<TALE.most&&!S.past[T.id]&&S.beat?.id!==T.id&&!S.tales.some(x=>x.id===T.id)&&taleFits(T)};
// It has something for the desk: a reply that's due, or its beginning. deskFirst() asks this, so it only looks
const taleFirst=()=>{const T=taleOwn();return !!T&&taleOn()&&!S.talks&&!choosing()&&(S.tales.some(x=>x.id===T.id&&x.w<=0&&(x.b!=="start"||taleFits(T)))||ownNew())};
function taleNew(){ // a story to start, or nothing. Once every one has been told they come round again, longest ago first
  if(S.begun>=TALE.term||S.tales.length>=TALE.most||!ownNew()&&Math.random()>=TALE.share)return null; // no coin toss for the last part's own story
  const all=TALES.filter(T=>T.act<=S.laws.length&&taleFits(T)),told=Object.keys(S.past),again=all.every(T=>told.includes(T.id));
  let pool=all.filter(T=>(!T.warn||regOn()&&confOn())&&!S.tales.some(x=>x.id===T.id)&&(again||!told.includes(T.id)));
  if(again)pool=pool.sort((a,b)=>told.indexOf(a.id)-told.indexOf(b.id)).slice(0,3);
  const own=pool.find(T=>T.act&&T.act===S.laws.length&&!told.includes(T.id)),T=own||pool[Math.floor(Math.random()*pool.length)];if(!T)return null; // the story that belongs to this part goes first
  S.begun++;return {id:T.id,b:"start",r:T.warn?Math.floor(Math.random()*REGIONS.length):-1};
}
function taleNext(fresh=true,own=false){ // puts a story on the desk if there's one to tell. One that's due comes first. fresh: a new one may start. own: only the last part's own story, which has said it has something
  if(!taleOn()||S.talks||choosing()||own&&!taleFirst())return false;
  if(S.tales.some(x=>x.b==="start"&&!taleFits(taleOf(x.id))))S.tales=S.tales.filter(x=>x.b!=="start"||taleFits(taleOf(x.id))); // an election sent it back before it began, and now there's nobody in it
  const mine=own&&taleOwn().id,due=S.tales.find(x=>x.w<=0&&(!own||x.id===mine)),x=due||fresh&&(!own||ownNew())&&taleNew();if(!x)return false;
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
  },x=real({...PAY[k],...taleOf(S.beat.id).pay?.[k]}),h=k==="open"?bunkerHelp():0;
  if(h){x.a=Math.round(x.a*(1-h));x.m=Math.round(x.m*(1-h));x.note=`staff soften it ${Math.round(h*100)}%`}
  return x;
}
function taleBrief(){
  const {id,b,r,flip}=S.beat,B=taleOf(id)[b],words={open:S.own[10]>0?"Open the bunker":"Share one torch",carry:"Carry on as normal"};
  const o=taleKeys().map(k=>[B[k]||words[k],talePay(k),null,e=>taleMove(k,e)]);
  return {t:inR(B.t,r),p:inR(B.p,r),o:flip?o.reverse():o}; // the order is mixed up, so people read them
}
function taleMove(k,e){ // what your answer leads to: a part that comes later, or an end
  const {id,r}=S.beat,T=taleOf(id),later=(b,w)=>{S.tales=[...S.tales,{id,b,r,w:between(T.soon?TALE.soon:w)}]};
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
  const on=o.brief==="tale"&&!f.talks?part(o.beat):null,B=on&&(o.beat.b!=="start"||taleFits(on,f))?on:null; // after f.partner. One on the desk that hasn't begun, with nobody in it, is left out. One that's waiting is for taleNext, once a partner has been chosen or not
  f.beat=B?{id:B.id,b:o.beat.b,r:at(B,o.beat.r),flip:!!o.beat.flip}:null;if(B)f.brief="tale";
  f.tales=[];for(const x of Array.isArray(o.tales)?o.tales:[]){const T=part(x);if(T&&T!==B&&!f.tales.some(y=>y.id===T.id))f.tales.push({id:T.id,b:x.b,r:at(T,x.r),w:num(x.w,0,0,TALE.wait[1])})}
  f.past={};f.spot={};if(o.past&&typeof o.past==="object")for(const id of Object.keys(o.past)){const T=taleOf(id),end=o.past[id];if(!T||typeof end!=="string"||!has(T.end,end))continue;f.past[id]=end;if(T.warn)f.spot[id]=at(T,o.spot?.[id])} // in the order they ended
}

/* ============ the five parts ============ */
// Each clause starts a new part of the game, with one rule of its own: 2 has bills, 3 has a partner who wants something, 4 has the other leader, 5 has all three. Worked out from the clauses, so there's nothing to save
const part=()=>Math.min(5,S.laws.length+1),inPart=n=>part()===n||part()===5;
const PARTS={
 2:{n:"The bill",p:"You can now take a bill through the House each term. The Backbencher has some thoughts, and has booked the evening."},
 3:{n:"The partner",p:"Bills are resting. Your partners aren't. They've been keeping a list."},
 4:{n:"The other leader",p:"The Other Lot have a new leader. He has strong views, and will have different ones after lunch."},
 5:{n:"The last stretch",p:"One clause to go. Everybody has something to say about it, and they'll all be saying it at once."}};
// S.card is the last part whose card has been read. Older saves get the card for the part they're in
function partCard(){
  if(S.done||S.tut>=0||S.card>=part())return false;
  const P=PARTS[part()];sound("bell");
  show(`<p class="kick">${S.laws.length} of ${FINISHED} clauses written</p><h2 tabindex="-1">Part ${part()}: ${P.n}</h2><p>${P.p}</p><button class="opt" data-x="ok"><b>Back to work</b></button>`,()=>{S.card=part();save();$("dlg").close();paint()},true);
  return true;
}

/* ---- bills ---- */
// Saves refer to bills by id. s: its short name, d: the joke, e: what it does, c and r: what's said in committee and before the vote, h: the headline if it passes
// report, vote: seconds from picking it to the committee, and from there to the vote. advice, own: the chance it passes. lead: what a lead this big adds. won, pulled: marks voters remember
const BILL={report:90,vote:150,advice:.85,own:.55,a:4,lead:20,more:.1,most:.95,won:2,pulled:-1};
const BILLS=[
 {id:"cones",n:"The Road Cones (Sunset) Bill",s:"cones",d:"Every cone must be gone by dark.",e:"Everything processes 25% more",fx:{all:1.25},c:"They support it. They'd like to know where the cones go at night.",r:"The cones have been counted. There are more than last time.",h:"Cones gone by dark. Nation drives home, briefly lost"},
 {id:"sheets",n:"The Fitted Sheets Bill",s:"sheets",d:"Sets out the national way to fold one.",e:"Level 6 and up process 40% more",fx:{hi:1.4},c:"They tried it. Two members are still inside the sheet.",r:"There was a demonstration. It ended in a ball, like everyone's.",h:"Fitted sheet law passes. Nation keeps rolling it into a ball"},
 {id:"lids",n:"The Container Lids Bill",s:"lids",d:"Every lid must have a container.",e:"Levels 1 to 5 process 50% more",fx:{lo:1.5},c:"They were sent 400 lids. They were sent 11 containers.",r:"A member has brought a lid. Nobody has the rest of it.",h:"Every lid now has a container. Drawer closes for first time"},
 {id:"meetings",n:"The Shorter Meetings Bill",s:"meetings",d:"Debated for eleven hours.",e:"Hiring costs 20% less",fx:{cost:.8},c:"They met about it for six days. They'd like it shorter.",r:"Everyone agrees with it. Everyone would like to say so.",h:"Meetings now shorter. Nobody sure what afternoons are for"},
 {id:"names",n:"The Plain Names Bill",s:"names",d:"Everything is now called what people call it.",e:"Announcements lift approval by 4 more",fx:{ann:4},c:"They suggest calling it “the names thing”. Everybody already does.",r:"Officials read out the new names. People could follow it.",h:"Plain names law passes. It's called “the names thing”"},
 {id:"queues",n:"The Queues (Fairness) Bill",s:"queues",d:"You must stand behind the person in front.",e:"Approval slips 30% more slowly",fx:{decay:.7},c:"Submissions were heard one at a time. It went very well.",r:"Members are lining up to vote. Somebody has let a friend in.",h:"Queue law passes. People wait politely for it to begin"},
 {id:"biscuits",n:"The Biscuits (Plain and Chocolate) Bill",s:"biscuits",d:"Passed quickly, before they ran out.",e:"Approval settles 8 points higher",fx:{base:8},c:"They ate the evidence. They'd like more evidence.",r:"Only the plain ones are left. The House has noticed.",h:"Biscuit law passes. Plate returned empty"},
 {id:"kereru",n:"The Kererū Right of Way Bill",s:"kererū",d:"Kererū didn't wait for it.",e:"Kererū visit 40% more often",fx:{bird:1/1.4},c:"A kererū sat in. It had to be helped off the good chair.",r:"One has landed in the chamber. It has right of way.",h:"Kererū given right of way. Kererū had assumed so"}
];
const LOST_BILL=["{B} fails by one vote. Vote was in the café","House rejects {B}, keeps the folder","{B} voted down. Backbencher wasn't finished"],PULLED="{B} pulled. Government says it was only showing people";
// S.bill is null until this term's bill is offered. at: draft (three to pick from, in `of`), first (on its way to the committee), third (on its way to the vote), then law, failed, pulled, none or gone. w: seconds to go
// billTerm: this term can have a bill at all. billOn: and one can be put in front of you now. The walkthrough only stops the second, so replaying it doesn't cost you the goal
const billOf=()=>BILLS.find(b=>b.id===S.bill?.id),billTerm=()=>inPart(2)&&S.ch!=="quo"&&S.terms>=TERM.from,billOn=()=>billTerm()&&S.tut<0;
const billLive=()=>["first","third"].includes(S.bill?.at),billShort=()=>billOf().n.replace(/^The /,"");
const billOdds=()=>Math.min(BILL.most,S.bill.odds+(oppOn()&&lead()>=BILL.lead?BILL.more:0)),pcOdds=x=>Math.round(x*100)+"%";
const billDue=()=>billOn()&&!choosing()&&!S.talks&&S.camp===null&&(!S.bill||S.bill.at==="draft"||billLive()&&S.bill.w<=0);
function billNext(){ // puts the bill on the desk, wherever it's up to
  if(!billDue())return false;
  if(!S.bill){const p=[...BILLS],of=[];while(of.length<3)of.push(p.splice(Math.floor(Math.random()*p.length),1)[0].id);S.bill={id:null,at:"draft",w:0,odds:0,of}}
  return true;
}
function billBrief(){
  const {at}=S.bill,B=billOf();
  if(at==="draft")return {t:"There's a bill to pick",p:"The Backbencher has written three. She'd be happy to read them to you.",o:[["See the bills",{note:"pick one for this term"},null,()=>{}],["No bills this term",{note:"you get another goal instead"},null,()=>billTo("none")]]};
  if(at==="first")return {t:`The ${B.s} bill, in select committee`,p:B.c,o:[["Take their advice",{a:-BILL.a,note:`${pcOdds(BILL.advice)} chance it passes`},null,()=>billTo("third",BILL.vote,BILL.advice)],["Thank them, and ignore it",{a:BILL.a,note:`${pcOdds(BILL.own)} chance it passes`},null,()=>billTo("third",BILL.vote,BILL.own)]]};
  return {t:`The ${B.s} bill, third reading`,p:B.r,o:[[`Call the vote: ${pcOdds(billOdds())}`,{note:`${effect({v:BILL.won})} if it passes${canLose()?", \u22121 confidence if not":""}`},null,billVote],["Pull the bill",{v:BILL.pulled},null,()=>{recall("pulled",BILL.pulled);strip(PULLED.replace("{B}",billShort())+".");billTo("pulled")}]]};
}
const billTo=(at,w=0,odds=0)=>{S.bill={id:S.bill.id,at,w,odds}};
// The bill this term's goal asks for can't pass any more: it's failed, pulled, turned down or lost, or the campaign started before there was one
const billLost=()=>!billTerm()||(S.camp!==null?!S.bill||S.bill.at!=="law":!!S.bill&&S.bill.at!=="draft"&&S.bill.at!=="law"&&!billLive());
function billVote(){
  const n=billShort(),B=billOf();
  if(Math.random()<billOdds()){billTo("law");recall("passed",BILL.won);sound("vote");strip(B.h+".");toast(`${B.n} is law. ${B.e}, until the election.`)}
  else{billTo("failed");const c=trust(-1,"failed");sound("wrong");strip(LOST_BILL[Math.floor(Math.random()*LOST_BILL.length)].replace("{B}",n)+".");toast(`${B.n} failed.${c?" Confidence down 1.":""}`)}
}
function pickBill(){
  if(S.bill?.at!=="draft"||$("dlg").open)return;const at=Date.now();
  show(`<h2 tabindex="-1">Pick a bill</h2><p>It goes to a select committee, then a vote. If it passes, it's law until the next election, and worth ${effect({v:BILL.won})}.${canLose()?" If it fails, you lose 1 confidence.":""}</p><div class="buds">${S.bill.of.map(id=>BILLS.find(b=>b.id===id)).map(b=>`<button class="opt bud" data-x="${b.id}"><b>${b.n}</b><span class="joke">${b.d}</span><span class="gain"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="${ARROW.up}"/></svg><span>${b.e}</span></span></button>`).join("")}</div><button class="opt later" data-x="no"><b>Decide later</b></button>`,x=>{
    if(x==="no")$("dlg").close();else if(Date.now()-at>300){startBill(x);$("dlg").close()}
  });$("dlg").querySelector("h2").focus({preventScroll:true});
}
function startBill(id){
  if(S.bill?.at!=="draft"||!S.bill.of.includes(id))return;
  S.bill={id,at:"first",w:BILL.report,odds:0};if(S.brief==="bill"){S.brief=null;laterBrief()}sound("ribbon");toast(`${billOf().n} goes to a select committee.`);tray();save();paint();
}

/* ---- the partner ---- */
const FAVOUR={after:60,gave:1,bluff:2};
const BUSTER={id:"buster",n:"The Backbencher",wants:[{n:"A longer lunch",d:"Hiring costs 5% more.",fx:{cost:1.05}},{n:"Her speech, on every noticeboard",d:"Everything processes 5% less.",fx:{all:.95}},{n:"A window",d:"Level 6 and up process 5% less.",fx:{hi:.95}}]};
const FAVOUR_NEWS={gave:["{P} thank government, ask what else there is","Backbencher thanks government, at length"],bluff:["{P} say they were never that keen","Backbencher withdraws request, reads out the withdrawal"],walked:["{P} walk out, come back for coats, walk out again","Backbencher moves further back. Back row moves too"]};
// A want's b is a shorter d, for the button. S.give: {who, i, how}. how is ask while it's in the in-tray, then gave, bluff or walked. It's kept apart from S.deal, which has its own terms
const asker=(id=S.give?.who)=>PARTNERS.find(p=>p.id===id)||BUSTER,walked=()=>S.give?.how==="walked"&&S.give.who===S.partner;
const favour=()=>S.give?asker().wants[S.give.i]:null;
// What they could still ask for. A partner who signed for all three has nothing left, so nobody asks this term: asking again would charge for it twice
const suitor=()=>PARTNERS.find(p=>p.id===S.partner)||BUSTER,agreed=(p,i,deal=S.deal)=>p!==BUSTER&&!!deal?.includes(i),unasked=(p=suitor())=>p.wants.map((_,i)=>i).filter(i=>!agreed(p,i)); // with no partner, it's your own backbencher
const favourDue=()=>inPart(3)&&!choosing()&&!S.give&&S.terms>=TERM.from&&S.tut<0&&phase()==="gov"&&S.age>=TERM.first+FAVOUR.after&&unasked().length>0;
function favourNext(){
  if(!favourDue())return false;const p=suitor(),free=unasked(p);
  S.give={who:p.id,i:free[Math.floor(Math.random()*free.length)],how:"ask"};return true;
}
function favourBrief(){
  const p=asker(),W=favour(),own=p===BUSTER,done=how=>{const mark=FAVOUR[how];S.give={...S.give,how};if(mark)recall(how,mark);strip(FAVOUR_NEWS[how][own?1:0].replace("{P}",p.n)+".")};
  return {t:`${p.n} ${own?"wants":"want"} something`,p:`“${W.n}.” ${own?"She has brought notes.":"If they walk, the bonus goes."}`,o:[
    ["Agree",{v:FAVOUR.gave,note:W.b||W.d.replace(/^./,x=>x.toLowerCase()).replace(/\.$/,"")},null,()=>done("gave")],
    [`Call ${own?"her":"their"} bluff`,{note:`50/50: ${effect({v:FAVOUR.bluff})}, or ${own?canLose()?"\u22121 confidence":"nothing":`they walk${canLose()?", \u22121 confidence":""}`}`},null,()=>{
      if(Math.random()<.5){done("bluff");toast(`${own?"She":"They"} folded. ${effect({v:FAVOUR.bluff})}.`);return}
      done("walked");if(!own)S.sulk=null;const took=!own&&S.guest;if(took)seatOut();const c=trust(-1,"walked");sound("wrong");toast(`${own?"She wasn't bluffing.":`${p.n} have walked out${took?", and taken their minister":""}. You lose what they give you until the election.`}${c?" Confidence down 1.":""}`)}]]};
}

/* ---- the other leader ---- */
// What the Other Leader is up to, and which announcement works. works: a topic's id. right, wrong: what that does to an announcement
const HUGH={right:2,wrong:.5};
const LINES=[
 {id:"copy",n:"The Other Leader is copying you",works:"plan",why:"Nobody can copy what nobody understands",h:["Other Leader launches policy. Policy last seen on your desk","Other Leader unveils own ideas, in your handwriting","Other Leader agrees with government, only sooner"]},
 {id:"attack",n:"The Other Leader is attacking you",works:"good",why:"You look above it",h:["Other Leader says government is asleep. Government says it was resting its eyes","Other Leader calls for resignation. Asked whose, says he'll check","Other Leader rules it out, then in, then out for the evening"]},
 {id:"charm",n:"The Other Leader is being charming",works:"swipe",why:"Somebody has to do it",h:["Other Leader helps woman with shopping. Woman was unpacking it","Other Leader remembers everybody's name. Two were right","Other Leader pats dog. Dog now undecided"]}
];
const lineOn=()=>inPart(4)&&oppOn()&&!S.talks,lineNow=()=>lineOn()&&LINES.find(l=>l.id===S.line)||null;
const lineX=T=>{const l=lineNow();return !l?1:l.works===T.id?HUGH.right:HUGH.wrong};
function newLine(){const l=LINES.filter(l=>l.id!==S.line),n=l[Math.floor(Math.random()*l.length)];S.line=n.id;return n.h[Math.floor(Math.random()*n.h.length)]}

/* ---- old stories on the campaign trail ---- */
// In the last part, half the campaign stops are stories of yours that have finished. S.trail is then "tale:" and the story's id
const MEET={
 good:[["Shake hands",{a:4}]],blow:[["Face it",{a:-4,v:1}],["Take the back door",{o:4}]],
 quiet:[["Say nothing",{note:"nothing happens"}],["Tell them",{g:[{a:8},{a:-8}]}]]};MEET.open=MEET.own=MEET.good;
const trailTale=(k=S.trail,past=S.past)=>{const T=typeof k==="string"&&k.startsWith("tale:")?taleOf(k.slice(5)):null;return T&&Object.hasOwn(past,T.id)?T:null};
// Stories met on the trail, the latest last. It isn't saved, and it belongs to one game: S is only replaced when another game is opened, so that's when it starts again. S.met is something else, the visiting ministers
let met=[],metIn=null;
function meetStop(){
  if(part()<5||Math.random()<.5)return null;if(metIn!==S){metIn=S;met=[]}
  const all=Object.keys(S.past).filter(id=>taleOf(id));if(!all.length)return null;
  const n=Math.min(4,all.length-1),late=n?met.filter(id=>all.includes(id)).slice(-n):[]; // always leaves one to meet. slice(-0) would be all of them
  const pool=all.filter(id=>!late.includes(id)),id=pool[Math.floor(Math.random()*pool.length)];met=[...met.filter(x=>x!==id),id];return "tale:"+id;
}
const meetBrief=T=>({t:T.n,p:taleLast(T),o:MEET[S.past[T.id]].map(([t,e])=>[t,e,null,()=>{S.trail=null;recall("tale:"+T.id,e.v||0)}])});
function cleanParts(o,f,num){ // after cleanTales. Anything odd is left out, and is offered again
  f.card=Math.min(5,Math.max(1,Math.floor(f.card)));f.bill=f.give=f.line=null;const at=n=>Math.min(5,f.laws.length+1)===n||f.laws.length>=4,B=o.bill,G=o.give,has=x=>BILLS.some(b=>b.id===x);
  if(at(2)&&B&&typeof B==="object"){
    if(B.at==="draft"&&Array.isArray(B.of)){const of=[...new Set(B.of)].filter(has);if(of.length===3)f.bill={id:null,at:"draft",w:0,odds:0,of}}
    else if(["first","third","law","failed","pulled","gone"].includes(B.at)&&has(B.id))f.bill={id:B.id,at:B.at,w:num(B.w,0,0,BILL.vote),odds:B.at!=="third"?0:B.odds===BILL.advice?BILL.advice:BILL.own};
    else if(B.at==="none"||B.at==="gone"&&B.id==null)f.bill={id:null,at:B.at,w:0,odds:0}; // gone with no id: the campaign started before one of the three was picked
  }
  if(at(3)&&G&&typeof G==="object"&&["ask","gave","bluff","walked"].includes(G.how)&&(G.who===BUSTER.id||G.who===f.partner&&PARTNERS.some(p=>p.id===G.who))&&Number.isInteger(G.i)&&asker(G.who).wants[G.i]&&!(["ask","gave"].includes(G.how)&&agreed(asker(G.who),G.i,f.deal)))f.give={who:G.who,i:G.i,how:G.how}; // one that was signed for already isn't asked for, or charged for, a second time
  if(at(4)&&LINES.some(l=>l.id===o.line))f.line=o.line;
  if(f.camp===null&&!f.talks&&(o.brief==="bill"&&f.bill&&(f.bill.at==="draft"||["first","third"].includes(f.bill.at)&&f.bill.w<=0)||o.brief==="favour"&&f.give?.how==="ask"))f.brief=o.brief;
  else if(f.give?.how==="ask")f.give=null;
  if(o.brief==="trail"&&f.camp>0&&at(5)&&trailTale(o.trail,f.past)){f.trail=o.trail;f.brief="trail"}
}

/* ---- clues ---- */
// Six small ones, in this order, each seen once. S.clue counts them. The second is a question in the House
const CLUES=[
 {t:"The mailroom has a question",p:"The Mail Clerk can't find Paper 1. He says you stamped it very quickly.",when:s=>s.terms>=2,
  o:[["Say you read every word",{a:2}],["Ask what it was",{a:-1}]],news:"Mailroom finds Paper 1 filed under “done”. Paper 1 not in “done”."},
 {ask:true,when:s=>s.terms>=4,skip:"Junior minister asked if Paper 1 was read. Junior minister reads the question again."},
 {t:"A call from the archive",p:"The Archivist says Box 1 is open, and very light. It should have a paper in it.",when:s=>s.laws.length>=1,
  o:[["Ask him to keep looking",{a:1}],["Tell him to close the box",{a:-1}]]},
 {t:"The Backbencher has read the rules",p:"A government's first paper is meant to be read out loud. Yours wasn't.",when:s=>s.laws.length>=2,
  o:[["Promise to find it",{a:2}],["Say it was implied",{a:-2}]]},
 {t:"The Other Leader wants to see Paper 1",p:"He says he would have read it. He also says he would have signed it.",when:s=>s.laws.length>=3,
  o:[["Release it, once it's found",{a:3}],["Release it, mostly in black",{a:-3,f:90}]]},
 {t:"The Archivist has found it",p:"It was on loan, to you. He'll bring it up when you write the last clause.",when:s=>s.laws.length>=4,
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
  },true,{sure:true});
}

/* ---- the last scene ---- */
// S.p1 is 0 until it has been played to the end. After that it also says what you told the archivist, and whether you read the new paper
const P1={seen:1,claim:2,read:4,invite:8}; // invite: finished before this scene was written, so it waits to be asked for
// Once a term, or each time the game opens, until they say yes
let notToday=0;
const inviteDue=()=>S.p1===P1.invite&&S.tut<0&&notToday!==S.terms;
const inviteBrief=()=>({t:"The Archivist has found something",p:"It's Paper 1. It has your stamp on it.",o:[["Ask him up",{note:"opens the last scene"},null,()=>{S.p1=0;setTimeout(()=>{if(!$("dlg").open)carryOn()})}],["Not today",{note:"he'll ask again"},null,()=>{notToday=S.terms}]]});
const COUNT=["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen"];
const termsN=()=>`${fmt(S.terms)} ${S.terms===1?"term":"terms"}`;
const INK=`<svg viewBox="0 0 120 92" aria-hidden="true"><g fill="none" stroke="currentColor"><rect x="3" y="3" width="114" height="86" rx="7" stroke-width="5"/><rect x="10" y="10" width="100" height="72" rx="3" stroke-width="1.6"/></g><path fill="currentColor" transform="translate(39 13) scale(1.32)" d="M4 29h24v-4H4zM7 23h18l-1-6H8zM9 15h14l-2-6H11zM13 7h6l-1-4h-4z"/><text x="60" y="73" text-anchor="middle" font-size="17" font-weight="900" letter-spacing="1.5" fill="currentColor">SIGNED</text></svg>`;
function page(old,marks){ // the constitution, or Paper 1, which is the same thing
  return `<div class="page${old?" old":""}"><b>${old?"Paper 1":"The constitution"}</b><ol>${S.laws.map(id=>`<li>${CLAUSES.find(c=>c.id===id).n}</li>`).join("")}</ol><div class="inks">${marks.map(m=>`<i class="ink ${m}">${INK}</i>`).join("")}</div></div>`;
}
// How the story "friday" ended, by the key it's saved under. It has this line to itself, so pastLines() leaves it out. With no ending saved, there's no line
const RUSH={good:"He's permanent now.",own:"You came down for him once, so he'll wait.",blow:"It has been to every other floor first.",quiet:"His contract ends on Friday."};
const rushLine=()=>{const t=RUSH[S.past.friday];return t?" "+t:""};
function pastLines(){ // up to five endings, the latest first, with something that went well and something that didn't if there are any
  const all=Object.keys(S.past).filter(id=>id!=="friday").reverse().map(taleOf),is=(...k)=>all.find(T=>k.includes(S.past[T.id])),pick=[...new Set([is("good","open"),is("blow","own"),...all].filter(Boolean))].slice(0,5);
  return all.filter(T=>pick.includes(T)).map(taleLast);
}
function ending(){
  let flags=P1.seen;sound("bell");const ask=!S.told.includes("end");
  const scene=(html,cb)=>{show(html,cb,true,{sure:true});$("dlg").scrollTop=0}; // sure: each opens on its heading, and a second click on the way in doesn't answer the next one
  const h=t=>`<h2 tabindex="-1">${t}</h2>`,b=(x,t,d="")=>`<button class="opt" data-x="${x}"><b>${t}</b>${d}</button>`;
  const one=()=>scene(`${h("The constitution is finished")}<p>${COUNT[S.laws.length]} clauses, in ${termsN()}. It needs your stamp, and then it's law.</p>${page(false,[])}${b("go","Stamp it")}`,()=>{
    const d=$("dlg"),btn=d.querySelector(".opt");if(btn._used)return;btn._used=true;btn.setAttribute("aria-disabled",true);sound("stamp");
    d.querySelector(".inks").innerHTML=`<i class="ink land">${INK}</i>`;const was=d.firstChild;setTimeout(()=>{if(d.open&&d.firstChild===was)two()},1100);
  });
  const two=()=>scene(`${h("It's already stamped")}<p>The ink won't take. There's a stamp under yours, and it's the same stamp.</p>${page(false,["under","fades"])}${b("go","Look closer")}`,three);
  const three=()=>scene(`${h("Paper 1")}<p>The Archivist has come up from the basement. He waits until you're sitting down.</p><p style="margin-top:8px">It's the constitution. Your ${COUNT[S.laws.length].toLowerCase()} clauses are all there, in your order. You stamped it on your first day, about a minute after you arrived.</p>${page(true,["under"])}${b("yes","Say you read it")}${b("no","Say you didn't")}`,x=>{
    if(x==="yes")flags|=P1.claim;
    scene(`${h(x==="yes"?"“Then you'll know how it ends,” says the Archivist.":"“Nobody has,” says the Archivist. “You're the first to say so.”")}${b("go","Ask what it means")}`,four);
  });
  const four=()=>{
    const past=pastLines(),fell=S.fell?`The House lost confidence in you ${S.fell===1?"once":S.fell+" times"}. It has asked for it back.`:"",list=[...past,fell].filter(Boolean);
    scene(`${h("It has been law the whole time")}<p>The elections, the ${fmt(S.all)} papers and the biscuits were all, strictly speaking, optional.</p>${list.length?`<h3>What you did with the time</h3><ul class="plain">${list.map(t=>`<li>${t}</li>`).join("")}</ul>`:""}${b("go","See the front page")}`,()=>legacy(six));
  };
  const six=()=>scene(`${h("There's a new paper on your desk")}<p>The Mail Clerk says there's no rush.${rushLine()}</p>${b("read","Read it first")}${b("stamp","Stamp it")}`,x=>{
    if(x==="read")flags|=P1.read;else sound("stamp");
    if(ask)S.told=[...S.told,"end"];const left=CLAUSES.length-S.laws.length;
    scene(`${h(x==="read"?"“This paper confirms that you have read this paper.” You stamp it.":`Filed. See you in ${termsN()}.`)}${ask?`<p>${FORM.end}</p>`:""}${b("stay","Keep governing",left?`There ${left===1?"is 1 clause":`are ${left} clauses`} left to write, challenge terms to try, and always more papers.`:"There are always more papers.")}`,()=>{S.p1=flags;save();$("dlg").close();paint()});
  });
  one();
}
