// The announcement box's advice, its marked choice and the score are all for the same line of the Other Leader's, even when he changes it while the box is open.
// A press made on advice that has just changed spends nothing, and the player chooses again
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0,r;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const open=async(o={})=>{const p=await(await b.newContext({viewport:{width:1366,height:768},...o})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);await p.evaluate(()=>{$('dlg').open&&$('dlg').close();releaseBird=()=>{};
 // part four, the Other Leader about, three ready, and nothing else going on. The cards: good news at the press conference, a strategy on radio, a swipe by email
 globalThis.load=x=>{S=fresh();Object.assign(S,{tut:-1,guide:0,terms:4,seats:9,partner:'handshake',tips:TIPS.map(t=>t.id),own:DEPTS.map((_,i)=>[30,20,10,5][i]||0),forms:1e7,opp:40,apv:40,hon:HONOURS.map((_,i)=>i),goals:[{k:'bird',n:1e9}],nextBird:1e9,nextNews:1e9,nextDay:1e9,nextBrief:1e9,nextMove:1e9,nextAsk:1e9,nextGaffe:1e9,nextCh:null,
  laws:['bolt','calm','round'],card:5,age:700,annN:3,annCd:0,line:'copy',cards:['tunnel','rail','pie']},x);paint()};
 // what the open box says, against what a press would score
 globalThis.see=()=>{const d=$('dlg'),t=[...d.querySelectorAll('.topic')],L=lineNow(),best=t.filter(e=>e.matches('.best')),h=d.querySelector('#hugh');
  return {open:d.open,line:L?L.id:null,best:best.map(e=>e.dataset.x).join(),right:L?cards().filter(C=>C.k===L.works).map(C=>C.at).join():'',x:t.map(e=>lineX(topic(cards().find(C=>C.at===e.dataset.x).k))).join(),
   hugh:h?h.textContent:null,says:L?`${L.n}. ${topic(L.works).n} counts double. ${L.why}. Anything else counts half.`:null,small:t.map(e=>e.querySelector('small')?.textContent||'').join(),kinds:L?cards().map(C=>topic(C.k).n).join():',,',
   names:t.map(e=>e.querySelector('b').textContent+'@'+e.dataset.x).join(),deck:S.cards.join(),n:S.annN,ta:S.ta,focus:t.indexOf(document.activeElement),off:t.map(e=>e.getAttribute('aria-disabled')).join(),bg:t.map(e=>getComputedStyle(e).backgroundColor)}};
 globalThis.agrees=s=>s.best===s.right&&s.hugh===s.says&&s.small===s.kinds;
 globalThis.luck=x=>{Math.random=()=>x}});return p};
const p=await open(),ev=(f,...a)=>p.evaluate(f,...a),settle=q=>(q||p).waitForTimeout(1150); // longer than the moment a changed box asks for

/* ---- the fault: the box open through a change of line ---- */
r=await ev(()=>{load({nextMove:.1});annMenu();const a=see();step(.2);paint();return [a,see()]});
T('opened on one line, the box agrees with it',r[0].line==='copy'&&agrees_(r[0]),r[0]);
T('when the Other Leader changes his line, the advice and the marked choice change with it',r[1].line!=='copy'&&agrees_(r[1]),r[1]);
T('and the cards, their order, what is ready and the focus stay as they were',r[1].names===r[0].names&&r[1].deck===r[0].deck&&r[1].n===3&&r[1].ta===0&&r[1].focus===r[0].focus&&r[1].focus>=0&&r[1].open,r);
function agrees_(s){return s.best===s.right&&s.best!==''&&!s.best.includes(',')&&s.hugh===s.says&&s.small===s.kinds}

/* ---- every change, both ways ---- */
r=await ev(()=>{const bad=[],ids=LINES.map(l=>l.id);for(const a of ids)for(const c of ids)if(a!==c){load({line:a});annMenu();const was=see();$('dlg').querySelectorAll('.topic')[2].focus();S.line=c;paint();const now=see();
  if(!agrees(was)||!agrees(now)||now.best.includes(',')||!now.best||now.names!==was.names||now.deck!==was.deck||now.focus!==2||now.n!==3||$('dlg').querySelectorAll('#hugh').length!==1||$('dlg').querySelectorAll('.topic small').length!==3)bad.push([a,c,now]);$('dlg').close()}return bad});
