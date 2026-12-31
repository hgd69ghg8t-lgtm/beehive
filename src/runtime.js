let canSave=true,savedAt=Date.now(),warned=false,paused=false;
// Only one tab may play at a time, otherwise two tabs would overwrite each other's save.
const ME=Math.random().toString(36).slice(2),TAB=KEY+"-tab";let named=true; // named: the browser took this tab's name
function mine(){
  let o=ME;if(named)try{o=localStorage.getItem(TAB)||ME}catch{}
  if(o!==ME&&!paused){paused=true;S.pending=false;S.picks=0;if(round){clearTimeout(round.timer);round=null}elsewhere()}
  return !paused;
}
// Nothing runs or saves in a paused tab, so this box has to stay. A browser lets a second or third Escape close any box, and carryOn() puts it straight back
const elsewhere=()=>show('<h2>Playing in another tab</h2><p>This tab is paused so the two do not overwrite each other. Your progress is safe.</p><button class="opt" data-x="r"><b>Play here instead</b></button>',()=>location.reload(),true);
// A tab left hidden for two minutes counts as away, just as a closed one does. Its clock stops there, and the gap is settled when you come back.
// It used to carry on at full speed for as long as the tab stayed open, which made every reform for time away pointless on a computer
let last=Date.now(),hidAt=last;
const asleep=()=>document.hidden&&Date.now()-hidAt>120000;
// A browser can refuse a write, or take one and keep nothing. So each is read back, and nothing counts as kept until it is.
// peek: what's there, or undefined when the browser won't say. stow and bin: true once the browser shows it's there, or gone
const peek=k=>{try{return localStorage.getItem(k)}catch{}},stow=(k,v)=>{try{localStorage.setItem(k,v)}catch{}return peek(k)===v},bin=k=>{try{localStorage.removeItem(k)}catch{}return peek(k)===null};
// A game changing places is two writes: the save, and the last game. A browser could refuse the second, or the page close in between, and then one government was in neither.
// So both are written down first, in one go, under MOVE. Until that's there nothing has changed. Once it is, the change will happen: now, at the next save,
// or when the page next opens, however often it's cut short. The two games are written from it, in whichever order fits, and MOVE goes last. It is never a game to play
const MOVE=KEY+"-move";let jammed=false,myMove=[]; // jammed: the browser won't say what's under MOVE, so this tab writes no more games. myMove: the change this tab made or opened with, word for word, with and without its spare room
function midMove(){ // the change that was cut short, as {main, last}. null: there isn't one. false: the browser won't say
  const raw=peek(MOVE);if(raw==null)return raw===null?null:false;
  try{const j=JSON.parse(raw),o=JSON.parse(j.last);clean(JSON.parse(j.main));clean(o.s);if(WHY[o.why]){j.raw=raw;return j}}catch{}
  return bin(MOVE)?null:false; // not one of ours
}
function endMove(){ // finishes it. True when nothing is left half done
  if(jammed)return false;const j=midMove();if(!j)return j===null;
  if(!myMove.includes(j.raw)){paused=true;elsewhere();return false} // somebody else's change: the game in this tab isn't the one it brings in, so saving here would write over it
  for(let i=0,l,m;i<2;i++){l=l||stow(LAST,j.last);m=m||stow(KEY,j.main);if(l&&m){if(!bin(MOVE))return false;myMove=[];return true}} // twice: a browser that's nearly full takes the smaller game first, and then has room for the other
  return false;
}
// damaged: a save that couldn't be opened, just as it was found. rescued: there's a copy of it, in the browser or in a file the player was given
let damaged=null,rescued=false;
// May the save be written over? Not while it's a damaged one that nobody has a copy of, and not while a change of games is half done
const canWrite=()=>(!damaged||rescued||(rescued=stow(KEY+"-unreadable",damaged)))&&endMove();
function wrote(ok){if(ok){canSave=true;savedAt=Date.now()}else{canSave=false;if(!warned){warned=true;toast("This browser is blocking saves. Save a copy from Settings.")}}return ok}
function save(){ // true once the browser has the game
  if(broken||!mine())return false;S.t=asleep()?last:Date.now(); // an idle tab's clock has stopped, and the save says when, in case the tab is closed before you come back
  return wrote(canWrite()&&stow(KEY,JSON.stringify(S)));
}
// Nothing used to catch a mistake in the game's clock. It would go wrong ten times a second, half-finished each time, and keep saving the result over a good save.
// Now three in a row stop the game and its saving, and a box says so. It can't be closed, because nothing behind it is running. One stumble is let go
let broken=null,stumbles=0; // broken: what went wrong, once the game has stopped
const stopped=()=>show(`<h2>The game has stopped</h2><p>Something went wrong, and it isn't your fault. The game has stopped, so it can't save over the game you had. ${savedText()}</p><p style="margin-top:8px">Loading the page again usually puts it right. If it keeps happening, please tell us what you were doing, with Tell the Beehive in Settings.</p><p style="margin-top:8px">What went wrong: ${esc(broken)}</p>
 <button class="opt" data-x="r"><b>Load the page again</b></button><button class="opt" data-x="copy"><b>Save a copy first</b>A file of your game as it is now.</button>`,x=>{if(x==="copy"){download(JSON.stringify(S),"beehive-save");toast(COPIED)}else location.reload()},true);
// What the browser tab says while you're looking at another one: polls, question time or the briefing that's waiting. In view it's the game's own name, which is what a bookmark keeps
const TITLE=document.title;
function tabSays(){
  const t=!document.hidden||paused||broken||S.tut>=0?"":S.camp===0?"The polls are open":S.brief==="ask"?"Question time":S.brief!==null&&shown("desk")?`Briefing: ${brief().t}`:"",want=t?`${t} | Beehive${BETA?" Beta":""}`:TITLE;
  if(document.title!==want)document.title=want;
}
function loop(){
  level();if(paused||broken||asleep())return;
  try{
    const now=Date.now(),was=last,dt=Math.max(0,(now-was)/1000);last=now;
    if(dt>120){reportBack(was,now);away(dt)}else if(dt>0&&(!eve||eve.done))step(dt); // the new term starts once every region is in
    if(document.hidden)tabSays();else{fall();weather(dt);paint();tour();mentionForm();mentionHome();reportMiles()}
    stumbles=0;
  }catch(e){console.error(e);if(++stumbles>=3){broken=String(e&&e.message||e).slice(0,120);stopped();reportStop(e)}}
}

