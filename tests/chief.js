// The Chief of Staff: hires whoever costs half your papers or less, best value first, and says so in the same words as the rule
const {chromium,GAME}=require('./play');let bad=0;const T=(n,ok,x)=>{if(!ok)bad++;console.log(ok?'pass':'FAIL',n,ok?'':JSON.stringify(x))};
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:402,height:812},isMobile:true,hasTouch:true})).newPage();p.on('pageerror',e=>T('no errors',0,e.message));await p.goto(GAME);let r;
// a second of the ministers' work and nothing else, so the papers are exactly what the test set
const go=(x,papers)=>p.evaluate(([x,papers])=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),terms:5,seats:30,age:300,cab:['chief'],nextBird:1e9,nextBrief:1e9,nextNews:1e9},x);S.own=DEPTS.map((_,i)=>(x.own||[50,40,30,20,10])[i]||0);looks();lights();
  const open=DEPTS.map((_,i)=>i).filter(isOpen),cost=open.map(i=>costOf(i,1)),low=Math.min(...cost),was=[...S.own];S.forms=new Function('low','cost','return '+papers)(low,cost);const had=S.forms;
  const value=i=>costOf(i,1)/deptEach(i),can=open.filter(i=>costOf(i,1)<=had*CHIEF),want=can.sort((a,b)=>value(a)-value(b))[0];
  const real=hire;let first=-1;hire=(i,...a)=>{const ok=real(i,...a);if(ok&&first<0)first=i;return ok};staffWork(1);hire=real;const got=S.own.map((n,i)=>n-was[i]);return {n:got.reduce((a,b)=>a+b),first,got:got.slice(0,6),want:want??-1,spent:had-S.forms,had,low,left:S.forms}},[x,papers]);
r=await p.evaluate(()=>[CHIEF,MINISTERS.find(m=>m.id==='chief').d]);T('the card says half, and the rule is half',r[0]===.5&&/costs half your papers or less/.test(r[1]),r);
r=await go({},'low*2-1');T('nobody costs half the papers: nobody is hired',r.n===0&&r.spent===0,r);
r=await go({},'low*2');T('someone costs exactly half: they are hired',r.n===1&&r.spent===r.low,r);
r=await go({},'low*5');T('with papers to spare it hires more than one, and never spends what it hasn\'t got',r.n>1&&r.n<=5&&r.left>=0&&r.spent>0,r);
r=await go({},'cost[4]*2');T('of those it can afford, the first hire is the best value',r.n>=1&&r.first===r.want,r);
r=await go({},'1e30');T('five people a second at most',r.n===5,r);
r=await go({own:[50,40,30]},'cost[3]*2');T('it opens a new floor when that floor costs half the papers',r.got[3]>0,r);
r=await go({ch:'chairs'},'1e30');T('nobody is hired in an Empty chairs term',r.n===0,r);
r=await go({trip:[{m:'chief',i:0,t:100}]},'1e30');T('nobody is hired while the Chief of Staff is visiting a region',r.n===0,r);
r=await go({cab:['stat']},'1e30');T('nobody is hired without a Chief of Staff',r.n===0,r);
// the real clock, on the Floors page: the people turn up on screen
await p.evaluate(()=>{S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),terms:5,seats:30,age:300,cab:['chief'],nextBird:1e9,nextBrief:1e9,nextNews:1e9,forms:1e9,term:1e9});S.own=DEPTS.map((_,i)=>[50,40,30,20,10][i]||0);looks();lights();tray();setTab('hire');paint()});
await p.waitForFunction(()=>S.own[4]>10,null,{timeout:8000}).catch(()=>{});r=await p.evaluate(()=>[S.own[4],deptEls[4].b.innerText.replace(/\s+/g,' ')]);T('left alone on the Floors page, it hires and the floor says so',r[0]>10&&r[1].includes('You have '+r[0]),r);
console.log('FAILED',bad);process.exitCode=bad?1:0;await b.close()})();
