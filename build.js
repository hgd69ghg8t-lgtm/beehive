// Joins the files in src/ into the single page that players open.
// node build.js        writes index.html, the live game
// node build.js beta   writes beta/index.html, which says Beta and keeps its own saves
const fs=require("fs"),path=require("path"),crypto=require("crypto"),at=f=>fs.readFileSync(path.join(__dirname,"src",f),"utf8");
const put=(t,mark,v)=>{if(t.split(mark).length!==2)throw Error("Expected one "+mark);return t.replace(mark,()=>v)};
// The game itself, in the order it has to run. These were one file, src/game.js, and joined end to end they still are: they share everything, so the order matters
const GAME=["state.js","rules.js","staff.js","announcements.js","briefings.js","questions.js","elections.js","view.js","guide.js","game.js","panels.js","runtime.js","input.js","storage.js","start.js"];
function page(beta=false){
  const css=put(at("style.css"),"/*FONT*/\n",at("font.css"));let js=["content.js","places.js","tales.js","scenery.js","night.js",...GAME].map(at).join(""),html=at("page.html");
  if(beta){
    // Each beta carries its own mark, made from everything in it. The game shows What's new again when the mark isn't the one it last saw
    const mark=crypto.createHash("sha256").update(css+html+js).digest("hex").slice(0,8);
    js=put(js,"const BETA=false,",`const BETA="${mark}",`);
    html=put(put(html,"<title>",'<meta name="robots" content="noindex">\n<title>Beta: '),'<div class="tally">','<div class="tally"><b class="beta">Beta</b>');
    html=put(put(html,'href="apple-touch-icon.png"','href="../apple-touch-icon.png"'),'content="Beehive"','content="Beehive Beta"'); // it shares the live game's icon, but not its name
  }
  new Function(js); // stop here if the script doesn't parse
  return put(put(html,"/*STYLE*/",css),"/*SCRIPT*/",js);
}
module.exports=page;
if(require.main===module){
  const want=process.argv[2];if(want&&want!=="beta")throw Error("Use: node build.js, or node build.js beta");
  const name=want?"beta/index.html":"index.html",file=path.join(__dirname,name);
  fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,page(!!want));
  console.log(`Built ${name},`,Math.round(fs.statSync(file).size/1024),"KB");
}
