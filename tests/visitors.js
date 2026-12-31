// The visitor count: who is counted, exactly what is sent, that each thing is sent once, and that players are told. Nothing really goes to Aptabase
const {chromium,GAME,OLD}=require('./play'),page=require('../build.js');(async()=>{const b=await chromium.launch(),errs=[];let bad=0,r;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const LIVE='https://hgd69ghg8t-lgtm.github.io/beehive/',KEYED=/const VISITS=\{key:"[^"]*"/,TEST='A-EU-0000000000',html=(beta,key=TEST)=>{const t=page(beta);if(!KEYED.test(t))throw Error('no key to swap');return t.replace(KEYED,`const VISITS={key:"${key}"`)};
// a browser of its own, with a pretend Aptabase. o.answer: how that behaves
const open=async(url=LIVE,o={})=>{const {answer,init,key,robot,go,...opts}=o,c=await b.newContext({viewport:{width:1366,height:768},...opts}),sent=[],asked=[];
 if(!robot)await c.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}));if(init)await c.addInitScript(init);
 await c.route(/^https?:/,q=>{const R=q.request(),u=R.url();if(/\.html$|\/beehive\/(beta\/)?$/.test(new URL(u).pathname))return q.fulfill({contentType:'text/html; charset=utf-8',body:html(u.includes('/beta/'),key)});
  if(R.method()==='GET'&&u===new URL(u).origin+'/beehive/headlines.json')return q.fulfill({contentType:'application/json',body:'{}'}); // this week's headlines, from the game's own site. Exactly this address, so it can't carry anything about a player
  asked.push(u);if(R.method()==='POST')sent.push({url:u,head:R.headers(),body:R.postDataJSON()});if(answer==='blocked')return q.abort('blockedbyclient');return q.fulfill({status:answer||200,headers:{'access-control-allow-origin':'*'},body:'{}'})});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.sent=sent;p.asked=asked;p.names=()=>sent.map(x=>x.body.eventName).join();await p.goto(url,go);await p.waitForTimeout(400);return p};
// a quiet game, so nothing but the test moves it on
const quiet=x=>{releaseBird=()=>{};$('dlg').open&&$('dlg').close();Object.assign(S,{tut:-1,guide:0,partner:'farm',tips:TIPS.map(t=>t.id),nextBrief:1e9,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,nextNews:1e9,nextBird:1e9},x);save()};
// n: how many counts should have arrived by now. A slow machine can take longer than any fixed wait. After that, time for one too many to show itself
const wait=async(p,n=0)=>{for(let i=0;p.sent.length<n&&i<200;i++)await p.waitForTimeout(50);await p.waitForTimeout(350)};
const jobs=[];

