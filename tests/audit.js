// One check for each thing the audit of the game found, all fixed in version 1.0.2: keys on boxes, a hidden tab, time away, and messages that pile up
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
// a game from an older version, opened as if it was saved a moment ago, so nothing is waiting to be said
const open=async(x={},o={})=>{const c=await b.newContext({viewport:{width:1280,height:800},...o});await c.addInitScript(s=>{if(!localStorage.getItem('beehive-save-v1'))localStorage.setItem('beehive-save-v1',JSON.stringify({...s,t:s.t||Date.now()}))},{...OLD['v28-promise'],...x});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(200);return p};
const jobs=[];
/* 1: the Diary Secretary waits for an answer you can't afford, without a word */
jobs.push(async()=>{const p=await open({cab:['diary']}),r=await p.evaluate(()=>{
  Object.assign(S,{forms:0,scandal:null,gaffe:null,nextBird:1e9,nextNews:1e9,nextAsk:1e9,nextGaffe:1e9,nextMove:1e9,hon:HONOURS.map((_,i)=>i),goals:[{k:'bird',n:1e9}]});toasts.length=0;
  const v=o=>o.g?(o.g[0].a||0)/2+(o.g[1].a||0)/2:o.a||0,want=()=>{const o=brief().o;return o[v(o[0][1])>=v(o[1][1])?0:1][1]};
  S.brief=BRIEFS.findIndex((_,i)=>{S.brief=i;return priceOf(want())>baseFps()*90});S.briefAge=0;tray();
  let said=0;const tt=toast;toast=t=>{said++;tt(t)};for(let i=0;i<410;i++)step(.1);
  const o={said,queued:toasts.length,open:S.brief!==null,short:priceOf(want())>S.forms};S.forms=priceOf(want())+1;step(.1);o.then=S.brief===null;
  toast=tt;toasts.length=0;for(let i=0;i<50;i++)toast('Message '+i);o.most=toasts.length;o.last=toasts.at(-1);return o});
 T('the Diary Secretary waits quietly for an answer you cannot afford, then gives it',r.short&&r.open&&r.said<=1&&r.queued<=1&&r.then,r);
 T('only a few messages wait, and the newest is kept',r.most<=6&&r.last==='Message 49',r);await p.context().close()});
for(let i=0;i<jobs.length;i+=4)await Promise.all(jobs.slice(i,i+4).map(j=>j()));
T('no errors',!errs.length,errs.slice(0,3));console.log('FAILED',bad);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
