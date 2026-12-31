named=stow(TAB,ME); // a browser that kept an older tab's name and won't take this one would say "Playing in another tab" for good. It can't save either, so there's nothing to protect
drawHive();drawChamber();buildLists();drawMap();drawWeather();
let gone=0,newcomer=true,playedAt=0; // playedAt: when they last played, before anything here saves over it
// A change of games that was cut short comes first, before anything is read, credited or saved. The game to open is the one it was bringing in, whether or not the browser can finish the writing yet
const pend=midMove();jammed=pend===false;if(pend)myMove=[pend.raw];
try{const raw=pend?pend.main:localStorage.getItem(KEY);if(raw){newcomer=false;S=clean(JSON.parse(raw));playedAt=S.t;gone=(Date.now()-S.t)/1000}}catch{
  S=fresh();damaged=peek(KEY)||null;if(damaged)rescued=stow(KEY+"-unreadable",damaged); // keep a copy rather than overwrite it. Without one, canWrite() leaves the damaged save where it is
}
if(pend)canSave=endMove();
// It used to be set aside without a word, and a new game started as if nothing had happened
const tellDamaged=()=>show(`<h2>Your saved game couldn't be opened</h2><p>Something damaged it, and it isn't your fault. ${rescued||!damaged?"The damaged copy has been kept, and a new game has started.":"This browser wouldn't keep a spare copy, so the damaged one is still here. A new game has started, but it won't be saved over it."}</p><p style="margin-top:8px">If you saved a copy earlier, Settings can open it.${lastGame?" Your last game is there too.":""} Please tell us this happened, with Tell the Beehive in Settings, so we can stop it.</p>
 <button class="opt" data-x="file"><b>Save the damaged copy as a file</b>${rescued||!damaged?"In case it can be mended later.":"Then the new game can be saved in its place."}</button><button class="opt" data-x="ok"><b>Start the new game</b></button>`,x=>{$("dlg").close();if(x==="file"){download(damaged,"beehive-save-damaged","text/plain");rescued=true;toast(COPIED)}});
readLast(pend?pend.last:undefined);looks();shape();weather();setInterval(()=>{season=seasonOn(new Date())},600000);
lights();tray();setBulk(1);setTab(phone?"home":"hire");news();
if(gone>60)away(gone);
if(damaged)tellDamaged();
if(!$("dlg").open)carryOn(); // if it is, closing it does this
resumeRound(); // question time or the debate, if the page shut in the middle of one. It waits for any box above
$("verS").textContent=`Version ${VERSION}${BETA?" Beta":""}`;if(newcomer&&!BETA){try{localStorage.setItem(SEEN,CHANGES[0].v)}catch{}}else newsOnce(); // nothing is news to a new player, unless they've come to try the beta
reportOpen();if(playedAt)reportBack(playedAt);
$("newB").onclick=()=>whatsNew();$("infoB").onclick=()=>about();
setInterval(loop,100);setInterval(save,10000);setInterval(news,11000);setInterval(turnNews,200);readWeek();setInterval(readWeek,3600000);
