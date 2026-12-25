function download(text,name,type="application/json"){ // name: without the date and the ending
  const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement("a"),d=new Date(),two=n=>String(n).padStart(2,"0");
  a.href=u;a.download=`${name}-${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}.${type==="application/json"?"json":"txt"}`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}
const saveCopy=()=>{save();download(JSON.stringify(S),"beehive-save")},COPIED="Copy saved. Check your downloads.";
$("exp").onclick=()=>{saveCopy();toast(COPIED)};$("homeB").onclick=()=>keepBox();
/* ---- your last game ---- */
// Starting over, or opening a copy, used to erase the game being played, with no way back. It's now put away in the browser, and Settings can bring it back.
// Only one is kept, the latest, so a box says when another will be pushed out. Bringing one back swaps the two, so that loses nothing
const LAST=KEY+"-last",WHY={over:"you started over",copy:"you opened a copy",swap:"you brought the other one back"};
let lastGame=null; // {at, why, g}: when it was put away, what for, and the game
function readLast(raw=peek(LAST)){lastGame=null;try{const o=JSON.parse(raw);if(o&&WHY[o.why])lastGame={at:+o.at||0,why:o.why,g:clean(o.s)}}catch{}}
const hasGame=g=>g.all>0||g.terms>1, // a game with nothing in it isn't worth keeping, or asking about
  willKeep=()=>hasGame(S)&&canSave; // will the game being played be put away?
