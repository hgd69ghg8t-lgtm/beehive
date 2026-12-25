
/* ============ seasons, weather and sound ============ */
// Seasons follow the date on the player's device. from and to are [month, day]
const SEASONS=[
 {n:"Summer at the bach",d:"work while you're away runs 20 points faster",from:[12,26],to:[1,31],fx:{away:.2}},
 {n:"Stone fruit season",d:"approval settles 3 points higher",from:[2,15],to:[3,20],fx:{base:3}},
 {n:"Budget month",d:"hiring costs 7% less",from:[5,1],to:[5,31],fx:{cost:.93}},
 {n:"Heater season",d:"nobody leaves their desk, so everything processes 8% faster",from:[7,1],to:[7,31],fx:{all:1.08}},
 {n:"Lambing season",d:"approval settles 3 points higher",from:[8,15],to:[9,15],fx:{base:3}},
 {n:"Bird voting season",d:"kererū visit 30% more often, to campaign",from:[9,16],to:[10,10],fx:{bird:.7}},
 {n:"Hoarding season",d:"announcements lift approval by 4 more points",from:[10,11],to:[11,10],fx:{ann:4}},
 {n:"Office party season",d:"announcements lift approval by 4 more points",from:[12,1],to:[12,25],fx:{ann:4}}
];
function seasonOn(d){
  const at=(d.getMonth()+1)*100+d.getDate(),k=([m,x])=>m*100+x;
  return SEASONS.find(s=>k(s.from)<=k(s.to)?at>=k(s.from)&&at<=k(s.to):at>=k(s.from)||at<=k(s.to))||null;
}
let season=seasonOn(new Date());
// Weather is only for show. A southerly on the order paper brings its own.
let wx="fine",wxLeft=150;
function weather(dt=0){
  if((wxLeft-=dt)<=0){wxLeft=100+Math.random()*140;const r=Math.random();wx=r<.5?"fine":r<.75?"rain":"wind"}
  const h=new Date(),t=h.getHours()+h.getMinutes()/60,night=t<5.5||t>=21?1:t<7.5?(7.5-t)/2:t>=18.5?(t-18.5)/2.5:0,c="wx"+(!S.sky?" off":wx==="fine"?"":" "+wx);
  if($("wx").className!==c)$("wx").className=c;
  css($("night"),"opacity",S.sky?(night*.62).toFixed(2):"0");css($("stars"),"opacity",S.sky?night.toFixed(2):"0");
}
function drawWeather(){
  let s="";for(let i=0;i<46;i++)s+=`<circle cx="${(i*173)%800}" cy="${(i*67)%250}" r="${i%5?1.1:1.8}"/>`;
  $("stars").innerHTML=s;
  $("gusts").innerHTML=[14,31,47,62].map((y,i)=>`<i style="top:${y}%;animation-delay:-${i*1.3}s;animation-duration:${3.6+i*.7}s"></i>`).join("");
}
// Each sound is a list of notes: [start pitch, end pitch, length, loudness, delay, shape]
const SOUNDS={
  stamp:[[150,55,.07,.16,0,"triangle"]],buy:[[330,495,.12,.06]],bird:[[520,880,.25,.08]],land:[[392,330,.16,.035],[370,311,.22,.035,.2]],bell:[[440,440,.5,.09]],
  ribbon:[[392,392,.14,.06],[523,523,.14,.06,.11],[659,659,.3,.07,.22]],
  count:[[262,262,.16,.035]],vote:[[262,262,.18,.07],[330,330,.18,.07,.15],[392,392,.18,.07,.3],[523,523,.55,.09,.45]],
  goal:[[523,523,.12,.05],[784,784,.28,.06,.1]],
  scandal:[[220,208,.3,.07,0,"triangle"],[185,155,.55,.08,.24,"triangle"]],
  wrong:[[196,147,.28,.07,0,"triangle"]],
  trip:[[349,440,.12,.05],[440,587,.2,.05,.12]]
};
let ac;
function sound(kind,k=1){ // k: how much higher to play it
  if(!S.vol)return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state!=="running")ac.resume().catch(()=>{}); // a phone call, a locked screen or a long spell in the background can pause it, and it never came back by itself
    for(const [a,b,d,v,wait=0,shape="sine"] of SOUNDS[kind]){
      const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();
      o.type=shape;o.frequency.setValueAtTime(a*k,t);o.frequency.exponentialRampToValueAtTime(b*k,t+d);
      g.gain.setValueAtTime(v*S.vol/.7,t);g.gain.exponentialRampToValueAtTime(.001*S.vol,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);
    }
  }catch{}
}
