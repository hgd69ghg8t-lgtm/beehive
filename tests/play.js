// Shared by every test: opens the game with the season switched off, so results don't depend on today's date
const pw=require("playwright"),path=require("path"),fs=require("fs");
const GAME="file://"+path.join(__dirname,"..","index.html"),OUT=path.join(__dirname,"out");
fs.mkdirSync(OUT,{recursive:true});process.chdir(OUT);
// A suite that printed a line starting FAIL ends with a failure code, whatever else it does on the way out
{let part="",failed=false;const write=process.stdout.write.bind(process.stdout);
  process.stdout.write=(d,...a)=>{const l=(part+d).split("\n");part=l.pop();if(l.some(x=>x.startsWith("FAIL ")))failed=true;return write(d,...a)};
  process.on("exit",()=>{if((failed||part.startsWith("FAIL "))&&!process.exitCode)process.exitCode=1})}
process.on("unhandledRejection",e=>{console.log("CRASH",String(e&&e.message||e).slice(0,600));process.exit(1)});
const chromium={async launch(){
  const b=await pw.chromium.launch(),make=b.newContext.bind(b);
  b.newContext=async o=>{const {news,...opts}=o||{},c=await make(opts);c.setDefaultTimeout(10000);await c.addInitScript(dawn);await c.addInitScript(news=>{Date.prototype.getMonth=()=>5;if(!news){const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==="beehive-seen"?"1e9":g.call(this,k)}}},!!(o&&o.news));
    // The game glides down to a new floor (showNew). On a busy machine a tap or click sent mid-glide lands on whatever slides under it, so wait until it's still
    c.on("page",p=>{for(const f of ["tap","click"]){const go=p[f].bind(p);p[f]=async(s,...a)=>{await p.locator(s).first().scrollIntoViewIfNeeded();await p.evaluate(async s=>{const e=document.querySelector(s);let was,same=0;for(let i=0;e&&same<3&&i<200;i++){const b=e.getBoundingClientRect(),now=b.top+","+b.left;same=now===was?same+1:0;was=now;await new Promise(requestAnimationFrame)}/* and a box that can't be undone ignores its first moment (show) */while(e&&e.closest("dialog")&&typeof sureAt==="number"&&Date.now()-sureAt<=320)await new Promise(requestAnimationFrame)},s);return go(s,...a)}}});return c};
  return b;
}};
// In the page: straight past election night to whatever comes next
const dawn=()=>{globalThis.dawn=()=>{if(eve){const n=eve.next;hush();n()}}};
// Walks through the last scene and out the other side. upTo: stop with that heading on screen
const SCREENS=[[/^The constitution is finished/,"go"],[/^It's already stamped/,"go"],[/^Paper 1/,"no"],[/says the Archivist/,"go"],[/^It has been law/,"go"],[/^Your legacy/,"x"],[/^There's a new paper/,"stamp"],[/^Filed\.|You stamp it\.$/,"stay"]];
const finale=async(p,picks={},upTo=99)=>{for(const [i,[h,x]] of SCREENS.entries()){await p.waitForFunction(s=>$("dlg").open&&new RegExp(s).test($("dlg").querySelector("h2")?.textContent||""),h.source);if(i===upTo)return;await p.click(`dialog button[data-x=${picks[i]||x}]`)}};
module.exports={chromium,GAME,finale,SCREENS,OLD:require("./old-saves.json")};
