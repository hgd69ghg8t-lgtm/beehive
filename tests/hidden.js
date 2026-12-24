// A tab left hidden counts as away after two minutes, the way a closed one does. And sound comes back after the browser has paused it
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
// a game from an older version with nothing waiting to be said, and then: a clock the test can move, a tab it can hide, and a note of what the game did with the time.
// tick(n): the tab's timer goes off n times, a second apart, which is how often a hidden tab's does
const open=async(x={})=>{const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript(s=>{if(!localStorage.getItem('beehive-save-v1'))localStorage.setItem('beehive-save-v1',JSON.stringify({...s,t:Date.now()}))},{...OLD['v28-promise'],card:5,...x});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(200);
 await p.evaluate(()=>{Object.assign(S,{scandal:null,gaffe:null,brief:null,nextBrief:1e9,nextBird:1e9,nextNews:1e9,nextAsk:1e9,nextGaffe:1e9,nextMove:1e9,hon:HONOURS.map((_,i)=>i),goals:[{k:'bird',n:1e9}]});
  let skew=0,held=null;const real=Date.now.bind(Date);Date.now=()=>(held??real())+skew;globalThis.HID=false;
  // the real clock stands still while a check counts seconds, so a slow machine can't add one
  globalThis.still=f=>{held=real();try{return f()}finally{held=null}};
  Object.defineProperty(document,'hidden',{configurable:true,get:()=>HID});
  const st=step,aw=away;globalThis.RAN={step:0,away:[]};step=dt=>{RAN.step+=dt;st(dt)};away=s=>{RAN.away.push(Math.round(s));aw(s)};
  globalThis.tick=n=>{for(let i=0;i<n;i++){skew+=1000;loop()}};globalThis.hide=h=>{HID=h;document.dispatchEvent(new Event('visibilitychange'))};
  globalThis.box=()=>$('dlg').open?$('dlg').querySelector('h2').textContent:null});return p};
const jobs=[];
jobs.push(async()=>{const p=await open(),r=await p.evaluate(()=>still(()=>{const o={};RAN.step=0;hide(true);tick(600);o.ran=Math.round(RAN.step);o.away=[...RAN.away];o.box=box();
  save();o.saved=Math.round((Date.now()-JSON.parse(localStorage.getItem('beehive-save-v1')).t)/1000);o.all=S.all;
  hide(false);tick(1);o.then=[...RAN.away];o.back=box();o.text=$('dlg').textContent;o.more=S.all>o.all;return o}));
 T('a tab hidden for ten minutes works at full speed for two of them, and then its clock stops',r.ran===120&&!r.away.length&&!r.box,r);
 T('a save made meanwhile remembers when the clock stopped, in case the tab is closed before you come back',r.saved>=478&&r.saved<=482,r);
 T('coming back counts the other eight minutes as time away, and says so',r.then.length===1&&Math.abs(r.then[0]-481)<=2&&r.back==='Back from the bach'&&/% speed/.test(r.text)&&r.more,r);await p.context().close()});
jobs.push(async()=>{const p=await open(),r=await p.evaluate(()=>still(()=>{const o={};RAN.step=0;hide(true);tick(60);hide(false);tick(1);o.ran=Math.round(RAN.step);o.away=[...RAN.away];o.box=box();
  RAN.step=0;tick(600);o.seen=Math.round(RAN.step);o.away2=[...RAN.away];o.box2=box();return o}));
 T('a tab hidden for one minute loses nothing, and nothing is said',r.ran===61&&!r.away.length&&!r.box,r);
 T('a tab you can see works at full speed for as long as you like',r.seen===600&&!r.away2.length&&!r.box2,r);await p.context().close()});
/* sound after the browser has paused it, as a phone does for a call or a locked screen */
jobs.push(async()=>{const p=await open();await p.click('#hive');let r=await p.evaluate(async()=>{const o=[ac.state];await ac.suspend();o.push(ac.state);return o});
 await p.click('#hive');await p.waitForTimeout(300);r.push(await p.evaluate(()=>ac.state));T('sound the browser has paused starts again with the next stamp',r.join()==='running,suspended,running',r);
 r=await p.evaluate(async()=>{await ac.suspend();S.vol=0;sound('stamp');await new Promise(r=>setTimeout(r,200));return ac.state});T('and stays quiet if the volume is off',r==='suspended',r);await p.context().close()});
await Promise.all(jobs.map(j=>j()));
T('no errors',!errs.length,errs);await b.close();if(bad){console.log(bad+' FAILED');process.exit(1)}})();
