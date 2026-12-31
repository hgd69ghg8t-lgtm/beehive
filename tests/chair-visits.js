// Empty chairs: ministers give nothing in the building all term, but a visit to a region is still allowed and still pays
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.evaluate(()=>{
 // a settled game after the ending, with three ministers whose help can be measured: stamping, the doors, and hiring
 globalThis.load=(o={})=>{$('dlg').open&&$('dlg').close();S=fresh();Object.assign(S,{tut:-1,guide:2,bar:true,done:true,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>[60,56,52,48,40,30,20][i]||0),best:6,terms:7,seats:44,partner:'alone',cab:['stat','auto','freeze'],exp:{stat:2},term:4e12,forms:10,apv:55,opp:0,nextBird:1e9,nextNews:1e9,nextBrief:1e9,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,goals:[{k:'bird',n:1e9}]},o);toasts.length=0;season=null;looks();lights();tray();setTab('reg');paint()};
 globalThis.toPolls=()=>{S.camp=0;runElection();dawn();S.pending=false;S.picks=0;S.talks=null;S.partner='alone';$('dlg').open&&$('dlg').close();S.nextNews=S.nextBrief=S.nextGaffe=S.nextAsk=S.nextMove=1e9;toasts.length=0;setTab('reg');paint()};
 // what the cabinet adds in the building, and nothing else: the same game with the chairs really empty
 globalThis.cabHelp=()=>{const at=()=>[fx().click,fx().cost,doorsRate()>0].join(),a=at(),cab=S.cab;S.cab=[];const none=at();S.cab=cab;fx();return a===none?'none':'some'};
 globalThis.cabNamed=()=>sources().filter(x=>x[1]&&MINISTERS.some(m=>m.n===x[0])).length;
 // a visit to region i, measured against region j beside it: both drift alike, so the gap is the visit and nothing else
 globalThis.moodGap=(i,j)=>+(S.moods[i]-S.moods[j]).toFixed(6);
 globalThis.tripLine=()=>{regSel=0;setTab('reg');paint();return $('regTrip').textContent};
 globalThis.offered=()=>{regSel=0;setTab('reg');paint();return [...$('regSend').children].map(b=>b.dataset.s).join()}});
const ev=(f,a)=>p.evaluate(f,a);let r;

/* ---- the rule, as the owner decided it. These hold on 1.7.5 as it is ---- */
r=await ev(()=>{load();const o=[cabHelp(),cabNamed()];load({ch:'chairs'});o.push(cabHelp(),cabNamed(),S.forms);staffWork(1);staffWork(1);o.push(S.forms);return o});
T('in the challenge, ministers add nothing in the building',r.join()==='some,2,none,0,10,10',r);
r=await ev(()=>{load({ch:'chairs'});const o=[offered()];$('regSend').querySelector('[data-s=stat]').click();o.push(S.trip.length,here('stat'),cabHelp());regionsTick(REG.trip-1);o.push(S.trip.length,moodGap(0,2));regionsTick(2);o.push(S.trip.length,S.trips,moodGap(0,2),here('stat'),cabHelp());return o});
T('but one can still be sent, comes back when due, and lifts the mood by a visit',r.join()==='stat,auto,freeze,1,false,none,1,0,0,1,'+20+',true,none',r);
r=await ev(()=>{load({ch:'chairs'});sendTo('stat',0);sendTo('auto',0);sendTo('stat',1);sendTo('auto',1);sendTo('freeze',2);regionsTick(REG.trip+1);return [S.trips,moodGap(0,3),moodGap(1,3),moodGap(2,3),S.trip.length]});
T('one to a region and one trip each, as in any term',r.join()==='3,20,20,20,0',r);

r=await ev(()=>{load({nextCh:'chairs',trip:[{m:'stat',i:0,t:100}]});const was=[cabHelp(),S.trips];toPolls();return [...was,S.ch,S.nextCh,S.terms,S.trip.length,S.trips,S.cab.includes('stat'),here('stat'),cabHelp(),offered()]});
T('starting it at an election: whoever was out is home unpaid, as after any election, and can go again',r.join()==='some,0,chairs,,8,0,0,true,true,none,stat,auto,freeze',r);