jobs.push(async()=>{ // what is sent
 const p=await open(LIVE,{go:{referer:'https://www.example.org/a/private/page?q=1'}});await p.evaluate(()=>{S.pm='Hinemoa';S.forms=123456;save()});await p.waitForTimeout(1200);
 T('opening the game is counted, once',p.names()==='opened',p.names());const {url,head,body}=p.sent[0];
 T('it goes to the place the key names, with the key',url==='https://eu.aptabase.com/api/v0/event'&&head['app-key']===TEST&&head['content-type']==='application/json'&&!head.cookie,[url,head]);
 const {timestamp,sessionId,...rest}=body;T('and this is all it says',JSON.stringify(rest)===JSON.stringify({eventName:'opened',systemProps:{isDebug:false,appVersion:await p.evaluate(()=>VERSION),sdkVersion:'beehive@1.0.0'},props:{device:'Computer',who:'new',from:'www.example.org'}}),rest);
 T('with the time, and a made-up number for the visit',Math.abs(Date.now()-Date.parse(timestamp))<20000&&/^\d{18}$/.test(sessionId)&&Math.abs(Date.now()/1000-+sessionId.slice(0,10))<20,[timestamp,sessionId]);
 await p.reload();await wait(p,2);T('a player with a game is not new',p.names()==='opened,opened'&&p.sent[1].body.props.who==='back',p.sent[1]);T('and a visit cannot be tied to the last one',p.sent[1].body.sessionId!==sessionId);
 T('the number is kept nowhere',!JSON.stringify(await p.evaluate(()=>({...localStorage}))).includes(p.sent[1].body.sessionId)&&!(await p.context().cookies()).length);
 // each step, the first time only
 await p.evaluate(quiet,{});await wait(p);await p.evaluate(()=>{S.terms=2});await wait(p);await p.evaluate(()=>{S.terms=5});await wait(p);await p.evaluate(()=>{S.laws=['team']});await wait(p);await p.evaluate(()=>{S.laws=CLAUSES.slice(0,3).map(c=>c.id)});await wait(p);await p.evaluate(()=>{S.done=true});await wait(p,8);
 const all='opened,opened,tour_over,first_election,fifth_term,first_clause,third_clause,finished';T('each step is counted as it happens',p.names()===all,p.names());
 T('and says only the kind of device',p.sent.slice(2).every(x=>JSON.stringify(x.body.props)==='{"device":"Computer"}'),p.sent.at(-1));T('in the same visit',new Set(p.sent.slice(1).map(x=>x.body.sessionId)).size===1);
 T('never the name, or anything else in the save',!/Hinemoa|123456/.test(JSON.stringify(p.sent.map(x=>[x.url,x.head,x.body]))));
 await p.evaluate(()=>{save()});await p.reload();await wait(p,9);T('and not again after a reload',p.names()===all+',opened',p.names());
 await p.evaluate(()=>{$('dlg').open&&$('dlg').close();eve=null;setTab('set');$('wipe').click();$('dlg').querySelector('[data-x=y]').click()});await wait(p);await p.evaluate(quiet,{terms:2});await wait(p);T('or after starting over',p.names()===all+',opened'&&await p.evaluate(()=>S.terms===2&&!S.laws.length),p.names());
 r=await p.evaluate(()=>{visitAt=Date.now()-3500000;const a=visitNo;report('x');const same=visitNo===a;visitAt=Date.now()-3700000;report('x');return [same,visitNo!==a].join()});T('an hour with nothing to count is a new visit',r==='true,true',r);await p.context().close()});

jobs.push(async()=>{ // swapping games
 const p=await open();await p.evaluate(quiet,{all:500,terms:3});await wait(p,3);const before=p.names(),copy=x=>p.evaluate(x=>{$('dlg').open&&$('dlg').close();useSave(clean({...JSON.parse(JSON.stringify(fresh())),all:9,...x}))},x);
 await copy({miles:[]});await p.evaluate(quiet,{terms:3});await wait(p);T('a step counted in one game is not counted again in another',before==='opened,tour_over,first_election'&&p.names()===before,p.names());
 await copy({miles:['fifth_term']});await p.evaluate(quiet,{terms:6});await wait(p);T('nor is one that a copy had already counted',p.names()===before&&await p.evaluate(()=>S.miles.join()==='tour_over,first_election,fifth_term'),p.names());
 await p.evaluate(()=>{save();localStorage.setItem(KEY,localStorage.getItem(KEY).slice(0,-9));broken='stop saving'});await p.reload();await wait(p,4);T('a player whose save is damaged is not new',await p.evaluate(()=>!!damaged)&&p.names()===before+',opened'&&p.sent.at(-1).body.props.who==='back',p.sent.at(-1));await p.context().close()});

jobs.push(async()=>{ // who isn't counted
 for(const [n,url,o] of [['a downloaded copy',GAME,{}],['the beta',LIVE+'beta/',{}],['a copy on another site','https://example.org/beehive/',{}],['a test',LIVE,{robot:true}],['a game with no key',LIVE,{key:''}]]){const p=await open(url,o);await p.evaluate(quiet,{terms:3});await wait(p);r=await p.evaluate(()=>{setTab('set');$('infoB').click();return [COUNTING,!/count|Aptabase/i.test($('dlg').textContent),/^About Beehive/.test($('dlg').textContent),S.miles.join('+')].join()});T('not counted: '+n,!p.asked.length&&r==='false,true,true,tour_over+first_election',[p.asked,r]);await p.context().close()}});

