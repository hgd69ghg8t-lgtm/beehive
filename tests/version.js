// The version players see, the build count behind it, and who gets "What's new"
const {chromium,GAME}=require('./play');(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log((ok?'pass ':'FAIL ')+n,ok?'':JSON.stringify(x))};
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(GAME);const ev=(f,a)=>p.evaluate(f,a);let r;
r=await ev(()=>{const n=v=>v.split('.').map(Number),more=(a,b)=>{const x=n(a),y=n(b);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false};return CHANGES.flatMap((c,i)=>{const d=CHANGES[i+1],o=[];if(!/^\d+\.\d+\.\d+$/.test(c.ver))o.push(c.v+' '+c.ver);if(c.v<32||!more(c.ver,'0.29.1'))o.push('older than 1.0.0 '+c.v);if(d&&c.v!==d.v+1)o.push('build '+c.v);if(d&&!more(c.ver,d.ver))o.push(c.ver+' after '+d.ver);return o})});T('every release has a higher build and version than the one before',!r.length,r);
T('the list holds one release, and any fixes to it',await ev(()=>CHANGES.filter(c=>!isFix(c)).length===1&&!isFix(CHANGES.at(-1))));
r=await ev(()=>{S.tut=-1;S.guide=0;setTab('set');$('opts').open=true;return [$('verS').textContent,'Version '+VERSION,$('verS').offsetHeight>0]});T('players see the version, not the build count',await ev(()=>VERSION===CHANGES[0].ver&&/^\d+\.\d+\.\d+$/.test(VERSION)));T('Settings shows the version',r[0]===r[1]&&r[2],r);
r=await ev(()=>{whatsNew();const t=document.querySelector('.log .ver').textContent;$('dlg').close();return [t,VERSION]});T("so does What's new",r[0].startsWith('Version '+r[1]),r);
// pretend releases: does the box open by itself, what does it list, and what is remembered
r=await ev(()=>{const real=CHANGES.splice(0),get=Storage.prototype.getItem;let seen;Storage.prototype.getItem=function(k){return k===SEEN?String(seen):get.call(this,k)};
 const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===SEEN)seen=+v;else set.call(this,k,v)};
 const go=(was,...list)=>{CHANGES.splice(0,99,...list.map(([v,ver])=>({v,ver,fix:['x']})));seen=was;newsOnce();const o=[$('dlg').open?[...document.querySelectorAll('.log>.ver')].map(e=>e.textContent.replace('Version ','')).join():'shut',seen].join(' ');$('dlg').open&&$('dlg').close();return o};
 const a=[26,'0.26.0'],f=[27,'0.26.1'],g=[28,'0.26.2'],m=[29,'0.27.0'],o={same:go(26,a),fix:go(26,f,a),twoFixes:go(26,g,f,a),minor:go(26,m,g,f,a),after:go(29,m,g,f,a),missedOne:go(26,[30,'0.27.1'],m,g,f,a),newcomer:go(0,f,a),major:go(29,[30,'1.0.0'],m),ten:go(29,[30,'0.10.0'],[29,'0.9.0']),fixTen:go(29,[30,'0.9.10'],[29,'0.9.0'])};
 Storage.prototype.getItem=get;Storage.prototype.setItem=set;CHANGES.splice(0,99,...real);return o});
const want={same:'shut 26',fix:'shut 26',twoFixes:'shut 26',minor:'0.27.0 29',after:'shut 29',missedOne:'0.27.1,0.27.0 30',newcomer:'0.26.1,0.26.0 27',major:'1.0.0 30',ten:'0.10.0 30',fixTen:'shut 29'};
for(const k in want)T(`who sees What's new: ${k}`,r[k]===want[k],[r[k],want[k]]);
console.log('FAILED',bad,'errs',errs);await b.close();process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
