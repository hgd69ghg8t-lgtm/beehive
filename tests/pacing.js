// One simulated player, start to finish. Slow to read and not a test, so it isn't part of run.js.
// node tests/pacing.js [1 active, 0 casual, 2 casual and gone for 12 hours after every half hour] [clauses to wait for] [Budget] [seed] [build] [where to announce]
// Budget: random picks from the three on offer, none never picks, best picks by a simple rule, or an id takes that one every term, even when it wouldn't be offered
// Gone for 12 hours is a closed tab or one left open and hidden: after two minutes they count the same
// build: doors is everything that multiplies your own stamping, behind the Minister for Automatic Doors: Farmers for a partner, Stationery beside them and the stamp clause first.
// where to announce: press, radio, email or any, which answers the Other Leader and is random otherwise
// Give it the diy Budget too. It adds how the minister compares with all fourteen floors at each election: the middle and the most
// After those, in any order: profile=ui (see simulate.js; legacy if left out, so old numbers can be made again), way=careful, read=4, pick=6, visits=yes, row=yes for the whole row, json=file to keep it
// The player itself is in simulate.js. A game that doesn't finish says INCOMPLETE and why, and this ends with an error
const fs=require('fs'),{run,complete,args,tuning}=require('./simulate');(async()=>{
  const [a,named]=args(),who=a[0]==='1'?'active':a[0]==='2'?'away':'casual';
  const [r]=await run([{profile:'legacy',activity:who,want:+(a[1]||1),budget:a[2]||'random',seed:+(a[3]||1),build:a[4]||'',sayAt:a[5]||'',...(named.way?{way:named.way}:{}),...tuning(named)}],{partial:true});
  console.log(who,JSON.stringify([r.log,'hung',r.hung,'done',r.done,'end min',r.minutes,'seats',r.seats,'honours',r.honours,'terms',r.terms,'urgencies',r.urgencies,...(r.doors?['doors x floors',r.doors]:[])]));
  if(named.row)console.log(JSON.stringify({...r,log:undefined}));
  if(named.json)fs.writeFileSync(named.json,JSON.stringify(r));
  if(r.choices.profile!=='legacy')console.log('profile',r.choices.profile);
  if(!complete(r)){console.log(`INCOMPLETE ${r.stop}: gave up after ${r.minutes} minutes of the game and ${r.machineMs} ms here`);process.exit(1)}
})();