jobs.push(async()=>{ // when it can't get through
 for(const answer of ['blocked',500,400]){const p=await open(LIVE,{answer});await p.evaluate(quiet,{terms:3});await wait(p,3);r=await p.evaluate(()=>{const a=S.clicks;$('hive').click();return [S.clicks===a+1,broken===null,stumbles===0,!toasts.length].join()});T(`the game carries on when the count is ${answer}`,r==='true,true,true,true'&&p.sent.length===3,[r,p.names()]);await p.context().close()}
 const p=await open(LIVE,{init:()=>{delete window.fetch;window.fetch=undefined}});await p.evaluate(quiet,{terms:3});await wait(p);T('or the browser cannot send at all',await p.evaluate(()=>broken===null&&stumbles===0));await p.context().close()});

jobs.push(async()=>{ // older saves, and mangled ones
 const p=await open();r=await p.evaluate(old=>Object.entries(old).filter(([,o])=>{const g=clean(o);return g.miles.join()!==MILES.filter(m=>m.at(g)).map(m=>m.id).join()}).map(x=>x[0]),OLD);T('older saves open with what they had done already noted',!r.length,r);
 r=await p.evaluate(o=>[clean({...o,miles:['finished','nope','finished',3]}).miles.join(),clean({...o,miles:7}).miles.length].join('|'),OLD.v38);T('junk is ignored',r==='finished|0',r);
 const n=p.sent.length;for(const v of ['v10','v30-done','v38']){await p.evaluate(o=>{$('dlg').open&&$('dlg').close();S=fresh();S.miles=[];useSave(clean(o))},OLD[v]);await wait(p)}T('so opening one sends no old news',p.sent.length===n,p.names());await p.context().close()});

jobs.push(async()=>{ // on screen
 for(const [n,o] of [['desktop',{}],['phone',{viewport:{width:360,height:640},isMobile:true,hasTouch:true}],['small phone',{viewport:{width:320,height:568},isMobile:true,hasTouch:true}],['side',{viewport:{width:640,height:360},isMobile:true,hasTouch:true}]]){const p=await open(LIVE,o);await p.evaluate(quiet,{terms:3});for(const big of [0,2]){r=await p.evaluate(big=>{S.big=big;looks();setTab('set');$('opts').open=false;paint();const e=$('infoB');e.scrollIntoView({block:'center'});const a=e.getBoundingClientRect(),v=$('verS').getBoundingClientRect();return [a.height>=44,a.left>=0&&v.right<=a.right,$('verS').textContent==='Version '+VERSION].join()},big);T(`${n} text ${big}: the info button fits, and shows the version`,r==='true,true,true',r);await p.waitForTimeout(3500*!big);await p.screenshot({path:`visitors ${n} ${big} button.png`});
   await p.click('#infoB');await p.waitForTimeout(150);r=await p.evaluate(()=>{const d=$('dlg'),D=d.getBoundingClientRect(),q=d.querySelector('button.opt').getBoundingClientRect(),h=d.querySelector('h2').getBoundingClientRect();return [d.scrollWidth<=d.clientWidth,q.bottom<=Math.min(D.bottom,innerHeight)+1,h.top>=D.top-1,D.left>=0&&D.right<=innerWidth].join()});T(`${n} text ${big}: the box fits, with its way out showing`,r==='true,true,true,true',r);await p.screenshot({path:`visitors ${n} ${big} box.png`});await p.click('dialog [data-x=ok]');T(`${n} text ${big}: and it closes`,await p.evaluate(()=>!$('dlg').open))}
  if(n==='desktop'){r=await p.locator('#p-set').ariaSnapshot();T('a screen reader hears what the button is for',/button "Version \d+\.\d+\.\d+ ?, about this game"/.test(r),r)}await p.context().close()}});

