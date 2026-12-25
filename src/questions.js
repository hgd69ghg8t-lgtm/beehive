/* ---- question time ---- */
// round is the one on screen. S.round is the same one as the save keeps it, so a page that's loaded again picks it up where it was, and a browser that shuts isn't a walkout.
// d: 1 for the leaders' debate. p: its three questions. n: how many are answered. r: how many were right. f: the reply on screen ("-" when time ran out), or null while a question waits.
// l: milliseconds left to reply. w: the papers three from three paid. t: the term it belongs to, so it can't turn up in another
let round=null,going=false; // going: a round's box is up, so the next box to shut is that one
const clockLeft=()=>round.at?Math.max(1,round.left-(Date.now()-round.at)):round.left;
const keepRound=()=>{S.round={d:round.deb?1:0,p:round.pick,n:round.n,r:round.right,f:round.f||null,l:Math.round(clockLeft()),w:round.w||0,t:S.terms}};
// What a save says about a round, made safe. g: the rest of that game, already checked. Anything that doesn't add up is no round at all, which costs nothing
function cleanRound(o,g){
  if(!o||typeof o!=="object"||!Array.isArray(o.p)||g.terms<2||o.t!==g.terms)return null;
  const d=o.d===1,pool=d?DEBATE:QUESTIONS,int=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi,f=o.f==null?null:o.f;
  if(d&&!g.debated||o.p.length!==3||new Set(o.p).size!==3||!o.p.every((i,k)=>Number.isInteger(i)&&pool[i]&&(d||i!==CLUE_Q||!k)))return null; // the Archivist's question only ever comes first
  if(!int(o.n,0,3)||!int(o.r,0,o.n)||(f===null?o.n>2:o.n<1||typeof f!=="string"||f!=="-"&&!Object.hasOwn(d?DEBATE_REPLIES:REPLIES,f)))return null;
  const l=typeof o.l==="number"&&o.l>=1?Math.min(15000,Math.round(o.l)):15000,w=!d&&o.n===3&&o.r===3&&typeof o.w==="number"&&isFinite(o.w)&&o.w>0?o.w:0;
  return {d:d?1:0,p:[...o.p],n:o.n,r:o.r,f,l:f===null?l:0,w,t:o.t};
}
// Puts a saved round back on screen, once, when nothing else has the floor: the same questions, the same score and the seconds that were left. Nothing is paid or charged again
function resumeRound(){
  if(!S.round||round||paused||broken||$("dlg").open)return;
  const o=oppOn()?cleanRound(S.round,S):null;if(!o){S.round=null;return}
  round={pick:o.p,n:o.n,right:o.r,f:o.f,w:o.w,timer:0};if(o.d)round.deb=true;going=true;
  if(o.f)told();else askNext(o.l);
}
function endRound(){if(round)clearTimeout(round.timer);round=S.round=null;going=false;save()}
// The round's box has shut. A box that shut earlier and reports it late, with the round already up, isn't this one
function closeRound(){if(!going||$("dlg").open)return;if(round&&!round.deb&&round.n<3)walkOut();endRound()}
$("dlg").addEventListener("close",()=>{closeRound();setTimeout(resumeRound)}); // a saved round waits for whatever box came first, and for what that box leads to
function askMe(){
  if($("dlg").open)return;
  const pool=QUESTIONS.map((_,i)=>i).filter(i=>!S.asked.includes(i)&&i!==CLUE_Q),pick=[];
  while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  if(clueAsked()){pick[0]=CLUE_Q;clueSeen()}
  S.asked=[...S.asked,...pick].slice(-30);round={pick,n:0,right:0,timer:0};going=true;sound("bell");askNext();
}
function askNext(left){ // left: the milliseconds a saved round had to go
  const deb=round.deb,Q=(deb?DEBATE:QUESTIONS)[round.pick[round.n]],secs=15;left=S.relaxed?0:left||secs*1000;
  show(`<p class="kick">${deb?`Leaders' debate, round ${round.n+1} of 3. ${RIVAL} say:`:`Question ${round.n+1} of 3, from ${RIVAL}${S.pm?` to ${esc(S.pm)}`:""}`}</p><h2>${S.pm?Q.q.replace("the Prime Minister",()=>esc(S.pm)):Q.q}</h2>${S.relaxed?"":`<div class="clock"><i style="animation-duration:${secs}s;animation-delay:${left/1000-secs}s"></i></div>`}
   ${Object.entries(deb?DEBATE_REPLIES:REPLIES).map(([k,t])=>`<button class="opt" data-x="${k}"><b>${t}</b></button>`).join("")}`,k=>reply(k),false,{out:false,sure:true});
  $("dlg").querySelector(".opt").focus();
  round.f=null;round.left=left;round.at=0;askClock();keepRound();
}
// The seconds for a reply only pass while the tab is on screen, as the bells before question time do, and the bar waits with them
function askClock(){
  if(!round?.left)return;clearTimeout(round.timer);
  const bar=$("dlg").querySelector(".clock i");if(bar)bar.style.animationPlayState=document.hidden?"paused":"";
  if(!document.hidden){round.at=Date.now();round.timer=setTimeout(()=>round&&reply(null),round.left)}
  else if(round.at){round.left=clockLeft();round.at=0}
}
document.addEventListener("visibilitychange",askClock);
function reply(k){
  clearTimeout(round.timer);round.left=round.at=0;
  const deb=round.deb,Q=(deb?DEBATE:QUESTIONS)[round.pick[round.n]],ok=k===Q.k,{up,down,hit,back}=stakes(deb);
  if(ok){round.right++;opinion(up);rival(hit)}else{opinion(-down);rival(back)}
  round.n++;const last=round.n===3,right=round.right;
  if(last&&right===3&&deb)S.debates++;
  if(last&&right===3&&!deb){const f=Math.max(50,baseFps()*300);earn(f);S.aces++;flash("aces");round.w=f}
  sound(ok?"buy":"wrong");round.f=k||"-";keepRound();save();if(!round)return; /* saving found the game in another tab, which ends the round here */told(); // kept before it's shown, so loading the page again can't answer the same question twice
}
const stakes=deb=>({up:deb?3:2,down:deb?2:1,hit:deb?-6:OPP.askRight*(law("wit")?2:1),back:deb?5:OPP.askWrong});
function told(){ // what came of the last reply. It only says so, which is why a saved round can show it again
  const deb=round.deb,k=round.f==="-"?null:round.f,Q=(deb?DEBATE:QUESTIONS)[round.pick[round.n-1]],ok=k===Q.k,{up,down,hit,back}=stakes(deb),last=round.n===3,right=round.right,prize=round.w?` Three from three earns ${fmt(round.w)} papers.`:"";
  show(`<p class="kick">${ok?"That worked":k?"That did not land":"Out of time"}</p><h2>${ok?Q.r:k?`They wanted ${{a:"a straight answer",d:"a dodge",j:"a joke",f:"figures",v:"a vision",c:"charm"}[Q.k]}.`:deb?"The moderator moves on without you.":"The Speaker moves on without you."}</h2>
   <p>${last?`You got ${right} of 3. ${RIVAL} are on ${Math.round(S.opp)}%, and you are on ${Math.round(S.apv)}%.${prize}`:ok?`Approval up ${up}, and your rivals slip ${-hit}.`:`Approval down ${down}, and your rivals gain ${back}.`}</p>
   <button class="opt" data-x="next"><b>${last?deb?"Back to the campaign":"Back to work":deb?"Next round":"Next question"}</b></button>`,()=>{if(!last)askNext();else if(deb){endRound();if(canVote())callElection();else $("dlg").close()}else $("dlg").close()},false,{sure:true});
  $("dlg").querySelector(".opt").focus();
}
// Closing the box before the third answer, with Escape, costs what sending a junior minister does. Otherwise a hard question has a free way out
function walkOut(){const e={o:OPP.skip};rival(e.o);remember("skip");sound("wrong");toast(`You left question time early: ${effect(e)}.`);paint()}
function debate(){
  if(S.debated||!oppOn())return;
  S.debated=true;const pool=DEBATE.map((_,i)=>i),pick=[];while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  round={deb:true,pick,n:0,right:0,timer:0};going=true;sound("bell");askNext();save();
}
function campaign(dt){ // the Opposition, question time, scandals and ministers in trouble
  if(!oppOn())return;
  S.termT+=dt;
  const push=Math.min(OPP.maxPush,(S.terms-1)*OPP.perTerm+S.termT/60*OPP.perMinute),aim=Math.min(85,Math.max(5,OPP.rest+(55-S.apv)*OPP.pull+Math.max(0,S.apv-OPP.poppyAt)*OPP.poppy+push));
  S.opp+=(aim-S.opp)*(1-Math.exp(-OPP.speed*dt));
  if((S.nextMove-=dt*(S.camp>0?2:1))<=0){
    const [a,b]=OPP.launch,[c,d]=OPP.every;S.nextMove=c+Math.random()*(d-c);
    const old=S.grudges.length&&Math.random()<.6?S.grudges[0]:null;if(old)S.grudges=S.grudges.slice(1); // half the time they have something on you
    const up=Math.round(a+Math.random()*(b-a)+Math.max(0,lead())*OPP.comeback)+(old?3:0);rival(up);
    const line=lineOn()?newLine():null;strip(`${old?`${RIVAL} ${GRUDGES[old]}`:line||`${RIVAL} ${LAUNCHES[Math.floor(Math.random()*LAUNCHES.length)]}`}. Up ${up} points, for now.`);
  }
  if(lineOn()&&!S.line&&S.age>=TERM.first)strip(newLine()+"."); // he takes his first line once you're governing
  if(S.scandal){opinion(-.02*(S.scandal.at+1)*dt)}
  if(round&&S.round)S.round.l=Math.round(clockLeft()); // so a save taken at any moment has the seconds left
  if(!round&&!S.round&&S.brief!=="ask")S.nextAsk-=dt; // once it runs out, question time is next into the in-tray
  // the clock waits while a box, a tip or the walkthrough is open, or the game is in the background
  if(S.brief==="ask"&&!S.relaxed&&!tip&&S.tut<0&&!$("dlg").open&&!document.hidden&&(S.askT-=Math.min(dt,1))<=0)late();
  if(S.cab.length&&!S.gaffe&&(S.nextGaffe-=dt)<=0){S.nextGaffe=480+Math.random()*300;S.gaffe=S.cab[Math.floor(Math.random()*S.cab.length)]}
}
function releaseBird(){
  if(document.querySelector(".bird"))return;
  const said=`A kererū has landed. ${TOUCH?"Tap it":S.keys?"Press K":"Use its button"} to catch it.`;
  const b=document.createElement("button"),gone=()=>{b.remove();if($("sr").textContent===said)$("sr").textContent=""};b.className="bird"; // cleared, so the next one is read out too
  b.setAttribute("aria-label","Catch the kererū");
  b.innerHTML=`<svg viewBox="0 0 96 74" aria-hidden="true"><path d="M4 48 30 36 34 48Z" fill="#23514B"/><ellipse cx="48" cy="42" rx="25" ry="16" fill="#2F6F66"/><path d="M34 48c8 14 30 13 37-4-10 5-26 6-37 4Z" fill="#fff"/><circle cx="72" cy="31" r="10" fill="#3D7A5F"/><circle cx="75" cy="29" r="2.6" fill="#C5283D"/><path d="m81 31 9 3-9 3Z" fill="#C5283D"/><path class="wing" d="M34 36C30 14 44 4 54 2c2 14 6 26 4 36Z" fill="#6A4A6E"/><path d="M80 40h15v11H80z" fill="#FBFCF9"/><path d="m80 40 7.5 6 7.5-6" fill="none" stroke="#8C4A33" stroke-width="1.5"/></svg>`;
  b.onclick=()=>{
    gone();S.birds++;S.tk++;sound("bird");
    if(Math.random()<.5){S.fever=fx().fever;if(S.birds%5===0)flash("bird");toast(`The kererū is full of fermented berries. Seven times the processing for ${Math.round(S.fever)} seconds.`)}
    else{const g=Math.max(50,baseFps()*300);earn(g);toast(`The kererū dropped a lost mailbag: ${fmt(g)} papers.`)}
    paint();
  };
  $(phone?"game":"scene").append(b);$("sr").textContent=said;sound("land");setTimeout(gone,15000);
}

