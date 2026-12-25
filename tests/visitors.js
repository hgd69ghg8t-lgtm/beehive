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

await Promise.all(jobs.map(j=>j()));
// what players are told
{const p=await open();await p.evaluate(quiet,{});await p.evaluate(()=>setTab('set'));await p.click('#infoB');r=[await p.evaluate(()=>$('dlg').textContent)];T('the box says what is counted, and by whom',[/opened/,/which site/,/country and region/,/device and browser/,/how far/,/no cookies/,/Aptabase/].every(x=>x.test(r[0])),r[0]);await p.context().close()}
// without this the game counts nobody
T('there is a key to count with',/const VISITS=\{key:"A-(EU|US)-\w+"/.test(page()),'Put the App Key from Aptabase in VISITS, in src/content.js');
T('no errors',!errs.length,errs);console.log('FAILED',bad);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