const last=p=>p.sent.at(-1).body,props=(p,n)=>p.sent.filter(x=>x.body.eventName===n).map(x=>{const {device,...o}=x.body.props;return Object.values(o).join('/')}).join();
const PHONE={viewport:{width:390,height:844},isMobile:true,hasTouch:true};
jobs.push(async()=>{ // the tour, step by step
 for(const [n,o] of [['desktop',{}],['phone',PHONE]]){const p=await open(LIVE,o),on=async(f,k)=>{await p.evaluate(f);await wait(p,k)};await on(()=>{releaseBird=()=>{}},1);const start=p.names();
  await on(()=>{nextStep();if(naming)nextStep()},2);const a=p.names();await on(()=>{S.forms=15},3);const b=p.names();await on(()=>{S.own[0]=1},4);const c=p.names();
  T(`${n}: each step of the tour is counted as it's reached`,[start,a,b,c].join('|')==='opened|opened,tour_start|opened,tour_start,tour_stamped|opened,tour_start,tour_stamped,tour_hired',[start,a,b,c]);
  await on(()=>{endTour()},5);T(`${n}: and the end says it was finished`,last(p).eventName==='tour_over'&&props(p,'tour_over')==='finished',last(p));
  await on(()=>{startTour()});await on(()=>{S.tut=3});await on(()=>{endTour(true)});T(`${n}: a replay isn't counted`,p.sent.length===5,p.names());
  await p.reload();await wait(p,6);await on(()=>{startTour()});T(`${n}: nor one after a reload`,p.names().endsWith('tour_over,opened'),p.names());await p.context().close()}
 for(const [n,f,want] of [['waved away at the welcome',()=>endTour(true),'opened,tour_over|knew it'],['skipped halfway',()=>{S.tut=2;reportMiles();endTour(true)},'opened,tour_start,tour_stamped,tour_over|skipped']]){const p=await open();await p.evaluate(f);await wait(p,want.split(',').length);T('the tour says it was '+n,p.names()+'|'+props(p,'tour_over')===want,[p.names(),props(p,'tour_over')]);await p.context().close()}
 // someone who was past the tour before its steps were counted, and replays it now
 const p=await open(LIVE,{init:()=>{if(!localStorage.getItem('beehive-save-v1'))localStorage.setItem('beehive-save-v1',JSON.stringify({v:1,terms:1,tut:-1,forms:50,own:[3],miles:['tour_over'],t:Date.now()}))}});await wait(p,1);await p.evaluate(()=>{$('dlg').open&&$('dlg').close();startTour();S.tut=3});await wait(p);T('a player who was already past the tour sends none of its steps',p.names()==='opened',p.names());await p.context().close()});

