// The first two steps on a phone, whole: the row of buttons must not paint over anything above it, so each step has to look the same down to the buttons with the row there and with it hidden
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const ph=(w,h)=>({viewport:{width:w,height:h},isMobile:true,hasTouch:true});
const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const whole=async([w,h,home])=>{const c=await b.newContext({...ph(w,h),deviceScaleFactor:2,...(home?{userAgent:IPHONE}:{})});if(home)await c.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));const q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(GAME);await q.waitForTimeout(300);const cut=[];
 for(const step of ['welcome','name'])for(const big of [0,1,2]){if(step==='name'&&!big)await q.tap('#coGo');await q.evaluate(k=>{S.big=k;looks();tour()},big);await q.waitForTimeout(80);
  const clip=await q.evaluate(()=>{const k=$('coach').getBoundingClientRect(),y=Math.min(...['coGo','coSkip'].filter(i=>!$(i).hidden).map(i=>$(i).getBoundingClientRect().top))-6;return {x:k.left,y:k.top,width:k.width,height:Math.floor(y-k.top)}}),seen=async v=>{await q.evaluate(v=>document.querySelector('.cofoot').style.visibility=v,v);return q.screenshot({clip,animations:'disabled'})};
  const on=await seen(''),off=await seen('hidden');await seen('');if(!on.equals(off))cut.push(step+' text '+big)}
 if(home&&!await q.evaluate(()=>APPLE==='home'))cut.push('not on the Home Screen');await c.close();T(`nothing cut off by the buttons, ${w} by ${h}${home?' on the Home Screen':''}`,!cut.length,cut)};
await Promise.all([[320,568],[402,714],[740,360]].map(whole));await Promise.all([[320,568,1],[402,714,1],[430,932]].map(whole));
console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
