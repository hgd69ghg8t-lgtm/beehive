// Question time and the leaders' debate pick up where they were when the page is loaded again. A browser that shuts isn't a walkout, loading again isn't a way out, and nothing is paid or charged twice
const {chromium,GAME,OLD}=require('./play'),fs=require('fs'),path=require('path');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
// a government in its seventh term with nothing else about to happen, so the only things that move are the ones being checked
const QUIET={card:5,brief:null,scandal:null,gaffe:null,grudges:[],relaxed:false,apv:60,opp:40,camp:null,debated:false,pending:false,picks:0,guest:null,nextMove:1e9,nextGaffe:1e9,nextBrief:1e9,nextNews:1e9,nextBird:1e9,nextAsk:1e9},G={...OLD.v43,...QUIET};
// Chromium now and then hands a page that's just been loaded an empty store, and the next load has everything again (tests/save-recovery.js meets the same). So a blank load is stopped from writing, and loaded once more
const KEY='beehive-save-v1',still=()=>{Storage.prototype.setItem=Storage.prototype.removeItem=()=>{}};
const again=async p=>{for(let i=0;;i++){await p.reload();if(i>1||await p.evaluate(k=>localStorage.getItem(k)!==null,KEY))break;await p.evaluate(still)}await p.waitForTimeout(300)};
// ago: how long since the page was last open, in seconds. The save is put in the browser by hand and the page loaded on top of it, so every later load reads what the game itself kept
const open=async(save=G,ago=0)=>{const c=await b.newContext({viewport:{width:1280,height:800}}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
  await p.evaluate(([k,s,ago,still])=>{localStorage.setItem(k,JSON.stringify({...s,t:Date.now()-ago*1000}));(0,eval)(`(${still})()`)},[KEY,save,ago,String(still)]);await again(p);return p};
// what a player would find, and what it has cost so far
const look=p=>p.evaluate(()=>({box:$('dlg').open,kick:$('dlg').open?$('dlg').querySelector('.kick')?.textContent||$('dlg').querySelector('h2')?.textContent||'':'',text:$('dlg').open?$('dlg').textContent:'',up:!!round,pick:round?round.pick.join():'',n:round?round.n:-1,right:round?round.right:-1,left:round?round.left:-1,deb:!!round?.deb,
  kept:S.round?JSON.stringify(S.round):'',brief:S.brief,skips:S.grudges.filter(g=>g==='skip').length,asked:S.asked.join(),apv:S.apv,opp:S.opp,aces:S.aces,debates:S.debates,debated:S.debated,nextAsk:S.nextAsk,bar:$('dlg').querySelector('.clock i')?.style.animationDelay||'',toast:$('toast').textContent}));
const near=(a,b)=>Math.abs(a-b)<.6; // the polls drift a hair by themselves. Every reply moves them by two points or more
const goIn=p=>p.evaluate(()=>{S.brief='ask';S.askT=34;tray();answer(0);if(!round)throw Error('question time did not start')});
const right=p=>p.evaluate(()=>(round.deb?DEBATE:QUESTIONS)[round.pick[round.n]].k),wrong=p=>p.evaluate(()=>{const Q=(round.deb?DEBATE:QUESTIONS)[round.pick[round.n]];return Object.keys(round.deb?DEBATE_REPLIES:REPLIES).find(k=>k!==Q.k)});
const press=async(p,x)=>{await p.click(`dialog [data-x=${x}]`);await p.waitForTimeout(80)};

/* ---- the finding: go in, and load the page again before answering ---- */
{const p=await open();await goIn(p);const a=await look(p);await p.evaluate(()=>save());await again(p);let r=await look(p);
 T('loading the page again at the first question brings question time back',r.box&&r.up&&/^Question 1 of 3/.test(r.kick),[r.kick,r.up,r.box]);
 T('with the same three questions, and none added to the ones already asked',r.pick===a.pick&&r.asked===a.asked&&a.pick.split(',').length===3,[a.pick,r.pick,a.asked,r.asked]);
 T('it cost nothing: no walkout, no points, and the briefing is not back on the desk',r.skips===0&&near(r.opp,a.opp)&&near(r.apv,a.apv)&&r.brief===null&&!/left question time/.test(r.toast),r);
 T('and the next question time is no nearer while this one is open',r.nextAsk===a.nextAsk,[a.nextAsk,r.nextAsk]);
 /* each reply is counted once, however often the page is loaded */
 await press(p,await right(p));const one=await look(p);T('a right answer lifts approval by 2 and costs the rivals 6',near(one.apv,a.apv+2)&&near(one.opp,a.opp-6)&&/That worked/.test(one.kick),[a.apv,one.apv,a.opp,one.opp]);
 await again(p);r=await look(p);T('loading again after the first answer shows what came of it, and counts it once',r.up&&/That worked/.test(r.kick)&&r.n===1&&r.right===1&&near(r.apv,one.apv)&&near(r.opp,one.opp)&&r.pick===a.pick,r);
 await again(p);r=await look(p);T('and so does loading it twice',r.up&&/That worked/.test(r.kick)&&near(r.apv,one.apv)&&near(r.opp,one.opp),r);
 await press(p,'next');r=await look(p);T('Next question goes on to the second of the same three',/^Question 2 of 3/.test(r.kick)&&r.n===1&&r.pick===a.pick,r);
 await press(p,await wrong(p));const two=await look(p);await again(p);r=await look(p);T('a wrong answer is kept too: approval down 1, rivals up 3, once',/That did not land/.test(r.kick)&&r.n===2&&r.right===1&&near(two.apv,one.apv-1)&&near(two.opp,one.opp+3)&&near(r.apv,two.apv)&&near(r.opp,two.opp),[one.apv,two.apv,r.apv,one.opp,two.opp,r.opp]);
 await press(p,'next');await again(p);r=await look(p);T('loading again at the third question asks the third',/^Question 3 of 3/.test(r.kick)&&r.n===2&&r.pick===a.pick,r);
 await press(p,await right(p));const three=await look(p);await again(p);r=await look(p);T('loading again on the last panel shows the score, and nothing moves',/You got 2 of 3/.test(r.text)&&r.n===3&&near(r.apv,three.apv)&&near(r.opp,three.opp)&&r.aces===0,r);
 await press(p,'next');r=await look(p);T('Back to work ends it: no box, no round, no walkout',!r.box&&!r.up&&!r.kept&&r.skips===0,r);
 await again(p);r=await look(p);T('and it does not come back after that',!r.box&&!r.up&&!r.kept&&r.skips===0&&r.asked===a.asked,r);await p.context().close()}

/* ---- three from three pays once ---- */
{const p=await open();await goIn(p);const was=await p.evaluate(()=>S.aces);for(let i=0;i<3;i++){await press(p,await right(p));if(i<2){await again(p);await press(p,'next')}}
 let r=await look(p);const won=/Three from three earns (.+?) papers/.exec(r.text)?.[1];T('three right answers earn the prize',r.aces===was+1&&!!won,[r.aces,r.text]);
 await again(p);await again(p);r=await look(p);T('loading the last panel again says the same prize and pays nothing more',r.aces===was+1&&/Three from three earns (.+?) papers/.exec(r.text)?.[1]===won&&/You got 3 of 3/.test(r.text),[r.aces,won,r.text]);
 await press(p,'next');await again(p);r=await look(p);T('and once it is over, loading again pays nothing either',r.aces===was+1&&!r.box&&!r.kept,r);await p.context().close()}

/* ---- leaving on purpose is charged once, and only then ---- */
{const p=await open();await goIn(p);await again(p);const a=await look(p);await p.keyboard.press('Escape');await p.waitForTimeout(150);let r=await look(p);
 T('Escape after loading again is a walkout: the rivals gain 2 and remember it',!r.box&&!r.up&&!r.kept&&r.skips===1&&near(r.opp,a.opp+2)&&/left question time early/.test(r.toast),r);
 await again(p);const s=await look(p);T('and loading again afterwards neither brings it back nor charges twice',!s.box&&!s.up&&s.skips===1&&near(s.opp,r.opp),s);await p.context().close()}
{const p=await open();await goIn(p);await press(p,await right(p));await again(p);const a=await look(p);await p.keyboard.press('Escape');await p.waitForTimeout(150);const r=await look(p);
 T('walking out part way through, after loading again, is charged once',!r.up&&!r.kept&&r.skips===1&&near(r.opp,a.opp+2),[a.opp,r.opp,r.skips]);await p.context().close()}

/* ---- the seconds to reply carry on, and there is one clock ---- */
{const p=await open();await goIn(p);await p.waitForTimeout(1500);await again(p);let r=await look(p);
 T('the seconds already used are not handed back',r.up&&r.left<=13700&&r.left>=11000,r.left);T('and the bar starts where it had got to',parseFloat(r.bar)<=-1.3,r.bar);
 /* a hidden tab stops the clock, and what is kept stops with it */
 const l=()=>p.evaluate(()=>S.round.l),hide=h=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))},h);
 await hide(true);await p.waitForTimeout(150);const h1=await l();await p.waitForTimeout(500);const h2=await l();T('while the tab is hidden the seconds stand still',h1===h2&&h1<r.left,[r.left,h1,h2]);
 await hide(false);await p.waitForTimeout(500);const h3=await l();T('and run again when it is back',h3<h2-300&&h3>h2-1500,[h2,h3]);
 /* near the end: it runs out once */
 await p.evaluate(()=>{clearTimeout(round.timer);round.left=700;round.at=0;askClock()});await p.waitForTimeout(150);await again(p);r=await look(p);const o=r.opp;T('a round kept with half a second to go comes back with half a second',r.up&&r.n===0&&r.left>0&&r.left<=700,[r.left,r.n,r.kick]);
 await p.waitForTimeout(1200);r=await look(p);T('then time runs out, once',/Out of time/.test(r.kick)&&r.n===1&&near(r.opp,o+3),[r.kick,r.n,o,r.opp]);
 await p.waitForTimeout(600);await again(p);await p.waitForTimeout(600);r=await look(p);T('and loading again does not run it out a second time',/Out of time/.test(r.kick)&&r.n===1&&near(r.opp,o+3),[r.kick,r.n,r.opp]);await p.context().close()}