jobs.push(async()=>{ // coming back on another day. The game was last played at `at`, on a pretend clock that starts at noon
 const noon=()=>new Date(2027,2,10,12).getTime(),H=36e5,D=24*H,visit=async(ago,more={},o={})=>{const now=noon();return open(LIVE,{...o,init:`{const real=Date.now,off=${now}-real();globalThis.skip=0;Date.now=()=>real()+off+skip;if(!localStorage.getItem('beehive-save-v1'))localStorage.setItem('beehive-save-v1',${JSON.stringify(JSON.stringify({v:1,terms:3,tut:-1,guide:0,all:500,miles:['tour_over','first_election'],t:now-ago,...more}))})}`})};
 for(const [n,ago,want] of [['ten minutes later',H/6,''],['that morning',5*H,''],['the next day',20*H,'1 day/first'],['two days later',2*D,'2 to 6 days/first'],['six days later',6*D,'2 to 6 days/first'],['a week later',7*D,'7 to 29 days/first'],['43 days later',43*D,'30 days or more/first'],['with a clock that went backwards',-3*D,'']]){const p=await visit(ago);await wait(p,want?2:1);T('back '+n+': '+(want||'not counted'),props(p,'came_back')===want&&p.names()===(want?'opened,came_back':'opened'),[p.names(),props(p,'came_back')]);await p.context().close()}
 const p=await visit(20*H);await wait(p,2);const {timestamp,sessionId,...rest}=last(p);T('and this is all it says',JSON.stringify(rest)===JSON.stringify({eventName:'came_back',systemProps:{isDebug:false,appVersion:await p.evaluate(()=>VERSION),sdkVersion:'beehive@1.0.0'},props:{device:'Computer',gap:'1 day',time:'first'}}),rest);
 await p.evaluate(()=>{$('dlg').open&&$('dlg').close();save()});await p.evaluate(D=>{skip+=D},D);await wait(p,3);T('a tab left open overnight counts too, as another time',props(p,'came_back')==='1 day/first,1 day/again',props(p,'came_back'));
 await p.evaluate(H=>{skip+=11.9*H},H);await wait(p);const n=p.sent.length;await p.evaluate(H=>{skip+=.2*H},H);await wait(p);T('playing past midnight is not coming back',p.sent.length===n&&await p.evaluate(()=>new Date(Date.now()).getHours()===0),[p.names(),await p.evaluate(()=>new Date(Date.now()).getHours())]);
 T('and the game holds only that it has happened',await p.evaluate(()=>S.miles.join())==='tour_over,first_election,came_back',await p.evaluate(()=>S.miles));await p.context().close();
 const q=await open();await wait(q,1);T('a new player has not come back',q.names()==='opened',q.names());await q.context().close();
 const z=await visit(20*H,{},{timezoneId:'Pacific/Auckland'});await wait(z,2);T('days are the player\'s own',props(z,'came_back')==='1 day/first',props(z,'came_back'));await z.context().close()});

jobs.push(async()=>{ // errors that stop the game
 const p=await open();await p.evaluate(quiet,{pm:'Hinemoa'});await wait(p,2);await p.evaluate(()=>{weather=function weather(){throw new TypeError('no such thing as Hinemoa')}});await wait(p,3);const b=last(p);
 T('the game stopping is counted, once, with what went wrong',p.names()==='opened,tour_over,stopped'&&b.props.error==='no such thing as …'&&Object.keys(b.props).join()==='device,error,at',b);{const [,f,l,c]=/^(\w+) (\d+):(\d+)$/.exec(b.props.at)||[];T('and where, but not the address: the very line and column in index.html',f==='loop'&&html(false).split('\n')[l-1].slice(c-1).startsWith('weather('),b.props.at)}T('never the name',!/Hinemoa/.test(JSON.stringify(b)));
 T('and the player is still told',await p.evaluate(()=>/The game has stopped/.test($('dlg').textContent)));await p.context().close();
 const q=await open(LIVE,{answer:'blocked'});await q.evaluate(quiet,{});await wait(q,2);await q.evaluate(()=>{weather=()=>{throw null}});await wait(q,3);T('even when the count is blocked and the error is nothing at all',await q.evaluate(()=>/The game has stopped/.test($('dlg').textContent))&&last(q).props.error==='null',last(q));
 await q.evaluate(()=>{broken=null;stumbles=0;$('dlg').close();let n=0;weather=()=>{if(n++<2)throw Error('a stumble')}});const n=q.sent.length;await wait(q);T('two stumbles and a recovery are not counted',q.sent.length===n&&await q.evaluate(()=>broken===null),q.names());
 r=await q.evaluate(()=>[['TypeError: x\n    at paint (https://a.b/beehive/?x=1:12:34)\n    at loop (https://a.b/beehive/:5:6)'],['Error: y\n    at https://a.b/beehive/:7:8'],['Error: y\n    at Object.at [as p] (https://a.b/beehive/:7:8)'],['paint@https://a.b/beehive/:12:34\nloop@https://a.b/beehive/:5:6'],['@https://a.b/beehive/:7:8'],['https://a.b/beehive/:7:8'],['paint@https://a.b/beehive/:12:34\nglobal code@https://a.b/beehive/:1:1'],['Error: Hinemoa said so'],[undefined]].map(([s])=>whereIn(s)).join('|'));
 T('the place is read the way each browser writes it',r==='paint 12:34|? 7:8|Object.at 7:8|paint 12:34|? 7:8|? 7:8|paint 12:34||',r);await q.context().close()});

