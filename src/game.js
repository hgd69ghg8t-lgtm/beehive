const KEY="beehive-save-v1",els={},$=id=>els[id]||(els[id]=document.getElementById(id));
const SEAT_CURVE=.25,HOUSE_SEATS=120,FIRST_SEAT=1e6;
const fresh=()=>({v:1,forms:0,term:0,all:0,clicks:0,own:DEPTS.map(()=>0),ups:[],apv:55,seats:0,terms:1,partner:null,pending:false,
  hon:[],briefs:0,birds:0,brief:null,lastBrief:-1,nextBrief:45,nextBird:75,urg:0,urgCd:0,annCd:0,fever:0,t:Date.now(),
  pm:"",cab:[],promise:null,askP:false,kept:0,tb:0,tk:0,tu:0,tlow:100,gwins:0,seen:[],follow:null,day:null,dayT:0,nextDay:150,briefAge:0,num:"words",paper:true,
  laws:[],picks:0,done:false,ch:null,nextCh:null,chDone:[],
  opp:OPP.start,termT:0,nextMove:240,nextAsk:120,askT:0,chCd:0,scandal:null,nextGaffe:420,gaffe:null,exp:{},asked:[],aces:0,weathered:0,slides:0,upsets:0,relaxed:false,
  works:REGIONS.map(()=>0),moods:REGIONS.map(()=>REG.rest),trip:null,trips:0,place:null,debated:false,debates:0,grudges:[],incidents:0,nextNews:200,vol:.7,big:0,contrast:false,sky:true,
  best:-1,goals:[],gdone:0,sweeps:0,hs:0,hr:0,tc:0,ta:0,
  tut:0,gift:false,tips:[]}); // tut: tour step, or -1 when finished
let S=fresh(),bulk=1,tab="hire";

function clean(o){ // only accept well-formed values, so a mangled save can't break the game
  if(!o||typeof o!=="object"||o.v!==1)throw Error("bad save");
  const f=fresh(),num=(x,d,lo=0,hi=1e300)=>typeof x==="number"&&isFinite(x)?Math.min(hi,Math.max(lo,x)):d;
  for(const k in f)if(typeof f[k]==="number")f[k]=num(o[k],f[k],k==="lastBrief"?-1:0);
  f.own=f.own.map((_,i)=>Math.floor(num(o.own?.[i],0,0,2000)));
  f.apv=num(o.apv,55,5,100);f.seats=Math.floor(num(o.seats,0,0,1e9));f.terms=Math.max(1,f.terms);
  const ids=new Set(UPS.map(u=>u.id));
  f.ups=Array.isArray(o.ups)?[...new Set(o.ups)].filter(x=>ids.has(x)):[];
  f.hon=Array.isArray(o.hon)?[...new Set(o.hon)].filter(i=>HONOURS[i]):[];
  f.partner=[...PARTNERS,ALONE].some(p=>p.id===o.partner)?o.partner:null;
  f.opp=num(o.opp,OPP.start,0,100);f.relaxed=!!o.relaxed;f.askT=0;
  f.asked=Array.isArray(o.asked)?o.asked.filter(i=>QUESTIONS[i]).slice(-30):[];
  f.scandal=o.scandal&&SCANDALS[o.scandal.i]?{i:o.scandal.i,at:Math.floor(num(o.scandal.at,0,0,3))}:null;
  f.exp={};for(const m of MINISTERS)if(o.exp&&m.id in o.exp)f.exp[m.id]=Math.floor(num(o.exp[m.id],0,0,5));
  f.gaffe=typeof o.gaffe==="string"&&GAFFES[o.gaffe]&&Array.isArray(o.cab)&&o.cab.includes(o.gaffe)?o.gaffe:null;
  f.brief=o.brief==="scandal"&&f.scandal||o.brief==="gaffe"&&f.gaffe?o.brief:typeof o.brief==="number"&&BRIEFS[o.brief]?o.brief:null;
  const known=(list,v)=>Array.isArray(v)?[...new Set(v)].filter(id=>list.some(x=>x.id===id)):[];
  f.laws=known(CLAUSES,o.laws);f.chDone=known(CHALLENGES,o.chDone);f.done=!!o.done;
  f.picks=Math.min(CLAUSES.length-f.laws.length,Math.floor(num(o.picks,0,0,9)));
  f.ch=known(CHALLENGES,[o.ch])[0]||null;f.nextCh=known(CHALLENGES,[o.nextCh])[0]||null;
  f.cab=Array.isArray(o.cab)?[...new Set(o.cab)].filter(x=>MINISTERS.some(m=>m.id===x)).slice(0,SLOTS.filter(n=>f.seats>=n).length+(f.laws.includes("car")?1:0)):[];
  f.promise=PROMISES.some(x=>x.id===o.promise)?o.promise:null;f.askP=!!o.askP;
  f.seen=Array.isArray(o.seen)?o.seen.filter(i=>BRIEFS[i]).slice(-14):[];f.follow=BRIEFS[o.follow]?o.follow:null;
  f.day=DAYS.some(x=>x.id===o.day)?o.day:null;f.num=o.num==="sci"?"sci":"words";f.paper=o.paper!==false;
  f.best=Math.floor(num(o.best,-1,-1,DEPTS.length-1));
  if(!("best" in o))DEPTS.forEach((D,i)=>{if(f.own[i]||(f.terms>1&&D.c<=f.all/20))f.best=i}); // older saves: work out how far they got
  f.goals=Array.isArray(o.goals)?o.goals.filter(g=>g&&GOALS[g.k]&&(g.i===undefined||DEPTS[g.i])&&g.n>0).slice(0,3).map(g=>({k:g.k,i:g.i,n:Math.floor(g.n),done:!!g.done})):[];
  // saves from before the tour belong to people who already know the game
  f.pm=tidyName(o.pm);
  f.tut="tut" in o?Math.floor(num(o.tut,-1,-1,TOUR.length-1)):-1;f.gift=!!o.gift;
  f.tips=Array.isArray(o.tips)?TIPS.map(t=>t.id).filter(id=>o.tips.includes(id)):TIPS.map(t=>t.id);
  f.pending=!!o.pending;
  f.vol=typeof o.vol==="number"?Math.min(1,f.vol):o.snd===false?0:.7; // older saves only had sound on or off
  f.big=Math.min(2,Math.floor(f.big));f.contrast=!!o.contrast;f.sky=o.sky!==false;f.debated=!!o.debated;
  f.works=f.works.map((_,i)=>Math.floor(num(o.works?.[i],0,0,3)));f.moods=f.moods.map((_,i)=>num(o.moods?.[i],REG.rest,0,100));
  f.grudges=Array.isArray(o.grudges)?o.grudges.filter(g=>typeof g==="string"&&Object.hasOwn(GRUDGES,g)).slice(-3):[];
  f.trip=o.trip&&f.cab.includes(o.trip.m)&&REGIONS[o.trip.i]?{m:o.trip.m,i:+o.trip.i,t:num(o.trip.t,1,0,REG.trip)}:null;
  f.place=o.brief==="place"&&o.place&&REGIONS[o.place.i]&&LOCAL[o.place.k]?{i:+o.place.i,k:+o.place.k}:null;if(f.place)f.brief="place";
  f.v=1;f.t=Math.min(f.t,Date.now());
  return f;
}
const UPS=[];
STAMPS.forEach(u=>UPS.push({...u,d:u.m?"Stamping by hand counts double.":`Each stamp adds ${u.p*100}% of your forms per second.`,show:s=>s.term>=u.c*.3}));
DEPTS.forEach((D,i)=>TIERS.forEach((T,k)=>UPS.push({id:`d${i}_${k}`,dept:i,n:D.u[k],c:D.c*T.x,d:`Level ${LV(i)}, ${D.n.toLowerCase()}: processes double.`,show:s=>s.own[i]>=T.at})));
HOUSE.forEach(u=>UPS.push({...u,show:s=>s.term>=u.c*.3}));
LINKS.forEach(u=>UPS.push({...u,d:`${DEPTS[u.a].n}: each one processes 1% more for every ${DEPTS[u.b].n.toLowerCase()}.`,show:s=>s.own[u.a]>=15&&s.own[u.b]>=15}));
UPS.sort((a,b)=>a.c-b.c);

/* ============ sums ============ */
const partner=()=>[...PARTNERS,ALONE].find(p=>p.id===S.partner)||{};
const law=id=>S.laws.includes(id);
const seatX=n=>1+(law("bolt")?.07:.05)*Math.min(n,HOUSE_SEATS)+.02*Math.max(0,n-HOUSE_SEATS); // overhang seats are worth less
const perm=()=>seatX(S.seats)*(1+.01*S.hon.length)*(1+.1*S.chDone.length);
const apvX=()=>.5+S.apv/100;
// Everything that bends the rules (partner, ministers, reforms, order paper) is a bag of these.
const FX0={
  all:1,click:1,cost:1,decay:1,hi:1,lo:1,bm:1,bird:1,             // multiplied: output, stamps, hiring, approval slip, levels 6+, levels 1-5, basements, time between kererū
  ann:5,fever:20,urgLen:30,urgCd:180,urgA:8,base:38,away:.5,cap:8,rise:0}; // added: points per announcement, seconds, seconds, seconds, points, resting approval, away speed, away hours, approval per second
