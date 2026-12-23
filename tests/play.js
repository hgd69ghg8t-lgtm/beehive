// Shared by every test: opens the game with the season switched off, so results don't depend on today's date
const pw=require("playwright"),path=require("path"),fs=require("fs");
const GAME="file://"+path.join(__dirname,"..","index.html"),OUT=path.join(__dirname,"out");
fs.mkdirSync(OUT,{recursive:true});process.chdir(OUT);
process.on("unhandledRejection",e=>{console.log("CRASH",String(e&&e.message||e).slice(0,600));process.exit(1)});
const chromium={async launch(){
  const b=await pw.chromium.launch(),make=b.newContext.bind(b);
  b.newContext=async o=>{const {news,...opts}=o||{},c=await make(opts);c.setDefaultTimeout(10000);await c.addInitScript(news=>{Date.prototype.getMonth=()=>5;if(!news){const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==="beehive-seen"?"1e9":g.call(this,k)}}},!!(o&&o.news));
    // The game glides down to a new floor (showNew). On a busy machine a tap or click sent mid-glide lands on whatever slides under it, so wait until it's still
    c.on("page",p=>{for(const f of ["tap","click"]){const go=p[f].bind(p);p[f]=async(s,...a)=>{await p.locator(s).first().scrollIntoViewIfNeeded();await p.evaluate(async s=>{const e=document.querySelector(s);let was,same=0;for(let i=0;e&&same<3&&i<200;i++){const b=e.getBoundingClientRect(),now=b.top+","+b.left;same=now===was?same+1:0;was=now;await new Promise(requestAnimationFrame)}},s);return go(s,...a)}}});return c};
  return b;
}};
module.exports={chromium,GAME,OLD:require("./old-saves.json")};
