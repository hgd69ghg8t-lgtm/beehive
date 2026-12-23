// Five kinds of player, many games each, to see whether choices matter. Slow, so it isn't part of run.js.
// node tests/habits.js [games, 15] [active, casual or both] [ways, such as careful,ignore]
// careful takes the straight way, reckless takes every shortcut, canny takes them when it's safe, random tosses a coin.
// Each game has its own seed, so the same command always gives the same answer. Urgency is used the same way by all four.
// It borrows the player in pacing.js and changes how it answers, so if pacing.js changes this stops with "mark" and says which line moved
const fs=require('fs'),path=require('path'),{chromium,GAME}=require('./play');
const src=fs.readFileSync(path.join(__dirname,'pacing.js'),'utf8');let body=src.slice(src.indexOf('(([smart,W,plan,seed,leaves])=>{')+1,src.lastIndexOf('},[smart,')+1);
const sw=(a,b)=>{const n=body.split(a).length-1;if(n!==1)throw Error(`mark ${n}: ${a}`);body=body.replace(a,()=>b)};
sw('([smart,W,plan,seed,leaves])=>{',`([smart,W,plan,seed,leaves,way])=>{const X={terms:[],briefs:0,short:0,beats:0,last:0,falls:0,kept:0,broke:0,passed:0,failed:0,first:0};
 // safe: voters can spare the approval, nothing else is in the news, and this choice can't start a scandal
 const safe=Q=>typeof Q==='number'&&S.apv>=60&&!S.scandal&&!(brief().o[1][1].a<=-6);
 const risky=Q=>way==='reckless'||way==='random'&&Math.random()<.5||way==='canny'&&safe(Q);
 // the first answer is the straight way and the second is the shortcut, for briefings and scandals. If one can't be paid for, take the other
 // stories: canny takes the shortcut late in a term with confidence to spare, so it helps this election and comes back after it. Careful and canny share the credit when they're short of confidence, and take the blame unless it would bring them down
 const tale=()=>{const ks=taleKeys(),b=S.beat.b;let k;if(b==='good')k=S.conf<CONF.max&&way!=='reckless'?1:0;else if(b==='blow')k=way==='reckless'?1:0;else k=way==='reckless'||way==='random'&&Math.random()<.5||way==='canny'&&S.conf>=2&&(S.age>TERM.call*.6||S.camp!==null)?1:0;
  if(k&&b!=='good'&&b!=='blow')X.short++;X.beats++;X.briefs++;X.last=Math.round(t/60);answer(S.beat.flip?1-k:k)};
 // bills, partners and Hugh Turn: careful and canny take the advice and agree, reckless does neither, random tosses a coin. ignore is careful, but never picks a bill, leaves the partner in the in-tray and only looks at the sums he was used to
 const extra=()=>{if(way==='ignore'){if(S.brief==='bill')answer(1);return}if(S.brief==='bill'&&S.bill.at==='draft')return pick();const third=S.brief==='bill'&&S.bill.at==='third',b=S.bill;answer(!third&&(way==='reckless'||way==='random'&&Math.random()<.5)?1:0);if(third)S.bill.at==='law'?X.passed++:X.failed++};
 const reply=()=>{if(S.brief==='tale')return tale();if(S.brief==='bill'||S.brief==='favour')return extra();const Q=S.brief,n=S.briefs,k=(typeof Q==='number'||Q==='scandal')&&risky(Q)?1:0;let took=k;answer(k);if(S.brief===Q&&S.briefs===n){took=1-k;answer(took)}if(S.briefs>n){X.briefs++;if(took&&(typeof Q==='number'||Q==='scandal'))X.short++}};`);
sw("(smart||t%60<1)){if(S.brief==='bill'&&S.bill.at==='draft')pick();else answer(S.brief==='tale'&&S.beat.flip?1:0)}","(smart||t%60<1))reply();");
sw("runElection(snap);","const kept=promise()?.kept(S);runElection(snap);X.terms.push(+(t/60).toFixed(1));if(snap)X.falls++;else if(kept)X.kept++;else if(kept!==undefined)X.broke++;");
sw("&&performance.now()-T0<50000",""); // a slow computer mustn't change the answer
sw("while(S.annN>0){const was=S.line;","while(S.annN>0){const was=S.line;if(way==='ignore')S.line=null;");sw("[0];if(!best||!announce(best[1]))break}","[0];S.line=was;if(!best||!announce(best[1]))break}");
sw("log.push(['CON'","X.first||=+(t/60).toFixed(1);log.push(['CON'");
sw("return [log,","X.told=Object.keys(S.past).length;X.ends=Object.values(S.past);return [X,");
const run=async(jobs,at=2)=>{
  const b=await chromium.launch(),out=[],q=jobs.map((j,i)=>[j,i]);
  await Promise.all(Array.from({length:at},async()=>{while(q.length){
    const [j,i]=q.shift(),c=await b.newContext(),p=await c.newPage();p.on('pageerror',e=>{throw e});await p.goto(GAME);
    const r=await p.evaluate(`(${body})(${JSON.stringify([j.smart,1,'random',j.seed,false,j.way])})`),at=k=>r[r.indexOf(k)+1];
    out[i]={...j,...r[0],done:at('done'),end:at('end min'),count:at('terms')};await c.close();
  }}));
  await b.close();return out;
};
module.exports=run;
if(require.main===module)(async()=>{
  const n=+(process.argv[2]||15),who=process.argv[3]||'both',mid=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
  if(!(n>0)||!['active','casual','both'].includes(who))throw Error('Use: node tests/habits.js [games] [active, casual or both]');
  for(const smart of [true,false])if(who==='both'||(who==='active')===smart)for(const way of (process.argv[4]||'careful,canny,random,reckless,ignore').split(',')){
    const x=await run(Array.from({length:n},(_,i)=>({way,smart,seed:i+1}))),m=k=>mid(x.map(o=>o[k])),ends=x.map(o=>o.end);
    console.log(smart?'active':'casual',way.padEnd(8),`${m('end')} min (${Math.min(...ends)} to ${Math.max(...ends)}), ${m('count')} terms, first election ${mid(x.map(o=>o.terms[0]))} min, ${m('briefs')} briefings, ${m('beats')} from stories with the last ${mid(x.map(o=>o.end-o.last))} min before the end, ${m('told')} stories finished, ${m('short')} shortcuts, promises ${m('kept')} kept and ${m('broke')} broken, first clause ${m('first')} min, bills ${m('passed')} passed and ${m('failed')} failed, fell ${x.map(o=>o.falls).join('')} times, finished ${x.filter(o=>o.done).length} of ${n}`);
  }
})();