const TIMES=new Set(["all","click","cost","decay","hi","lo","bm","bird"]);
// Worked out once and reused until a purchase, honour, election, appointment or new day changes it.
const here=id=>S.trip?.m!==id; // a minister visiting a region is no help in the building
const skill=id=>1+.1*(S.exp[id]||0); // ministers get 10% better at the job for each election they serve through, up to 5
function seasoned(id){
  const f=MINISTERS.find(m=>m.id===id).fx,b=skill(id),o={};if(!f)return null;
  for(const k in f)o[k]=TIMES.has(k)?1+(f[k]-1)*b:f[k]*b;return o;
}
let M={};
function mults(){
  let staff=0;for(const n of S.own)staff+=n;
  if(M.s===S&&M.u===S.ups&&M.un===S.ups.length&&M.o===S.own&&M.staff===staff&&M.h===S.hon.length&&M.st===S.seats&&M.p===S.partner&&M.c===S.cab&&M.cn===S.cab.length&&M.day===S.day&&M.e===S.exp&&M.l===S.laws&&M.ch===S.ch&&M.cd===S.chDone&&M.tr===S.trip&&M.rg===regFx()&&M.sn===season)return M;
  const got=new Set(S.ups),pm=perm(),fx={...FX0};let cm=1,cp=0;
  const add=o=>{if(o)for(const k in FX0)if(k in o)TIMES.has(k)?fx[k]*=o[k]:fx[k]+=o[k]};
  add(partner());if(S.ch!=="chairs")S.cab.forEach(id=>here(id)&&add(seasoned(id)));add(regFx().fx);add(season?.fx);CLAUSES.forEach(c=>law(c.id)&&add(c.fx));add(CHALLENGES.find(c=>c.id===S.ch)?.fx);HOUSE.forEach(u=>got.has(u.id)&&add(u.fx));add(DAYS.find(d=>d.id===S.day)?.fx);
  fx.away=Math.min(1,fx.away);
  for(const u of STAMPS)if(got.has(u.id)){if(u.m)cm*=u.m;else cp+=u.p}
  const link=DEPTS.map(()=>1);LINKS.forEach(u=>{if(got.has(u.id))link[u.a]+=.01*S.own[u.b]});
  return M={s:S,u:S.ups,un:S.ups.length,o:S.own,staff,h:S.hon.length,st:S.seats,p:S.partner,c:S.cab,cn:S.cab.length,day:S.day,e:S.exp,l:S.laws,ch:S.ch,cd:S.chDone,tr:S.trip,rg:regFx(),sn:season,fx,cm:cm*pm,cp,left:UPS.filter(u=>!got.has(u.id)),
    each:DEPTS.map((D,i)=>{let m=1;for(let k=0;k<TIERS.length;k++)if(got.has(`d${i}_${k}`))m*=2;
      return D.r*m*link[i]*fx.all*(i>4?fx.hi:fx.lo)*(i>9?fx.bm:1)*pm})};
}
const fx=()=>mults().fx;
const deptEach=i=>mults().each[i]*apvX();
function baseFps(){
  const e=mults().each,x=apvX();let t=0;
  for(let i=0;i<e.length;i++)if(S.own[i])t+=S.own[i]*(e[i]*x);
  return t;
}
const boostX=()=>(S.urg>0?3:1)*(S.fever>0?7:1);
function clickVal(){
  const m=mults();return (m.cm+m.cp*baseFps())*m.fx.click*boostX();
}
const costMemo=[];
function costOf(i,n){
  const own=S.own[i],b=DEPTS[i].c*fx().cost,m=costMemo[i];
  if(m&&m.own===own&&m.n===n&&m.b===b)return m.c;
  let c=0;for(let k=0;k<n;k++)c+=Math.ceil(b*1.15**(own+k));
  costMemo[i]={own,n,b,c};return c;
}
const nextTier=i=>TIERS.find(t=>t.at>S.own[i])?.at;
function buyN(i,how=bulk){
  if(how==="next")return nextTier(i)?nextTier(i)-S.own[i]:10;
  if(how!=="max")return how;
  let n=0,c=0;const b=DEPTS[i].c*fx().cost;
  while(n<500){c+=Math.ceil(b*1.15**(S.own[i]+n));if(c>S.forms)break;n++}
  return Math.max(1,n);
}
const promise=()=>PROMISES.find(x=>x.id===S.promise);
const baseGain=()=>Math.floor((S.term/FIRST_SEAT)**SEAT_CURVE*apvX()+1e-9);
const oppOn=()=>S.terms>1; // the Opposition gets organised after your first election
const lead=()=>Math.round(S.apv)-Math.round(S.opp); // in whole points, as shown
const gainFrom=g=>g>0&&oppOn()?Math.max(1,Math.floor(g*pollX(lead())+1e-9)):g;
const swept=()=>S.goals.length>0&&S.goals.every(g=>g.done);
function seatGain(){
  let g=gainFrom(baseGain());if(g<1)return g;
  if(promise()?.kept(S))g=Math.max(g+1,Math.floor(g*1.2));
  return g+(swept()?1:0);
}
// Head start: half as many staff on each floor as the one below, plus the reforms those staff unlock
function headStart(seats){
  const eff=law("team")?Math.max(10,seats*2):seats;
  const own=DEPTS.map((_,i)=>i<=S.best?Math.min(50,Math.floor(eff*HEAD/2**i)):0); // never a floor you haven't opened yourself
  if(S.ch==="lean")own[5]=0;
  const ups=eff>0?["s0","s1"]:[];
  own.forEach((n,i)=>TIERS.forEach((T,k)=>{if(n>=T.at)ups.push(`d${i}_${k}`)}));
  return {own,ups,hs:own.reduce((a,b)=>a+b,0),hr:ups.length};
}
function setGoals(){
  const side=SIDE_GOALS.filter(g=>!(S.ch==="hands"&&g.k==="stamp")&&!(S.ch==="grump"&&g.k==="loved"));
  const first=(S.own.findIndex((n,i)=>!n&&!(S.ch==="lean"&&i===5))+DEPTS.length+1)%(DEPTS.length+1),again=S.laws.length||S.best>=DEPTS.length-1; // second time around, aim a little past the head start
  let next=Math.min(DEPTS.length-1,again?Math.max(4,first+2):Math.max(S.terms>1?S.best+1:4,first)),crew=Math.max(0,next-3);
  if(S.ch==="lean"){if(next===5)next=6;if(crew===5)crew=4}
  const n=[25,50,75,100].find(n=>n>S.own[crew])||150;
  S.goals=[{k:"open",i:next,n:1},{k:"staff",i:crew,n},{...side[(S.terms-1)%side.length]}];
  if(S.own[next])S.goals[0]={k:"staff",i:next,n:S.own[next]+25}; // every floor is open already
}
function checkGoals(){
  S.goals.forEach(g=>{
    if(g.done||GOALS[g.k].now(S,g)<g.n)return;
    g.done=true;S.gdone++;sound("goal");const pay=Math.max(50,baseFps()*GOAL_PAY);earn(pay);
    if(swept()){S.sweeps++;toast("All three goals met. One extra seat at the next election.")}
    else toast(`Goal met: ${GOALS[g.k].t(g)}. ${fmt(pay)} forms.`);
  });
}
const needFor=g=>(g/apvX())**(1/SEAT_CURVE)*FIRST_SEAT;
const secs=f=>f>0?Math.max(15*f/60,baseFps()*f):baseFps()*f;

const UNITS=["million","billion","trillion","quadrillion","quintillion","sextillion","septillion","octillion"];
const GROUPED=new Intl.NumberFormat("en-NZ");
function fmt(x,short){
  if(x<1e6)return GROUPED.format(Math.floor(x));
  if(S.num==="sci")return x.toExponential(2).replace("+","");
  let e=Math.min(UNITS.length-1,Math.floor(Math.log10(x)/3)-2),v=x/10**(6+3*e);
  if(v>=999.995&&e<UNITS.length-1){e++;v/=1000}
  const u=UNITS[e];
  return (v>=1e6?v.toExponential(2):short?v.toFixed(2).replace(".00",""):v.toFixed(2))+" "+(short?({million:"mil",billion:"bil",trillion:"tril"}[u]||u):u);
}
const wait=t=>t<90?`${Math.ceil(t)} seconds`:t<5400?`${Math.ceil(t/60)} minutes`:`${Math.round(t/3600)} hours`;
const r1=x=>+x.toFixed(1);
const rateFmt=x=>x<100?String(+x.toFixed(1)):fmt(x);
const plus=n=>(n>0?"+":n<0?"\u2212":"")+fmt(Math.abs(n),true);

/* ============ doing things ============ */
function earn(x){S.forms=Math.max(0,S.forms+x);if(x>0){S.term+=x;S.all+=x}}
const opinion=x=>{S.apv=Math.min(S.ch==="grump"?40:100,Math.max(5,S.apv+x))};

