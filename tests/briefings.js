// A briefing's answers on every phone size, both ways up, at every text size, with papers to spare and with none: on screen and pressable without scrolling anything.
// A phone with no room for a whole briefing shows one line with Open, and then the answers are in its box. They used to be below the edge of a small phone: upright under the two buttons, sideways off the foot of the Beehive's page
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const PH={viewport:{width:390,height:844},isMobile:true,hasTouch:true},open=async(o={})=>{const c=await b.newContext({...PH,...o});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(300);return p};
const load=(p,x={})=>p.evaluate(x=>{S=fresh();Object.assign(S,{tut:-1,guide:1,bar:true,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:8,seats:88,laws:['team','calm'],partner:'alone',term:4e11,forms:123.45e9,all:1e13,apv:71,budget:'roads',cab:['stat','pop','news','bird','auto'],age:240,nextBird:1e9,nextGaffe:1e9,nextAsk:1e9,nextBrief:1e9,nextNews:1e9},x);tip=null;looks();lights();tray();toasts.length=0;fitSig='';setTab(phone?'home':'hire');paint();tour()},x);
const UPRIGHT=[[320,568],[360,640],[375,667],[390,664],[390,763],[390,844],[402,874],[430,932]],answers=async([w,h])=>{const p=await open({viewport:{width:w,height:h}});await load(p,{brief:8});
 const bad=await p.evaluate(async()=>{const o=[],box=e=>e.getBoundingClientRect(),shut=async()=>{for(let i=0;i<6&&$('dlg').open;i++)await new Promise(r=>{$('dlg').addEventListener('close',()=>setTimeout(r),{once:true});$('dlg').close()})}, // and whatever was waiting behind it
  whole=e=>{const r=box(e);if(r.height<1||r.top<-1||r.left<-1||r.bottom>innerHeight+1||r.right>innerWidth+1)return false;
   for(let q=e.parentElement;q;q=q.parentElement)if(/auto|hidden|clip|scroll/.test(getComputedStyle(q).overflowY)){const c=box(q);if(r.top<c.top-1||r.bottom>c.bottom+1)return false}
   return [.2,.8].every(y=>{const at=document.elementFromPoint(r.left+r.width/2,r.top+r.height*y);return !!at&&e.contains(at)})};
  S.card=part();/* this part's card has been read, so shutting a box doesn't bring it up */await shut();const rich=S.forms;
  for(const big of [0,1,2])for(const forms of [rich,5]){S.big=big;S.forms=forms;looks();for(const k of [...BRIEFS.keys(),'ask','scandal','gaffe']){if(k==='ask')S.askT=30;if(k==='scandal')S.scandal={i:0,at:0};if(k==='gaffe')S.gaffe='stat';S.brief=k;tray();paint();ground();
   const n=brief().o.length,at=`text ${big}, ${forms===rich?'with':'without'} papers, ${brief().t}: `,t=$('tray'),open=t.querySelector('.slip');
   if(!open){const a=[...t.querySelectorAll('[data-k]')];if(a.length!==n||!a.every(whole))o.push(at+'in the in-tray');continue}
   if(!whole(open)||box(open).height<43.5){o.push(at+'Open');continue}
   open.click();const d=$('dlg'),a=[...d.querySelectorAll('.opt')];if(!d.open||a.length!==n+1||!a.every(e=>whole(e)&&box(e).height>=43.5)||d.scrollHeight>d.clientHeight+1)o.push(at+'in its box');await shut()}}
  return o});
 T(`${w} by ${h}: every briefing's answers are on screen without scrolling, at every text size, with papers and without`,!bad.length,[bad.length,...bad.slice(0,5)]);await p.context().close()};
await Promise.all(UPRIGHT.map(answers));await Promise.all(UPRIGHT.map(([w,h])=>answers([h,w])));
console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
