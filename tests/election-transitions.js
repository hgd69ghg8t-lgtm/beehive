// An election you're offered is the one you get: the box, its table and the election read one projection, a changed offer is shown again
// before it's taken, and a fall of government that's due always goes first
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);const ev=(f,a)=>p.evaluate(f,a);let r;
await ev(()=>{releaseBird=()=>{};
 globalThis.load=(o={})=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20,12,4][i]||0),best:8,terms:6,age:700,camp:0,seats:50,hungs:1,partner:'farm',term:4e11,forms:1e9,apv:60,opp:20,nextBird:1e9,nextNews:1e9,nextBrief:1e9,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,goals:[{k:'bird',n:1e9}]},o);toasts.length=0;lights();tray();paint()};
 globalThis.one=o=>load({terms:1,seats:0,partner:null,camp:null,age:0,cab:[],hon:[],own:DEPTS.map(()=>0),best:0,forms:0,opp:0,term:1e6,all:1e6,...o}); // a first term that has stopped producing
 globalThis.gainOf=g=>{S.term=1;while(seatGain()<g)S.term*=1.01;return seatGain()===g}; // papers this term that win exactly g seats
 globalThis.head=()=>$('dlg').open?$('dlg').querySelector('h2')?.textContent||'':'(shut)';
 globalThis.go=()=>$('dlg').querySelector('[data-x=go]')?.click();
 globalThis.after=()=>{S.pending=false;S.talks=null;S.brief=null;$('dlg').open&&$('dlg').close()};
 globalThis.said=(rows,k)=>String(rows.find(x=>x[0]===k)?.[2])});

/* ---- the offer and the result agree ---- */
// one seat on offer, 45 seconds of slipping approval, and nothing coming in
r=await ev(()=>{one({apv:51});callElection();const was=head(),g0=seatGain();for(let i=0;i<45;i++)step(1);paint();const g1=seatGain();go();
 const now=head(),bs=[...$('dlg').querySelectorAll('button')],o=[g0,g1,S.terms,was,now,bs.length];bs.at(-1)?.click();o.push($('dlg').open);return o});
