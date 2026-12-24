// Keeping your game. The one you replace is put away and Settings can bring it back
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const SAVE='beehive-save-v1',LAST=SAVE+'-last';
// a game from an older version, opened as if it was saved a moment ago, with nothing waiting to be said and Settings open. more: anything else to leave in the browser first.
// The game is put there from inside the page and the page loaded again. A script that reads the browser's storage as the page starts makes Chromium forget it on about half of reloads
const open=async(x={},o={},more=[])=>{const c=await b.newContext({viewport:{width:1280,height:800},...o}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
 await p.evaluate(([k,s,more])=>{const set=Storage.prototype.setItem;for(const [a,b] of [[k,JSON.stringify({...s,t:Date.now()})],...more])set.call(localStorage,a,b);Storage.prototype.setItem=()=>{}},[SAVE,{...OLD['v28-promise'],card:5,pm:'Aroha',...x},more]);
 await p.reload();await p.waitForTimeout(200);await p.evaluate(()=>{toasts.length=0;setTab('set');$('wipe').closest('details').open=true});return p};
const jobs=[];
jobs.push(async()=>{let r;const p=await open(),ev=f=>p.evaluate(f);
 const game=()=>ev(()=>[S.pm,S.terms,S.seats,S.own.join(),S.ups.length,S.hon.length].join('|')),set=()=>ev(()=>{setTab('set');$('wipe').closest('details').open=true}),box=()=>ev(()=>$('dlg').open?[...$('dlg').children].map(e=>e.innerHTML.replace(/<br>/g,' ').replace(/<[^>]+>/g,'').trim()).join(' '):''),last=()=>ev(()=>{setTab('set');paint();return $('lastB').hidden?'':$('lastB').textContent}),said=()=>ev(()=>toasts.concat($('toast').textContent).join('|'));
 const stored=()=>ev(()=>{try{const o=JSON.parse(localStorage.getItem('beehive-save-v1-last'));return o.s.pm+'|'+o.why}catch{return ''}});
 const aroha=await game(),[,terms,seats]=aroha.split('|');T('nothing is kept to begin with',await last()===''&&await stored()==='');
 /* starting over puts the game away */
 await p.click('#wipe');r=await box();T('Start over says this game is kept, and no longer that it cannot be undone',/Start over\? You'll begin again with no seats, honours or papers\. This game is kept as your last game, and Settings can bring it back\. Start over Keep my game/.test(r)&&!/undone|Only one/.test(r),r);
 r=await ev(()=>document.activeElement.tagName);await p.keyboard.press('Enter');await p.keyboard.press('Enter');T('it opens on its heading, so Enter twice starts nothing',r==='H2'&&await game()===aroha&&/Start over/.test(await box()),r);
 await p.click('dialog [data-x=y]');r=await ev(()=>[S.seats,S.terms,S.all,S.pm].join('|'));T('and the new game starts',r==='0|1|0|',r);
 r=await last();T('Settings offers the last game, and says whose it is and when it was put away',r===`Bring back my last gameAroha, term ${terms}, ${seats} seats. Put away just now, when you started over.`&&await stored()==='Aroha|over',r);
 /* bringing it back */
 await p.click('#lastB');T('a game with nothing in it has nothing to lose, so the last game comes straight back',await game()===aroha&&await box()===''&&/Your last game is back\./.test(await said()),[await game(),await box(),await said()]);
 T('and nothing is left behind',await last()===''&&await stored()==='');
 r=await ev(()=>{const all=S.all;tick=0;for(let i=0;i<20;i++)step(.1);return [S.all>all,!!back]});T('time spent put away is not time away',r[0]&&!r[1]&&await box()==='',r);
 const now=await game(),all=await ev(()=>S.all);
 /* a second game, so there are two to swap */
 await set();await p.click('#wipe');await p.click('dialog [data-x=y]');await ev(()=>{Object.assign(S,{pm:'Wiremu',all:500,forms:500,tut:-1});save();paint()});const wiremu=await game();await set();
 await p.click('#lastB');r=await box();T('with a game in play it asks first, and shows both',new RegExp(`^Bring back your last game\\? It replaces the game in this browser\\. That one is kept as your last game instead, so you can swap back\\. Your last game: Aroha, term ${terms}, ${seats} seats, .* papers processed In this browser: Wiremu, term 1, 0 seats, 5\\d\\d papers processed Bring it back Keep playing this one$`).test(r),r);
 r=await ev(()=>document.activeElement.tagName);await p.keyboard.press('Enter');await p.keyboard.press('Enter');T('Enter twice brings nothing back',r==='H2'&&await game()===wiremu,r);
 await p.click('dialog [data-x=n]');T('"Keep playing this one" changes nothing',await game()===wiremu&&await stored()==='Aroha|over');
 await p.click('#lastB');await p.click('dialog [data-x=y]');T('"Bring it back" brings it back as it was',await game()===now&&await ev(()=>S.all)>=all,[await game(),now]);
 r=await last();T('and the game you were playing takes its place',r==='Bring back my last gameWiremu, term 1, 0 seats. Put away just now, when you brought the other one back.'&&await stored()==='Wiremu|swap',r);
 await set();await p.click('#lastB');await p.click('dialog [data-x=y]');T('swapping back loses nothing either',await game()===wiremu&&await stored()==='Aroha|swap',[await game(),await stored()]);
 /* it's still there tomorrow */
 await ev(()=>save());await p.reload();await p.waitForTimeout(200);await ev(()=>{setTab('set');$('wipe').closest('details').open=true});T('the last game is still there after the page is loaded again',await game()===wiremu&&/^Bring back my last gameAroha, /.test(await last()),await last());
 r=await ev(()=>[[5,'5 minutes ago'],[60,'1 hour ago'],[60*26,'1 day ago'],[60*24*3,'3 days ago']].filter(([m,t])=>{lastGame.at=Date.now()-m*60000-999;paint();return !$('lastS').textContent.includes(`Put away ${t}, when`)}));T('it says how long ago in minutes, hours and days',!r.length,r);
 /* opening a copy */
 await p.setInputFiles('#file',{name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...OLD.v26,pm:'Mere'}))});await p.waitForTimeout(150);r=await box();
 T('Open a copy says this game is kept, and which one that pushes out',new RegExp(`^Open this copy\\? It replaces the game in this browser, which is kept as your last game\\. Settings can bring it back\\. Only one is kept\\. The one there now goes for good: Aroha, term ${terms}, ${seats} seats\\. In the copy: Mere, .* In this browser: Wiremu, term 1, 0 seats, 5\\d\\d papers processed Open the copy Keep playing this one$`).test(r),r);
 await p.click('dialog [data-x=y]');r=await last();await set();T('and it is',await ev(()=>S.pm)==='Mere'&&r==='Bring back my last gameWiremu, term 1, 0 seats. Put away just now, when you opened a copy.',r);
 /* only one is kept */
 await p.click('#wipe');r=await box();T('Start over says which game it pushes out too',/Settings can bring it back\. Only one is kept\. The one there now goes for good: Wiremu, term 1, 0 seats\. Start over Keep my game$/.test(r),r);
 await p.click('dialog [data-x=n]');T('"Keep my game" changes nothing',await ev(()=>S.pm)==='Mere'&&await stored()==='Wiremu|copy');
 await p.click('#wipe');await p.click('dialog [data-x=y]');T('starting over keeps the game that was in play',await stored()==='Mere|over'&&await ev(()=>S.all)===0);
 await set();await p.click('#wipe');r=await box();T('a game with nothing in it is not worth keeping, and the box says so',/This erases your seats, honours and papers in this browser\. It can't be undone\. Erase and start over Keep my game$/.test(r),r);
 await p.click('dialog [data-x=y]');T('so it does not push out the one already kept',await stored()==='Mere|over'&&/^Bring back my last gameMere, /.test(await last()),await stored());
 await p.context().close()});
