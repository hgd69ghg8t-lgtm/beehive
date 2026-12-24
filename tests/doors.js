// The Minister for Automatic Doors stamps five papers a second, and each counts up to five times over
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript(s=>{if(!localStorage.getItem('beehive-save-v1'))localStorage.setItem('beehive-save-v1',JSON.stringify({...s,t:Date.now()}))},{...OLD['v28-promise'],card:5});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(200);
const r=await p.evaluate(()=>{
  Object.assign(S,{scandal:null,gaffe:null,brief:null,nextBrief:1e9,nextBird:1e9,nextNews:1e9,nextAsk:1e9,nextGaffe:1e9,nextMove:1e9,trip:[],exp:{},ch:null,urg:0,fever:0});
  // what the minister makes in a second, measured where it's paid out, against what your own stamp is worth
  const second=()=>{let got=0;const e=earn;earn=x=>{got+=x};staffWork(1);earn=e;return got},auto=MINISTERS.find(m=>m.id==='auto');
  const look=(cab,partner,budget,laws,exp={})=>{Object.assign(S,{cab,partner,deal:null,budget,laws,exp});const made=second();return {x:fx().click,stamps:made/clickVal(),floors:made/baseFps(),card:ministerGives(auto),says:'+'+rateFmt(made,true)+' a second'}};
  return {plain:look(['auto'],'handshake',null,[]),stat:look(['auto','stat'],'handshake',null,[]),build:look(['auto','stat'],'farm','diy',['stamp']),old:look(['auto','stat'],'farm','diy',['stamp'],{auto:5}),d:auto.d}});
const near=(a,b)=>Math.abs(a-b)<1e-6*Math.max(1,b);
T('by themselves the minister stamps five times a second, each worth one of yours',r.plain.x===1&&near(r.plain.stamps,5),r.plain);
T('with the Minister of Stationery each still counts five times over, as yours do',r.stat.x===5&&near(r.stat.stamps,5),r.stat);
T('Farmers, Stationery, the DIY Budget and the stamp clause together count five times over for the minister, not 225',r.build.x===225&&near(r.build.stamps,5*5/225),r.build);
T('and five elections of experience add half again, as for any minister',near(r.old.stamps,r.build.stamps*1.5),r.old);
T('the cabinet card promises what the minister will make',[r.plain,r.stat,r.build].every(o=>o.card===o.says),[r.plain,r.stat,r.build].map(o=>[o.card,o.says]));
T('and the card says there is a limit',/up to five times over/.test(r.d),r.d);
T('no errors',!errs.length,errs);await b.close();if(bad){console.log(bad+' FAILED');process.exit(1)}})();