T('from each line to each other one',!r.length,r.slice(0,2));
r=await ev(()=>{load({line:null,age:TERM.first-.1});annMenu();const a=see();$('dlg').querySelectorAll('.topic')[1].focus();step(.2);paint();const c=see();$('dlg').close();return [a,c]});
T('his first line, taken while the box is open, brings the advice with it',r[0].line===null&&r[0].hugh===null&&r[0].best===''&&r[0].small===',,'&&r[1].line!==null&&agrees_(r[1])&&r[1].names===r[0].names&&r[1].deck===r[0].deck&&r[1].focus===1,r);
r=await ev(()=>{load({});annMenu();$('dlg').querySelectorAll('.topic')[1].focus();S.talks={};paint();const c=see();const out=[c,$('dlg').querySelectorAll('.topic small').length];$('dlg').close();S.talks=null;return out});
T('and when he has no line, the box stops advising',r[0].line===null&&r[0].hugh===null&&r[0].best===''&&r[1]===0&&r[0].x==='1,1,1'&&r[0].focus===1,r);

/* ---- a press on advice that has just changed ---- */
// before the box has been drawn again: the yellow one was the strategy, and good news now counts double
r=await ev(()=>{luck(0);load({});annMenu();const was=see();S.line='attack';$('dlg').querySelector('[data-x=radio]').click();return [was,see(),$('toast').textContent]});
T('pressed before the box has caught up, the old best choice is not spent at half value',r[0].best==='radio'&&r[1].open&&r[1].ta===0&&r[1].n===3&&r[1].deck===r[0].deck&&S_(r[1]),r);
T('it shows the new advice instead, and says so',agrees_(r[1])&&r[1].best==='press'&&/advice/i.test(r[2]),[r[1],r[2]]);
function S_(s){return s.names.split(',').length===3}
r=await ev(()=>{$('dlg').querySelector('[data-x=press]').click();return see()});
T('a press in the moment after the change still spends nothing',r.open&&r.ta===0&&r.n===3,r);
await settle();
r=await ev(()=>{const was=S.apv;$('dlg').querySelector('[data-x=press]').click();return {open:$('dlg').open,ta:S.ta,n:S.annN,up:Math.round(S.apv-was),deck:S.cards.length}});
T('chosen again, the marked one is spent once and counts double',!r.open&&r.ta===1&&r.n===2&&r.up===28&&r.deck===0,r);
r=await ev(()=>{load({line:'attack'});annMenu();S.line='copy';paint();return see()});await settle();
r=[r,await ev(()=>{const was=S.apv;$('dlg').querySelector('[data-x=press]').click();return {open:$('dlg').open,ta:S.ta,n:S.annN,up:Math.round(S.apv-was)}})];
T('and one that is not marked counts half, as the box now says',r[0].best==='radio'&&r[0].x==='0.5,2,0.5'&&!r[1].open&&r[1].ta===1&&r[1].up===7,r);
r=await ev(()=>{load({});annMenu();$('dlg').querySelector('[data-x=email]').click();return {open:$('dlg').open,ta:S.ta}});
T('with no change, a press counts at once, as before',!r.open&&r.ta===1,r);
r=await ev(()=>{load({});annMenu();S.line='attack';$('dlg').querySelector('[data-x=ok]').click();return $('dlg').open});
T('Back to the game always works',r===false,r);

/* ---- none ready, then one (issue 76) ---- */
r=await ev(()=>{load({annN:0,annCd:1});annMenu();const a=see();S.line='charm';paint();const c=see();$('dlg').querySelector('[data-x=email]').click();const d=see(),said=[...toasts,$('toast').textContent].join('|');step(1.1);paint();const e=see();return [a,c,d,e,said]});
T('with none ready the advice still follows the line, and every choice waits in the same grey',agrees_(r[1])&&r[1].best==='email'&&r[1].off==='true,true,true'&&new Set(r[0].bg).size===1&&new Set(r[1].bg).size===1&&r[1].bg[0]===r[0].bg[0],r.slice(0,2));
T('a press then says when, and spends nothing',r[2].open&&r[2].ta===0&&/You can announce again in /.test(r[4]),[r[2],r[4]]);
T('when one is ready, the yellow one is the one that now counts double',r[3].n===1&&r[3].off==='false,false,false'&&agrees_(r[3])&&r[3].best==='email'&&r[3].bg[2]==='rgb(245, 190, 30)'&&r[3].bg[0]===r[3].bg[1]&&r[3].bg[0]!==r[3].bg[2]&&r[3].bg[0]!==r[1].bg[0],r[3]);
await ev(()=>$('dlg').close());