/* a browser that won't save */
jobs.push(async()=>{let r;const p=await open(),ev=f=>p.evaluate(f),box=()=>ev(()=>$('dlg').open?[...$('dlg').children].map(e=>e.innerHTML.replace(/<br>/g,' ').replace(/<[^>]+>/g,'').trim()).join(' '):'');
 await p.click('#wipe');await p.click('dialog [data-x=y]');await ev(()=>{Object.assign(S,{pm:'Wiremu',all:500,forms:500,tut:-1});save();toasts.length=0;Storage.prototype.setItem=()=>{throw Error('full')};setTab('set');$('wipe').closest('details').open=true});
 await p.click('#lastB');await p.click('dialog [data-x=y]');r=await ev(()=>[S.pm,toasts.concat($('toast').textContent).join('|'),JSON.parse(localStorage.getItem('beehive-save-v1-last')).s.pm]);
 T('if the browser will not keep the game in play, the swap is called off and says so',r[0]==='Wiremu'&&/wouldn't keep the game you're playing, so nothing has changed/.test(r[1])&&r[2]==='Aroha',r);
 await ev(()=>{save();paint()});await p.click('#wipe');r=await box();T('and Start over goes back to saying it cannot be undone',/It can't be undone\. Erase and start over/.test(r),r);
 await p.click('dialog [data-x=y]');r=await ev(()=>[S.all,S.pm,JSON.parse(localStorage.getItem('beehive-save-v1-last')).s.pm]);T('which is true: the game goes, and the one kept earlier stays',r[0]===0&&r[1]===''&&r[2]==='Aroha',r);await p.context().close()});
/* a last game the browser has mangled */
jobs.push(async()=>{const p=await open({},{},[[LAST,'{"at":1,"why":"over","s":{"v":1,"seats":']]),r=await p.evaluate(()=>[$('lastB').hidden,S.pm]);
 T('a last game that cannot be read is not offered, and the game opens as usual',r[0]&&r[1]==='Aroha',r);await p.context().close()});
/* a save that can't be opened */
const RAW='{"v":1,"forms":310,"seats":12,"pm":"Aro';
jobs.push(async()=>{let r;const c=await b.newContext({viewport:{width:1280,height:800},acceptDownloads:true}),p=await c.newPage(),ev=f=>p.evaluate(f);p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
 await p.evaluate(([k,raw])=>{Storage.prototype.setItem.call(localStorage,k,raw);Storage.prototype.setItem=()=>{}},[SAVE,RAW]);await p.reload();await p.waitForTimeout(250);
 const box=()=>ev(()=>$('dlg').open?[...$('dlg').children].map(e=>e.innerHTML.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()).join(' | '):'');r=await box();
 T('a save that cannot be opened is no longer set aside without a word',r==="Your saved game couldn't be opened | Something damaged it, and it isn't your fault. The damaged copy has been kept, and a new game has started. | If you saved a copy earlier, Settings can open it. Please tell us this happened, with Tell the Beehive in Settings, so we can stop it. | Save the damaged copy as a file In case it can be mended later. | Start the new game",r);
 r=await ev(()=>[S.all,S.seats,localStorage.getItem('beehive-save-v1-unreadable'),$('coach').hidden]);T('the damaged copy is kept in the browser and a new game has started behind the box',r[0]===0&&r[1]===0&&r[2]===RAW,r);
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('dialog [data-x=file]')]);await d.saveAs('damaged.txt');r=[d.suggestedFilename(),require('fs').readFileSync('damaged.txt','utf8')];
 T('"Save the damaged copy as a file" gives it to you exactly as it was found',/^beehive-save-damaged-\d{4}-\d\d-\d\d\.txt$/.test(r[0])&&r[1]===RAW&&await box()==='',r);
 r=await ev(()=>{stamp({});save();return [S.all>0,canSave]});await p.reload();await p.waitForTimeout(250);T('the new game plays and saves, and the box does not come back next time',r[0]&&r[1]&&await box()===''&&await ev(()=>S.all>0),[r,await box()]);await c.close()});