r=await ev(()=>{load({ch:'chairs',trip:[{m:'stat',i:0,t:100}]});S=clean(JSON.parse(JSON.stringify(S)));setTab('reg');paint();const o=[S.ch,S.trip.length,S.trip[0]?.t,cabHelp(),offered()];regionsTick(101);o.push(S.trips,moodGap(0,2),cabHelp());return o});
T('a save from the middle of it opens the same: the challenge, the visit under way, and its pay',r.join()==='chairs,1,100,none,,1,20,none',r);
r=await ev(()=>{load({ch:'chairs',trip:[{m:'stat',i:0,t:100},{m:'auto',i:1,t:7200}]});const f=S.forms;away(3600);return [S.trips,moodGap(0,2),moodGap(1,2),S.trip.length,S.trip[0]?.m,S.forms>f,cabHelp(),S.ch]});
T('one due back while you were away is back and paid, and one not due is still out',r.join()==='1,20,0,1,auto,true,none,chairs',r);

r=await ev(()=>{load({ch:'chairs',trip:[{m:'stat',i:0,t:100}]});const need=dareNeeds(),plan=electionPlan();toPolls();return [plan.g>=need,plan.dare.done,S.ch,S.chDone.join(),S.trip.length,S.trips,cabHelp(),cabNamed(),offered()]});
T('completing it: the chairs fill again, and whoever was out is home unpaid',r.join()==='true,true,,chairs,0,0,some,2,stat,auto,freeze',r);
r=await ev(()=>{sendTo('stat',0);const out=[here('stat'),fx().click===1];regionsTick(REG.trip+1);return [...out,S.trips,moodGap(0,2),fx().click>1,S.chDone.join()]});
T('afterwards a visit is the ordinary trade again: their help goes with them and comes back',r.join()==='false,true,1,20,true,chairs',r);
r=await ev(()=>{load({ch:'chairs'});sendTo('stat',0);$('dareQ').click();const o=[S.ch,S.trip.length,cabHelp()];regionsTick(REG.trip+1);return [...o,S.trips,moodGap(0,2)]});
T('dropping it with one out changes nothing about the visit',r[0]===null&&r.slice(1).join()==='1,some,1,20',r);

/* ---- what the player is told. New with this change ---- */
r=await ev(()=>{load({ch:'chairs'});const o=[tripLine()];load();o.push(tripLine());load({ch:'quo'});o.push(tripLine());return o});
T('in the challenge the Visit box says they do nothing in the building, so sending one costs nothing',/^Send a minister for 4 minutes to lift the mood by 20\. You can have one in each region, and as they do nothing in the building this term, they won't be missed\.$/.test(r[0])&&!/without their help/.test(r[0]),r[0]);
T('and outside it the box reads as it always has',r[1]===r[2]&&r[1]==="Send a minister for 4 minutes to lift the mood by 20. You can have one in each region, but you go without their help until they're back.",r[1]);
r=await ev(()=>{load({ch:'chairs'});sendTo('stat',0);const o=[tripLine(),hexes[0].b.getAttribute('aria-label')];sendTo('auto',1);sendTo('freeze',2);regSel=5;paint();o.push($('regTrip').textContent,$('regAway').textContent.split('back in').length-1);return o});
T('and the rest of the box, and what a screen reader hears, are as in any term',/^Your Minister of Stationery is here for another /.test(r[0])&&/^Northland, mood \d+, \w+, 0 of 3 projects, Minister of Stationery visiting$/.test(r[1])&&r[2]==='All your ministers are away.'&&r[3]===3,r);
r=await ev(()=>{load({nextCh:'chairs'});setTab('elect');paint();const c=CHALLENGES.find(c=>c.id==='chairs'),card=$('dares').querySelector('[data-c=chairs]').textContent;return [c.d,card.includes(c.d)]});
T('the challenge\u2019s own card says visits still count, before you take it on',/visit/i.test(r[0])&&!/^Your ministers do nothing\.$/.test(r[0])&&r[1],r);

/* ---- and through a real save and a real reload ---- */
await ev(()=>{load({ch:'chairs',trip:[{m:'stat',i:0,t:100}]});save()});await p.reload();
r=await ev(()=>{S.nextNews=1e9;const at=()=>[fx().click,fx().cost,doorsRate()>0].join(),o=[S.ch,S.trip.length,S.trip[0]?.m,S.trip[0]?.t>90,S.trips],a=at(),cab=S.cab;S.cab=[];const none=at();S.cab=cab;fx();regionsTick(101);return [...o,a===none,S.trips,+(S.moods[0]-S.moods[2]).toFixed(6),S.trip.length]});
T('reloading the page mid-challenge keeps the challenge and the visit, which then pays',r.join()==='chairs,1,stat,true,0,true,1,20,0',r);
T('no errors',!errs.length,errs);await b.close();console.log(bad?`${bad} FAILED`:'all passed');process.exit(bad?1:0)})();