// In plain words, for Settings. A box needs esc(), because the name is the player's own
const gameIs=(g,papers)=>`${g.pm?g.pm+", ":""}term ${fmt(g.terms)}, ${fmt(g.seats)} ${g.seats===1?"seat":"seats"}${papers?`, ${fmt(g.all)} papers processed`:""}`;
const ago=t=>{const m=Math.floor((Date.now()-t)/60000),h=Math.floor(m/60),d=Math.floor(h/24),n=(x,w)=>`${x} ${w}${x===1?"":"s"} ago`;return m<1?"just now":h<1?n(m,"minute"):d<1?n(h,"hour"):n(d,"day")};
// Puts another game in play. Nothing is touched until the new one is ready to write.
// why: the box promised to keep the game being played, so it's put away as the last game ("over", "copy" or "swap"). The two change places under MOVE, or not at all.
// Without it the game being played just goes. lone: the new one is the last game itself, and that copy goes only once the browser has this one.
// Says "kept" when the browser has all of it, "loose" when the new game is only in this tab, and "" when nothing has changed
const BLOCKED=", but this browser is blocking saves.";
function bringIn(game,why,lone){
  if(broken||!mine())return "";
  const at=Date.now();game.t=at;const main=JSON.stringify(game);let ok;
  if(why){
    S.t=asleep()?last:at;const old=JSON.stringify({at,why,s:S}),j=JSON.stringify({main,last:old});
    // It goes in first with room to spare, as much as both games, so a browser that takes it has room to finish the job. Then the spare room is given back
    const big=j+" ".repeat(main.length+old.length),on=canWrite()&&(stow(MOVE,big)||!bin(MOVE)&&(peek(MOVE)===big||(jammed=true)&&false)); // not taken, and not seen to be gone either: unless it's there after all, stop writing
    if(!on){if(jammed)wrote(false);else toast("This browser wouldn't keep the game you're playing, so nothing has changed.");return ""}
    myMove=[j,big];stow(MOVE,j);
    readLast(old);S=game;ok=endMove();
  }else{S=game;ok=canWrite()&&stow(KEY,main);if(ok&&lone&&bin(LAST))lastGame=null}
  canSave=ok;if(ok)savedAt=at;else warned=true; // the message that follows says so
  return ok?"kept":"loose";
}
const pushedOut=()=>lastGame?`<p style="margin-top:8px"><b>Only one is kept.</b> The one there now goes for good: ${esc(gameIs(lastGame.g))}.</p>`:"";
$("lastB").onclick=()=>{
  if(!lastGame||$("dlg").open||paused)return;const {g}=lastGame;
  const go=()=>useSave(g,"Your last game is back.",hasGame(S)&&"swap",true);
  if(!hasGame(S)){go();return} // nothing to lose
  show(`<h2>Bring back your last game?</h2><p>It replaces the game in this browser. That one is kept as your last game instead, so you can swap back.</p><p style="margin-top:8px"><b>Your last game:</b> ${esc(gameIs(g,true))}<br><b>In this browser:</b> ${esc(gameIs(S,true))}</p>
   <button class="opt" data-x="y"><b>Bring it back</b></button><button class="opt" data-x="n"><b>Keep playing this one</b></button>`,x=>{$("dlg").close();if(x==="y")go()},false,{sure:true});
};
const readSave=t=>{t=t.replace(/^\uFEFF/,"").trim();return clean(JSON.parse(t[0]==="{"?t:atob(t)))}; // older versions gave out codes; one pasted into a text file still opens
function useSave(game,said="Copy opened.",why,lone){
  game.miles=MILES.map(s=>s.id).filter(id=>game.miles.includes(id)||S.miles.includes(id)); // so nothing is counted twice
  const how=bringIn(game,why,lone);if(!how)return;
  booted=false;looks();tourAt=tip=back=null;replay=false;last=Date.now();toasts.length=0;lights();tray();setBulk(1);toast(how==="kept"?said:said.replace(/\.$/,BLOCKED));
  carryOn();resumeRound(); // the game brought in may have been in the middle of question time
}
$("imp").onclick=$("coBring").onclick=()=>$("file").click();
$("file").onchange=async e=>{
  const f=e.target.files[0];if(!f)return;let game;
  try{if(f.size>1e6)throw Error("too big");game=readSave(await f.text())}catch{toast("That isn't a copy of a Beehive game. Your game hasn't changed.");return}finally{e.target.value=""}
  if($("dlg").open||paused)return;
  if(!hasGame(S)){useSave(game);return} // nothing to lose
  const k=willKeep();
  show(`<h2>Open this copy?</h2><p>It replaces the game in this browser${k?", which is kept as your last game. Settings can bring it back":""}.</p>${k?pushedOut():""}<p style="margin-top:8px"><b>In the copy:</b> ${esc(gameIs(game,true))}<br><b>In this browser:</b> ${esc(gameIs(S,true))}</p>
   <button class="opt" data-x="y"><b>Open the copy</b></button><button class="opt" data-x="n"><b>Keep playing this one</b></button>`,x=>{$("dlg").close();if(x==="y")useSave(game,"Copy opened.",k&&"copy")},false,{sure:true});
};
$("wipe").onclick=()=>{const k=willKeep();show(`<h2>Start over?</h2>${k?`<p>You'll begin again with no seats, honours or papers. This game is kept as your last game, and Settings can bring it back.</p>${pushedOut()}<button class="opt" data-x="y"><b>Start over</b></button>`:`<p>This erases your seats, honours and papers in this browser. It can't be undone.</p><button class="opt" data-x="y"><b>Erase and start over</b></button>`}<button class="opt" data-x="n"><b>Keep my game</b></button>`,x=>{
  $("dlg").close();if(x!=="y")return;const {vol,loud,big,contrast,hcSet,keys,sky,relaxed,paper,num,told,quick,miles}=S,how=bringIn(Object.assign(fresh(),{vol,loud,big,contrast,hcSet,keys,sky,relaxed,paper,num,told,quick,miles}),k&&"over");
  if(how){toasts.length=0;tourAt=tip=back=null;replay=naming=false;lights();tray();setBulk(1);setTab(phone?"home":"hire");toast("New government sworn in"+(how==="kept"?".":BLOCKED))}},false,{sure:true})};
addEventListener("pagehide",save);document.addEventListener("visibilitychange",()=>{if(document.hidden){hidAt=Date.now();save()}else mine();tabSays()});