jobs.push(async()=>{ // leaving a browser out
 for(const [n,o] of [['desktop',{}],['phone',PHONE]]){const p=await open(LIVE,o),box=()=>p.evaluate(()=>{$('dlg').open&&$('dlg').close();setTab('set');$('infoB').click();return $('dlg').textContent}),taps=async k=>{for(let i=0;i<k;i++)await p.locator('dialog .ver')[o.hasTouch?'tap':'click']()};await p.evaluate(quiet,{});await wait(p,2);
  await box();await taps(6);const six=await p.evaluate(()=>leftOut());await box();await taps(6);T(`${n}: six taps do nothing, and don't add up`,!six&&!await p.evaluate(()=>leftOut()));
  await taps(1);r=await p.evaluate(()=>[leftOut(),$('dlg').open,$('dlg').textContent]);T(`${n}: seven leave this browser out, and the box says so`,r[0]&&r[1]&&/Nothing, in this browser/.test(r[2])&&!/Aptabase|we can see/.test(r[2]),r);
  const before=p.sent.length;await p.evaluate(()=>{$('dlg').close();S.terms=5});await wait(p);await p.evaluate(()=>save());await p.reload();await wait(p);await p.evaluate(()=>{$('dlg').open&&$('dlg').close();weather=()=>{throw Error('x')}});await wait(p);T(`${n}: then nothing is sent, not even after a reload`,p.sent.length===before&&await p.evaluate(()=>broken==='x'),p.names());
  await p.reload();await wait(p);await p.evaluate(()=>{$('dlg').open&&$('dlg').close();setTab('set');$('wipe').click();$('dlg').querySelector('[data-x=y]').click()});T(`${n}: or after starting over`,await p.evaluate(()=>leftOut())&&p.sent.length===before,p.names());
  await p.evaluate(quiet,{terms:5});await box();await taps(7);T(`${n}: seven more put it back`,await p.evaluate(()=>!leftOut()&&/we can see/.test($('dlg').textContent)&&localStorage.getItem('beehive-uncounted')===null));await p.evaluate(()=>$('dlg').close());await wait(p);T(`${n}: with no old news to send`,p.sent.length===before,p.names());
  await p.reload();await wait(p,before+1);T(`${n}: and visits count again`,p.sent.length===before+1&&last(p).eventName==='opened',p.names());await p.context().close()}
 const p=await open(LIVE+'beta/');await p.evaluate(quiet,{});await p.evaluate(()=>{setTab('set');$('infoB').click();for(let i=0;i<8;i++)$('dlg').querySelector('.ver').click()});T('on the beta, which counts nobody, seven taps do nothing',await p.evaluate(()=>!leftOut()&&!Object.keys(localStorage).some(k=>/uncounted/.test(k))));await p.context().close()});

await Promise.all(jobs.map(j=>j()));
// what players are told
{const p=await open();await p.evaluate(quiet,{});await p.evaluate(()=>setTab('set'));await p.click('#infoB');r=[await p.evaluate(()=>$('dlg').textContent)];T('the box says what is counted, and by whom',[/opened/,/which site/,/country and region/,/device and browser/,/how far/,/tour/,/another day/,/if the game stops/,/no cookies/,/Aptabase/].every(x=>x.test(r[0])),r[0]);await p.context().close()}
T('PRIVACY.md says the same',[/opened/,/which site/,/another day/,/each step of the tour/,/what went wrong/,/country and region/,/device and browser/,/no cookies/,/our own visits/].every(x=>x.test(require('fs').readFileSync(require('path').join(__dirname,'..','PRIVACY.md'),'utf8'))));
// without this the game counts nobody
T('there is a key to count with',/const VISITS=\{key:"A-(EU|US)-\w+"/.test(page()),'Put the App Key from Aptabase in VISITS, in src/content.js');
T('no errors',!errs.length,errs);console.log('FAILED',bad);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
