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
T('no errors',!errs.length,errs);console.log('FAILED',bad);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
