// A region's word, number, arrow, colour, spoken label and projects all agree, either side of grumpy (40) and happy (70)
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const J=JSON.stringify,T=(n,c,x)=>{if(!c)bad++;console.log((c?'pass ':'FAIL ')+n,x===undefined?'':J(x))};
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));await p.goto(GAME);const ev=(f,a)=>p.evaluate(f,a);
const setup=()=>{season=null;Object.assign(S,{tut:-1,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),terms:5,seats:31,forms:5e12,term:2e10,all:9e10,apv:60,opp:42,own:[60,50,44,38,30,22,14,6,1,0,0,0,0,0],cab:['stat','news','pop'],exp:{stat:3},trip:[],works:REGIONS.map(()=>0),moods:REGIONS.map(()=>50),nextBird:1e9,nextMove:1e9,nextDay:1e9,nextGaffe:1e9,nextAsk:1e9,nextNews:1e9,nextBrief:1e9,brief:null});toasts.length=0;regSel=0;setTab('reg');regSum();paint()};
// Everything the player is told about region i, beside what the rules actually do with it
const look=i=>{regSel=i;regSum();paint();const h=hexes[i],raw=S.moods[i],t=h.b.title,cls=h.b.className.split(' '),
 off=S.works[i]>0&&(()=>{const f=()=>JSON.stringify({...regSum().fx,base:0}),a=f(),m=S.moods[i];S.moods[i]=60;const o=f();S.moods[i]=m;regSum();return a!==o})(); // do the projects really count for nothing? base is the average mood's share, which isn't the projects'
 return {raw,title:t,aria:h.b.getAttribute('aria-label'),cls:['grumpy','content','happy'].filter(w=>cls.includes(w)),num:h.n.textContent,arrow:h.a.getAttribute('d')===ARROW.up?'happy':h.a.getAttribute('d')===ARROW.dn?'grumpy':'content',
  detail:$('regMood').textContent,closed:/closed while the region is grumpy/.test($('regWhat').textContent),off,works:S.works[i],grumpy:REG.grumpy,happy:REG.happy,
  hon:HONOURS.find(h=>h[0]==='From cape to bluff')[2](S),all:S.moods.every(m=>m>=REG.happy)}};
// One decision: the word the rules give is the word everywhere, and the number shown never sits on the other side of a line
const agrees=(v,want)=>{const w=v.raw<v.grumpy?'grumpy':v.raw>=v.happy?'happy':'content',n=+v.num,d=/^Mood (\d+), (\w+)$/.exec(v.detail)||[],t=/, mood (\d+), (\w+),/.exec(v.title)||[];
 return w===want&&v.aria===v.title&&t[2]===w&&d[2]===w&&J(v.cls)===J([w])&&v.arrow===w&&t[1]===v.num&&d[1]===v.num&&(n<v.grumpy)===(w==='grumpy')&&(n>=v.happy)===(w==='happy')&&v.closed===(w==='grumpy'&&v.works>0)&&v.off===v.closed&&v.hon===v.all};
await ev(setup);let v;
for(const [m,want] of [[39.49,'grumpy'],[39.7,'grumpy'],[40,'content'],[40.01,'content'],[69.7,'content'],[70,'happy'],[70.01,'happy']]){
 v=await ev(`(()=>{S.works[0]=1;S.works=[...S.works];S.moods[0]=${m};return (${look})(0)})()`);T(`mood ${m} is ${want} on the map, in the panel, aloud and in the rules`,agrees(v,want),v)}
// the honour for every region happy goes by the same line as the word
for(const [m,want] of [[69.7,false],[70,true]]){v=await ev(`(()=>{S.moods=S.moods.map(()=>${m});const v=(${look})(3);S.moods=S.moods.map(()=>50);return v})()`);T(`all at ${m}: every hexagon ${want?'happy':'content'}, honour ${want?'earned':'not earned'}`,v.hon===want&&agrees(v,want?'happy':'content'),v)}
// the smaller numerals are for a mood of 100 only, and nothing short of it reads as 100
for(const [m,num,full] of [[99.6,'99',false],[100,'100',true]]){v=await ev(`(()=>{S.moods[0]=${m};const v=(${look})(0);v.full=hexes[0].b.className.includes('full');S.moods[0]=50;return v})()`);T(`mood ${m} shows ${num}`,v.num===num&&v.full===full&&agrees(v,'happy'),v)}
// fund a project: thanks here, envy elsewhere
for(const [m,want] of [[27.7,'grumpy'],[28,'content'],[57.7,'content'],[58,'happy']]){
 v=await ev(`(()=>{(${setup})();S.moods[0]=${m};fund(0);return (${look})(0)})()`);T(`fund at ${m}: ${want}`,v.works===1&&Math.abs(v.raw-m-12)<1e-9&&agrees(v,want),v)}
for(const [m,want] of [[40.7,'grumpy'],[41,'content'],[70.7,'content'],[71,'happy']]){
 v=await ev(`(()=>{(${setup})();S.works[1]=1;S.works=[...S.works];S.moods[1]=${m};fund(0);return (${look})(1)})()`);T(`envy from ${m}: ${want}`,Math.abs(v.raw-m+1)<1e-9&&agrees(v,want),v)}
// a minister comes back
for(const [m,want] of [[19.7,'grumpy'],[20,'content'],[49.7,'content'],[50,'happy']]){
 v=await ev(`(()=>{(${setup})();S.works[0]=1;S.works=[...S.works];S.moods[0]=${m};S.trip=[{m:'pop',i:0,t:1e-9}];regionsTick(1e-6);return (${look})(0)})()`);T(`minister back at ${m}: ${want}`,Math.abs(v.raw-m-20)<1e-3&&agrees(v,want),v)}
// reload at both lines
for(const m of [39.7,40.01,69.7,70.01]){
 await ev(`(()=>{(${setup})();S.works[0]=1;S.works=[...S.works];S.moods[0]=${m};save()})()`);await p.reload();
 v=await ev(`(()=>{setTab('reg');return (${look})(0)})()`);const w=v.raw<40?'grumpy':v.raw>=70?'happy':'content';T(`reload at ${m}: ${w}`,Math.abs(v.raw-m)<.2&&agrees(v,w),v)} // the mood drifts a little while the page loads, so the word is judged by where it landed
console.log('FAILED',bad,'errs',errs);await b.close();if(bad||errs.length)process.exitCode=1})().catch(e=>{console.log('CRASH',e.message.slice(0,700));process.exit(1)})