T('the seat goes while the box is open: it says so, and there is a way back',r[0]===1&&r[1]===0&&r[2]===1&&r[3]==='Go to the polls?'&&r[4]!==r[3]&&r[4]!=='(shut)'&&r[5]===1&&r[6]===false,r);
r=await ev(()=>{one({apv:49});const o=[seatGain()];callElection();o.push(head());S.apv=60;o.push(seatGain());callElection();o.push(head(),$('dlg').textContent.includes(seatsOf(1)));go();o.push(S.terms,S.seats);after();return o});
T('no seat, no offer. Then one seat, offered and won',JSON.stringify(r)==='[0,"(shut)",1,"Go to the polls?",true,2,1]',r);
// fewer seats than it said: the new terms come up, and a second press takes them
r=await ev(()=>{load();callElection();const q=seatGain();S.apv=30;const g=seatGain();go();const o=[q>g,g>0,S.terms,head(),$('dlg').textContent.includes(`gain ${seatsOf(g)}`)];go();o.push(S.terms,S.seats-50===g);after();return o});
T('fewer seats than quoted: asked again with the new number, then it holds',JSON.stringify(r)==='[true,true,6,"Go to the polls?",true,7,true]',r);
// more seats than it said, and nothing else different: no second press
r=await ev(()=>{load();callElection();const q=seatGain();S.term*=3;const g=seatGain();go();const o=[g>q,S.terms,S.seats-50===g];after();return o});
T('more seats than quoted, nothing else changed: one press is enough',JSON.stringify(r)==='[true,7,true]',r);
// papers a second moving is not a reason to ask again
r=await ev(()=>{load();callElection();const q=seatGain();for(let i=0;i<5;i++)step(1);const same=seatGain()===q;go();const o=[same,S.terms];after();return o});
T('a few seconds of ordinary work: one press is enough',JSON.stringify(r)==='[true,7]',r);
// 60 seats becomes 61 while the box is open, so a partner stops being needed
r=await ev(()=>{load({seats:40});const o=[gainOf(20)];callElection();o.push($('dlg').textContent.includes(`gain ${seatsOf(20)}`));gainOf(21);go();o.push(S.terms,head(),$('dlg').textContent.includes(`gain ${seatsOf(21)}`));go();o.push(S.terms,S.seats);dawn();o.push(!!$('dlg').querySelector('[data-x=alone]'));$('dlg').querySelector('[data-x=alone]')?.click();return o});
T('60 becomes 61 while the box is open: asked again, then governs alone',JSON.stringify(r)==='[true,true,6,"Go to the polls?",true,7,61,true]',r);
r=await ev(()=>{load({seats:40});gainOf(21);callElection();const q=seatGain();S.apv=58;const g=seatGain();go();const o=[q,g<21,S.terms,head()];go();o.push(S.terms,S.seats===40+g);dawn();o.push(!$('dlg').querySelector('[data-x=alone]'));after();return o});
T('61 becomes fewer while the box is open: asked again, then needs a partner',JSON.stringify(r)==='[21,true,6,"Go to the polls?",7,true,true]',r);
// a hung Parliament that wasn't on the cards when the box opened
r=await ev(()=>{load({seats:20});gainOf(10);callElection();const o=[/hung Parliament/.test($('dlg').textContent)];S.opp=50;go();o.push(S.terms,head(),/hung Parliament/.test($('dlg').textContent));go();o.push(S.terms,!!S.talks,S.brief);after();return o});
T('the race tightens into a hung Parliament: asked again, then caretaker',JSON.stringify(r)==='[false,6,"Go to the polls?",true,7,true,"talks"]',r);
r=await ev(()=>{load({seats:20,hungs:0});gainOf(10);callElection();const o=[/hung Parliament/.test($('dlg').textContent)];go();o.push(S.terms,!!S.talks,S.seats);dawn();o.push(head());after();return o});
T('the first result that can hang does, as the box said',JSON.stringify(r)==='[true,7,true,30,"A hung Parliament"]',r);
// a challenge that the offer would have completed
r=await ev(()=>{load({ch:'hands'});const o=[dareNeeds(),gainOf(5)];callElection();o.push(/would complete it/.test($('dlg').textContent));S.apv=45;const g=seatGain();go();o.push(g<5,S.terms,/end it unfinished/.test($('dlg').textContent));go();o.push(S.terms,S.chDone.length,S.ch);after();return o});
T('a challenge slips out of reach: asked again, and it ends unfinished',JSON.stringify(r)==='[5,true,true,true,6,true,7,0,null]',r);
r=await ev(()=>{load({ch:'hands'});gainOf(5);callElection();go();const o=[S.terms,S.chDone.join()];after();return o});
T('a challenge within reach is completed',JSON.stringify(r)==='[7,"hands"]',r);
// the campaign box has the same way back
r=await ev(()=>{load({camp:null,term:2e6,seats:0});const o=[seatGain()];callElection();o.push(!!$('dlg').querySelector('[data-x=camp]'));S.apv=5;o.push(seatGain());$('dlg').querySelector('[data-x=camp]').click();const bs=[...$('dlg').querySelectorAll('button')];o.push(S.camp,$('dlg').open,bs.length);bs.at(-1)?.click();o.push($('dlg').open);return o});
T('a campaign that can no longer win a seat says so, and does not start',JSON.stringify(r)==='[1,true,0,null,true,1,false]',r);

/* ---- what the table says is what the election gives ---- */
// a snap election: ministers beyond the new cabinet seats are gone before the first paper of the new term
const rows=()=>{const d=electionDeal(snapGain(),true),cab=S.cab.slice(),at=S.seats;runElection(true);const o={from:at,to:S.seats,rate:[said(d,'Papers a second'),rateFmt(speed(),true)],places:[said(d,'Cabinet seats'),String(slots())],lost:cab.length-S.cab.length,kept:S.cab.join()===cab.slice(0,slots()).join()};after();return o};
r=await ev(`(()=>{const rows=${rows};load({cab:['stat','freeze','auto'],seats:25,conf:0,term:0,camp:null,age:710,opp:10,terms:7,best:9});return rows()})()`);
T('25 seats to 16 takes the third minister, and the table knew',r.to===16&&r.lost===1&&r.kept&&r.rate[0]===r.rate[1]&&r.places[0]===r.places[1],r);
r=await ev(`(()=>{const rows=${rows},o=[];for(const car of [false,true])for(const at of SLOTS.slice(1)){load({seats:at,conf:0,term:0,camp:null,opp:10,laws:car?['car']:[]});
 const n=slots(),rest=MINISTERS.map(m=>m.id).filter(id=>id!=='auto');S.cab=[...rest.slice(0,n-1),'auto'];paint(); // the one who earns by themselves is last in, so first out
 const x=rows();if(x.lost<1||!x.kept||x.rate[0]!==x.rate[1]||x.places[0]!==x.places[1])o.push([car,at,x])}return o})()`);