for(const [raw,why] of [['{"v":2,"seats":4}','from a version this game does not know'],['null','empty'],['[1,2','cut short']])jobs.push(async()=>{let r;const p=await open({},{},[[SAVE,raw],[LAST,JSON.stringify({at:Date.now()-864e5,why:'over',s:{...OLD.v26,pm:'Mere'}})]]);
 r=await p.evaluate(()=>[$('dlg').open&&$('dlg').querySelector('h2').textContent,/Settings can open it\. Your last game is there too\. Please/.test($('dlg').textContent),document.activeElement.tagName]);
 await p.keyboard.press('Escape');r.push(await p.evaluate(()=>{setTab('set');paint();return [$('dlg').open,$('lastB').hidden,$('lastS').textContent.slice(0,14)]}));
 T(`a save that is ${why} gets the same box, which says the last game is in Settings too, and Escape leaves it`,r[0]==="Your saved game couldn't be opened"&&r[1]&&!r[3][0]&&!r[3][1]&&r[3][2]==='Mere, term 9, ',r);await p.context().close()});
/* asking the browser to keep what the game has stored */
const browser=()=>{globalThis.ASK={looked:0,asked:0,kept:false};Object.defineProperty(navigator,'storage',{configurable:true,value:{persisted:()=>{ASK.looked++;return Promise.resolve(ASK.kept)},persist:()=>{ASK.asked++;return Promise.resolve(false)}}})};
const vote=p=>p.evaluate(async()=>{S.term=Math.max(S.term,1e40);S.camp=0;runElection();dawn();$('dlg').open&&$('dlg').close();Object.assign(S,{pending:false,talks:null,brief:null});await new Promise(r=>setTimeout(r,50));return [ASK.looked,ASK.asked,localStorage.getItem('beehive-save-v1-kept'),S.terms]});
jobs.push(async()=>{let r;const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript(browser);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
 await p.evaluate(([k,s])=>{Storage.prototype.setItem.call(localStorage,k,JSON.stringify({...s,t:Date.now()}));Storage.prototype.setItem=()=>{}},[SAVE,{...OLD['v28-promise'],card:5}]);await p.reload();await p.waitForTimeout(300);
 r=await p.evaluate(()=>{for(let i=0;i<50;i++)step(.1);save();return [ASK.looked,ASK.asked,S.terms]});T('the browser is not asked to keep the game when the page opens, or while you play',r[0]===0&&r[1]===0,r);const t=r[2];
 r=await vote(p);T('after an election it is asked, once',r.join()===`1,1,1,${t+1}`,r);
 r=await vote(p);T('and not again that visit',r.join()===`1,1,1,${t+2}`,r);
 await p.reload();await p.waitForTimeout(300);r=await vote(p);T('next visit it is asked once more',r.join()===`1,1,2,${t+3}`,r);
 await p.reload();await p.waitForTimeout(300);await vote(p);await p.reload();await p.waitForTimeout(300);r=await vote(p);T('and after three tries it stops asking',r.join()===`0,0,3,${t+5}`,r);await c.close()});
