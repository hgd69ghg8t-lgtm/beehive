// Runs every test, a few at a time. Run: node tests/run.js
const {spawn}=require("child_process"),fs=require("fs"),path=require("path");
const jobs=["parts","rules","controls","tour","layout","steps","reforms","next","opposition","ending","names-and-saves","regions","why","announce","budget","calm","term","hung","version","beta","feedback","settings","phone","phone-sizes","briefings","short","confidence","tales","finale","closing","audit","home","building","welcome","hidden","doors","keeping","save-recovery","mood-boundaries","announcement-advice","goal-transitions","briefing-priority","coalition-stories","election-transitions","radio-reversals","round-recovery","visitors","trial","review","simulation-rules","coalition","headlines","access","seeing","back","chair-visits","short-landscape","stamping","story-scheduling","chief"],AT_ONCE=4;
const LIMIT=180; // seconds before a test is taken to have hung. The longest take about 50 alone, and GitHub's machine, running four at once, has taken them past 90
const ALONE=["night"]; // it times how long the game takes to draw, so nothing else may be running
jobs.push("published"); // needs no browser: what the website gives out
let bad=0;const t0=Date.now();
const run=n=>new Promise(done=>{
  const p=spawn(process.execPath,[path.join(__dirname,n+".js")]);let out="";const stop=setTimeout(()=>{out+="\nCRASH took over "+LIMIT+" seconds";p.kill()},LIMIT*1000);
  p.stdout.on("data",d=>out+=d);p.stderr.on("data",d=>out+=d);
  p.on("close",code=>{clearTimeout(stop);fs.mkdirSync(path.join(__dirname,"out"),{recursive:true});fs.writeFileSync(path.join(__dirname,"out",n+".log"),out);
    const wrong=out.split("\n").filter(l=>/^FAIL |CRASH|\bOFF\b|overlap%[1-9]|errs \[ ?['"]/.test(l)||/worst tray overflow \[ [1-9]/.test(l)),ok=code===0&&!wrong.length;
    if(!ok)bad++;console.log(ok?"ok  ":"BAD ",n,wrong.slice(0,6).join("\n      "));done()});
});
(async()=>{const q=[...jobs];await Promise.all(Array.from({length:AT_ONCE},async()=>{while(q.length)await run(q.shift())}));for(const n of ALONE)await run(n);
  const all=jobs.length+ALONE.length;
  console.log(bad?bad+" of "+all+" failed. See tests/out":"All "+all+" passed",Math.round((Date.now()-t0)/1000)+"s");process.exit(bad?1:0)})();