T('a minister lost at every cabinet threshold, with and without the extra seat, is not counted',!r.length,r);
// ordinary elections either side of 61 and 120, a hung one, and a challenge that changes the next term
r=await ev(()=>{const o=[],cab=['stat','freeze','auto'];
 [[{seats:40,cab},20],[{seats:40,cab},21],[{seats:100,cab},20],[{seats:100,cab},21],[{seats:20,cab,hungs:0},10],[{seats:50,cab,nextCh:'chairs'},8],[{seats:50,cab,nextCh:'grump'},8],[{seats:50,cab,ch:'chairs'},8],[{seats:50,cab,laws:['car','team']},8]].forEach(([x,g],i)=>{
  load(x);if(!gainOf(g)){o.push([i,'no such gain']);return}
  const d=electionDeal(g),at=S.seats;runElection();const now={'Seats you hold':fmt(S.seats),'Extra speed from seats':`+${pctOf(Math.round((seatX(S.seats)-1)*100))}`,Staff:fmt(S.own.reduce((a,b)=>a+b,0)),Reforms:String(S.ups.length),'Papers a second':rateFmt(speed(),true)};
  if(S.seats!==at+g)o.push([i,'seats',S.seats]);for(const k in now)if(said(d,k)!==now[k])o.push([i,k,said(d,k),now[k]]);after()});return o});
T('ordinary elections at 60, 61, 120 and 121 seats, hung, and into a challenge start as the table said',!r.length,r);
// looking is free
r=await ev(()=>{const o=[],R=Math.random;let dice=0;Math.random=()=>{dice++;return R()};
 [{},{seats:25,conf:0,term:0,cab:['stat','freeze','auto']},{seats:20,hungs:0,ch:'hands',nextCh:'grump'}].forEach((x,i)=>{load(x);mults();const was=JSON.stringify(S),m=M,n=dice;
  electionDeal(seatGain());electionDeal(snapGain(),true);dealTable(seatGain());if(typeof electionPlan==='function'){electionPlan();electionPlan(true)}
  if(JSON.stringify(S)!==was)o.push([i,'game']);if(M!==m)o.push([i,'sums']);if(dice!==n)o.push([i,'dice'])});Math.random=R;return o});
T('working out an election changes nothing',!r.length,r);

/* ---- a fall of government goes first ---- */
// the last confidence point goes on a ferry decision on polling day, and an ordinary election is asked for in the same breath
r=await ev(()=>{load({terms:7,seats:25,conf:1,term:1e9,age:900,brief:'tale',beat:{id:'ferry',b:'blow',r:-1,flip:false}});answer(0);const o=[fallDue(),S.conf];
 callElection();o.push(head());go();o.push(S.fell,S.fellT,S.terms,S.conf);
 runElection();runElection(true);step(1);fall();o.push(S.fell,S.terms);after();return o});
T('confidence lost, then an election called at once: the House goes first, once',JSON.stringify(r)==='[true,0,"The House has lost confidence in you",1,8,8,1,1,8]',r);
// and again with the ordinary box already open, a tick later
r=await ev(()=>{load({terms:7,seats:25,conf:1,term:1e9,age:900});callElection();const o=[head()];trust(-1,'blown');step(1);fall();o.push(fallDue(),head());
 go();o.push(head(),S.fell,S.terms);go();o.push(S.fell,S.terms,S.conf,S.seats<25);
 go();runElection();runElection(true);step(1);o.push(S.fell,S.terms);after();return o});
T('confidence lost with the polls box open: its button leads to the fall, once',JSON.stringify(r)==='["Go to the polls?",true,"Go to the polls?","The House has lost confidence in you",0,7,1,8,1,true,1,8]',r);
r=await ev(()=>{const o=[];load({terms:7,seats:25,conf:0,term:1e9,age:900});setTab('elect');paint();$('callEl').click();o.push(head(),S.terms);after();
 load({terms:7,seats:25,conf:1,term:1e9,age:700,camp:null});callElection();o.push(!!$('dlg').querySelector('[data-x=camp]'));trust(-1,'blown');$('dlg').querySelector('[data-x=camp]').click();o.push(head(),S.camp);after();return o});
T('the Election button and the campaign box give way to a fall too',JSON.stringify(r)==='["The House has lost confidence in you",7,true,"The House has lost confidence in you",null]',r);
T('no errors',!errs.length,errs.slice(0,3));console.log('FAILED',bad);await b.close()})();
