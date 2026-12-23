// Head starts, goals and promises, using a save from an old version
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),c=await b.newContext(),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
const code=btoa(JSON.stringify(OLD.v5));
await p.goto(GAME);const r=await p.evaluate(code=>{const r={};releaseBird=()=>{};
S=clean(JSON.parse(atob(code)));step(.1);r.old=[S.seats,S.own.slice(0,4),S.best,S.goals.map(g=>GOALS[g.k].t(g))];
const flat=g=>g.map(x=>[x.k,x.i,x.n,!!x.done]).join();r.reload=flat(clean(JSON.parse(JSON.stringify(S))).goals)===flat(S.goals);
r.hs0=headStart(0);S.best=3;r.hs4=headStart(4);S.best=13;r.hs500=headStart(500).own;
Object.assign(S,{term:1e9,apv:50,promise:null,brief:null});const g0=seatGain();S.gsets=1;r.sweep=[g0,seatGain()];
S.gsets=0;S.goals=[{k:'stamp',n:2},{k:'bird',n:999}];S.tc=0;const f=S.forms;stamp({});stamp({});checkGoals();checkGoals();r.goalPaysOnce=[S.goals[0].done,S.gdone,S.forms-f>=50];
Object.assign(S,{promise:'jobs',hs:180,own:[190,0,0,0,0,0,0,0,0,0,0,0,0,0]});r.headStartNotCounted=[hired(S),promise().kept(S)];
r.badSave=clean({v:1,goals:[{k:'x'},{k:'open',i:99,n:1},null,{k:'stamp',n:5}],best:1e9}).goals.length;
S=fresh();const seen=[];for(let t=1;t<40;t++){S.terms=t;S.best=Math.min(13,t);S.own=headStart(t*20).own;setGoals();S.goals.forEach(g=>{const s=GOALS[g.k].t(g);if(/undefined|NaN/.test(s))seen.push(s)});if(S.goals[1].n<=S.own[S.goals[1].i])seen.push('already met '+t)}r.badGoals=seen;return r},code);let bad=0;const T=(n,c)=>{if(!c)bad++;console.log((c?'pass ':'FAIL ')+n)};
T('old save loads',r.old[0]===31&&r.old[2]===7);T('goals survive a reload',r.reload);T('no head start without seats',r.hs0.hs===0);T('head start stops at floors you have opened',r.hs4.own[4]===0);T('sweep adds a seat',r.sweep[1]===r.sweep[0]+1);T('goals pay once',r.goalPaysOnce.every(Boolean));T('head start is not counted as hiring',r.headStartNotCounted[0]===10);T('bad goals dropped',r.badSave===1);T('goals always make sense',!r.badGoals.length);
const g=await p.evaluate(()=>{const o=[];for(const ch of [null,'lean','hands','grump'])for(const own of [[30,20,10,2],Array(14).fill(60),Array(14).fill(230)]){S=fresh();Object.assign(S,{tut:-1,guide:0,terms:3,ch,apv:ch==='grump'?35:93,tb:4,tc:77,ta:2,tk:1,own:DEPTS.map((_,i)=>own[i]||0)});if(ch==='lean')S.own[5]=0;setGoals();for(let k=1;k<=9;k++){S.goals.forEach(g=>g.done=true);const a=S.apv;checkGoals();
 const txt=S.goals.map(g=>GOALS[g.k].t(g));if(S.gsets!==k||S.goals.length!==3||S.goals.some(g=>g.done||GOALS[g.k].now(S,g)>=g.n)||new Set(txt).size!==3||/undefined|NaN/.test(txt)||(ch==='lean'&&S.goals.some(g=>g.i===5))||S.sweeps!==1||(k>1&&S.apv<a))o.push([ch,k,txt])}}
 const x=clean({v:1,own:[60],goals:[{k:'stamp',n:5,done:true},{k:'brief',n:5,done:true},{k:'bird',n:5,done:true}]});S=x;step(.1);const y=clean(JSON.parse(JSON.stringify(S)));o.old=[x.gsets,S.goals.length,S.sweeps,y.gsets,y.goals.length].join();Object.assign(S,newTerm());o.reset=S.gsets;return {bad:o,old:o.old,reset:o.reset}});
T('new goals after every set, never already met '+JSON.stringify(g.bad.slice(0,2)),!g.bad.length);T('older saves get their next set '+g.old,g.old==='1,3,0,1,3');T('back to set 1 next term',g.reset===0);
for(const v in OLD)T('save from '+v+' opens',await p.evaluate(o=>{const g=clean(o);S=g;step(1);paint();return g.seats===o.seats&&isFinite(baseFps())&&g.works.length===16},OLD[v]));T('sound off carries over',await p.evaluate(o=>clean(o).vol===0,OLD.v10));console.log('FAILED',bad,'errs',errs);await b.close()})()