/* ---- no time limit: none after loading again either ---- */
{const p=await open({...G,relaxed:true});await goIn(p);await again(p);const r=await look(p),t=await p.evaluate(()=>[round.timer,!!$('dlg').querySelector('.clock')]);
 T('with the time limit off, the round comes back with no clock',r.up&&/^Question 1 of 3/.test(r.kick)&&r.left===0&&!t[0]&&!t[1],[r.left,t]);await p.context().close()}

/* ---- the leaders' debate ---- */
{const p=await open({...G,camp:0});await p.evaluate(()=>{callElection()});await press(p,'debate');const a=await look(p);T('the debate starts from the polls',a.deb&&/^Leaders' debate, round 1 of 3/.test(a.kick)&&a.debated,a);
 await again(p);let r=await look(p);T('loading the page again brings the debate back, with the same three rounds',r.up&&r.deb&&/^Leaders' debate, round 1 of 3/.test(r.kick)&&r.pick===a.pick&&r.debated,r);
 await press(p,await right(p));const one=await look(p);await again(p);r=await look(p);T('a round won is counted once: approval up 3, rivals down 6',/That worked/.test(r.kick)&&r.deb&&near(one.apv,a.apv+3)&&near(one.opp,a.opp-6)&&near(r.apv,one.apv)&&near(r.opp,one.opp),[a.apv,one.apv,r.apv,a.opp,one.opp,r.opp]);
 await press(p,'next');await press(p,await right(p));await press(p,'next');await again(p);r=await look(p);T('loading again at the third round asks the third',/round 3 of 3/.test(r.kick)&&r.n===2&&r.right===2,r);
 await press(p,await right(p));await again(p);r=await look(p);T('a clean sweep is one debate won, however often the page loads',r.debates===a.debates+1&&/You got 3 of 3/.test(r.text)&&r.deb,[a.debates,r.debates,r.text]);
 await press(p,'next');r=await look(p);const polls=await p.evaluate(()=>[$('dlg').querySelector('h2').textContent,!!$('dlg').querySelector('[data-x=debate]'),S.terms]);
 T('Back to the campaign goes to the polls, once, with no second debate on offer',r.box&&!r.up&&!r.kept&&polls[0]==='Go to the polls?'&&!polls[1]&&polls[2]===G.terms&&r.debates===a.debates+1,[r,polls]);
 await again(p);r=await look(p);T('and after that the debate does not come back',!r.up&&!r.kept&&r.debated&&r.debates===a.debates+1,r);await p.context().close()}
{const p=await open({...G,camp:0});await p.evaluate(()=>{callElection()});await press(p,'debate');await again(p);await p.keyboard.press('Escape');await p.waitForTimeout(150);const r=await look(p);
 T('leaving the debate is as it was: it is over for the term, and nothing is charged',!r.box&&!r.up&&!r.kept&&r.debated&&r.skips===0,r);await p.context().close()}

/* ---- what else may be on screen first ---- */
// an hour away: the round was kept, and so was the time away. The away box comes first, then the round, and being away is not a walkout
{const mid={...G,round:{d:0,p:[3,5,8],n:1,r:1,f:null,l:9000,w:0,t:G.terms}},p=await open(mid,3600);let r=await look(p);
 T('after an hour away, the time away is told first',r.box&&!r.up&&/^Back from the bach/.test(r.kick)&&!!r.kept,r);
 await press(p,'ok');await p.waitForTimeout(150);r=await look(p);T('then the round comes back: question two of the same three, nine seconds left, nothing charged',r.up&&/^Question 2 of 3/.test(r.kick)&&r.pick==='3,5,8'&&r.right===1&&r.left===9000&&r.skips===0,r);await p.context().close()}
// a copy opened from a file, with a round under way in it. The box that asks about the copy shuts just as the round opens, and that isn't a walkout
{const p=await open(),file=path.join(process.cwd(),'round-copy.json');fs.writeFileSync(file,JSON.stringify({...G,pm:'Hemi',round:{d:0,p:[2,4,6],n:0,r:0,f:null,l:12000,w:0,t:G.terms}}));
 await p.setInputFiles('#file',file);await p.waitForFunction(()=>$('dlg').open);await press(p,'y');await p.waitForTimeout(300);let r=await look(p);
 T('opening a copy saved in the middle of question time brings its round with it',r.up&&/^Question 1 of 3/.test(r.kick)&&r.pick==='2,4,6'&&r.left===12000,r);T('and it is not walked out of',r.skips===0&&!/left question time/.test(r.toast),r);
 await p.keyboard.press('Escape');await p.waitForTimeout(150);await p.evaluate(()=>$('lastB').click());await p.waitForFunction(()=>$('dlg').open);await press(p,'y');await p.waitForTimeout(300);r=await look(p);const pm=await p.evaluate(()=>S.pm);
 T('the game it replaced comes back without that round, or the walkout from it',pm!=='Hemi'&&!r.box&&!r.up&&!r.kept&&r.skips===0,[pm,r]);fs.unlinkSync(file);await p.context().close()}

/* ---- a round that doesn't add up is no round, and costs nothing ---- */
{const p=await open(),t=G.terms,ok={d:0,p:[3,5,8],n:1,r:1,f:null,l:9000,w:0,t};
 let r=await p.evaluate(([ok,t])=>{const g={...JSON.parse(JSON.stringify(S)),round:null},C=x=>clean({...g,...x}).round,o={};
  o.good=JSON.stringify(C({round:ok}))===JSON.stringify(ok);o.none=clean(g).round===null&&!('round' in g&&g.round);const old={...g};delete old.round;o.old=clean(old).round===null;
  const bad={'not a round':'x','a list':[1,2,3],'no questions':{...ok,p:null},'two questions':{...ok,p:[3,5]},'the same question twice':{...ok,p:[3,3,8]},'a question that does not exist':{...ok,p:[3,5,9999]},'a question that is not a number':{...ok,p:[3,'5',8]},
   'too many answered':{...ok,n:4},'a question waiting after the third':{...ok,n:3},'more right than answered':{...ok,r:2},'a reply to nothing':{...ok,n:0,r:0,f:'a'},'a reply that is not one':{...ok,f:'zz'},'a debate reply in question time':{...ok,f:'v'},
   'another term':{...ok,t:t-1},'no term':{...ok,t:undefined},"the Archivist's question out of place":{...ok,p:[3,CLUE_Q,8]},'a debate nobody started':{...ok,d:1,p:[0,1,2]}};
  o.bad=Object.keys(bad).filter(k=>C({round:bad[k]})!==null);o.term1=clean({...g,terms:1,round:{...ok,t:1}}).round===null;
  o.deb=JSON.stringify(C({debated:true,round:{...ok,d:1,p:[0,1,2],f:'v'}}))===JSON.stringify({...ok,d:1,p:[0,1,2],f:'v',l:0});o.clue=C({round:{...ok,p:[CLUE_Q,5,8]}})?.p[0]===CLUE_Q;
  o.left=[C({round:{...ok,l:-5}}).l,C({round:{...ok,l:9e9}}).l,C({round:{...ok,l:'x'}}).l,C({round:{...ok,f:'a',l:400}}).l].join();o.prize=[C({round:{...ok,n:3,r:3,f:'a',w:500}}).w,C({round:{...ok,n:3,r:2,f:'a',w:500}}).w,C({round:{...ok,n:3,r:3,f:'a',w:-1}}).w].join();return o},[ok,t]);
 T('a well-formed round is kept as it is',r.good,r);T('a game with no round has none, and neither does a save from before rounds were kept',r.none&&r.old,r);T('a mangled round is dropped, whatever is wrong with it',!r.bad.length,r.bad);
 T('there is no question time in a first term',r.term1);T("a debate under way is kept, and so is the Archivist's question when it comes first",r.deb&&r.clue,r);T('the seconds left stay inside fifteen, and only a clean sweep has a prize',r.left==='15000,15000,15000,0'&&r.prize==='500,0,0',[r.left,r.prize]);
 /* and through the browser: the page shuts with a mangled round in the game */
 await p.evaluate(()=>{S.round={d:0,p:[3,3,8],n:9,r:1,f:'zz',l:-4,t:S.terms}});const a=await look(p);await again(p);r=await look(p);
 T('a save with a mangled round opens as an ordinary game: no box, no round, no charge',!r.box&&!r.up&&!r.kept&&r.skips===0&&near(r.opp,a.opp)&&near(r.apv,a.apv)&&r.brief===null,r);
 const names=await p.evaluate(()=>Object.keys(localStorage).sort().join());T('and it was not set aside as damaged',!/unreadable|move/.test(names)&&/beehive-save-v1,/.test(names),names);
 /* a round from another term in a live game is dropped the moment it's looked at */
 await p.evaluate(()=>{S.round={d:0,p:[3,5,8],n:0,r:0,f:null,l:9000,w:0,t:S.terms-1};resumeRound()});r=await look(p);T('a round left over from another term is dropped, not played',!r.box&&!r.up&&!r.kept,r);await p.context().close()}

T('no errors',!errs.length,errs);// a fall of government that's due waits for the round, loaded again or not
{const p=await open({...G,conf:0,round:{d:0,p:[0,1,2],n:1,r:0,f:null,l:9000,w:0,t:G.terms}}),due=await p.evaluate(()=>fallDue()),a=await look(p);
 T('a round the page shut on comes back before a fall that is due',due&&a.up&&a.n===1&&a.pick==='0,1,2'&&!/lost confidence/.test(a.text),[due,a.up,a.n,a.pick,a.text.slice(0,60)]);await p.context().close()}
// a tab that has lost the game to another finds out as it saves the reply
{const p=await open({...G,round:{d:0,p:[0,1,2],n:1,r:0,f:null,l:9000,w:0,t:G.terms}}),n=errs.length;
 const r=await p.evaluate(()=>{Storage.prototype.getItem=function(k){return /-tab$/.test(k)?'someone-else':null};reply(QUESTIONS[round.pick[round.n]].k);return [!!round,paused]});await p.waitForTimeout(200);
 T('a reply in a tab that has just lost the game ends the round there without an error',!r[0]&&r[1]&&errs.length===n,[r,errs.slice(n)]);errs.length=n;await p.context().close()}
console.log('FAILED',bad);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
