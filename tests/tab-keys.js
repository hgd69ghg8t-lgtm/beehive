// The lists of tabs, by keyboard and to a screen reader: one list on a computer, two on a phone (Progress and Settings are in its top bar), and the smaller one inside Government and Progress
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0,r;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const MAIN=['t-home','t-hire','t-ups','t-gov','t-elect'],TOP=['t-prog','t-set'],ONE=[...MAIN.slice(1),...TOP],GOV=['t-cab','t-bud','t-reg'],PROG=['t-goals','t-hon','t-rec'];
const load=(p,x={})=>p.evaluate(x=>{releaseBird=()=>{};$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:1,bar:true,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:8,seats:88,laws:['team','calm'],card:3,partner:'alone',term:4e11,forms:123,all:1e13,apv:71,budget:'roads',cab:['stat','pop','news','bird','auto'],age:240,nextBird:1e9,nextGaffe:1e9,nextAsk:1e9,nextBrief:1e9,nextNews:1e9},x);tip=null;looks();lights();tray();toasts.length=0;setTab(phone?'home':'hire');paint();document.activeElement?.blur()},x);
const open=async(o,x)=>{const p=await(await b.newContext(o)).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(300);await load(p,x);return p};
const at=p=>p.evaluate(()=>document.activeElement.id),turn=async(p,w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250)};
// everything about the lists that has to be true all the time. want: the lists on screen, each with its tabs in order
const wrong=(p,want)=>p.evaluate(want=>{const o=[],seen=e=>e.getClientRects().length>0,main=[...document.querySelectorAll('[data-tab]')],lists=[...document.querySelectorAll('[role=tablist]')].filter(seen);
 const got=lists.map(l=>[...l.children].filter(seen).map(e=>e.id).join()).sort().join(' | '),exp=want.map(l=>l.join()).sort().join(' | ');if(got!==exp)o.push('lists: '+got);
 for(const l of document.querySelectorAll('[role=tablist]')){if([...l.children].some(e=>e.getAttribute('role')!=='tab'))o.push(l.id+' holds something that is not a tab');if(seen(l)&&!l.getAttribute('aria-label'))o.push(l.id+' has no name');
  const stops=[...l.children].filter(e=>seen(e)&&e.tabIndex===0),on=[...l.children].filter(e=>seen(e)&&e.getAttribute('aria-selected')==='true');if(seen(l)&&stops.length!==1)o.push(l.id+' has '+stops.length+' stops');if(on.length>1||on[0]&&on[0]!==stops[0])o.push(l.id+' does not stop at its open tab');
  const y=[...l.children].filter(seen).map(e=>e.getBoundingClientRect()),tall=y.length>1&&y[1].top>=y[0].bottom-1&&Math.abs(y[1].left-y[0].left)<2;if(seen(l)&&(l.getAttribute('aria-orientation')==='vertical')!==tall)o.push(l.id+' says it lies the wrong way')}
 for(const e of document.querySelectorAll('[role=tab]')){if(!e.parentNode.matches('[role=tablist]'))o.push(e.id+' is in no list');if(!/^(true|false)$/.test(e.getAttribute('aria-selected')))o.push(e.id+' does not say if it is open');if($(e.getAttribute('aria-controls'))?.getAttribute('role')!=='tabpanel')o.push(e.id+' names no panel')}
 for(const e of document.querySelectorAll('[aria-controls]'))if(!$(e.getAttribute('aria-controls')))o.push(e.id+' controls nothing');
 const on=main.filter(e=>e.getAttribute('aria-selected')==='true').map(e=>e.id).join();if(on!=='t-'+mainOf(tab))o.push('open tab: '+on+', not '+mainOf(tab));
 if(mainOf(tab)!==tab){const s=[...document.querySelectorAll('[data-sub][aria-selected=true]')].map(e=>e.id).join();if(s!=='t-'+tab)o.push('open section: '+s)}
 const pane=[...document.querySelectorAll('[role=tabpanel]')].filter(e=>!e.hidden).map(e=>e.id).join();if(pane!=='p-'+tab)o.push('panel: '+pane);if($('t-'+mainOf(tab)).getAttribute('aria-controls')!==pane)o.push('the open tab names '+$('t-'+mainOf(tab)).getAttribute('aria-controls'));
 return o},want);
