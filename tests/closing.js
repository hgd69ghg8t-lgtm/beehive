// Boxes close when they're asked to, and the keys that play the game wait while one is open
const {chromium,GAME,OLD}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))}
const open=async(save,o={})=>{const c=await b.newContext({viewport:{width:1280,height:800},...o});if(save)await c.addInitScript(s=>{if(!localStorage.getItem('beehive-save-v1'))localStorage.setItem('beehive-save-v1',JSON.stringify({...s,t:Date.now()}))},save);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(200);return p};
const PHONE={viewport:{width:390,height:844},isMobile:true,hasTouch:true};
/* "See your legacy", on the Record tab, closes with its own button. It used to be handed the click as its way onward, and couldn't */
for(const [n,save,o] of [['after the ending',OLD['v30-done'],{}],['before it',{...OLD['v28-promise'],card:5},{}],['after the ending, on a phone',OLD['v30-done'],PHONE]]){
  const p=await open(save,o),tap=s=>o.hasTouch?p.tap(s):p.click(s);await p.evaluate(()=>setTab('rec'));await tap('#legB');await p.waitForFunction(()=>$('dlg').open);
  let r=await p.evaluate(()=>[$('dlg').querySelector('h2').textContent,[...$('dlg').querySelectorAll('button')].map(b=>b.textContent).join(),must]);
  T(`See your legacy opens the front page ${n}, with a Close button`,/^Your legacy/.test(r[0])&&r[1]==='Close'&&!r[2],r);
  await tap('dialog button.opt');await p.waitForTimeout(150);r=await p.evaluate(()=>[$('dlg').open,$('p-rec').hidden]);T(`and Close closes it ${n}`,!r[0]&&!r[1],r);await p.context().close()}
/* The welcome covers the game, so the game's keys wait for it: Space stamps nothing behind it, and Escape isn't "I know how to play" */
for(const [n,o] of [['on a computer',{}],['on a phone',PHONE]]){
  const p=await open(null,o),look=()=>p.evaluate(()=>[S.tut,S.guide,S.bar,S.clicks,S.forms,S.own[0],!$('coach').hidden&&$('coT').textContent,$('dlg').open].join()),was=await look();
  T(`a new player gets the welcome ${n}`,/^0,3,true,0,0,0,Kia ora, Prime Minister,false$/.test(was),was);
  for(const k of ['Space','Space','Digit1','f','w','b','u','h','r','?','e'])await p.keyboard.press(k);await p.waitForTimeout(150);let r=await look();T(`Space and the other keys do nothing behind it ${n}`,r===was,[r,was]);
  for(let i=0;i<3;i++){await p.keyboard.press('Escape');await p.waitForTimeout(120)}r=await look();T(`Escape does not skip the guide ${n}`,r===was,[r,was]);
  await p.keyboard.press('Enter');await p.waitForTimeout(150);r=await p.evaluate(()=>[S.tut,naming,!$('coach').hidden]);T(`Enter still starts it ${n}`,o.hasTouch?r.join()==='0,true,true':r.join()==='1,false,true',r);
  if(!o.hasTouch){await p.keyboard.press('Space');await p.waitForTimeout(100);T('and then Space stamps',await p.evaluate(()=>S.clicks)===1);await p.keyboard.press('Escape');await p.waitForTimeout(100);T('and Escape skips the rest of the tour, as before',await p.evaluate(()=>S.tut===-1&&S.guide>0))}
  await p.context().close();
  const q=await open(null,o);await (o.hasTouch?q.tap('#coSkip'):q.click('#coSkip'));await q.waitForTimeout(150);r=await q.evaluate(()=>[S.tut,S.guide,S.bar,$('coach').hidden].join());T(`"I know how to play" still says so ${n}`,r==='-1,0,false,true',r);
  await q.evaluate(()=>{help();document.activeElement.blur()});/* off its Close button, which Space would press */const c=await q.evaluate(()=>S.clicks);await q.keyboard.press('Space');await q.waitForTimeout(100);r=await q.evaluate(()=>[$('dlg').open,S.clicks]);if(!o.hasTouch)T('nothing stamps while a box is open',r[0]&&r[1]===c,r);await q.context().close()}
T('no errors',!errs.length,errs);console.log('FAILED',bad);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