let sheets=0,queued=false;
function stamp(e){
  if(S.ch==="hands"){if(!toasts.length&&!toasting)toast("No stamping by hand this term. That's the challenge.");return}
  const v=clickVal();earn(v);S.clicks++;S.tc++;sound("stamp");
  const h=$("hive"),r=$("scene").getBoundingClientRect(),hr=h.getBoundingClientRect(),key=!e.clientX&&!e.clientY;
  h.classList.add("hit");clearTimeout(stamp.t);stamp.t=setTimeout(()=>h.classList.remove("hit"),70);
  if(S.paper&&sheets<24){
    const n=document.createElement("div");n.className="sheet";n.textContent="+"+(v<10?+v.toFixed(1):fmt(v,true));
    n.style.left=(key?hr.left+hr.width/2:e.clientX)-r.left-16+"px";n.style.top=(key?hr.top+hr.height/2:e.clientY)-r.top-26+"px";
    n.style.setProperty("--dx",(Math.random()*120-60)+"px");n.style.setProperty("--r",(Math.random()*50-25)+"deg");
    sheets++;$("scene").append(n);setTimeout(()=>{n.remove();sheets--},950);
  }
  if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}
}
const isOpen=i=>S.ch==="lean"&&i===5?false:i===0||S.own[i]>0||S.own[i-1]>0||(S.ch==="lean"&&i===6&&S.own[4]>0);
function hire(i,how=bulk,quiet){
  if(!isOpen(i))return false;
  const n=buyN(i,how),c=costOf(i,n);if(S.forms<c)return false;
  S.forms-=c;S.own[i]+=n;lights();if(!quiet){sound("buy");paint()}return true;
}
function reform(id){
  const u=UPS.find(u=>u.id===id);if(!u||S.ups.includes(id)||S.forms<u.c||S.ch==="quo")return;
  S.forms-=u.c;S.ups.push(id);sound("buy");toast(`Reform passed: ${u.n}`);paint();
}
function passAll(quiet){ // cheapest first, for as long as the forms last
  let n=0,last="";if(S.ch==="quo")return;
  for(;;){const u=mults().left.find(u=>u.show(S)&&u.c<=S.forms);if(!u)break;S.forms-=u.c;S.ups.push(u.id);last=u.n;n++}
  if(n&&!quiet){sound("buy");toast(n===1?`Reform passed: ${last}`:`${n} reforms passed`)}
  if(n&&!quiet)paint();
}
function appoint(id){
  const on=S.cab.includes(id);
  if(on){S.cab=S.cab.filter(x=>x!==id);forget(id);if(S.gaffe===id){S.gaffe=null;if(S.brief==="gaffe"){S.brief=null;S.nextBrief=60;tray()}}opinion(-5);toast("Minister stood down. Approval down 5 points.")}
  else{if(S.cab.length>=slots())return;S.cab=[...S.cab,id];sound("buy");toast("Appointed: "+MINISTERS.find(m=>m.id===id).n)}
  save();paint();
}
const slots=()=>SLOTS.filter(n=>S.seats>=n).length+(law("car")?1:0);
function announce(){
  if(S.annCd>0)return;
  const c=baseFps()*30;if(S.forms<c)return;
  S.forms-=c;S.annCd=60;S.ta++;opinion(fx().ann);toast(`Announced. Approval up ${r1(fx().ann)} points.`);paint();
}
function urgency(){
  if(S.urgCd>0)return;const f=fx();
  S.urg=f.urgLen;S.urgCd=f.urgCd;S.tu++;if(S.tu%3===0)flash("urgency");opinion(-f.urgA);sound("bell");toast(`The House is in urgency. Triple processing for ${f.urgLen} seconds.`);paint();
}
const wt=id=>MINISTERS.find(m=>m.id===id).n;
const rival=x=>{if(oppOn())S.opp=Math.min(95,Math.max(3,S.opp+x))};
function brief(){ // the briefing on the desk: an ordinary one, the current scandal, or a minister in trouble
  if(S.brief==="scandal"){
    const {i,at}=S.scandal,X=SCANDALS[i],cost=3+2*at;
    return {t:X.n,p:X.s[at],o:[["Front up and end it",{a:-cost},null,()=>{if(at)S.weathered++;S.scandal=null;toast(X.n+" is over.");flash("ended")}],
      ["Ride it out",{note:law("calm")?"40% it blows over":at<3?"40% it blows over, or it grows":"40% it blows over, or it blows up"},null,()=>{
        if(Math.random()<.4){if(at)S.weathered++;S.scandal=null;toast(X.n+" blew over.")}
        else if(law("calm"))toast(X.n+" is going nowhere. Neither are the reporters.");
        else if(at<3){S.scandal={i,at:at+1};rival(3);toast(X.n+" is growing.")}
        else{S.scandal=null;opinion(-15);rival(12);remember("blown");flash("blown");sound("wrong");toast(X.n+" blew up. Approval down 15 points.")}}]]};
  }
  if(S.brief==="gaffe"){
    const id=S.gaffe;
    return {t:"Trouble on breakfast radio",p:`Your ${wt(id)} ${GAFFES[id]}.`,o:[["Back them",{a:-5},null,()=>{}],
      ["Stand them down",{a:4,o:-3,note:"seat empties"},null,()=>{S.cab=S.cab.filter(x=>x!==id);forget(id)}]]};
  }
  if(S.brief==="place"){
    const {i,k}=S.place,L=LOCAL[k],n=REGIONS[i].n;
    return {t:`${n}: ${L.t.replace(/^(A|The) /,x=>x.toLowerCase())}`,p:L.p.replace("{R}",n),o:L.o.map(([t,e])=>[t,{...e,place:n},null,()=>{cheer(i,e.m);if(e.m<0&&S.moods[i]<REG.grumpy){remember("grumpy");flash("grumpy",n)}}])};
  }
  return BRIEFS[S.brief];
}
const remember=g=>{if(oppOn())S.grudges=[...S.grudges.filter(x=>x!==g),g].slice(-3)};
function forget(id){if(!here(id))S.trip=null;remember("sacked");flash("sacked");const e={...S.exp};delete e[id];S.exp=e}
function answer(k){
  if(S.brief===null)return;
  if(typeof S.brief==="string"){
    const [,e,,act]=brief().o[k];if(e.f)earn(secs(e.f));opinion(e.a||0);rival(e.o||0);act();
    if(S.brief==="gaffe")S.gaffe=null;S.brief=S.place=null;S.briefs++;S.tb++;S.nextBrief=60+Math.random()*50;tray();paint();return;
  }
  const [,o,next]=BRIEFS[S.brief].o[k];let e=o;
  // choices that cost you popularity can come back to bite
  if(oppOn()&&!S.scandal&&(o.a||0)<=-4&&Math.random()<.2){S.scandal={i:Math.floor(Math.random()*SCANDALS.length),at:0};sound("scandal");toast(`Someone has noticed: ${SCANDALS[S.scandal.i].n}`)}
  if(o.g){const win=Math.random()<.5;e=o.g[win?0:1];if(win)S.gwins++;toast(`${win?"It paid off":"It did not pay off"}: ${effect(e)}`)}
  earn(secs(e.f||0));opinion(e.a||0);
  S.seen=[...S.seen,S.brief].slice(-14);S.lastBrief=S.brief;S.brief=null;S.briefs++;S.tb++;
  S.follow=next?BRIEFS.findIndex(b=>b.id===next):null;
  S.nextBrief=60+Math.random()*50;tray();paint();
}
/* ---- question time ---- */
let round=null;
function askMe(){
  if(S.askT<=0||$("dlg").open)return;
  S.askT=0;S.nextAsk=180+Math.random()*60;
  const pool=QUESTIONS.map((_,i)=>i).filter(i=>!S.asked.includes(i)),pick=[];
  while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  S.asked=[...S.asked,...pick].slice(-30);round={pick,n:0,right:0,timer:0};sound("bell");askNext();
}
function askNext(){
  const deb=round.deb,Q=(deb?DEBATE:QUESTIONS)[round.pick[round.n]],secs=15;
  show(`<p class="kick">${deb?`Leaders' debate, round ${round.n+1} of 3. ${RIVAL} say:`:`Question ${round.n+1} of 3, from ${RIVAL}${S.pm?` to ${esc(S.pm)}`:""}`}</p><h2>${S.pm?Q.q.replace("the Prime Minister",()=>esc(S.pm)):Q.q}</h2>${S.relaxed?"":`<div class="clock"><i style="animation-duration:${secs}s"></i></div>`}
   ${Object.entries(deb?DEBATE_REPLIES:REPLIES).map(([k,t])=>`<button class="opt" data-x="${k}"><b>${t}</b></button>`).join("")}`,k=>reply(k));
  $("dlg").querySelector(".opt").focus();
  clearTimeout(round.timer);if(!S.relaxed)round.timer=setTimeout(()=>round&&reply(null),secs*1000);
}
function reply(k){
  clearTimeout(round.timer);
  const deb=round.deb,Q=(deb?DEBATE:QUESTIONS)[round.pick[round.n]],ok=k===Q.k,up=deb?3:2,down=deb?2:1,hit=deb?-6:OPP.askRight*(law("wit")?2:1),back=deb?5:OPP.askWrong;
  if(ok){round.right++;opinion(up);rival(hit)}else{opinion(-down);rival(back)}
  round.n++;const last=round.n===3,right=round.right;let prize="";
  if(last&&right===3&&deb)S.debates++;
  if(last&&right===3&&!deb){const f=Math.max(50,baseFps()*300);earn(f);S.aces++;flash("aces");prize=` Three from three earns ${fmt(f)} forms.`}
  sound(ok?"buy":"wrong");
  show(`<p class="kick">${ok?"That worked":k?"That did not land":"Out of time"}</p><h2>${ok?Q.r:k?`They wanted ${{a:"a straight answer",d:"a dodge",j:"a joke",f:"figures",v:"a vision",c:"charm"}[Q.k]}.`:deb?"The moderator moves on without you.":"The Speaker moves on without you."}</h2>
   <p>${last?`You got ${right} of 3. ${RIVAL} are on ${Math.round(S.opp)}%, and you are on ${Math.round(S.apv)}%.${prize}`:ok?`Approval up ${up}, and your rivals slip ${-hit}.`:`Approval down ${down}, and your rivals gain ${back}.`}</p>
   <button class="opt" data-x="next"><b>${last?deb?"Back to the campaign":"Back to work":deb?"Next round":"Next question"}</b></button>`,()=>{if(!last)askNext();else if(deb){round=null;callElection()}else $("dlg").close()});
  $("dlg").querySelector(".opt").focus();
}
function debate(){
  if(S.debated||!oppOn())return;
  S.debated=true;const pool=DEBATE.map((_,i)=>i),pick=[];while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  round={deb:true,pick,n:0,right:0,timer:0};sound("bell");save();askNext();
}
function challenge(){
  const c=baseFps()*60;if(!oppOn()||S.chCd>0||S.forms<c)return;
  S.forms-=c;S.chCd=120;rival(OPP.challenge);sound("bell");toast(`Their sums did not add up. ${RIVAL} down ${-OPP.challenge} points.`);paint();
}
function campaign(dt){ // the Opposition, question time, scandals and ministers in trouble
  if(!oppOn())return;
  S.termT+=dt;
  const push=Math.min(OPP.maxPush,(S.terms-1)*OPP.perTerm+S.termT/60*OPP.perMinute),aim=Math.min(85,Math.max(5,OPP.rest+(55-S.apv)*OPP.pull+Math.max(0,S.apv-OPP.poppyAt)*OPP.poppy+push));
  S.opp+=(aim-S.opp)*(1-Math.exp(-OPP.speed*dt));
  if((S.nextMove-=dt)<=0){
    const [a,b]=OPP.launch,[c,d]=OPP.every;S.nextMove=c+Math.random()*(d-c);
    const old=S.grudges.length&&Math.random()<.6?S.grudges[0]:null;if(old)S.grudges=S.grudges.slice(1); // half the time they have something on you
    const up=Math.round(a+Math.random()*(b-a)+Math.max(0,lead())*OPP.comeback)+(old?3:0);rival(up);
    toast(`${RIVAL} ${old?GRUDGES[old]:LAUNCHES[Math.floor(Math.random()*LAUNCHES.length)]}. Up ${up} points, for now.`);
  }
  if(S.scandal){opinion(-.02*(S.scandal.at+1)*dt)}
  if(S.askT>0){if((S.askT-=dt)<=0){S.askT=0;S.nextAsk=180+Math.random()*60;rival(OPP.skip);remember("skip")}}
  else if(!round&&(S.nextAsk-=dt)<=0){S.askT=45;$("sr").textContent="Question time has begun."}
  if(S.cab.length&&!S.gaffe&&(S.nextGaffe-=dt)<=0){S.nextGaffe=480+Math.random()*300;S.gaffe=S.cab[Math.floor(Math.random()*S.cab.length)]}
}
function releaseBird(){
  if(document.querySelector(".bird"))return;
  const b=document.createElement("button");b.className="bird";b.setAttribute("aria-label","Catch the kererū");
  b.innerHTML=`<svg viewBox="0 0 96 74" aria-hidden="true"><path d="M4 48 30 36 34 48Z" fill="#23514B"/><ellipse cx="48" cy="42" rx="25" ry="16" fill="#2F6F66"/><path d="M34 48c8 14 30 13 37-4-10 5-26 6-37 4Z" fill="#fff"/><circle cx="72" cy="31" r="10" fill="#3D7A5F"/><circle cx="75" cy="29" r="2.6" fill="#C5283D"/><path d="m81 31 9 3-9 3Z" fill="#C5283D"/><path class="wing" d="M34 36C30 14 44 4 54 2c2 14 6 26 4 36Z" fill="#6A4A6E"/><path d="M80 40h15v11H80z" fill="#FBFCF9"/><path d="m80 40 7.5 6 7.5-6" fill="none" stroke="#8C4A33" stroke-width="1.5"/></svg>`;
  b.onclick=()=>{
    b.remove();S.birds++;S.tk++;sound("bird");
    if(Math.random()<.5){S.fever=fx().fever;if(S.birds%5===0)flash("bird");toast(`The kererū is full of fermented berries. Seven times the processing for ${Math.round(S.fever)} seconds.`)}
    else{const g=Math.max(50,baseFps()*300);earn(g);toast(`The kererū dropped a lost mailbag: ${fmt(g)} forms.`)}
    paint();
  };
  $("scene").append(b);setTimeout(()=>b.remove(),15000);
}

function callElection(){
  const g=seatGain();if(g<1)return;
  show(`<h2>Go to the polls?</h2><p>On current numbers you gain <b>${g} ${g===1?"seat":"seats"}</b>, taking you to ${S.seats+g}. Floors, reforms and forms reset. Your cabinet stays.</p>${oppOn()?`<p style="margin-top:8px">${pollText()}</p>`:""}<p style="margin-top:8px">${startText(S.seats+g)}</p>${S.ch?`<p style="margin-top:8px">Your challenge, “${CHALLENGES.find(c=>c.id===S.ch).n}”, needs ${dareNeeds()} seats. ${g>=dareNeeds()?"This would complete it.":"This would end it unfinished."}</p>`:""}${swept()?`<p style="margin-top:8px">Meeting all three goals earned one of those seats.</p>`:""}${promise()?`<p style="margin-top:8px">${promise().kept(S)?`You kept your promise, “${promise().n}”. That is included above.`:`You have not kept your promise, “${promise().n}”. You would start next term on 45% approval, not 55%.`}</p>`:""}
   <button class="opt" data-x="go"><b>Call the election</b>Hoardings go up overnight. Half are vandalised by breakfast.</button>${oppOn()&&!S.debated?`
   <button class="opt" data-x="debate"><b>Debate ${RIVAL} first</b>Three rounds, once a term. A good night moves the polls.</button>`:""}
   <button class="opt" data-x="no"><b>Keep governing</b>Rule out an early election, then refuse to rule it out.</button>`,x=>{
    if(x==="go")runElection();else if(x==="debate")debate();else $("dlg").close();
  });
}
function pollText(){
  const l=Math.round(lead()),x=pollX(lead()),p=Math.round(Math.abs(x-1)*100);
  return `You are on ${Math.round(S.apv)}% and ${RIVAL} are on ${Math.round(S.opp)}%. ${x>1?`A lead this big wins ${p}% more seats.`:x===1?"Your lead is big enough to win your full seats.":l>=0?`The race is close, which costs you ${p}% of your seats. A 20 point lead wins them all.`:`You are behind, which costs you ${p}% of your seats.`}${S.apv>OPP.poppyAt?" Tall poppy syndrome is setting in: above 75% approval, they gain on you.":""}`;
}
function startText(seats){
  const h=headStart(seats),top=h.own.filter(n=>n>0).length;
  return `Your transition team will start you with ${h.hs} staff across ${top} ${top===1?"floor":"floors"}, and ${h.hr} reforms.`;
}
const daresOn=()=>S.seats>=61||S.laws.length>0||S.chDone.length>0;
const dareNeeds=()=>Math.max(5,Math.ceil(S.seats/10));
const clauseNeeds=()=>HOUSE_SEATS+CLAUSE_STEP*S.laws.length; // seats for the next clause
const lawsDue=()=>S.seats<clauseNeeds()?0:Math.min(CLAUSES.length-S.laws.length,1+Math.floor(Math.log2(S.seats/clauseNeeds()))); // double the seats, one more clause
function newTerm(){return {forms:0,term:0,partner:null,urg:0,urgCd:0,annCd:0,fever:0,brief:null,nextBrief:45,nextBird:60,
  promise:null,tb:0,tk:0,tu:0,tc:0,ta:0,tlow:100,follow:null,day:null,dayT:0,nextDay:150,
  opp:OPP.start,termT:0,nextMove:240,nextAsk:120,askT:0,chCd:0,scandal:null,gaffe:null,nextGaffe:420,trip:null,place:null,debated:false}}
function convene(){
  const n=lawsDue();if(n<1)return;
  show(`<h2>Hold a constitutional convention?</h2><p>You will write <b>${n} ${n===1?"clause":"clauses"}</b>. In return you give up all ${fmt(S.seats)} seats, your cabinet and its experience, and everything in the building. You keep your honours, completed challenges, regional projects and every clause.</p>
   <button class="opt" data-x="go"><b>Call the convention</b>Tea and scones are booked. The scones have a subcommittee.</button><button class="opt" data-x="no"><b>Not yet</b>${lawsDue()<CLAUSES.length-S.laws.length?`${fmt(clauseNeeds()*2**n)} seats would be worth ${n+1} clauses.`:"Keep governing for now."}</button>`,x=>{
    if(x==="go")runConvention();else $("dlg").close();
  });
}
function runConvention(){
  const n=lawsDue();if(n<1)return;
  S.ch=S.nextCh=null;Object.assign(S,newTerm(),{own:DEPTS.map(()=>0),ups:[],hs:0,hr:0,apv:55,seats:0,terms:S.terms+1,cab:[],exp:{},picks:n,pending:false,askP:false,goals:[]});
  sound("bell");lights();tray();save();paint();pickLaw();
}
function pickLaw(){
  const left=CLAUSES.filter(c=>!law(c.id));if(!S.picks||!left.length){S.picks=0;$("dlg").close();return}
  show(`<p class="kick">${S.picks} ${S.picks===1?"clause":"clauses"} to write. ${S.laws.length} of ${FINISHED} done.</p><h2>Add a clause</h2>${left.map(c=>`<button class="opt" data-x="${c.id}"><b>${c.n}</b>${c.d}</button>`).join("")}`,id=>{
    if(law(id))return;S.laws=[...S.laws,id];S.picks--;
    if(S.picks){save();pickLaw();$("dlg").scrollTop=0;return}
    const h=headStart(0);S.own=h.own;S.ups=h.ups;S.hs=h.hs;S.hr=h.hr;setGoals();lights();setTab("hire");
    const fin=S.laws.length>=FINISHED&&!S.done;if(fin)S.done=true;save();paint();
    if(fin)ending();else{$("dlg").close();toast(`Clause written: ${CLAUSES.find(c=>c.id===id).n}.`)}
  },true);
}
function ending(){
  sound("bird");
  show(`<h2>The constitution is finished</h2><p>${S.terms} terms, ${S.laws.length} clauses and ${fmt(S.all)} forms later, the country has it all in writing. Nobody has read it yet, but everyone agrees it's a good length.${S.pm?` ${esc(S.pm)} signed it on the first try.`:""}</p><p style="margin-top:8px">That's the end of the story. The building is still yours if you'd like to stay.</p>
   <button class="opt" data-x="leg"><b>See your legacy</b>The front page, ready to save as a picture.</button><button class="opt" data-x="stay"><b>Keep governing</b>There are ${CLAUSES.length-S.laws.length} clauses left to write, and always more forms.</button>`,x=>{if(x==="leg")legacy();else $("dlg").close()});
}
/* ---- legacy page ---- */
const headlines=()=>LEGACY.filter(l=>l[0](S)).slice(0,5).map(l=>l[1](S));
function drawLegacy(){
  const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),F='"Overpass Variable",Overpass,sans-serif';
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},say=(t,x,y,size,wt,col,al="left")=>{g.font=`${wt} ${size}px ${F}`;g.fillStyle=col;g.textAlign=al;g.fillText(t,x,y)};
  const lines=(t,max,size,wt)=>{g.font=`${wt} ${size}px ${F}`;const o=[];let l="";for(const w of t.split(" ")){const n=l?l+" "+w:w;if(g.measureText(n).width>max&&l){o.push(l);l=w}else l=n}o.push(l);return o};
  const sky=g.createLinearGradient(0,0,0,560);sky.addColorStop(0,"#1C4A58");sky.addColorStop(.6,"#4A8088");sky.addColorStop(1,"#E8C79B");g.fillStyle=sky;g.fillRect(0,0,W,560);
  const hill=(p,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,560);p.forEach((y,i)=>g.lineTo(i*W/(p.length-1),y));g.lineTo(W,560);g.fill()};
  hill([430,370,420,350,410,360,425],"#527C78");hill([480,440,475,430,480,445,470],"#2C5B54");
  const HW=[121,126,127,126,124,120,115,109,101,91,79],k=1.28,cx=800,y0=500,h=25*k; // the building, with the furthest floors you reached lit
  for(let i=0;i<10;i++){const y=y0-i*h,a=HW[i]*k,b=HW[i+1]*k;g.fillStyle="#C9C3B4";g.beginPath();g.moveTo(cx-a,y);g.lineTo(cx-b,y-h);g.lineTo(cx+b,y-h);g.lineTo(cx+a,y);g.fill();box(cx-a-3,y-6,2*a+6,6,"#DDD8CB");
    for(let w=0;w<16;w++){const t0=(-84+w*10.5)*Math.PI/180,t1=t0+8*Math.PI/180,m=(a+b)/2;box(cx+m*Math.sin(t0),y-25,m*(Math.sin(t1)-Math.sin(t0)),16,i<=S.best&&(w*7+i*3)%16<13?"#F5BE1E":"#29474B")}}
  g.fillStyle="#8C4A33";g.beginPath();const ty=y0-10*h;g.moveTo(cx-101,ty);g.lineTo(cx-72,ty-24);g.quadraticCurveTo(cx,ty-42,cx+72,ty-24);g.lineTo(cx+101,ty);g.fill();
  box(cx-202,y0,404,14,"#DDD8CB");box(cx-192,y0+14,384,46,"#5E6E69");for(let x=cx-188;x<cx+190;x+=31)box(x,y0+14,9,46,"#C9C3B4");
  if(S.pm){ // shrink the name until it fits beside the building
    let z=78,ls;const fits=()=>{ls=lines(S.pm,530,z,900);return ls.length<=2&&ls.every(l=>g.measureText(l).width<=530)};while(!fits()&&z>24)z-=2;
    say("The legacy of",60,120,34,600,"#FBFCF9");const gap=ls.length>1?z:0,top=ls.length>1?196-(78-z)*.5:228;ls.forEach((t,i)=>say(t,56,top+i*gap,z,900,"#FBFCF9"));
  }else{say("The legacy of a",60,120,34,600,"#FBFCF9");["government","of forms"].forEach((t,i)=>say(t,56,196+i*78,78,900,"#FBFCF9"))}
  say(`${S.terms} ${S.terms===1?"term":"terms"} in office`,60,330,30,700,"#F5BE1E");
  box(0,560,W,H-560,"#FBFCF9");box(0,560,W,14,"#8C4A33");
  let y=640;headlines().forEach((t,i)=>{const sz=i?33:46,ls=lines(t,W-120,sz,i?700:900);ls.forEach(l=>{say(l,60,y,sz,i?700:900,"#10292B");y+=sz*1.16});y+=i?16:22});
  box(0,H-250,W,250,"#1E5A49");
  [["Forms processed",fmt(S.all)],["Clauses written",`${S.laws.length} of ${CLAUSES.length}`],["Honours",`${S.hon.length} of ${HONOURS.length}`],["Promises kept",fmt(S.kept)],["Scandals survived",fmt(S.weathered)],["Kererū caught",fmt(S.birds)]].forEach(([a,b],i)=>{const x=60+(i%3)*330,yy=H-180+Math.floor(i/3)*98;say(b,x,yy,b.length>14?31:38,900,"#FBFCF9");say(a,x,yy+32,23,600,"#CFE3D8")});
  say("Beehive, an idle game of government. A work of satire.",W-40,H-14,18,500,"#CFE3D8","right");
  return c;
}
async function legacy(){
  try{await Promise.all([500,700,900].map(w=>document.fonts.load(w+' 40px "Overpass Variable"',"Aaāū")))}catch{}
  const url=drawLegacy().toDataURL("image/png");
  show(`<h2>Your legacy${S.done?"":" so far"}</h2><img class="legacy" src="${url}" alt="${esc("Front page. "+headlines().join(". "))}"><a class="opt save" href="${url}" download="beehive-legacy.png"><b>Save as a picture</b></a>${TOUCH?'<p style="margin-top:8px">If nothing happens, press and hold the picture to save it.</p>':""}<button class="opt" data-x="x"><b>Close</b></button>`,()=>$("dlg").close());
}
const esc=t=>t.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
function runElection(){
  const g=seatGain(),before=S.seats;if(g<1)return;
  const pr=promise(),kept=pr&&pr.kept(S);if(kept)S.kept++;if(pr&&!kept)remember("promise");
  const how=!oppOn()?"election":lead()>=60?"landslide":lead()<0?"behind":"election";if(how==="landslide")S.slides++;if(how==="behind")S.upsets++;
  const exp={...S.exp};S.cab.forEach(id=>exp[id]=Math.min(5,(exp[id]||0)+1));
  if(S.ch&&g>=dareNeeds()){if(!S.chDone.includes(S.ch))S.chDone=[...S.chDone,S.ch];toast(`Challenge complete: ${CHALLENGES.find(c=>c.id===S.ch).n}. Everything is 10% faster for good.`)}
  S.ch=S.nextCh;S.nextCh=null;
  Object.assign(S,newTerm(),headStart(before+g),{apv:pr&&!kept?45:55,seats:before+g,terms:S.terms+1,pending:true,exp});opinion(0);
  setGoals();
  sound("vote");lights();tray();save();paint();coalition(g,before);flash(how);
}
function coalition(g,before=S.seats){
  const maj=S.seats>=61,first=maj&&before<61;
  const opts=(maj?[ALONE]:[]).concat(PARTNERS);
  show(`<h2>${(first?"You can govern alone":g?`You won ${g} more ${g===1?"seat":"seats"}`:"Form a government")+esc(withComma())}</h2>
   <p>${maj?`You hold ${S.seats} seats, an outright majority. ${first?"Under this voting system that was not supposed to happen. ":""}Partners are now optional.`:`You hold ${S.seats} of 120 seats. You need 61 to govern alone, so choose a partner for this term.`}</p>
   ${opts.map(p=>`<button class="opt" data-x="${p.id}"><b>${p.n}</b>${p.d}</button>`).join("")}`,id=>{
    S.partner=id;S.pending=false;S.askP=true;save();makePromise();
  },true);
}
function makePromise(){
  const pool=PROMISES.filter(p=>!(S.ch==="quo"&&p.id==="build")&&!(S.ch==="grump"&&p.id==="steady")),pick=[0,1,2].map(k=>pool[(S.terms*2+k*(pool.length>5?2:1)+(S.terms>>2))%pool.length]);
  show(`<h2>Make an election promise</h2><p>Keep it and your next election wins 20% more seats, and at least one extra. Break it and you start the term after on 45% approval.</p>
   ${pick.map(p=>`<button class="opt" data-x="${p.id}"><b>${p.n}</b>${p.d}</button>`).join("")}<button class="opt" data-x="none"><b>Promise nothing</b>No bonus and no risk. Refreshing, really.</button>`,id=>{
    S.promise=id==="none"?null:id;S.askP=false;$("dlg").close();setTab("hire");save();paint();
  },true);
}
let must=false;
function show(html,cb,forced=false){
  const d=$("dlg");must=forced;d.innerHTML=html;d.onclick=e=>{const b=e.target.closest("[data-x]");if(b)cb(b.dataset.x)};
  if(!d.open)d.showModal();
}
$("dlg").addEventListener("cancel",e=>{if(must)e.preventDefault()});
$("dlg").addEventListener("close",()=>{if(round){clearTimeout(round.timer);round=null}if(S.picks)pickLaw();else if(S.pending)coalition(0);else if(S.askP)makePromise()});
const toasts=[];let toasting=false;
function toast(t){if(!toasts.includes(t))toasts.push(t);if(!toasting)nextToast()} // messages queue instead of replacing each other
function nextToast(){
  const n=$("toast"),t=toasts.shift();toasting=!!t;
  if(!t){n.classList.remove("show");return}
  n.textContent=t;n.classList.add("show");setTimeout(nextToast,toasts.length?1500:2800);
}

/* ============ drawing ============ */
function drawHive(){
  const HW=[121,126,127,126,124,120,115,109,101,91,79],cx=200,H=25,Y0=338;let s="";
  s+=`<defs><linearGradient id="round"><stop offset="0" stop-color="#10292B" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#10292B" stop-opacity="0"/><stop offset="1" stop-color="#10292B" stop-opacity=".58"/></linearGradient></defs><g class="bld">`;
  s+=`<path d="M200 63V20" stroke="#10292B" stroke-width="3"/><g id="sock"><path d="M200 18 246 23 246 31 200 34Z" fill="#fff"/><path d="M200 18l12 1.300v13.900L200 34ZM224 20.600l11 1.200v10l-11 .8Z" fill="#C5283D"/></g>`;
  s+=`<path d="M121 88 143 69Q200 55 257 69L279 88Z" fill="#8C4A33"/><path d="M143 69Q200 55 257 69L261 73H139Z" fill="#A9654B"/>`;
  let outline=`M${cx-HW[0]} ${Y0}`;
  for(let i=0;i<10;i++){
    const y=Y0-i*H,a=HW[i],b=HW[i+1];
    s+=`<path d="M${cx-a} ${y}L${cx-b} ${y-H}H${cx+b}L${cx+a} ${y}Z" fill="#C9C3B4"/><path d="M${cx-a-3} ${y}h${2*a+6}v-5h-${2*a+6}Z" fill="#DDD8CB"/>`;
    for(let w=0;w<16;w++){
      const t0=(-84+w*10.5)*Math.PI/180,t1=t0+8*Math.PI/180,m=(a+b)/2-1,x0=cx+m*Math.sin(t0),x1=cx+m*Math.sin(t1);
      s+=`<rect class="win" data-f="${i}" data-w="${w}" x="${x0.toFixed(1)}" y="${y-20}" width="${Math.max(1,x1-x0).toFixed(1)}" height="13"/>`;
    }
    outline+=`L${cx-b} ${y-H}`;
  }
  for(let i=10;i>=0;i--)outline+=`L${cx+HW[i]} ${Y0-i*H}`;
  s+=`<path d="${outline}Z" fill="url(#round)"/>`;
  s+=`<path d="M42 337H358V350H42Z" fill="#DDD8CB"/><path d="M50 350H350V388H50Z" fill="#5E6E69"/>`;
  for(let x=54;x<350;x+=24.4)s+=`<path d="M${x} 350h7v38h-7Z" fill="#C9C3B4"/>`;
  s+=`<path id="base" d="M30 388H370V392H30Z" fill="#DDD8CB"/>`;
  for(let i=0;i<4;i++){
    const y=392+i*21;s+=`<g id="b${i}"><path d="M56 ${y}H344V${y+21}H56Z" fill="#7F8A80"/><path d="M56 ${y+17}H344V${y+21}H56Z" fill="#A9AC9D"/>`;
    for(let w=0;w<16;w++)s+=`<rect class="win" data-f="${10+i}" data-w="${w}" x="${64+w*17.2}" y="${y+4}" width="12" height="9"/>`;
    s+="</g>";
  }
  s+="</g>";
  $("hiveSvg").innerHTML=s;
  let h="";const R=["#B9563F","#E3DCCB","#7FA3A1","#D8A93A","#C9C3B4"];
  for(let i=0;i<34;i++){const x=(i*97)%790,y=160+((i*53)%60);h+=`<path d="M${x} ${y}v-7l6-5 6 5v7Z" fill="${R[i%5]}" opacity=".75"/>`}
  $("houses").innerHTML=h;
}
let wins=[],litNow=[];
function lights(){ // only touch floors whose number of lit windows has changed
  if(!wins.length){wins=DEPTS.map(()=>[]);document.querySelectorAll(".win").forEach(w=>wins[w.dataset.f].push([w,(w.dataset.w*7+w.dataset.f*3)%16]))}
  S.own.forEach((n,f)=>{const lit=Math.ceil(16*Math.min(1,n/50));if(litNow[f]===lit)return;litNow[f]=lit;for(const [w,k] of wins[f])w.classList.toggle("on",k<lit)});
  let n=0;for(let i=0;i<4;i++)if(S.own[10+i]>0)n=i+1;if(n!==dug)ground();
}
let dug=-1;
function ground(){ // show dug-out basements, then line the lawn and hills up with the foot of the building
  let n=0;for(let i=0;i<4;i++)if(S.own[10+i]>0)n=i+1;
  if(n!==dug){dug=n;for(let i=0;i<4;i++)$("b"+i).style.display=i<n?"":"none";$("hiveSvg").setAttribute("viewBox",`0 0 400 ${392+n*21}`)}
  const sc=$("scene").getBoundingClientRect(),y=sc.bottom-$("base").getBoundingClientRect().bottom;
  document.querySelector(".lawn").style.height=y+28+"px";document.querySelector(".hills").style.bottom=y+10+"px";
}
function drawChamber(){
  const rows=[16,20,24,28,32],pts=[];
  rows.forEach((n,r)=>{for(let k=0;k<n;k++){const a=Math.PI*(1-k/(n-1)),R=88+r*28;pts.push([a,215+R*Math.cos(a),218-R*Math.sin(a)])}});
  pts.sort((a,b)=>b[0]-a[0]);
  $("chamber").innerHTML=pts.map((p,i)=>`<circle class="seat" data-i="${i}" cx="${p[1].toFixed(1)}" cy="${p[2].toFixed(1)}" r="6"/>`).join("")+
   `<text x="215" y="192" text-anchor="middle" fill="#FBFCF9" font-size="38" font-weight="900" id="chN"></text><text x="215" y="214" text-anchor="middle" fill="#CFE3D8" font-size="15" font-weight="600">61 to govern alone</text>`;
  seatEls=[...document.querySelectorAll(".seat")];
}
const deptEls=[];
function buildLists(){
  DEPTS.forEach((D,i)=>{
    const b=document.createElement("button");b.className="dept";b.title="Shift-click hires 10. Ctrl-click hires as many as you can afford. Hold to keep hiring.";
    hold(b,()=>hire(i),170);b.onclick=e=>{if(!held)hire(i,e.shiftKey?10:e.ctrlKey||e.metaKey?"max":bulk)};
    b.innerHTML=`<span class="lv">${LV(i)}</span><span><span class="nm"></span><span class="rt"></span><span class="ds"></span></span><span class="price"></span>`;
    $("depts").append(b);deptEls.push({b,nm:b.querySelector(".nm"),ds:b.querySelector(".ds"),rt:b.querySelector(".rt"),pr:b.querySelector(".price")});
  });
  HONOURS.forEach(h=>{const d=document.createElement("div");d.className="hon";d.innerHTML=`<b>${h[0]}</b><span>${h[1]}</span>`;$("hons").append(d)});
}
function effect(e){
  if(e.g)return `50/50: ${effect(e.g[0])} or ${effect(e.g[1])}`;
  return [e.f?`${plus(secs(e.f))} forms`:"",e.a?`${e.a>0?"+":"\u2212"}${Math.abs(e.a)} approval`:"",e.o?`rivals ${e.o>0?"+":"\u2212"}${Math.abs(e.o)}`:"",e.m?`${e.place} ${e.m>0?"+":"\u2212"}${Math.abs(e.m)}`:"",e.note||""].filter(Boolean).join(", ");
}
function tray(){
  const t=$("tray");t.classList.toggle("empty",S.brief===null);
  if(S.brief===null){t.innerHTML="<p style='margin:0'>"+(S.scandal?`${SCANDALS[S.scandal.i].n} is in the news, and costing you approval.`:"In-tray empty. The next briefing is being photocopied.")+"</p>";return}
  const B=brief();t.classList.toggle("hot",typeof S.brief==="string"&&S.brief!=="place");
  t.innerHTML=`<h2>${B.t}</h2><p>${B.p}</p><div class="choices">${B.o.map((o,k)=>`<button data-k="${k}">${o[0]}<span></span></button>`).join("")}</div>`;
  trayEls=[...t.querySelectorAll(".choices span")];trayFx();
}
function trayFx(){if(S.brief!==null)trayEls.forEach((s,k)=>txt(s,effect(brief().o[k][1])))}
let upsSig=null,cabSig=null,seatSig=null,seatEls=[],upEls=[],trayEls=[];
const txt=(n,t)=>{if(n.textContent!==t)n.textContent=t};
const css=(n,k,v)=>{if(n["_"+k]!==v){n["_"+k]=v;n.style[k]=v}};
const ANN_BAR=$("announce").querySelector("i"),URG_BAR=$("urgency").querySelector("i");
const html=(n,t)=>{if(n._h!==t){n._h=t;n.innerHTML=t}};
function paint(){
  const fps=baseFps(),x=boostX();
  txt($("count"),fmt(S.forms));txt($("bal"),fmt(S.forms)+" forms");txt($("rate"),!S.all?(TOUCH?"Tap":"Click")+" the Beehive to stamp your first form.":`${rateFmt(fps*x)} per second. ${rateFmt(clickVal())} per stamp.`);
  const bs=[];if(S.fever>0)bs.push(`Kererū fever ×7, ${Math.ceil(S.fever)}s`);if(S.urg>0)bs.push(`Urgency ×3, ${Math.ceil(S.urg)}s`);
  $("boost").hidden=!bs.length;txt($("boost"),bs.join(" and "));
  txt($("apv"),Math.round(S.apv)+"%");txt($("apvx"),`Processing at ${Math.round(apvX()*100)}%`);css($("apvbar"),"transform",`scaleX(${(S.apv/100).toFixed(3)})`);
  css($("sock"),"transform",`rotate(${((65-S.apv)*1.1).toFixed(1)}deg)`);
  const ac=fps*30,F=fx();
  $("announce").disabled=S.annCd>0||S.forms<ac;
  txt($("announceT"),S.annCd>0?`Ready in ${Math.ceil(S.annCd)}s`:ac?`+${r1(F.ann)} approval, costs ${fmt(ac,true)} forms`:`+${r1(F.ann)} approval, free for now`);
  css(ANN_BAR,"transform",`scaleX(${(S.annCd/60).toFixed(3)})`);
  $("urgency").disabled=S.urgCd>0;
  txt($("urgencyT"),S.urgCd>0?`Ready in ${Math.ceil(S.urgCd)}s`:`Triple for ${F.urgLen}s, −${r1(F.urgA)} approval`);
  css(URG_BAR,"transform",`scaleX(${(S.urgCd/F.urgCd).toFixed(3)})`);
  trayFx();
  const day=DAYS.find(d=>d.id===S.day);
  txt($("day"),day?`${day.n}: ${day.d}. ${Math.ceil(S.dayT)}s left.`:oppOn()?`${RIVAL} are on ${Math.round(S.opp)}%. ${lead()>=0?"You lead":"You trail"} by ${Math.abs(Math.round(S.apv)-Math.round(S.opp))}.`:"Nothing special on the order paper.");$("day").classList.toggle("on",!!day);
  const on=oppOn();$("oppMark").hidden=!on;if(on)css($("oppMark"),"left",S.opp.toFixed(1)+"%");
  $("ask").hidden=!on;if(on){$("ask").parentNode.classList.add("three");$("ask").disabled=S.askT<=0;$("ask").classList.toggle("live",S.askT>0);txt($("askT"),S.askT>0?`Starts without you in ${Math.ceil(S.askT)}s`:`Next sitting in ${wait(Math.max(1,S.nextAsk))}`)}else $("ask").parentNode.classList.remove("three");
  const free=slots()-S.cab.length;$("cabN").hidden=free<1;txt($("cabN"),String(free));

  const ready=S.ch==="quo"?[]:mults().left.filter(u=>u.show(S)),can=ready.filter(u=>u.c<=S.forms).length;
  $("upsN").hidden=!can;txt($("upsN"),String(can));
  const rg=regOn();if($("t-reg").hidden===rg){$("t-reg").hidden=!rg;$("t-reg").parentNode.classList.toggle("seven",rg);if(!rg&&tab==="reg")setTab("hire")}
  if(rg){const n=S.works.reduce((a,_,i)=>a+(S.works[i]<3&&workCost(i)<=S.forms),0);$("regN").hidden=!n;txt($("regN"),String(n))}
  const g=seatGain();$("electN").hidden=g<1;txt($("electN"),"+"+g);

  if(tab==="hire"){const n=S.goals.filter(g=>g.done).length;html($("goals"),S.goals.length?`<h2>${n===3?"All three goals met: one extra seat at the next election":`Goals this term: ${n} of 3`}</h2>`+(n===3?"":S.goals.map(g=>{const G=GOALS[g.k],at=Math.min(g.n,G.now(S,g));return `<p class="${g.done?"got":""}"><span>${G.t(g)}</span><b>${g.done?"Done":g.n===1?"Not yet":`${GROUPED.format(at)} of ${GROUPED.format(g.n)}`}</b></p>`}).join(""))+(S.ch?`<p class="dare"><span>Challenge: ${CHALLENGES.find(c=>c.id===S.ch).n}</span><b>Win ${dareNeeds()} seats</b></p>`:"")+(season?`<p class="dare"><span>${season.n}: ${season.d}.</span></p>`:""):"")}
  if(tab==="hire")DEPTS.forEach((D,i)=>{
    const el=deptEls[i],open=isOpen(i),vis=open||(i<2||S.own[i-2]>0);
    el.b.hidden=!vis;if(!vis)return;
    el.b.classList.toggle("locked",!open);
    if(!open){html(el.nm,i>9?"Locked basement":"Vacant floor");if(S.ch==="lean"&&i===5){txt(el.rt,"");txt(el.ds,"No consultants this term. That's the challenge.");html(el.pr,"Closed");el.b.disabled=true;el.b.classList.remove("can");return}txt(el.rt,"");txt(el.ds,`Staff level ${LV(i-1)} to open this one.`);html(el.pr,"Closed");el.b.disabled=true;el.b.classList.remove("can");return}
    const n=buyN(i),c=costOf(i,n),ok=S.forms>=c;
    html(el.nm,D.n+(S.own[i]?` <span>× ${S.own[i]}</span>`:""));
    const mine=deptEach(i)*S.own[i],nt=nextTier(i);txt(el.rt,S.own[i]?`${rateFmt(mine)} per second (${mine/fps<.01?"under 1":Math.round(mine/fps*100)}%)${nt?`, reform at ${nt}`:""}`:"");txt(el.ds,D.d);
    html(el.pr,`${fmt(c,true)}<small>hire ${n}</small>`);el.b.disabled=!ok;el.b.classList.toggle("can",ok);
  });
  if(tab==="ups"){
    const sig=ready.map(u=>u.id).join();
    if((S.ch==="quo"?"quo":sig)!==upsSig){upsSig=S.ch==="quo"?"quo":sig;$("ups").innerHTML=S.ch==="quo"?"<h2>No reforms this term</h2><p>That's the challenge.</p>":ready.length?ready.map(u=>`<button class="up" data-u="${u.id}"><span><b>${u.n}</b>${u.d}</span><span class="price">${fmt(u.c,true)}</span></button>`).join(""):"<h2>No reforms on the table</h2><p>Hire 10 of any role to draft its first reform.</p>";upEls=[...$("ups").querySelectorAll(".up")]}
    upEls.forEach((b,k)=>{const ok=ready[k].c<=S.forms;b.disabled=!ok;b.classList.toggle("can",ok)});
  }
  if(tab==="ups"){$("passAll").disabled=!can;txt($("passAll"),can?`Pass ${can===1?"the 1 reform":`all ${can} reforms`} you can afford`:"No affordable reforms yet");txt($("upsNote"),`${S.ups.length} of ${UPS.length} passed this term.`)}
  if(tab==="cab"){
    const n=slots(),sig=n+"|"+S.cab+"|"+JSON.stringify(S.exp)+"|"+(S.trip?S.trip.m+S.trip.i:"");
    txt($("cabTitle"),n?`Cabinet: ${S.cab.length} of ${n} ${n===1?"seat":"seats"} filled`:"No cabinet yet");
    const nx=SLOTS.find(x=>S.seats<x);txt($("cabText"),(n?"Ministers stay on through elections. They get 10% better with each election they serve through, up to 50%. Standing one down costs 5 approval and their experience.":"Win your first election to appoint a minister.")+(nx&&n?` The next cabinet seat opens at ${nx} seats in the House.`:""));
    if(sig!==cabSig){cabSig=sig;$("cabs").innerHTML=MINISTERS.map(m=>{const on=S.cab.includes(m.id);return `<button class="up${on?" in":S.cab.length<n?" can":""}" data-m="${m.id}" ${!on&&S.cab.length>=n?"disabled":""}><span><b>${m.n}</b>${m.d}${on&&(m.fx||m.id==="auto")&&S.exp[m.id]?` <strong>${S.exp[m.id]*10}% better with experience.</strong>`:""}${here(m.id)?"":` <strong>Away in ${REGIONS[S.trip.i].n}.</strong>`}</span><span class="price">${on?"Stand down":"Appoint"}</span></button>`}).join("")}
  }
  if(tab==="elect"){
    txt($("elTitle"),`Term ${S.terms}`);txt($("chN"),String(S.seats));
    if(seatSig!==S.seats+"+"+g){seatSig=S.seats+"+"+g;seatEls.forEach((c,i)=>{c.classList.toggle("held",i<S.seats);c.classList.toggle("next",i>=S.seats&&i<S.seats+g)})}
    const over=S.seats-HOUSE_SEATS;
    txt($("elText"),(over>0?`Every seat is yours, plus ${over} overhang ${over===1?"seat":"seats"} in the corridor. `:"")+(g?`An election today would win ${g} more ${g===1?"seat":"seats"}.`:"You have not processed enough this term to win a seat."));
    $("callEl").disabled=g<1;txt($("callEl"),g?`Call an election for ${g} more ${g===1?"seat":"seats"}`:"Election not winnable yet");
    let nb=baseGain()+1;const cur=gainFrom(nb-1);while(gainFrom(nb)<=cur)nb++;const need=needFor(nb);
    txt($("elNext"),`The next seat needs ${fmt(need)} forms this term at current approval. You have processed ${fmt(S.term)}${fps>0&&need>S.term&&(need-S.term)/fps<172800?`, so about ${wait((need-S.term)/fps)} to go`:""}.`);
    $("polls").hidden=!oppOn();
    const due=lawsDue();$("conBox").hidden=S.seats<61&&!S.laws.length;
    if(!$("conBox").hidden){
      txt($("conH"),S.done?`The constitution: ${S.laws.length} of ${CLAUSES.length} clauses`:`The constitution: ${S.laws.length} of ${FINISHED} clauses`);
      txt($("conT"),S.laws.length>=CLAUSES.length?"Every clause is written. There is nothing left to add, and no room in the margins.":(due?`Your ${fmt(S.seats)} seats are worth ${due} ${due===1?"clause":"clauses"}. ${due<CLAUSES.length-S.laws.length?`${fmt(clauseNeeds()*2**due)} seats would be worth ${due+1}.`:""}`:`At ${clauseNeeds()} seats you can trade them all for a clause that changes the rules for good. Each clause needs ${CLAUSE_STEP} more seats than the last.`)+(S.done?"":` Write ${FINISHED} to finish it.`));
      $("conB").disabled=!due;txt($("conB"),due?"Hold a constitutional convention":`Needs ${clauseNeeds()} seats`);$("conB").hidden=S.laws.length>=CLAUSES.length;
      html($("conL"),S.laws.map(id=>{const c=CLAUSES.find(c=>c.id===id);return `<div class="hon"><b>${c.n}</b><span>${c.d}</span></div>`}).join(""));
    }
    $("dareBox").hidden=!daresOn();
    if(daresOn()){
      txt($("dareT"),`Take on a restriction for a whole term. Win ${dareNeeds()} or more seats at the end of it, and everything is 10% faster for good. ${S.chDone.length} of ${CHALLENGES.length} complete.`);
      html($("dares"),CHALLENGES.map(c=>{const st=S.ch===c.id?"On now":S.nextCh===c.id?"Next term":S.chDone.includes(c.id)?"Complete":"Choose";return `<button class="up${st==="Choose"?" can":st==="Next term"||st==="On now"?" in":""}" data-c="${c.id}" ${st==="On now"||st==="Complete"?"disabled":""}><span><b>${c.n}</b>${c.d}</span><span class="price">${st}</span></button>`}).join(""));
      $("dareQ").hidden=!S.ch;
    }
    if(oppOn()){
      txt($("pollT"),pollText());css($("pollA"),"transform",`scaleX(${(S.apv/100).toFixed(3)})`);css($("pollB"),"transform",`scaleX(${(S.opp/100).toFixed(3)})`);txt($("pollAn"),Math.round(S.apv)+"%");txt($("pollBn"),Math.round(S.opp)+"%");
      const cc=fps*60;$("chal").disabled=S.chCd>0||S.forms<cc;txt($("chal"),S.chCd>0?`Challenge their costings again in ${Math.ceil(S.chCd)}s`:`Challenge their costings: ${fmt(cc,true)} forms, rivals −${-OPP.challenge}`);
    }
    const pr=promise(),k=pr&&pr.kept(S);
    txt($("elProm"),pr?`${pr.n}. ${pr.d} ${pr.now(S)}. ${k?"Kept so far, worth 20% more seats.":k===false?"Broken.":"Not kept yet."}`:"None this term. You can make one after an election.");
    const p=partner();txt($("elPartner"),p.n?`${p.n}. ${p.d}`:"None. You are running a caretaker government until your next election.");
  }
  if(tab==="reg")paintRegions();
  if(tab==="hon"){txt($("honTitle"),`${S.hon.length} of ${HONOURS.length} honours`);[...$("hons").children].forEach((d,i)=>d.classList.toggle("no",!S.hon.includes(i)))}
  if(tab==="set"){if(document.activeElement!==$("pmSet")&&$("pmSet").value!==S.pm)$("pmSet").value=S.pm;html($("stats"),[["Forms, all time",fmt(S.all)],["Forms, this term",fmt(S.term)],["Stamped by hand",fmt(S.clicks)],["Staff",fmt(S.own.reduce((a,b)=>a+b,0))],["Seats bonus","+"+Math.round((seatX(S.seats)-1)*100)+"%"],["Honours bonus","+"+S.hon.length+"%"],["Hiring cost",Math.round(F.cost*100)+"%"],["Speed while away",Math.round(F.away*100)+"%, up to "+F.cap+" hours"],["Briefings answered",S.briefs],["Kererū caught",S.birds],["Promises kept",S.kept],["Term goals met",S.gdone],["Perfect question times",S.aces],["Clauses written",S.laws.length],["Challenges complete",S.chDone.length],["Regional projects",built()],["Ministerial visits",S.trips],["Breaking news incidents",S.incidents]].map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join(""));txt($("numB"),S.num==="sci"?"Show large numbers as words":"Show large numbers as 1.23e9");txt($("relB"),S.relaxed?"Put question time back on the clock":"Take the clock off question time");txt($("papB"),S.paper?"Turn flying paper off":"Turn flying paper on");txt($("skyB"),S.sky?"Turn weather off":"Turn weather on");txt($("bigB"),["Text size: normal","Text size: large","Text size: largest"][S.big]);txt($("hcB"),S.contrast?"Turn high contrast off":"Turn high contrast on");if(document.activeElement!==$("vol"))$("vol").value=Math.round(S.vol*100);txt($("volN"),S.vol?Math.round(S.vol*100)+"%":"Off")}
}
function setTab(t){
  tab=t;document.querySelectorAll("[data-tab]").forEach(b=>{const on=b.dataset.tab===t;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1;$("p-"+b.dataset.tab).hidden=!on});paint();
}
function setBulk(n){bulk=n;document.querySelectorAll("#bulk button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.n===String(n)));paint()}
let lastNews="",flashT=0;
const lately=[]; // don't repeat recent incidents
function breaking(){ // an incident nobody planned, with a small effect
  const pool=BREAKING.filter(b=>!lately.includes(b)&&(oppOn()||!b.e.o)),b=pool[Math.floor(Math.random()*pool.length)];
  lately.push(b);if(lately.length>18)lately.shift();
  earn(secs(b.e.f||0));opinion(b.e.a||0);rival(b.e.o||0);S.incidents++;
  strip(`${b.t}. ${effect(b.e).replace(/^./,x=>x.toUpperCase())}.`);
}
function flash(k,R=""){const l=FLASH[k];strip(l[Math.floor(Math.random()*l.length)].replace("{R}",R)+".")} // news of something you did
function strip(t){
  if(S.tut>=0||document.hidden)return;
  flashT=Date.now()+13000;$("newsbar").classList.add("breaking");const n=$("news");n.textContent=t;n.style.opacity=1;$("sr").textContent="Breaking news: "+t;
}
function news(){
  if(Date.now()<flashT)return;$("newsbar").classList.remove("breaking");
  const pool=(Math.random()<.5?QUOTES:NEWS).filter(n=>n[0](S)).flatMap((n,i)=>n[1]).filter(x=>x!==lastNews),early=S.all<100?NEWS[0][1].filter(x=>x!==lastNews):pool;
  lastNews=early[Math.floor(Math.random()*early.length)];const n=$("news");n.style.opacity=0;setTimeout(()=>{if(Date.now()<flashT)return;n.textContent=lastNews.replace("{PM}",()=>pmOr("Prime Minister"));n.style.opacity=1},350);
}

let tourAt=null,ready=false,tip=null,tipGap=0;
function endTour(skipped){S.tut=-1;tourAt=null;save();tour();if(skipped)toast("Tour skipped. You can replay it from the Office tab.")}
function nextStep(){if(S.tut<0)return;if(++S.tut>=TOUR.length)endTour();else{save();tour()}}
function closeTip(){if(tip){S.tips.push(tip.id);tip=null;tipGap=Date.now()+8000;save();tour()}}
function startTour(){S.tut=1;tourAt=null;tip=null;replay=true;scrollTo(0,0);tour()}
let replay=false;
function tour(){
  const card=$("coach"),ring=$("ring");
  if($("dlg").open||paused){card.hidden=ring.hidden=true;return}
  let c=null;
  if(S.tut>=0){
    c=TOUR[S.tut];
    if(tourAt!==S.tut){ // arriving at a step
      tourAt=S.tut;if(!S.tut)$("pmNew").value=S.pm;if(c.tab)setTab(c.tab);if(c.enter)c.enter();
      ready=!c.done||replay||c.done(S); // nothing left to do here, so offer a Next button
      paint();
      const el=c.at&&c.at();if(el&&innerWidth<=900)el.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
      $("sr").textContent=(typeof c.t==="function"?c.t():c.t)+". "+(typeof c.p==="function"?c.p():c.p);
    }else if(c.done&&!ready&&c.done(S)){nextStep();return}
  }else{
    replay=false;
    if(tip&&tip.over()){closeTip();return}
    if(!tip&&Date.now()>tipGap){tip=TIPS.find(t=>!S.tips.includes(t.id)&&t.when())||null;if(tip)$("sr").textContent=tip.t+". "+(typeof tip.p==="function"?tip.p():tip.p)}
    c=tip;
  }
  if(!c){card.hidden=ring.hidden=true;return}
  const on=S.tut>=0;card.hidden=false;
  txt($("coT"),typeof c.t==="function"?c.t():c.t);$("coName").hidden=S.tut!==0;txt($("coP"),typeof c.p==="function"?c.p():c.p);
  txt($("coN"),on&&S.tut?`Step ${S.tut} of ${TOUR.length-1}`:"");
  $("coGo").hidden=on&&!ready;txt($("coGo"),on?c.go||"Next":"Got it");
  $("coSkip").hidden=!on||S.tut===TOUR.length-1;txt($("coSkip"),c.skip||"Skip tour");
  placeCoach(c.at&&c.at(),on);
}
function placeCoach(el,dim){
  const card=$("coach"),ring=$("ring"),W=innerWidth,H=innerHeight,w=card.offsetWidth,h=card.offsetHeight,g=16,m=12;
  let b=el&&el.getBoundingClientRect();
  if(b&&(b.bottom<20||b.top>H-20||!b.width))b=null; // scrolled out of sight
  ring.hidden=!b&&!dim;ring.classList.toggle("dim",dim);
  const pad=6,q=b?{l:Math.max(0,b.left-pad),t:Math.max(0,b.top-pad),r:Math.min(W,b.right+pad),b:Math.min(H,b.bottom+pad)}:{l:W/2,t:H/2,r:W/2,b:H/2};
  css(ring,"left",q.l+"px");css(ring,"top",q.t+"px");css(ring,"width",q.r-q.l+"px");css(ring,"height",q.b-q.t+"px");
  const fitX=x=>Math.min(W-w-m,Math.max(m,x)),fitY=y=>Math.min(H-h-m,Math.max(m,y)),cx=(q.l+q.r)/2-w/2,cy=(q.t+q.b)/2-h/2;
  let x,y;
  if(!b){x=(W-w)/2;y=dim&&!el?(H-h)/2:H-h-84}
  else if(q.b+g+h+m<=H){x=fitX(cx);y=q.b+g}
  else if(q.r+g+w+m<=W){x=q.r+g;y=fitY(cy)}
  else if(q.l-g-w-m>=0){x=q.l-g-w;y=fitY(cy)}
  else if(q.t-g-h-m>=0){x=fitX(cx);y=q.t-g-h}
  else{x=fitX(cx);y=(q.t+q.b)/2>H/2?m:H-h-m}
  css(card,"left",Math.round(x)+"px");css(card,"top",Math.round(y)+"px");
}

/* ============ time ============ */
function step(dt){
  const cut=k=>{const u=Math.min(S[k],dt)/dt;S[k]=Math.max(0,S[k]-dt);return u};
  const boost=(1+2*cut("urg"))*(1+6*cut("fever"));
  earn(baseFps()*boost*dt);cut("urgCd");cut("annCd");
  const F=fx();
  S.apv+=(F.base-S.apv)*(1-Math.exp(-.002*F.decay*dt));if(F.rise)opinion(F.rise*dt);
  if(S.tut<0&&(S.nextNews-=dt)<=0){S.nextNews=130+Math.random()*120;breaking()}
  campaign(dt);regionsTick(dt);cut("chCd");
  S.tlow=Math.min(S.tlow,S.apv);
  for(let i=S.best+1;i<DEPTS.length;i++)if(S.own[i]>0)S.best=i;
  if(!S.goals.length)setGoals();checkGoals();
  staffWork(dt);
  if(S.day){if((S.dayT-=dt)<=0){S.day=null;S.nextDay=120+Math.random()*120}}
  else if((S.nextDay-=dt)<=0){S.day=DAYS[Math.floor(Math.random()*DAYS.length)].id;S.dayT=60;$("sr").textContent=DAYS.find(d=>d.id===S.day).n}
  if(S.brief===null&&(S.nextBrief-=dt)<=0){
    let k=S.follow;const held=S.follow;
    if(k===null){const pool=BRIEFS.map((_,i)=>i).filter(i=>!BRIEFS[i].id&&!S.seen.includes(i));k=pool[Math.floor(Math.random()*pool.length)]}
    S.follow=null;S.briefAge=0;
    if(held===null&&regOn()&&!S.gaffe&&!S.scandal&&Math.random()<REG.briefs)k=localBrief();
    if(S.gaffe){S.follow=held;k="gaffe"}else if(S.scandal){S.follow=held;k="scandal"}
    S.brief=k;tray();$("sr").textContent="New briefing: "+brief().t;
  }
  if((S.nextBird-=dt)<=0){S.nextBird=(90+Math.random()*90)*F.bird;if(!document.hidden)releaseBird()}
  HONOURS.forEach((h,i)=>{if(!S.hon.includes(i)&&h[2](S)){S.hon.push(i);toast(`Honour awarded: ${h[0]}`)}});
}
let work=0;
function staffWork(dt){ // ministers who do things for you
  const has=id=>S.cab.includes(id)&&here(id);if(!S.cab.length||S.ch==="chairs")return;
  if(has("auto"))earn(clickVal()*5*skill("auto")*dt);
  if(S.brief!==null){S.briefAge+=dt;if(has("diary")&&S.briefAge>=10){const v=o=>o.g?(o.g[0].a||0)/2+(o.g[1].a||0)/2:o.a||0,o=brief().o;answer(typeof S.brief==="string"||v(o[0][1])>=v(o[1][1])?0:1)}}
  if((work+=dt)<1)return;work=0;
  if(has("deleg"))passAll(true);
  if(has("chief"))for(let k=0;k<5;k++){
    let best=-1,v=S.forms/10;for(let i=0;i<DEPTS.length;i++)if(isOpen(i)){const c=costOf(i,1);if(c<=v&&(best<0||c/deptEach(i)<costOf(best,1)/deptEach(best)))best=i}
    if(best<0||!hire(best,1,true))break;
  }
}
function away(sec){ // reduced speed and limited hours, both improvable
  S.day=null;S.dayT=0;S.nextDay=Math.max(S.nextDay,60);S.askT=0;S.nextAsk=Math.max(S.nextAsk,45);S.chCd=Math.max(0,S.chCd-sec);S.nextNews=Math.max(S.nextNews,40);
  regionsTick(sec);
  const F=fx(),t=Math.min(sec,F.cap*3600),g=baseFps()*t*F.away;
  S.urg=S.fever=0;S.urgCd=Math.max(0,S.urgCd-sec);S.annCd=Math.max(0,S.annCd-sec);
  if(g<1)return;earn(g);
  if($("dlg").open||S.pending||S.picks)return;
  show(`<h2>Back from the bach</h2><p>While you were away the public service kept going at ${Math.round(F.away*100)}% speed and processed <b>${fmt(g)}</b> forms.</p><button class="opt" data-x="ok"><b>Back to work</b></button>`,()=>$("dlg").close());
}
let canSave=true,paused=false;
// Only one tab may play at a time, otherwise two tabs would overwrite each other's save.
const ME=Math.random().toString(36).slice(2),TAB=KEY+"-tab";
function mine(){
  let o=ME;try{o=localStorage.getItem(TAB)||ME}catch{}
  if(o!==ME&&!paused){paused=true;S.pending=S.askP=false;S.picks=0;show('<h2>Playing in another tab</h2><p>This tab is paused so the two do not overwrite each other. Your progress is safe.</p><button class="opt" data-x="r"><b>Play here instead</b></button>',()=>location.reload(),true)}
  return !paused;
}
function save(){
  if(!mine())return;S.t=Date.now();
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch{if(canSave){canSave=false;toast("This browser is blocking saves. Save to a file from the Office tab.")}}
}
let last=Date.now();
function loop(){
  if(paused)return;
  const now=Date.now(),dt=Math.max(0,(now-last)/1000);last=now;
  if(dt>120)away(dt);else if(dt>0)step(dt);
  if(!document.hidden){weather(dt);paint();tour()}
}

/* ============ wiring ============ */
let held=false,holdT,holdI; // press and hold repeats; the click that ends a hold is ignored
function hold(el,fn,ms){el.addEventListener("pointerdown",e=>{
  if(e.button)return;held=false;clearTimeout(holdT);clearInterval(holdI);
  holdT=setTimeout(()=>{held=true;holdI=setInterval(()=>fn(e),ms)},400);
})}
for(const ev of ["pointerup","pointercancel","blur"])addEventListener(ev,()=>{clearTimeout(holdT);clearInterval(holdI)});
hold($("hive"),stamp,180);
$("hive").addEventListener("click",e=>{if(!held||!e.detail)stamp(e)});
// after a mouse click, let go of the button so Space goes back to stamping
document.addEventListener("click",e=>{if(e.detail&&!$("dlg").open)e.target.closest("button")?.blur()});
const KEYS=[["Space","Stamp a form (or hold the mouse down)"],["1 to 9, 0","Hire on levels 1 to 10"],["Shift + 1 to 4","Hire in basements B1 to B4"],["M","Change how many you hire at once"],["R","Pass every reform you can afford"],["A","Announce something"],["U","Go into urgency"],["Z and X","Answer a briefing, left or right"],["K","Catch the kererū"],["T","Take question time"],["G","Go to the regions"],["C","Challenge your rivals' costings"],["Q and E","Previous and next tab"],["?","Show this list"]];
const keyList=()=>`<dl class="keys">${KEYS.map(k=>`<dt>${k[0]}</dt><dd>${k[1]}</dd>`).join("")}</dl>`;
const help=()=>show(`<h2>Keyboard shortcuts</h2>${keyList()}<button class="opt" data-x="ok"><b>Close</b></button>`,()=>$("dlg").close());
document.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$("dlg").open||e.target.matches("textarea,input"))return;
  if(e.key===" "){if(e.target.closest("button"))return;e.preventDefault();if(!e.repeat)stamp(e);return}
  const d=/^Digit(\d)$/.exec(e.code);
  if(d){const n=+d[1];if(e.shiftKey){if(n>=1&&n<=4)hire(9+n)}else hire(n?n-1:9);return}
  if(e.repeat)return;
  if(!$("coach").hidden){
    if(e.key==="Escape"){S.tut>=0?endTour(true):closeTip();return}
    if(e.key==="Enter"&&!$("coGo").hidden&&!e.target.closest("button")){$("coGo").click();return}
  }
  const go=k=>{const i=tabs.findIndex(b=>b.dataset.tab===tab);for(let n=1;n<tabs.length;n++){const b=tabs[(i+k*n+tabs.length*n)%tabs.length];if(!b.hidden){setTab(b.dataset.tab);break}}};
  const f={m:()=>{const b=[...document.querySelectorAll("#bulk button")],i=b.findIndex(x=>x.dataset.n===String(bulk));b[(i+1)%b.length].click()},
    r:()=>passAll(),a:announce,u:urgency,z:()=>answer(0),x:()=>answer(1),k:()=>document.querySelector(".bird")?.click(),t:askMe,c:challenge,g:()=>regOn()&&setTab("reg"),q:()=>go(-1),e:()=>go(1),"?":help}[e.key.toLowerCase()];
  if(f)f();
});
$("hive").addEventListener("keydown",e=>{if(e.repeat&&(e.key==="Enter"||e.key===" "))e.preventDefault()});
$("announce").onclick=announce;$("urgency").onclick=urgency;$("callEl").onclick=callElection;
$("tray").onclick=e=>{const b=e.target.closest("[data-k]");if(b)answer(+b.dataset.k)};
$("ups").onclick=e=>{const b=e.target.closest("[data-u]");if(b)reform(b.dataset.u)};
$("bulk").onclick=e=>{const b=e.target.closest("button");if(b)setBulk(+b.dataset.n||b.dataset.n)};
const tabs=[...document.querySelectorAll("[data-tab]")];
tabs.forEach((b,i)=>{b.onclick=()=>{setTab(b.dataset.tab);const y=document.querySelector(".lobby").offsetTop;if(innerWidth<=900&&scrollY>y)scrollTo(0,y)}; // on phones, start each tab from its top
  b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){let j=i;do j=(j+d+tabs.length)%tabs.length;while(tabs[j].hidden);const n=tabs[j];setTab(n.dataset.tab);n.focus()}}});
