// One check for each thing the audit of the game found, all fixed in version 1.0.2: keys on boxes, a hidden tab, time away, and messages that pile up
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
// a game from an older version, opened as if it was saved a moment ago and with its part's card read, so nothing is waiting to be said. ago: saved that many milliseconds back
const open=async(x={},o={},first)=>{const c=await b.newContext({viewport:{width:1280,height:800},...o});if(first)await first(c);await c.addInitScript(s=>{if(!localStorage.getItem('beehive-save-v1'))localStorage.setItem('beehive-save-v1',JSON.stringify({...s,t:Date.now()-(s.ago||0)}))},{...OLD['v28-promise'],card:5,...x});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(200);return p};
const jobs=[];
/* 1: the Diary Secretary waits for an answer you can't afford, without a word */
jobs.push(async()=>{const p=await open({cab:['diary']}),r=await p.evaluate(()=>{
  Object.assign(S,{forms:0,scandal:null,gaffe:null,nextBird:1e9,nextNews:1e9,nextAsk:1e9,nextGaffe:1e9,nextMove:1e9,hon:HONOURS.map((_,i)=>i),goals:[{k:'bird',n:1e9}]});toasts.length=0;
  const v=o=>o.g?(o.g[0].a||0)/2+(o.g[1].a||0)/2:o.a||0,want=()=>{const o=brief().o;return o[v(o[0][1])>=v(o[1][1])?0:1][1]};
  S.brief=BRIEFS.findIndex((_,i)=>{S.brief=i;return priceOf(want())>baseFps()*90});S.briefAge=0;tray();
  let said=0;const tt=toast;toast=t=>{said++;tt(t)};for(let i=0;i<410;i++)step(.1);
  const o={said,queued:toasts.length,open:S.brief!==null,short:priceOf(want())>S.forms};S.forms=priceOf(want())+1;step(.1);o.then=S.brief===null;
  toast=tt;toasts.length=0;for(let i=0;i<50;i++)toast('Message '+i);o.most=toasts.length;o.last=toasts.at(-1);return o});
 T('the Diary Secretary waits quietly for an answer you cannot afford, then gives it',r.short&&r.open&&r.said<=1&&r.queued<=1&&r.then,r);
 T('only a few messages wait, and the newest is kept',r.most<=6&&r.last==='Message 49',r);await p.context().close()});
/* and gives the only answer when there's just one, as when a story that ended well is met on the campaign trail. Looking for a second one stopped the game */
jobs.push(async()=>{const p=await open({cab:['diary']}),r=await p.evaluate(()=>{const o={ones:0,stuck:[]};
  for(const X of TALES)for(const end of Object.keys(X.end)){Object.assign(S,{cab:['diary'],laws:CLAUSES.slice(0,4).map(c=>c.id),forms:1e12,scandal:null,gaffe:null,camp:60,past:{[X.id]:end},trail:'tale:'+X.id,brief:'trail',briefAge:0});tray();if(brief().o.length<2)o.ones++;for(let i=0;i<12&&S.brief==='trail';i++)try{staffWork(1)}catch(e){o.stuck.push(X.id+' '+end+' '+e.message);break}if(S.brief==='trail'&&!o.stuck.length)o.stuck.push(X.id+' '+end)}return o});
 T('the Diary Secretary can give the only answer there is',r.ones>0&&!r.stuck.length,[r.ones,r.stuck.slice(0,3)]);await p.context().close()});
/* every button can be read in high contrast */
jobs.push(async()=>{const p=await open({contrast:true}),bad=new Set();let seen=0;for(const forms of [0,1e30])for(const t of ['hire','ups','cab','elect','reg','goals','bud','set']){
  await p.evaluate(([forms,t])=>{Object.assign(S,{terms:9,seats:88,forms,cab:['stat'],ups:[],works:REGIONS.map(()=>0),brief:8});looks();tray();setTab(t);paint()},[forms,t]);await p.waitForTimeout(350); // a page is brought up to date a few times a second
  const r=await p.evaluate(()=>{const n=c=>(c.match(/[\d.]+/g)||[]).map(Number),lum=c=>{const [r,g,b]=n(c).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},bg=e=>{for(;e;e=e.parentElement){const c=getComputedStyle(e,e.matches('.hex')?'::before':null).backgroundColor,a=n(c);if(a.length<4||a[3]>.99)return c}return 'rgb(0, 0, 0)'},o=[];let seen=0;
   for(const e of document.querySelectorAll('main button,main button *,.price,.price *')){if(!e.getClientRects().length||![...e.childNodes].some(x=>x.nodeType===3&&x.data.trim())||e.closest('svg,.sr'))continue;seen++;const a=lum(getComputedStyle(e).color),b=lum(bg(e)),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(k<4.5)o.push(e.textContent.trim().slice(0,24)+' '+k.toFixed(1))}return [seen,o]});seen+=r[0];r[1].forEach(x=>bad.add(t+': '+x))}
 T('every button can be read in high contrast',seen>300&&!bad.size,[seen,bad.size,[...bad].slice(0,6)]);await p.context().close()});
