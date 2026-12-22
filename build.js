// Joins the files in src/ into the single index.html that players open. Run: node build.js
const fs=require("fs"),path=require("path"),at=f=>fs.readFileSync(path.join(__dirname,"src",f),"utf8");
const put=(t,mark,v)=>{if(t.split(mark).length!==2)throw Error("Expected one "+mark);return t.replace(mark,()=>v)};
const css=put(at("style.css"),"/*FONT*/\n",at("font.css")),js=["content.js","places.js","scenery.js","game.js"].map(at).join("");
new Function(js); // stop here if the script doesn't parse
fs.writeFileSync(path.join(__dirname,"index.html"),put(put(at("page.html"),"/*STYLE*/",css),"/*SCRIPT*/",js));
console.log("Built index.html,",Math.round(fs.statSync(path.join(__dirname,"index.html")).size/1024),"KB");
