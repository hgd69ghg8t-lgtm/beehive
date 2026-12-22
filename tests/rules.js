// Head starts, goals and promises, using a save from an old version
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),c=await b.newContext(),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
const code=btoa(JSON.stringify(OLD.v5));
await p.goto(GAME);const r=await p.evaluate(code=>{const r={};releaseBird=()=>{};
S=clean(JSON.parse(atob(code)));step(.1);r.old=[S.seats,S.own.slice(0,4),S.best,S.goals.map(g=>GOALS[g.k].t(g))];
const flat=g=>g.map(x=>[x.k,x.i,x.n,!!x.done]).join();r.reload=flat(clean(JSON.parse(JSON.stringify(S))).goals)===flat(S.goals);
r.hs0=headStart(0);S.best=3;r.hs4=headStart(4);S.best=13;r.hs500=headStart(500).own;
Object.assign(S,{term:1e9,apv:50,promise:null,brief:null});const g0=seatGain();S.goals.forEach(g=>g.done=true);r.sweep=[g0,seatGain()];
S.goals=[{k:'stamp',n:2}];S.tc=0;const f=S.forms;stamp({});stamp({});checkGoals();checkGoals();r.goalPaysOnce=[S.goals[0].done,S.gdone,S.forms-f>=50];
Object.assign(S,{promise:'jobs',hs:180,own:[190,0,0,0,0,0,0,0,0,0,0,0,0,0]});r.headStartNotCounted=[hired(S),promise().kept(S)];
r.badSave=clean({v:1,goals:[{k:'x'},{k:'open',i:99,n:1},null,{k:'stamp',n:5}],best:1e9}).goals.length;
S=fresh();const seen=[];for(let t=1;t<40;t++){S.terms=t;S.best=Math.min(13,t);S.own=headStart(t*20).own;setGoals();S.goals.forEach(g=>{const s=GOALS[g.k].t(g);if(/undefined|NaN/.test(s))seen.push(s)});if(S.goals[1].n<=S.own[S.goals[1].i])seen.push('already met '+t)}r.badGoals=seen;return r},code);let bad=0;const T=(n,c)=>{if(!c)bad++;console.log((c?'pass ':'FAIL ')+n)};
T('old save loads',r.old[0]===31&&r.old[2]===7);T('goals survive a reload',r.reload);T('no head start without seats',r.hs0.hs===0);T('head start stops at floors you have opened',r.hs4.own[4]===0);T('sweep adds a seat',r.sweep[1]===r.sweep[0]+1);T('goals pay once',r.goalPaysOnce.every(Boolean));T('head start is not counted as hiring',r.headStartNotCounted[0]===10);T('bad goals dropped',r.badSave===1);T('goals always make sense',!r.badGoals.length);
for(const v in OLD)T('save from '+v+' opens',await p.evaluate(o=>{const g=clean(o);S=g;step(1);paint();return g.seats===o.seats&&isFinite(baseFps())&&g.works.length===16},OLD[v]));T('sound off carries over',await p.evaluate(o=>clean(o).vol===0,OLD.v10));console.log('FAILED',bad,'errs',errs);await b.close()})()