$("passAll").onclick=()=>passAll();$("cabs").onclick=e=>{const b=e.target.closest("[data-m]");if(b)appoint(b.dataset.m)};
$("numB").onclick=()=>{S.num=S.num==="sci"?"words":"sci";paint()};$("conB").onclick=convene;$("legB").onclick=legacy;$("dares").onclick=e=>{const b=e.target.closest("[data-c]");if(b){S.nextCh=S.nextCh===b.dataset.c?null:b.dataset.c;save();paint()}};$("dareQ").onclick=()=>{S.ch=null;toast("Challenge dropped. No harm done.");save();paint()};$("relB").onclick=()=>{S.relaxed=!S.relaxed;paint()};$("ask").onclick=askMe;$("chal").onclick=challenge;$("papB").onclick=()=>{S.paper=!S.paper;paint()};$("keyB").onclick=help;$("tourB").onclick=startTour;
const rename=e=>{S.pm=tidyName(e.target.value);save()};
$("pmNew").oninput=$("pmSet").oninput=rename;
$("pmNew").onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();e.target.blur();nextStep()}};
$("pmSet").onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)e.target.blur()};
$("pmSet").onchange=()=>toast(S.pm?`The letterhead now says ${S.pm}.`:"The letterhead now just says Prime Minister.");
$("coGo").onclick=()=>S.tut>=0?nextStep():closeTip();$("coSkip").onclick=()=>endTour(true);
for(const ev of ["resize","scroll"])addEventListener(ev,()=>{if(!$("coach").hidden)tour()},{passive:true});
const groundWatch=new ResizeObserver(ground);groundWatch.observe($("scene"));groundWatch.observe($("hive")); // the buttons below can change height too
$("vol").oninput=e=>{S.vol=e.target.value/100;paint()};$("vol").onchange=()=>{sound("ribbon");save()};
$("skyB").onclick=()=>{S.sky=!S.sky;weather();paint()};
function looks(){const c=document.documentElement.classList;c.toggle("big1",S.big===1);c.toggle("big2",S.big===2);c.toggle("hc",S.contrast)}
$("bigB").onclick=()=>{S.big=(S.big+1)%3;looks();save();paint()};$("hcB").onclick=()=>{S.contrast=!S.contrast;looks();save();paint()};
$("exp").onclick=()=>{
  save();const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"})),a=document.createElement("a"),d=new Date(),two=n=>String(n).padStart(2,"0");
  a.href=u;a.download=`beehive-save-${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);toast("Saved to a file. Check your downloads.");
};
const readSave=t=>{t=t.replace(/^\uFEFF/,"").trim();return clean(JSON.parse(t[0]==="{"?t:atob(t)))}; // older versions gave out codes; one pasted into a text file still opens
function useSave(game){
  S=game;looks();tourAt=tip=null;replay=false;last=Date.now();toasts.length=0;lights();tray();save();paint();toast("Saved game opened.");
  if(S.picks)pickLaw();else if(S.pending)coalition(0);else if(S.askP)makePromise();
}
$("imp").onclick=()=>$("file").click();
$("file").onchange=async e=>{
  const f=e.target.files[0];if(!f)return;let game;
  try{if(f.size>1e6)throw Error("too big");game=readSave(await f.text())}catch{toast("That file isn't a Beehive save. Your game hasn't changed.");return}finally{e.target.value=""}
  if($("dlg").open||paused)return;
  if(!S.all&&S.terms===1){useSave(game);return} // nothing to lose
  const sum=g=>`term ${fmt(g.terms)}, ${fmt(g.seats)} ${g.seats===1?"seat":"seats"}, ${fmt(g.all)} forms processed`;
  show(`<h2>Open this saved game?</h2><p>It replaces the game in this browser.</p><p style="margin-top:8px"><b>In the file:</b> ${game.pm?esc(game.pm)+", ":""}${sum(game)}<br><b>In this browser:</b> ${S.pm?esc(S.pm)+", ":""}${sum(S)}</p>
   <button class="opt" data-x="y"><b>Open the saved game</b></button><button class="opt" data-x="n"><b>Keep playing this one</b></button>`,x=>{$("dlg").close();if(x==="y")useSave(game)});
};
$("wipe").onclick=()=>show(`<h2>Start over?</h2><p>This erases your seats, honours and forms in this browser. It can't be undone.</p><button class="opt" data-x="y"><b>Erase and start over</b></button><button class="opt" data-x="n"><b>Keep my game</b></button>`,x=>{
  $("dlg").close();if(x==="y"){const {vol,big,contrast,sky,relaxed,paper,num}=S;S=Object.assign(fresh(),{vol,big,contrast,sky,relaxed,paper,num});toasts.length=0;tourAt=tip=null;replay=false;lights();tray();setTab("hire");save();toast("New government sworn in.")}});
addEventListener("pagehide",save);document.addEventListener("visibilitychange",()=>{if(document.hidden)save();else mine()});

try{localStorage.setItem(TAB,ME)}catch{}
drawHive();drawChamber();buildLists();drawMap();drawWeather();
let gone=0;
try{const raw=localStorage.getItem(KEY);if(raw){S=clean(JSON.parse(raw));gone=(Date.now()-S.t)/1000}}catch{
  S=fresh();try{const bad=localStorage.getItem(KEY);if(bad)localStorage.setItem(KEY+"-unreadable",bad)}catch{} // keep a copy rather than overwrite it
}
looks();weather();setInterval(()=>{season=seasonOn(new Date())},600000);
lights();tray();setBulk(1);setTab("hire");news();
if(gone>60)away(gone);
if(S.picks)pickLaw();else if(S.pending)coalition(0);else if(S.askP)makePromise();
setInterval(loop,100);setInterval(save,10000);setInterval(news,11000);
