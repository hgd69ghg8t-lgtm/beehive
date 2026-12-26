// Five kinds of player, many games each, to see whether choices matter. Slow, so it isn't part of run.js.
// node tests/habits.js [games, 15] [active, casual or both] [ways, such as careful,ignore]
// careful takes the straight way, reckless takes every shortcut, canny takes them when it's safe, random tosses a coin.
// Each game has its own seed, so the same command always gives the same answer. Urgency is used the same way by all four.
// After those, in any order: profile=ui (see simulate.js; legacy if left out, so old numbers can be made again), read=4, pick=6, visits=yes, json=file to keep every row
// The player itself is in simulate.js, which pacing.js uses too. A game that doesn't finish, or takes too long, stops this with an error
const fs=require('fs'),{run:play,median:mid,args,tuning}=require('./simulate');
// jobs: {way, smart, seed} and anything else simulate.js takes. Gives back a row each, with the old names as well as the new
const run=async(jobs,at=2)=>(await play(jobs.map(({smart,...j})=>({profile:'legacy',activity:smart?'active':'casual',...j})),{at})).map((r,i)=>({...jobs[i],...r,terms:r.elections,end:r.minutes,count:r.terms}));
module.exports=run;
if(require.main===module)(async()=>{
  const [a,named]=args(),n=+(a[0]||15),who=a[1]||'both',rows=[];
  if(!(n>0)||!['active','casual','both'].includes(who))throw Error('Use: node tests/habits.js [games] [active, casual or both]');
  if(named.profile)console.log('profile',named.profile);
  for(const smart of [true,false])if(who==='both'||(who==='active')===smart)for(const way of (a[2]||'careful,canny,random,reckless,ignore').split(',')){
    const x=await run(Array.from({length:n},(_,i)=>({way,smart,seed:i+1,...tuning(named)}))),m=k=>mid(x.map(o=>o[k])),ends=x.map(o=>o.end);rows.push(...x);
    console.log(smart?'active':'casual',way.padEnd(8),`${m('end')} min (${Math.min(...ends)} to ${Math.max(...ends)}), ${m('count')} terms, first election ${mid(x.map(o=>o.terms[0]))} min, ${m('briefs')} briefings, ${m('beats')} from stories with the last ${mid(x.map(o=>o.end-o.last))} min before the end, ${m('told')} stories finished, ${m('short')} shortcuts, promises ${m('kept')} kept and ${m('broke')} broken, first clause ${m('first')} min, bills ${m('passed')} passed and ${m('failed')} failed, fell ${x.map(o=>o.falls).join('')} times, finished ${x.filter(o=>o.done).length} of ${n}`);
  }
  if(named.json)fs.writeFileSync(named.json,JSON.stringify(rows));
})();
