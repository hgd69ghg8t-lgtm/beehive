// What the website gives out. GitHub Pages publishes every file on main that _config.yml doesn't hold back,
// so each file and folder at the top of the repo has to be on one list or the other. Needs no browser.
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process"),ROOT=path.join(__dirname,"..");
// The game, its icon, this week's headlines and the beta. Then the pages for people: what's counted, the play test guide, what's allowed,
// and the website about the game, which is one page in site/ with nothing of the source in it.
const PUBLISHED=["index.html","apple-touch-icon.png","headlines.json","beta","PRIVACY.md","PLAYTEST.pdf","LICENSE.txt","site"];
try{let bad=0;const T=(n,ok,x="")=>{if(!ok)bad++;console.log((ok?"pass ":"FAIL ")+n,ok?"":JSON.stringify(x))};
const files=execFileSync("git",["ls-files","-z"],{cwd:ROOT,encoding:"utf8"}).split("\0").filter(Boolean);
const top=[...new Set(files.map(f=>f.split("/")[0]))].filter(n=>!/^[._#~]/.test(n)); // GitHub Pages never publishes those
const yml=fs.readFileSync(path.join(ROOT,"_config.yml"),"utf8").split("\n"),at=yml.findIndex(l=>/^exclude:\s*$/.test(l)),held=[];
for(let i=at+1;at>=0&&i<yml.length;i++){const m=/^\s+-\s+(\S+)\s*$/.exec(yml[i]);if(m)held.push(m[1]);else if(!/^\s*(#.*)?$/.test(yml[i]))break}
T("_config.yml lists what the website holds back",held.length>0);
let r=top.filter(n=>!held.includes(n)&&!PUBLISHED.includes(n));T("everything at the top of the repo is held back in _config.yml, or published on purpose in tests/published.js",!r.length,r);
r=held.filter(n=>PUBLISHED.includes(n));T("nothing is on both lists",!r.length,r);
r=[...held,...PUBLISHED].filter(n=>!top.includes(n));T("both lists only name what's there",!r.length,r);
r=["src","tests","docs","build.js","ROADMAP.md"].filter(n=>!held.includes(n));T("the source, the tests and the plans are held back",!r.length,r);
r=PUBLISHED.filter(p=>held.some(h=>p.startsWith(h)));T("holding one thing back doesn't catch a published one, as a name that starts the same would",!r.length,r);
r=files.filter(f=>f.startsWith("beta/"));T("the beta folder holds the beta game and nothing else",r.join()==="beta/index.html",r);
console.log("FAILED",bad);process.exit(bad?1:0)}catch(e){console.log("CRASH",String(e&&e.message||e).slice(0,600));process.exit(1)}
