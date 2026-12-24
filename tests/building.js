// The drawing of the building: its windows, the welcome's one light, the flag, and the copy of it on the legacy picture
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const open=async o=>{const p=await(await b.newContext({viewport:{width:1366,height:768},...o})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.waitForTimeout(300);return p};
const PHONE={viewport:{width:402,height:714},isMobile:true,hasTouch:true,deviceScaleFactor:3};
// the colours along a line across the screen, as people see them
const across=async(p,x0,x1,y,n)=>{const png=(await p.screenshot({clip:{x:x0,y,width:x1-x0,height:1}})).toString('base64');return p.evaluate(async([png,n])=>{const i=new Image();i.src='data:image/png;base64,'+png;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);return Array.from({length:n},(_,k)=>[...g.getImageData(Math.floor((k+.5)*i.width/n),0,1,1).data.slice(0,3)])},[png,n])};
const gold=c=>c[0]>200&&c[1]>150&&c[2]<130;let r;
for(const [n,o] of [['computer',{}],['phone',PHONE]]){const p=await open(o),ev=(f,a)=>p.evaluate(f,a);
 r=await ev(()=>{const m=document.querySelector('.win.lone');if(!m)return null;const a=m.getBoundingClientRect();return [a.left,a.right,(a.top+a.bottom)/2]});
 const c=r&&await across(p,r[0]+(r[1]-r[0])*.22,r[1]-(r[1]-r[0])*.22,Math.round(r[2]),7);T(n+": nothing stands in front of the welcome's one lit window",!!c&&c.every(gold),[r,c]);
 await ev(()=>{S.tut=-1;S.guide=0;S.tips=TIPS.map(t=>t.id);S.nextNews=S.nextBird=S.nextBrief=1e9;dusk(false);tour();$('dlg').open&&$('dlg').close();paused=true});
 r=await ev(()=>{const by={};document.querySelectorAll('#hiveSvg .win').forEach(e=>(by[e.dataset.f]=by[e.dataset.f]||new Set()).add(e.dataset.w));return DEPTS.map((_,i)=>by[i]?by[i].size:0)});T(n+': every level has its 16 windows',r.every(k=>k===16),r);
 r=await ev(()=>{S.own=DEPTS.map(()=>0);S.best=0;lights();const off=document.querySelectorAll('.win.on').length;return [off,...DEPTS.map((_,i)=>{S.own=DEPTS.map((_,j)=>j===i?200:0);lights();const on=[...document.querySelectorAll('.win.on')];return on.length>0&&on.every(e=>+e.dataset.f===i)})]});T(n+': each level lights its own windows',r[0]===0&&r.slice(1).every(x=>x===true),r);
 r=await ev(()=>{S.own=DEPTS.map(()=>9);S.best=9;ground();const k=document.querySelector('#hiveSvg').getScreenCTM(),y=e=>e.getBoundingClientRect(),row=f=>{const a=[...document.querySelectorAll(`.win[data-f="${f}"]`)].map(y);return [Math.min(...a.map(q=>q.top)),Math.max(...a.map(q=>q.bottom)),Math.min(...a.map(q=>q.left)),Math.max(...a.map(q=>q.right))]},rows=[0,1,2,3,4,5,6,7,8,9].map(row),b=y(document.querySelector('#hiveSvg .bld'));
  return [rows.every((q,i)=>!i||q[0]<rows[i-1][0]&&q[1]<rows[i-1][1]),rows.every(q=>q[2]>b.left&&q[3]<b.right&&q[0]>b.top),rows.slice(3,8).every((q,i,a)=>!i||q[3]-q[2]<a[i-1][3]-a[i-1][2]),Math.abs(rows[5][2]+rows[5][3]-2*(200*k.a+k.e))<2]});T(n+': the levels go up in order, inside the building, narrower as they rise, about the middle',r.every(x=>x),r);
 r=await ev(()=>{const at=a=>{S.apv=a;paint();return $('sock').getAttribute('style')||$('sock').style.transform};return [at(90),at(10)]});T(n+': the flag still droops when approval falls',r[0]!==r[1],r);
 await p.context().close()}
/* ---- the legacy picture ---- */
const p=await open();r=await p.evaluate(()=>{Object.assign(S,{tut:-1,own:DEPTS.map(()=>9),best:9,terms:9});const c=drawLegacy(),g=c.getContext('2d'),at=(x,y)=>[...g.getImageData(Math.round(614+x*1.08),Math.round(137+y*1.08),1,1).data];let lit=0;for(let x=30;x<370;x++)for(let y=100;y<370;y+=3){const q=at(x,y);if(q[0]>200&&q[1]>150&&q[2]<90)lit++}
 return {roof:at(142,82),lid:at(200,52),ledge:at(200,267),lit,after:g.globalAlpha}});
const copper=c=>c[0]>c[1]*1.3&&c[0]>c[2]*1.3;T('the legacy picture has the roof, the lid, a ledge and the lights',copper(r.roof)&&copper(r.lid)&&Math.min(...r.ledge.slice(0,3))>150&&r.lit>4000,r);T('and leaves nothing see-through',r.roof[3]===255&&r.after===1,r);
console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
