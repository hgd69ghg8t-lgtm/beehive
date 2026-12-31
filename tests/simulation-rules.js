// The simulated player in simulate.js keeps to what the screen lets a player do, and the same seed always gives the same game.
// Short, so it runs with the rest. The long experiments are pacing.js and habits.js, and they stay by hand.
// node tests/simulation-rules.js legacy asks the same of the old player. It is meant to fail there: that is what the new one is for
const {run,complete}=require('./simulate');(async()=>{
  const profile=process.argv[2]||'ui',ok=(what,pass,note='')=>{console.log(pass?'pass ':'FAIL ',what,note);if(!pass)process.exitCode=1};
  // a government part way through: cabinet, regions and a partner, with no election to wait for
  const MID="Object.assign(S,{terms:7,seats:25,partner:'handshake',cab:['stat','bird','freeze']})",mid=(more,o)=>({seed:1,profile,activity:'active',way:'careful',setup:MID+(more?','+more:''),maxMinutes:6,...o});
  const whole={seed:2,profile,activity:'active',way:'canny'};
  const [a,b,blind,casual,gone,visit,chairs,hands,quo,back]=await run([whole,whole,{...whole,watch:false},{...whole,activity:'casual'},{...whole,activity:'away'},
    {seed:1,profile,activity:'active',way:'careful',until:'S.trips>0'},
    mid("S.ch='chairs'",{until:'S.trips>0'}),mid("S.ch='hands'"),mid("S.ch='quo',S.forms=1e12"),
    mid("S.trip=[{m:'freeze',i:0,t:240}]",{activity:'away',awayEvery:60,awayFor:3600,until:'S.trips>0'})],{at:3,partial:true});
  const same=(x,y)=>JSON.stringify({...x,machineMs:0})===JSON.stringify({...y,machineMs:0});

  /* ---- the same seed, the same game ---- */
  ok('a seed played twice gives the same game, to the last paper',same(a,b)&&a.outcome===b.outcome,`${a.minutes} minutes, ${a.terms} terms`);
  ok('how long it took this computer is kept apart from the game\'s own minutes',typeof a.machineMs==='number'&&a.exact>0&&a.minutes===Math.round(a.exact),`${a.machineMs} ms here`);
  ok('a different way of playing is a different game',!same(a,casual)&&casual.minutes!==a.minutes);
  for(const [who,r] of [['active',a],['casual',casual],['away',gone]])ok(`the ${who} player finishes the constitution`,r.stop==='done'&&r.done&&r.clauses.length===5,`${r.minutes} minutes`);

  /* ---- a row says everything asked of it ---- */
  const KEYS=['rev','page','choices','stop','minutes','machineMs','terms','elections','clauses','falls','passed','failed','favours','visits','campaign','stories','story','answers','outcome'];
  ok('each row has the game it was, the choices made and what happened',KEYS.every(k=>a[k]!==undefined)&&a.choices.seed===2&&a.choices.profile===profile&&/^[0-9a-f]{12}$/.test(a.page),KEYS.filter(k=>a[k]===undefined).join());
  const st=a.story,sum=o=>Object.values(o).reduce((x,y)=>x+y,0);
  ok('the last story is counted: its openings, who took them, what was offered and answered, and what was left',['openings','chances','lostTo','refused','dueLostTo','offers','answers','gap','left','missed','partMinutes'].every(k=>st[k]!==undefined)&&st.openings>0&&st.partMinutes>0);
  ok('every opening it could have had is either offered or put down to whoever took it',[a,casual,gone].every(r=>{const s=r.story,d=s.chances-sum(s.lostTo)-sum(s.refused);return d===0||d===1&&s.offers>0}),JSON.stringify(st.lostTo));
  ok('stories are known by their place in the list, and nothing is answered that was not offered',a.stories.offers.every((n,i)=>a.stories.replies[i]<=n)&&Number.isInteger(st.index)&&sum(a.stories.replies)===sum(a.answers.tale));
  ok('watching changes nothing: with the counting left off, it is the same game',blind.outcome===a.outcome&&blind.exact===a.exact&&String(blind.elections)===String(a.elections)&&blind.story.openings===0);

  /* ---- what the screen allows ---- */
  ok('a minister who is in the building is sent to a free region, and comes back',visit.stop==='until'&&visit.visits.sent>0&&visit.visits.back>0,`after ${visit.minutes} minutes`);
  ok('whole games have visits in them',a.visits.back>0,`${a.visits.back} visits`);
  ok('Hire all and Pass all are left alone until they are on the screen',a.early.passAll===0&&casual.early.passAll===0,`pressed early ${a.early.passAll} and ${casual.early.passAll} times`);
  ok('nothing is announced before the Announce button arrives',a.early.announce===0&&casual.early.announce===0);
  ok('a briefing is read before it is answered',a.quickest>=a.choices.read&&a.choices.read>0,`quickest ${a.quickest} seconds`);
  ok('the clause picker stays open for a moment, five times, and the game still ends',a.pickWait>=5*a.choices.pick&&a.choices.pick>0,`${a.pickWait} seconds in all`);
  ok('Empty chairs: ministers may still visit the regions, as the owner decided',chairs.stop==='until'&&chairs.visits.back>0&&Math.max(...chairs.moods)>50,`mood ${Math.max(...chairs.moods)}`);
  ok('Hands off: no stamping by hand',hands.stop==='simtime'&&hands.clicks===0,`${Math.round(hands.clicks)} stamps`);
  ok('Status quo: no reforms, whatever is in the bank',quo.stop==='simtime'&&quo.reforms===0);
  ok('time away: a minister who was out is back when you are',back.stop==='until'&&back.visits.back===1&&back.awayMinutes>=60&&back.exact<=1.5,`${back.exact} minutes played, ${back.awayMinutes} away`);
  ok('the away player is gone far longer than they play',gone.awayMinutes>gone.minutes);

  /* ---- a game that doesn't finish says so ---- */
  const fails=async(o,opts,want)=>{try{await run([{seed:1,profile,activity:'active',...o}],opts);return 'nothing'}catch(e){return want.test(e.message)?true:e.message}};
  let r=await fails({maxMinutes:3},{},/incomplete \(simtime\) after 3 minutes/);ok('running out of the game\'s time is an error',r===true,r===true?'':r);
  r=await fails({wallMs:1},{},/incomplete \(wall\)/);ok('running out of this computer\'s time is an error',r===true,r===true?'':r);
  r=await fails({},{timeout:20},/timed out/);ok('a game that hangs is an error, not a wait',r===true,r===true?'':r);
  r=await fails({setup:'nonsense()'},{},/nonsense/);ok('a game that breaks is an error',r===true,r===true?'':r);
  const [part]=await run([{seed:1,profile,activity:'active',maxMinutes:3}],{partial:true});ok('asked for, an unfinished game comes back marked',!complete(part)&&part.stop==='simtime'&&!part.done);
})();