// press Tab right round the page, and say which tabs it stopped at
const round=async p=>{await p.evaluate(()=>{document.activeElement?.blur();getSelection().removeAllRanges();$('mhP').focus()});const o=[];for(let i=0;i<90;i++){const a=await p.evaluate(()=>{const e=document.activeElement;return [e.id,e.matches('[role=tab]')]});if(i&&a[0]==='mhP')break;if(a[1]&&!o.includes(a[0]))o.push(a[0]);await p.keyboard.press('Tab')}return o.sort().join()};
// walk a list both ways with each pair of keys: every press opens and holds the next tab, and the ends join up
const walk=async(p,n,list,want,pairs)=>{for(const [on,back] of pairs){const o=[],say=async(k,id)=>{await p.keyboard.press(k);const w=await wrong(p,want(id)),f=await at(p);if(f!==id||w.length)o.push([k,id,f,w])};
  await p.evaluate(id=>{$(id).click();$(id).focus()},list[0]);for(const id of [...list.slice(1),list[0]])await say(on,id);for(const id of [...list].reverse())await say(back,id);
  await say('End',list.at(-1));await say('End',list.at(-1));await say('Home',list[0]);await say('Home',list[0]);T(`${n}: ${on} and ${back} go round ${list[0]} to ${list.at(-1)} and no further, with Home and End`,!o.length,o.slice(0,3))}};
const inside=id=>id==='t-gov'||GOV.includes(id)?[GOV]:id==='t-prog'||PROG.includes(id)?[PROG]:[],H=['ArrowRight','ArrowLeft'],V=['ArrowDown','ArrowUp'];
const still=async(p,n,ids,keys)=>{const o=[];for(const id of ids)for(const k of keys){await p.evaluate(id=>{$(id).click();$(id).focus()},id);const was=await p.evaluate(()=>tab);await p.keyboard.press(k);if(await at(p)!==id||await p.evaluate(()=>tab)!==was)o.push([id,k])}T(`${n}: ${keys.join(' and ')} leave a list that lies flat alone`,!o.length,o)};
const touch={isMobile:true,hasTouch:true};

/* ---- each layout ---- */
for(const [w,h,o] of [[390,844,touch],[844,390,touch],[1366,768,{}],[320,400,{}]]){const n=`${w} by ${h}`,p=await open({viewport:{width:w,height:h},...o}),ph=w<901,side=w===844,want=id=>[...(ph?[MAIN,TOP]:[ONE]),...inside(id)];
 r=await p.evaluate(()=>[phone,side,squat]);T(n+': the layout meant',r.join()===[ph,side,w===320].join(),r);
 const o1=[];for(const id of ph?[...MAIN,...TOP]:ONE){await p.evaluate(id=>$(id).click(),id);const w=await wrong(p,want(id));if(w.length)o1.push([id,w])}T(n+': the lists, what is open and what each tab names are right on every tab',!o1.length,o1.slice(0,3));
 // where the Tab key stops
 for(const [t,stops] of ph?[['home',['t-home','t-set']],['set',['t-elect','t-set']],['ups',['t-ups','t-set']],['rec',['t-ups','t-prog','t-rec']]]:[['hire',['t-hire']],['set',['t-set']],['rec',['t-prog','t-rec']]]){if(t==='home')await load(p);if(t==='set')await p.evaluate(()=>setTab('elect'));await p.evaluate(t=>setTab(t),t);r=await round(p);T(`${n}: Tab stops once in every list, with ${t} open`,r===[...stops].sort().join(),r)}
 await walk(p,n,ph?MAIN:ONE,want,side?[H,V]:[H]);if(ph)await walk(p,n,TOP,want,[H]);
 for(const [g,list] of [['gov',GOV],['prog',PROG]]){await p.evaluate(g=>setTab(g),g);await walk(p,n,list,want,[H])}
 await still(p,n,side?[...TOP,...GOV]:[...(ph?MAIN:ONE),...TOP,...GOV],V);
 await p.evaluate(()=>{$('t-hire').click();$('t-hire').focus();globalThis.kept=[];addEventListener('keydown',e=>kept.push(e.defaultPrevented))});for(const k of ['Alt+ArrowRight','Alt+ArrowLeft','Control+End'])await p.evaluate(k=>{const [m,key]=k.split('+');$('t-hire').dispatchEvent(new KeyboardEvent('keydown',{key,altKey:m==='Alt',ctrlKey:m==='Control',bubbles:true,cancelable:true}))},k);r=await p.evaluate(()=>[tab,kept.join()]);T(n+": the browser keeps its own keys, such as Alt and Left to go back",r.join()==='hire,false,false,false',r);
 // open Settings and come back, by keys alone
 if(ph){await p.evaluate(()=>{setTab('ups');$('t-set').focus()});await p.keyboard.press('Enter');r=[await at(p),await p.evaluate(()=>tab)];await p.evaluate(()=>{const l=[...$('tabs').children].find(e=>e.tabIndex===0&&e.getClientRects().length);l?.focus()});r.push(await at(p),await p.evaluate(()=>tab));await p.keyboard.press('Enter');r.push(await at(p),await p.evaluate(()=>tab));T(n+': Settings opens under the keyboard, and the main list is waiting where you left it',r.join()==='t-set,set,t-ups,set,t-ups,ups',r);
  await p.evaluate(()=>{$('t-hire').click();$('t-prog').focus()});r=[await p.evaluate(()=>tab)];await p.keyboard.press('Space');r.push(await at(p),await p.evaluate(()=>mainOf(tab)));T(n+': a list with nothing open waits to be told',r.join()==='hire,t-prog,prog',r)}
 await p.context().close()}