/* ---- high contrast ---- */
r=await ev(()=>{load({contrast:true,hcSet:true});looks();annMenu();const a=see();S.line='attack';paint();const c=see();S.annN=0;paint();const d=see();$('dlg').close();S.contrast=false;looks();return [a,c,d]});
T('in High contrast the mark moves too',r[0].best==='radio'&&r[0].bg[1]!==r[0].bg[0]&&r[0].bg[0]===r[0].bg[2]&&agrees_(r[1])&&r[1].best==='press'&&r[1].bg[0]===r[0].bg[1]&&r[1].bg[1]===r[0].bg[0]&&r[1].bg[2]===r[0].bg[0]&&new Set(r[2].bg).size===1,r);

/* ---- a reload ---- */
r=await ev(()=>{load({});annMenu();S.line='charm';paint();const a=see();$('dlg').close();S=clean(JSON.parse(JSON.stringify(S)));paint();annMenu();const c=see();$('dlg').close();return [a,c]});
T('closed and opened from the save, it is the same cards and the advice for the line in force',agrees_(r[1])&&r[1].line==='charm'&&r[1].best==='email'&&r[1].deck===r[0].deck&&r[1].names===r[0].names&&r[1].n===3,r);
r=await ev(()=>{load({line:'charm'});S.said=['tunnel','rail','pie'];save();return canSave});
if(r){await p.reload();await ev(()=>{$('dlg').open&&$('dlg').close()});r=await ev(()=>{S.nextMove=1e9;annMenu();const t=[...$('dlg').querySelectorAll('.topic')],L=lineNow(),o={deck:S.cards.join(),line:L&&L.id,best:t.filter(e=>e.matches('.best')).map(e=>e.dataset.x).join(),hugh:$('dlg').querySelector('#hugh')?.textContent.includes(topic(L.works).n+' counts double')};$('dlg').close();return o});
 T('and after the page is loaded again',r.deck==='tunnel,rail,pie'&&r.line==='charm'&&r.best==='email'&&r.hugh===true,r)}else T('and after the page is loaded again (this browser would not save)',false,r);

/* ---- by hand: mouse, finger and keys ---- */
for(const [n,o] of [['desktop',{}],['phone',{viewport:{width:360,height:640},isMobile:true,hasTouch:true}]]){const q=await open(o),tap=s=>o.isMobile?q.tap(s):q.click(s);
 await q.evaluate(()=>{luck(0);load({});lights();tray();setTab(phone?'home':'hire');paint()});await q.waitForTimeout(150);await tap('#announce');await q.waitForTimeout(400);
 await q.evaluate(()=>{S.line='attack'});await q.waitForTimeout(120); // the game draws it itself
 r=await q.evaluate(()=>see());T(n+': the open box follows a change by itself',agrees_(r)&&r.best==='press'&&r.open,r);
 await q.evaluate(()=>{S.line='charm';$('dlg').querySelector('[data-x=press]').click()});r=await q.evaluate(()=>see());T(n+': a press as it changes spends nothing',r.open&&r.ta===0&&r.n===3&&r.best==='email',r);
 await settle(q);await tap('[data-x=email]');await q.waitForTimeout(150);r=await q.evaluate(()=>[$('dlg').open,S.ta,S.annN,Math.round(S.opp)].join());T(n+': then the marked one is spent once, at double',r==='false,1,2,28',r);
 await q.context().close()}
{const q=await open();await q.evaluate(()=>{luck(0);load({});paint()});await q.keyboard.press('a');await q.waitForTimeout(400);
 r=await q.evaluate(()=>{const s=see();S.line='attack';return s});await q.keyboard.press('2');r=[r,await q.evaluate(()=>see())];
 T('keys: a number pressed as the line changes spends nothing, and the focus stays put',r[0].best==='radio'&&r[1].open&&r[1].ta===0&&r[1].n===3&&agrees_(r[1])&&r[1].best==='press'&&r[1].focus===r[0].focus,r);
 await settle(q);await q.keyboard.press('1');await q.waitForTimeout(100);r=await q.evaluate(()=>[$('dlg').open,S.ta,S.annN,Math.round(S.apv)].join());T('keys: pressed again, it is spent once at double',r==='false,1,2,68',r);
 await q.evaluate(()=>{load({annN:1,annCd:50});paint()});await q.keyboard.press('n');T('keys: N still announces at the press conference in one press',await q.evaluate(()=>S.ta===1&&!$('dlg').open));await q.context().close()}
T('no errors',!errs.length,JSON.stringify(errs.slice(0,3)));console.log('FAILED',bad);await b.close()})();