/* 2: a second Enter, a held Enter or a double click can't choose something that can't be undone */
const hold=async(p,ms)=>{const t=Date.now();while(Date.now()-t<ms){await p.keyboard.down('Enter');await p.waitForTimeout(30)}await p.keyboard.up('Enter')}; // a held key repeats
jobs.push(async()=>{const p=await open(),ev=f=>p.evaluate(f),state=()=>ev(()=>[S.terms,S.seats,S.laws.length,S.picks,S.camp,S.partner,S.pending,S.talks?1:0].join());
 await ev(()=>{setTab('set');$('opts').open=true});await p.focus('#wipe');let was=await state();
 await p.keyboard.press('Enter');await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.keyboard.press('Enter');
 let r=await ev(()=>[$('dlg').open,document.activeElement.tagName,$('dlg').querySelector('h2').textContent]);T('Enter twice on Start over erases nothing',await state()===was&&r.join()==='true,H2,Start over?',r);
 // quicker than a person: a click that lands on Erase within 300 ms of the box opening
 await ev(()=>{addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('dialog'))globalThis.landed=Date.now()-sureAt},true)});
 const at=await ev(()=>{const r=$('dlg').querySelector('[data-x=y]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});let quick=null;
 for(let i=0;i<6&&quick===null;i++){await ev(()=>{$('dlg').close();globalThis.landed=null;$('wipe').click()});await p.mouse.click(...at);const ms=await ev(()=>landed);if(ms!==null&&ms<=300)quick=[ms,await state()===was,await ev(()=>$('dlg').open)]}
 T('a click in the first 300 ms does not count',quick&&quick[1]&&quick[2],quick);
 await ev(()=>$('dlg').close());await p.focus('#wipe');await p.keyboard.press('Enter');await p.waitForTimeout(350);await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.waitForTimeout(100);r=await ev(()=>[S.terms,S.seats,$('dlg').open]);T('and Tab then Enter still erases it',r.join()==='1,0,false',r);await p.context().close()});
jobs.push(async()=>{const p=await open(),ev=f=>p.evaluate(f),state=()=>ev(()=>[S.terms,S.seats,S.laws.length,S.picks,S.camp,S.partner,S.pending,S.talks?1:0].join());
 await ev(()=>{S.seats=170;setTab('elect');paint()});await p.focus('#conB');let was=await state();await hold(p,900);
 let r=await ev(()=>[$('dlg').open,document.activeElement.tagName,$('dlg').querySelector('h2').textContent]);T('holding Enter on the convention button only opens the question',await state()===was&&r.join()==='true,H2,Hold a constitutional convention?',r);
 // every box with a choice that can't be undone opens on its heading, where Enter does nothing
 const boxes={'Call an election?':()=>{S.age=TERM.call;S.term=1e14;S.camp=null;callElection()},'Go to the polls?':()=>{S.camp=0;callElection()},'Hold a constitutional convention?':()=>{S.camp=null;convene()},
  'Add a clause':()=>{S.picks=1;pickLaw()},'Form a government':()=>{S.picks=0;S.pending=true;coalition(0)},'Coalition deal':()=>{S.pending=false;S.talks={t:0};S.partner=null;haggle(PARTNERS[0].id)},'Start over?':()=>{S.talks=null;S.partner='farm';$('wipe').click()}},bad=[];
 for(const k in boxes){await ev(()=>{S.picks=0;S.pending=false;$('dlg').close()});await ev(boxes[k]);await p.waitForTimeout(350);was=await state();const f=await ev(()=>document.activeElement.tagName+' '+$('dlg').open);await hold(p,200);if(f!=='H2 true'||await state()!==was)bad.push([k,f,was,await state()])}
 T('each of those boxes opens on its heading, and Enter there chooses nothing',!bad.length,bad);
 await ev(()=>{S.picks=0;S.pending=false;S.talks=null;S.partner='farm';$('dlg').close();setTab('set')});await p.setInputFiles('#file',{name:'copy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(OLD.v26))});await p.waitForFunction(()=>$('dlg').open);
 was=await state();await hold(p,200);await p.waitForTimeout(350);await hold(p,200);r=await ev(()=>[document.activeElement.tagName,$('dlg').querySelector('h2').textContent]);T('and so does Open this copy',await state()===was&&r.join()==='H2,Open this copy?',r);await p.context().close()});
/* 3: back after hours away with "Form a government" still to answer: the report comes once you've chosen */
jobs.push(async()=>{const p=await open({pending:true,partner:null,age:0,ago:6*36e5}),ev=f=>p.evaluate(f);
 let r=await ev(()=>[$('dlg').querySelector('h2').textContent.slice(0,17),S.forms>1e6,S.pending]);T('back after six hours, the choice comes first',r.join()==='Form a government,true,true',r);
 await p.click('dialog [data-x=farm]');await p.waitForFunction(()=>$('dlg').open||S.partner==='farm');await p.waitForTimeout(150);T('then the partner, who wants one more thing',await ev(()=>/^One more thing/.test($('dlg').textContent)));await p.click('dialog [data-x=n]');await p.waitForTimeout(150);
 r=await ev(()=>[S.partner,$('dlg').open&&$('dlg').querySelector('h2').textContent,/processed .*\d.* papers/.test($('dlg').textContent)]);T('then what happened while you were away',r.join()==='farm,Back from the bach,true',r);
 await p.click('dialog [data-x=ok]');await p.waitForTimeout(150);T('once',await ev(()=>!$('dlg').open));
 // the same when a box was open at the time
 r=await ev(()=>{help();const f=S.forms;away(3600);return [$('dlg').querySelector('h2').textContent,S.forms>f]});await p.click('dialog [data-x=ok]');await p.waitForTimeout(150);
 r.push(await ev(()=>$('dlg').open&&$('dlg').querySelector('h2').textContent));T('a box that was open at the time keeps its place, and the report follows it',r.join()==='Keyboard shortcuts,true,Back from the bach',r);await p.context().close()});
/* 4: a box with no way out but a choice can't be closed with Escape, however often it's pressed */
jobs.push(async()=>{const p=await open(),ev=f=>p.evaluate(f);await ev(()=>{globalThis.shut=0;new MutationObserver(m=>{for(const x of m)if(x.oldValue!==null)shut++}).observe($('dlg'),{attributes:true,attributeFilter:['open'],attributeOldValue:true})});const esc=async n=>{const o=[];for(let i=0;i<n;i++){await p.keyboard.press('Escape');await p.waitForTimeout(120);o.push(await ev(()=>$('dlg').open&&$('dlg').querySelector('h2').textContent))}return o};
 let r=[];for(const [k,f] of [['Add a clause',()=>{S.picks=1;pickLaw()}],['Form a government',()=>{S.picks=0;S.pending=true;coalition(0)}]]){await ev(f);const o=await esc(5);if(!o.every(t=>t&&t.startsWith(k)))r.push(o)}
 T('Escape five times leaves a clause or a partner still to choose',!r.length&&await ev(()=>S.pending),r);r=await ev(()=>shut);T('and neither box shuts, even for a moment',r===0,r);await ev(()=>{S.pending=false;$('dlg').close()});
 await ev(()=>{localStorage.setItem(TAB,'another');mine()});/* what a second tab leaves for this one to find. A real second tab isn't always heard of in time here */r=await esc(5);const n=await ev(()=>{const c=S.clicks;$('hive').click();return [paused,S.clicks-c]});
 T('and "Playing in another tab" stays, so nothing is played that would not be saved',r.every(t=>t==='Playing in another tab')&&n[0],[r,n]);await p.context().close()});
/* 6a: closing question time with Escape costs what sending a junior minister does: your rivals gain, and they remember */
jobs.push(async()=>{const p=await open(),ev=f=>p.evaluate(f),near=(a,b)=>Math.abs(a-b)<.3,esc=async()=>{await p.keyboard.press('Escape');await p.waitForTimeout(150);return ev(()=>[$('dlg').open,S.opp-40,S.grudges.join(),toasts.concat($('toast').textContent).filter(t=>/left question time early/.test(t)).length])};
 const jm=await ev(()=>{Object.assign(S,{relaxed:true,nextAsk:1e9,nextMove:1e9,opp:40,grudges:[],brief:'ask'});tray();answer(1);const o=[S.opp-40,S.grudges.join(),OPP.skip];Object.assign(S,{opp:40,grudges:[]});toasts.length=0;askMe();return o});
 let r=await esc();T('Escape on the first question costs what a junior minister does',jm[0]===jm[2]&&jm[1]==='skip'&&!r[0]&&near(r[1],jm[0])&&r[2]==='skip'&&r[3]===1,[jm,r]);
 await ev(()=>{Object.assign(S,{opp:40,grudges:[]});toasts.length=0;askMe()});await p.click('dialog .opt');r=await esc();T('and so does leaving after one answer',!r[0]&&r[2]==='skip',r);
 await ev(()=>{Object.assign(S,{opp:40,grudges:[]});toasts.length=0;askMe()});for(let i=0;i<3;i++){await p.click('dialog .opt');await p.click('dialog [data-x=next]')}await p.waitForTimeout(150);
 r=await ev(()=>[$('dlg').open,S.grudges.join(),round===null]);T('answering all three costs nothing more',r.join()==='false,,true',r);await p.context().close()});
/* 2, in the boxes version 1.0.0 added. A snap election arrives by itself, perhaps while Enter is held on a floor, and waits to be read. A second click on the way in doesn't answer a clue or a last scene */
jobs.push(async()=>{const p=await open(),ev=(f,a)=>p.evaluate(f,a),st=()=>ev(()=>[$('dlg').open&&$('dlg').querySelector('h2').textContent,S.terms,document.activeElement.tagName].join());
 await ev(()=>{setTab('hire');S.forms=1e30;paint();deptEls[0].b.focus()});await p.keyboard.down('Enter');await ev(()=>{S.conf=0;S.fellT=0;S.lostTo=1;fall()});await hold(p,700);let r=await st();
 T('a snap election that arrives while Enter is held on a floor waits to be read',r==='The House has lost confidence in you,14,H2',r);
 await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.waitForTimeout(200);r=await ev(()=>[S.terms,!!eve]);T('and Tab then Enter still goes to the polls',r.join()==='15,true',r);await p.context().close()});
jobs.push(async()=>{const p=await open(),ev=(f,a)=>p.evaluate(f,a);await ev(()=>{addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('dialog'))globalThis.landed=Date.now()-sureAt},true)});
 // opens a box and clicks its first choice at once. Tried again if the machine was too slow for the click to land in the first 300 ms
 const quick=async(up,same)=>{for(let i=0;i<6;i++){await ev(up);const at=await ev(()=>{globalThis.landed=null;const r=$('dlg').querySelector('.opt').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await p.mouse.click(...at);const ms=await ev(()=>landed);if(ms!==null&&ms<=300)return [ms,await ev(same)]}return null};
 let r=await quick(()=>{S.laws=CLAUSES.slice(0,4).map(c=>c.id);S.seats=400;S.conf=3;S.clue=0;S.brief=null;$('dlg').open&&$('dlg').close();paint();convene()},()=>S.clue===0&&/^Before the convention/.test($('dlg').textContent));
 T('a clue before the convention ignores a click in its first 300 ms',r&&r[1],r);await p.waitForTimeout(350);await p.click('dialog .opt');T('and takes one after that',await ev(()=>S.clue)===1);
 r=await quick(()=>{$('dlg').open&&$('dlg').close();S.picks=0;S.done=true;S.p1=0;ending()},()=>/^The constitution is finished/.test($('dlg').querySelector('h2').textContent)&&!$('dlg').querySelector('.opt')._used);
 T('and so does the first of the last scenes',r&&r[1],r);await p.context().close()});
/* 6b: the 15 seconds for a reply wait while the tab is hidden, as the bells do. The page's clock is ours here, so a minute takes no time */
const hide=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{get:()=>h,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>h?'hidden':'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))},h);
jobs.push(async()=>{const p=await open({},{},c=>c.clock.install()),ev=f=>p.evaluate(f),now=()=>ev(()=>[$('dlg').open&&$('dlg').querySelector('.kick').textContent.slice(0,13),getComputedStyle($('dlg').querySelector('.clock i')||document.body).animationPlayState]);
 await ev(()=>{S.relaxed=false;S.nextAsk=1e9;askMe()});const was=await now();await p.clock.runFor(5000);await hide(p,true);await p.clock.runFor(60000);let r=await now();
 T('a question waits while the tab is hidden, and so does its bar',was[0]==='Question 1 of'&&r[0]===was[0]&&r[1]==='paused',[was,r]);
 await hide(p,false);await p.clock.runFor(9000);r=[await now()];await p.clock.runFor(1500);r.push(await now());
 T('back on screen it has the ten seconds that were left',r[0][0]===was[0]&&r[0][1]==='running'&&r[1][0]==='Out of time',r);await p.context().close()});
/* 7: however much shortens it, urgency takes half an hour to be ready again, and its bar counts it down */
jobs.push(async()=>{const p=await open(),r=await p.evaluate(()=>{Object.assign(S,{cab:['house'],exp:{house:5},laws:['pencil','mind'],talks:null,ch:null,trip:[],urg:0,urgCd:0,apv:60,nextMove:1e9});setTab('hire');paint();
  const o={cd:fx().urgCd,sum:FX0.urgCd+seasoned('house').urgCd+CLAUSES.find(c=>c.id==='mind').fx.urgCd},a=S.apv;$('urgency').click();o.wait=S.urgCd;o.cost=a-S.apv>0;const b=S.apv;$('urgency').click();paint();
  Object.assign(o,{again:b-S.apv,off:$('urgency').disabled,bar:URG_BAR.style.transform,says:$('urgencyT').textContent});for(let i=0;i<900;i++)step(1);paint();o.half=[URG_BAR.style.transform,$('urgencyT').textContent];
  for(let i=0;i<901;i++)step(1);paint();o.end=[URG_BAR.style.transform,$('urgency').disabled];return o});
 T('a Leader of the House of five terms and the clause would make it ready at once: it takes half an hour',r.sum<=0&&r.cd===1800&&r.wait===1800&&r.cost&&r.again===0&&r.off,r);
 T('and the bar counts it down',r.bar==='scaleX(1)'&&r.says==='Ready in 30 minutes'&&r.half.join()==='scaleX(0.5),Ready in 15 minutes'&&r.end.join()==='scaleX(0),false',r);await p.context().close()});
/* An election doesn't make it ready any sooner, but a new country does. Nobody is asked to promise to stay out of it while it isn't ready. The button never says how many papers it's worth */
jobs.push(async()=>{const p=await open(),r=await p.evaluate(()=>{const o={},vows=cd=>{const got=new Set();for(let i=0;i<300;i++){Object.assign(S,{promise:null,lastVow:null,terms:4,seats:8,laws:[],bill:null,gentle:false,ch:null,urgCd:cd});newVow();got.add(S.promise)}return got};
  o.wait=vows(9000).has('order');o.ready=vows(0).has('order');o.kinds=vows(9000).size;Object.assign(S,{urgCd:9000});o.next=newTerm().urgCd;away(3600);o.away=S.urgCd;o.says=[];setTab('hire');
  for(const own of [0,5])for(const cd of [0,40,9000]){Object.assign(S,{own:DEPTS.map((_,i)=>i<own?20:0),talks:null,urg:0,urgCd:cd});paint();o.says.push($('urgencyT').textContent)}return o});
 T('an election doesn\'t make urgency ready sooner, and time away counts',r.next===9000&&r.away===5400,r);T('no promise to stay out of urgency when it can\'t be used',!r.wait&&r.ready&&r.kinds>=3,r);
 T('its button gives the time, the approval and the wait, and never the papers',r.says.every(x=>!/paper/i.test(x))&&/^Triple for 3 min, −15 approval$/.test(r.says[3])&&r.says[4]==='Ready in 40 seconds'&&r.says[5]==='Ready in 3 hours',r.says);await p.context().close()});
/* It takes three hours, so whatever changes the wait changes it by minutes, and a region says how many */
jobs.push(async()=>{const p=await open(),r=await p.evaluate(()=>{const all=[...REGIONS,...MINISTERS,...CLAUSES,...HOUSE].filter(x=>x.fx?.urgCd),reg=REGIONS.filter(R=>R.fx.urgCd),was=(S.works=REGIONS.map(()=>0),S.moods=REGIONS.map(()=>60),S.terms=9,S.seats=88,S.cab=[],fx().urgCd);
  return {n:all.length,small:all.filter(x=>Math.abs(x.fx.urgCd)<300).map(x=>x.n),says:reg.map(R=>+(/([\d]+) minutes sooner/.exec(R.d)?.[1]||0)*60===-R.fx.urgCd),works:reg.map(R=>{S.works=REGIONS.map(X=>X===R?1:0);return was-fx().urgCd})}});
 T('whatever changes how long urgency takes to be ready changes it by minutes, and a region does what it says',r.n>=3&&!r.small.length&&r.says.length&&r.says.every(Boolean)&&r.works.every(x=>x===300),r);await p.context().close()});
/* 8: after pressing and holding a floor, only the click that ends the hold is ignored. Enter on a floor still hires */
jobs.push(async()=>{const p=await open(),ev=f=>p.evaluate(f);await ev(()=>{Object.assign(S,{nextMove:1e9,nextBrief:1e9,nextAsk:1e9,nextBird:1e9});setTab('hire');globalThis.calls=[];const h=hire;hire=function(...a){calls.push(a.length);return h(...a)}});
 const b=p.locator('.dept').first(),r=await b.boundingBox(),own=()=>ev(()=>S.own[0]);await p.mouse.move(r.x+r.width/2,r.y+r.height/2);const was=await own();await p.mouse.down();await p.waitForTimeout(1000);
 const during=await ev(()=>[calls.length,calls.every(n=>n===1),held]);await p.mouse.up();await p.waitForTimeout(40);const after=await ev(()=>[calls.length,calls.every(n=>n===1),S.own[0]]);
 T('holding a floor keeps hiring, and letting go hires no more',during[0]>=2&&during[1]&&during[2]&&after[1]&&after[2]-was===after[0],[was,during,after]);
 await b.focus();await p.keyboard.press('Enter');let n=await own();T('Enter on a floor straight afterwards hires one',n===after[2]+1,[after[2],n]);
 await p.waitForTimeout(350);T('and the hold is over',await ev(()=>held)===false);await p.context().close()});
/* 9a: on a computer a message covers neither the news nor the paper counter and what's written under it */
jobs.push(async()=>{const bad=[];for(const [w,h] of [[1280,800],[1366,768],[1024,700]]){const p=await open({},{viewport:{width:w,height:h}});
  for(const big of [0,1,2]){await p.evaluate(big=>{Object.assign(S,{big,fever:20,urg:30,plan:60,nextBird:1e9,nextMove:1e9});looks();paint();toasts.length=0;toasting=false;toast('Goal met: Open level 5, the working group. 22.66 billion papers.')},big);await p.waitForTimeout(350);await p.evaluate(async()=>{let a;while((a=$('toast').getAnimations()).length)await Promise.allSettled(a.map(x=>x.finished))}); // it slides in, and on a busy machine that can take longer than the wait
   const r=await p.evaluate(()=>{const t=$('toast').getBoundingClientRect(),o=[];if(!$('toast').matches('.show')||t.left<0||t.right>$('scene').getBoundingClientRect().right)o.push('not in its column');
     for(const e of [$('newsbar'),document.querySelector('.count'),document.querySelector('.rate'),$('aim'),$('boost')]){const r=e.getBoundingClientRect(),over=Math.min(t.bottom,r.bottom)-Math.max(t.top,r.top);if(e.getClientRects().length&&over>0&&Math.min(t.right,r.right)>Math.max(t.left,r.left))o.push(`${Math.round(over)} over ${e.id||e.className}`)}
     return o});
   r.forEach(t=>bad.push(`${w} by ${h}, text ${big}: ${t}`))}await p.context().close()}
 T('on a computer a message covers neither the news nor the paper counter',!bad.length,bad.slice(0,6))});
/* 9b: on a computer a tip about the approval panel sits below the Next bar and the tabs, not over them */
const tipUp=(p,id,x,t)=>p.evaluate(([id,x,t])=>{Object.assign(S,{bar:true,guide:1,nextBird:1e9,nextMove:1e9,nextAsk:1e9,nextBrief:1e9},x||{});S.tips=TIPS.map(t=>t.id).filter(t=>t!==id);tip=TIPS.find(t=>t.id===id);tipGap=0;if($('dlg').open)$('dlg').close();setTab(t||(phone?'home':'hire'));tray();paint();tour()},[id,x,t]);
jobs.push(async()=>{const bad=[];for(const [w,h] of [[1280,800],[1366,768],[1024,700]]){const p=await open({pending:false,partner:'farm',cab:['stat','pop','news','bird']},{viewport:{width:w,height:h}}),keep=await p.evaluate(()=>JSON.stringify(S));
  for(const [id,x,t] of [['apv',{terms:1}],['opp'],['term'],['term',{},'cab']]){await tipUp(p,id,x,t);await p.waitForTimeout(450);
   const r=await p.evaluate(()=>{const c=$('coach').getBoundingClientRect(),o=[tip?.id,!$('coach').hidden&&c.top>=0&&c.bottom<=innerHeight&&c.left>=0&&c.right<=innerWidth];
     for(const k of ['nx','tabs','subs']){const r=$(k).getBoundingClientRect(),a=Math.min(c.right,r.right)-Math.max(c.left,r.left),b=Math.min(c.bottom,r.bottom)-Math.max(c.top,r.top);if(r.height&&a>1&&b>1)o.push(`over ${k} by ${Math.round(b)}`)}return o});
   if(r[0]!==id||!r[1]||r.length>2)bad.push(`${w} by ${h}, ${id}${t?' on '+t:''}: ${r.slice(1)}`);await p.evaluate(k=>{S=clean(JSON.parse(k));tip=null;tray();paint();tour()},keep)}await p.context().close()}
 T('on a computer a tip about approval, your rivals or the term covers neither the Next bar nor the tabs',!bad.length,bad.slice(0,6))});
/* 9d: on a phone, a tip's button is on screen however long the tip and however small the phone, at every text size. ALL is every size the phone tests cover */
for(const [w,h] of [[320,568],[360,640],[390,664],[390,844],[430,932],[568,320],[640,360],[664,342],[844,342],[932,382]])jobs.push(async()=>{const p=await open({pending:false,partner:'farm',cab:['stat','pop','news','bird']},{viewport:{width:w,height:h},isMobile:true,hasTouch:true}),bad=[];
 for(const big of [0,1,2]){await p.evaluate(big=>{S.big=big;looks();paint()},big);const keep=await p.evaluate(()=>JSON.stringify(S));
  for(const [id,x] of [['apv',{terms:1}],['opp'],['term'],['reg'],['ask',{brief:'ask',askT:40}],['scan',{scandal:{i:0,at:1},brief:'scandal'}],['urg'],['ann',{terms:1,ta:0}],['conf',{conf:2,lostTo:1}],['last',{conf:1,lostTo:1}]]){await tipUp(p,id,x);await p.waitForTimeout(60);
   const r=await p.evaluate(()=>{const c=$('coach').getBoundingClientRect(),g=$('coGo').getBoundingClientRect(),at=document.elementFromPoint(g.left+g.width/2,g.top+g.height/2);
     return [tip?.id,!$('coach').hidden&&g.height>0&&g.top>=Math.max(0,c.top)-1&&g.bottom<=Math.min(innerHeight,c.bottom)+1&&$('coGo').contains(at),Math.round(g.bottom-Math.min(innerHeight,c.bottom))]});
   if(r[0]!==id||!r[1])bad.push(`text ${big}, ${id}: ${r[0]!==id?'not showing':'its button is '+r[2]+' below the fold'}`);await p.evaluate(k=>{S=clean(JSON.parse(k));tip=null;tray();paint();tour()},keep)}}
 T(`${w} by ${h}: every tip's button is on screen`,!bad.length,[bad.length,...bad.slice(0,6)]);await p.context().close()});
/* 9c: with three boosts at once the banner needs two lines in a narrow window. All of it can be read: nothing of the building lies over it */
jobs.push(async()=>{const p=await open(),bad=[];for(const w of [901,960,1040,1080,1280])for(const big of [0,1,2]){await p.setViewportSize({width:w,height:800});
  const r=await p.evaluate(big=>{Object.assign(S,{big,fever:20,urg:30,plan:299,nextBird:1e9});looks();paint();const b=$('boost'),r=b.getBoundingClientRect(),o=[];
   for(let y=r.top+3;y<r.bottom-1;y+=4)for(let x=r.left+4;x<r.right-2;x+=12)if(document.elementFromPoint(x,y)!==b){o.push(Math.round(r.bottom-y));break}
   return [b.textContent.split(' and ').length,Math.round(r.height),o.length?Math.max(...o):0]},big);
  if(r[0]!==3||r[2])bad.push(`${w} wide, text ${big}: the lowest ${r[2]} of ${r[1]} is covered`)}
 T('three boosts at once can all be read, in a window of any width',!bad.length,bad.slice(0,6));await p.context().close()});
/* 5: every box you can leave shows its way out without scrolling, at every phone size, sideways too, and on a desktop, at every text size */
const SIZES=[[320,568],[360,640],[390,664],[390,844],[430,932]],ALL=[...SIZES,...SIZES.map(([w,h])=>[h,w-(w>=390?48:0)]),[1280,800],[1366,600]];
const BOXES={'Why? papers':()=>whyForms(),'Why? approval':()=>whyApv(),'Announce something':()=>annMenu(),'Call an election?':()=>{S.age=TERM.call;S.term=1e14;S.camp=null;callElection()},'Go to the polls?':()=>{S.camp=0;callElection()},
 'the convention':()=>{S.camp=null;const n=S.seats;S.seats=170;convene();S.seats=n},"What's new":()=>whatsNew(),'Keyboard shortcuts':()=>help(),'About Beehive':()=>about(),'Your legacy':()=>legacy(),'Start over?':()=>$('wipe').click(),'Back from the bach':()=>{back={g:1e9,at:.5};backNote()},
 'Coalition talks':()=>{S.talks={t:0};S.partner=null;openTalks()},'a coalition deal':()=>haggle(PARTNERS[0].id),'A hung Parliament':()=>hangs(3),'Pick a bill':()=>{S.bill={id:null,at:'draft',w:0,odds:0,of:BILLS.slice(0,3).map(b=>b.id)};pickBill()},'Pick a Budget':()=>{S.talks=null;S.partner='farm';S.budget=null;pickBudget()},
 'Put a clause on trial':()=>{const n=S.seats,l=S.laws;Object.assign(S,{seats:44,laws:[],trial:null,done:false,talks:null,picks:0,pending:false});pickTrial();Object.assign(S,{seats:n,laws:l})},
 'an answer in question time':()=>{askMe();reply('a')},
 'Start over, with a game kept before':()=>{lastGame={at:Date.now(),why:'over',g:clean(JSON.parse(JSON.stringify(S)))};$('wipe').click()},'Bring back your last game?':()=>$('lastB').click(),'a damaged save':()=>{damaged='{';tellDamaged()}};
for(const [w,h] of ALL)jobs.push(async()=>{const p=await open({},{viewport:{width:w,height:h},...(w<1000?{isMobile:true,hasTouch:true}:{})}),bad=[];
 for(const big of [0,1,2]){await p.evaluate(big=>{S.big=big;looks();paint()},big);
  for(const k in BOXES){await p.evaluate(BOXES[k]);await p.waitForFunction(()=>$('dlg').open);
   const r=await p.evaluate(async()=>{await new Promise(requestAnimationFrame);const d=$('dlg'),D=d.getBoundingClientRect(),foot=Math.min(D.bottom,innerHeight),out=d.querySelector('.wayout')||[...d.querySelectorAll('button.opt')].at(-1),o=[];
     let q=out.getBoundingClientRect();const at=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
     if(q.top<D.top-1||q.bottom>foot+1)o.push(`"${out.textContent.slice(0,16)}" is ${Math.round(q.bottom-foot)} below the fold`);else if(!out.contains(at))o.push('the way out is covered');
     // and nothing else in the box stays hidden behind it: whatever the focus moves to comes clear of it. (A box still opens at its top, as it always has)
     if(!o.length)for(const e of d.querySelectorAll('.opt'))if(e!==out){document.activeElement.blur();e.focus();await new Promise(requestAnimationFrame);const r=e.getBoundingClientRect();q=out.getBoundingClientRect();const over=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(over>1||r.top<D.top-1)o.push(`"${e.textContent.slice(0,16)}" is ${Math.round(over)} behind it`)}
     if(round){clearTimeout(round.timer);round=null}S.talks=null;S.partner='farm';d.close();return o});
   r.forEach(t=>bad.push(`text ${big}, ${k}: ${t}`))}}
 T(`${w} by ${h}: every box shows its way out without scrolling`,!bad.length,[bad.length,...bad.slice(0,6)]);await p.context().close()});
for(let i=0;i<jobs.length;i+=4)await Promise.all(jobs.slice(i,i+4).map(j=>j()));
T('no errors',!errs.length,errs.slice(0,3));console.log('FAILED',bad);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