jobs.push(async()=>{let r;const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript(browser);await c.addInitScript(()=>{ASK.kept=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);
 await p.evaluate(([k,s])=>{Storage.prototype.setItem.call(localStorage,k,JSON.stringify({...s,t:Date.now()}));Storage.prototype.setItem=()=>{}},[SAVE,{...OLD['v28-promise'],card:5}]);await p.reload();await p.waitForTimeout(300);
 r=await vote(p);T('a browser that already keeps it is not asked at all',r[0]===1&&r[1]===0&&r[2]===null,r);await c.close()});
/* when the game itself goes wrong */
jobs.push(async()=>{let r;const c=await b.newContext({viewport:{width:1280,height:800},acceptDownloads:true}),p=await c.newPage(),ev=f=>p.evaluate(f),oops=[];p.on('pageerror',e=>oops.push(e.message));await p.goto(GAME);
 await p.evaluate(([k,s])=>{Storage.prototype.setItem.call(localStorage,k,JSON.stringify({...s,t:Date.now()}));Storage.prototype.setItem=()=>{}},[SAVE,{...OLD['v28-promise'],card:5,pm:'Aroha'}]);await p.reload();await p.waitForTimeout(300);
 const box=()=>ev(()=>$('dlg').open?[...$('dlg').children].map(e=>e.innerHTML.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()).join(' | '):''),kept=()=>ev(()=>JSON.parse(localStorage.getItem('beehive-save-v1')).pm);
 r=await ev(async()=>{const st=step,all=S.all;let n=0;step=dt=>{if(!n++)throw Error('a stumble');st(dt)};await new Promise(r=>setTimeout(r,700));step=st;return [n>3,S.all>all,$('dlg').open,broken]});
 T('one stumble in the game is let go, and it carries on',r[0]&&r[1]&&!r[2]&&r[3]===null,r);
 await ev(async()=>{save();step=()=>{throw Error('the floor <b>gave</b> way')};await new Promise(r=>setTimeout(r,700))});r=await box();
 T('if it keeps going wrong the game stops and says so, with what went wrong',/^The game has stopped \| Something went wrong, and it isn't your fault\. The game has stopped, so it can't save over the game you had\. Saved (just now|\d+ seconds ago), in this browser\. \| Loading the page again usually puts it right\. If it keeps happening, please tell us what you were doing, with Tell the Beehive in Settings\. \| What went wrong: the floor &lt;b&gt;gave&lt;\/b&gt; way \| Load the page again \| Save a copy first A file of your game as it is now\.$/.test(r),r);
 r=await ev(()=>{S.pm='Changed since';save();dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('beehive-save-v1')).pm});T('it stops saving, so the game you had is not written over',r==='Aroha',r);
 for(let i=0;i<4;i++)await p.keyboard.press('Escape');await p.waitForTimeout(200);T('the box cannot be closed, because nothing behind it is running',/^The game has stopped/.test(await box()));
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('dialog [data-x=copy]')]);await d.saveAs('stopped.json');r=[d.suggestedFilename(),JSON.parse(require('fs').readFileSync('stopped.json','utf8')).pm];
 T('"Save a copy first" gives you the game as it is now, and the box stays',/^beehive-save-\d{4}-\d\d-\d\d\.json$/.test(r[0])&&r[1]==='Changed since'&&/^The game has stopped/.test(await box()),r);
 await Promise.all([p.waitForEvent('load'),p.click('dialog [data-x=r]')]);await p.waitForTimeout(300);r=await ev(()=>{const all=S.all;for(let i=0;i<5;i++)loop();return [S.pm,$('dlg').open,broken,S.all>=all]});
 T('"Load the page again" brings back the game you had, running',r[0]==='Aroha'&&!r[1]&&r[2]===null&&r[3]&&await kept()==='Aroha',r);T('and none of it reaches the browser as an error',!oops.length,oops.slice(0,3));await c.close()});
/* on a phone */
for(const [w,h] of [[320,568],[390,844],[568,320]])jobs.push(async()=>{let r;const p=await open({},{viewport:{width:w,height:h},isMobile:true,hasTouch:true});await p.tap('#wipe');await p.tap('dialog [data-x=y]');
 r=await p.evaluate(()=>[0,1,2].map(big=>{S.big=big;looks();setTab('set');paint();const e=$('lastB'),c=e.getBoundingClientRect(),k=e.closest('.keep').getBoundingClientRect(),s=$('lastS').getBoundingClientRect();
  return [big,Math.round(c.height),c.left>=k.left&&c.right<=k.right+.5&&c.right<=innerWidth,e.scrollWidth<=e.clientWidth+1,s.bottom<=c.bottom+.5&&s.width>0]}).filter(x=>x[1]<44||!x[2]||!x[3]||!x[4]));
 T(`${w} by ${h}: the button is big enough to press and nothing is cut off, at every text size`,!r.length,r);await p.context().close()});
for(let i=0;i<jobs.length;i+=4)await Promise.all(jobs.slice(i,i+4).map(j=>j()));
T('no errors',!errs.length,errs.slice(0,3));await b.close();if(bad){console.log(bad+' FAILED');process.exit(1)}})();