/* ---- turning, and changing between a phone's layout and a computer's ---- */
{const p=await open({viewport:{width:390,height:844}}),o=[],stops=[];const sizes=[[844,390],[390,844],[1366,768],[844,390],[1366,768],[390,844],[844,390],[390,844]];
 for(const id of ['t-set','t-prog','t-gov','t-ups'])for(const [w,h] of sizes){if(w===844&&h===390)await p.evaluate(id=>{$(id).click();$(id).focus()},id);await turn(p,w,h);const ph=w<901,f=await at(p),x=await wrong(p,[...(ph?[MAIN,TOP]:[ONE]),...inside(id)]);if(x.length||f!==id||await p.evaluate(()=>mainOf(tab))!==id.slice(2))o.push([id,w,f,x]);
  if(id==='t-ups'||id==='t-set'){const s=(await round(p)).split(',');if(s.length!==(ph?2:1)||!s.includes(id))stops.push([id,w,s]);await p.evaluate(id=>$(id).focus(),id)}}
 T('turned again and again, the lists stay right and the keyboard keeps its tab',!o.length,o.slice(0,3));T('and Tab still reaches each list',!stops.length,stops.slice(0,3));
 await p.evaluate(()=>{$('t-hire').click();$('t-set').focus()});await turn(p,844,390);r=[await at(p),await p.evaluate(()=>tab)];await turn(p,1366,768);r.push(await at(p),(await wrong(p,[ONE])).join());T('a tab that has the keyboard but is not open keeps it too',r.join()==='t-set,hire,t-set,',r);
 await turn(p,390,844);await p.evaluate(()=>{$('t-home').click();$('t-home').focus()});await turn(p,1366,768);r=[await at(p),await p.evaluate(()=>tab),(await wrong(p,[ONE])).join()];T('and where the Beehive tab goes, the keyboard is on the one that opens',r.join()==='t-hire,hire,',r);
 await p.context().close()}

/* ---- a new player, before Progress and Government have arrived ---- */
{const p=await open({viewport:{width:390,height:844},...touch});await p.evaluate(()=>setTab('hire'));await load(p,{terms:1,seats:0,own:Array(14).fill(0),hon:[],tips:[],laws:[],cab:[],partner:null,budget:null});await p.evaluate(()=>setTab('home'));
 r=await p.evaluate(()=>[$('t-prog').hidden,$('t-gov').hidden,$('t-set').tabIndex,$('t-home').tabIndex]);T('with Progress still to come, Settings can be reached',r.join()==='true,true,0,0',r);await p.evaluate(()=>$('t-set').focus());await p.keyboard.press('ArrowLeft');r=[await at(p),await p.evaluate(()=>tab)];T('and an arrow with nowhere to go does nothing',r.join()==='t-set,home',r);await p.context().close()}
T('no errors on the page',!errs.length,errs);console.log(bad?`${bad} FAILED`:'done');await b.close();process.exit(bad?1:0)})();
