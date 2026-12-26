# Plays the game in real Firefox or WebKit. python3 tests/browsers.py firefox|webkit (needs selenium)
import sys,time,os
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.actions.action_builder import ActionBuilder
from selenium.webdriver.common.keys import Keys
k=sys.argv[1]; HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'out'); os.makedirs(OUT,exist_ok=True); os.chdir(OUT); PAGE=os.path.join(OUT,'page-%s.html'%k); open(PAGE,'w').write(open(os.path.join(HERE,'..','index.html')).read().replace('<meta charset="utf-8">','<meta charset="utf-8"><script>const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==="beehive-seen"?"1e9":g.call(this,k)};window.ERR=[];Date.prototype.getMonth=()=>5;addEventListener("error",e=>ERR.push(e.message));addEventListener("unhandledrejection",e=>ERR.push(""+e.reason))</script>',1)); FF=os.environ.get('FIREFOX','firefox'); GD=os.environ.get('GECKODRIVER','geckodriver')
if k=='firefox':
    from selenium.webdriver.firefox.service import Service
    o=webdriver.FirefoxOptions();o.add_argument('-headless');o.binary_location=FF
    d=webdriver.Firefox(options=o,service=Service(GD))
else:
    from selenium.webdriver.webkitgtk.service import Service
    o=webdriver.WebKitGTKOptions();o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';o.add_argument('--automation')
    d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver'))
ok=[];J=lambda s:d.execute_script('return window.eval(arguments[0])',s)
def T(n,c): ok.append(bool(c)); print(('pass ' if c else 'FAIL ')+n)
# With a mouse only the building stamps: the button is as wide as the sky, so its picture takes the clicks (#hit in view.js). WebKit's driver won't press a button that leaves its presses to its picture,
# and Firefox's won't press a picture with nothing painted in it. So stamping here is done as a mouse does it, by where the building is on the screen
def press(x,y,hold=0):
    a=ActionBuilder(d);a.pointer_action.move_to_location(int(x),int(y)).pointer_down()
    if hold: a.pointer_action.pause(hold)
    a.pointer_action.pointer_up();a.perform();time.sleep(.05);return J('S.clicks')
def stamp(hold=0):
    while J('$("dlg").open&&sureAt&&Date.now()-sureAt<=320'): time.sleep(.05)
    b=J('(()=>{const r=document.querySelector("#hiveSvg .bld").getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()');return press(b[0],b[1],hold)
def q(s):
    while J('$("dlg").open&&sureAt&&Date.now()-sureAt<=320'): time.sleep(.05) # a box that can't be undone ignores its first moment (show)
    return d.find_element(By.CSS_SELECTOR,s)
try:
    d.set_window_size(1366,860); U='file://'+PAGE; d.get(U); time.sleep(.6)
    print(k,d.capabilities.get('browserVersion'))
    T('tour opens',J('!$("coach").hidden')); q('#coGo').click()
    for i in range(15): stamp()
    time.sleep(.4);T('15 stamps, tour moves on',J('S.tut')==2); q('.dept').click();time.sleep(.3);T('hire',J('S.own[0]')==1 and J('S.tut')==3)
    q('#t-ups').click();time.sleep(.5);q('#ups .up').click();time.sleep(.5);T('reform',J('S.ups.length')==1)
    T('card leaves the Beehive clickable',J('(()=>{const r=$("hive").getBoundingClientRect();return !!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest("#hive")})()'))
    for i in range(9): stamp()
    time.sleep(.3);q('.dept').click();J('(S.forms=21,0)');time.sleep(.4);q('.dept').click();time.sleep(.5);T('last step',J('S.tut')==5);d.save_screenshot(k+'_goals.png');q('#coGo').click();time.sleep(.3)
    T('tour done, the bar names the next goal',J('S.tut')==-1 and J('$("nxT").textContent')=='Policy analyst')
    T('building drawn: 14 floors of 16 windows',J('wins.every(w=>w.length===16)'));J('(S.guide=0,paint(),0)')
    q('#t-prog').click();time.sleep(.2);T('goals listed',J('document.querySelectorAll("#goals p").length')==3);q('#t-hire').click();time.sleep(.2)
    J('(S.tips=TIPS.map(t=>t.id),S.nextBird=1e9,S.nextDay=1e9,0)')
    n=J('S.clicks');ActionChains(d).send_keys(Keys.SPACE).perform();time.sleep(.1);T('space stamps',J('S.clicks')==n+1)
    n=J('S.clicks');stamp(1.4);time.sleep(.3);h=J('S.clicks')-n;time.sleep(.4);T('hold stamps %d then stops'%h,h>=3 and J('S.clicks')-n==h)
    b=J('(()=>{const r=$("hive").getBoundingClientRect();return [r.left+14,r.right-14,r.left+r.width/2,r.top+r.height/2]})()');n=J('S.clicks')
    T('a click on the sky beside the building stamps nothing, on either side',J('matchMedia("(hover:hover)").matches') and press(b[0],b[3])==n and press(b[1],b[3])==n)
    T('one on the building stamps, and takes the hand with it',press(b[2],b[3])==n+1 and J('getComputedStyle($("hit")).cursor')=='pointer');time.sleep(.2)
    J('(S.apv=30,paint(),0)');time.sleep(1.4);b=J('(()=>{const f=$("sock").firstChild.getBoundingClientRect();return [(f.left+f.right)/2,(f.top+f.bottom)/2]})()');T('so does a click on the flag, where it hangs',press(b[0],b[1])==n+2)
    J('(S.forms=1e9,S.term=1e9,S.all=1e9,0)');ActionChains(d).send_keys('r').perform();time.sleep(.2);T('R passes reforms',J('S.ups.length')>3)
    J('(S.gentle=false,S.camp=S.terms>1?0:null,0)');q('#t-elect').click();time.sleep(.4);d.save_screenshot(k+'_elect.png');q('#callEl').click();time.sleep(.2);q('[data-x=go]').click();time.sleep(.2);q('[data-x=skip]').click();time.sleep(.6);q('[data-x=skip]').click();time.sleep(.2);q('[data-x=compost]').click();time.sleep(.3)
    q('dialog [data-x=y]').click();time.sleep(.2);J("setTab('cab')");T('the partner brings a minister',J('S.guest.at')=='in' and J('$("cabs").firstElementChild.className')=='up in guest')
    T('election with head start',J('S.seats')>0 and J('S.own[0]')>0 and J('S.goals.length')==3); st=J('[S.seats,S.own[0]]')
    d.get(U);time.sleep(.5);T('save survives reload',J('[S.seats,S.own[0]]')==st)
    J('(S.seats=40,S.forms=1e12,S.tips=TIPS.map(t=>t.id),S.nextNews=1e9,paint(),0)');q('#t-gov').click();time.sleep(.2);q('#t-reg').click();time.sleep(.3);q('[data-r="12"]').click();time.sleep(.2);q('#regFund').click();time.sleep(.2)
    T('regions: pick and fund',J('S.works[12]')==1 and J('$("regName").textContent')=='West Coast');T('map keeps its shape',J('Math.abs(hexes[0].b.offsetHeight/hexes[0].b.offsetWidth-1.155)<.04'));d.save_screenshot(k+'_regions.png')
    J('(breaking(),0)');T('breaking news',J('$("newsbar").classList.contains("breaking")'));J('(S.big=1,looks(),0)');time.sleep(.2);T('large text fits',J('document.documentElement.scrollWidth<=innerWidth'));J('(S.big=0,looks(),S.brief=null,S.forms=1e9,setTab("hire"),0)')
    J('(S.opp=40,S.nextMove=1e9,S.scandal=null,S.brief="ask",S.askT=45,tray(),paint(),0)');time.sleep(.2);q('.choices button').click();time.sleep(.2)
    for i in range(3):
        k2=J('QUESTIONS[round.pick[round.n]].k');time.sleep(.35);q('[data-x=%s]'%k2).click();time.sleep(.4);q('[data-x=next]').click();time.sleep(.2)
    T('question time',J('S.aces')==1 and J('S.opp')<30)
    J('(S.scandal={i:0,at:0},S.brief="scandal",tray(),0)');q('.choices button').click();time.sleep(.1);T('scandal ended',J('S.scandal')is None)
    J('(globalThis.TRIED=JSON.stringify(S),Object.assign(S,{laws:[],trial:null,seats:44,talks:null,pending:false,picks:0,done:false}),setTab("elect"),paint(),0)');f0=J('baseFps()');q('#conB').click();time.sleep(.5);T('three clauses to put on trial',len(d.find_elements(By.CSS_SELECTOR,'.bud'))==3);d.save_screenshot(k+'_trial.png');q('dialog [data-x=pencil]').click();time.sleep(.3);T('and one goes on trial, and works',J('S.trial')=='pencil' and abs(J('baseFps()')/f0-1.5)<.01 and 'On trial' in J('getComputedStyle(document.querySelector("#conL .try"),"::after").content'))
    J('(S=clean(JSON.parse(TRIED)),setTab("elect"),lights(),tray(),paint(),0)')
    J('(globalThis.KEEP=JSON.stringify(S),S.laws=CLAUSES.slice(0,4).map(c=>c.id),S.seats=420,S.conf=CONF.max,S.clue=6,S.ch=null,setTab("elect"),paint(),0)');q('#conB').click();time.sleep(.2);q('[data-x=go]').click();time.sleep(.3)
    q('dialog [data-x]').click();time.sleep(.3);T('fifth clause ends it',J('S.done')is True)
    H=lambda:J('$("dlg").open&&$("dlg").querySelector("h2")?.textContent||""') # the last scene, one screen at a time
    q('[data-x=go]').click();time.sleep(1.6);T('the scene moves on by itself',H()=="It's already stamped")
    for x in ('go','no','go','go'): q('dialog button[data-x=%s]'%x).click();time.sleep(.5)
    time.sleep(1);T('and reaches your legacy',H()=='Your legacy')
    T('legacy picture',J("(()=>{const i=document.querySelector('.legacy');return i&&i.complete&&i.naturalWidth===1080&&i.src.length>30000})()")is True);d.save_screenshot('leg_'+sys.argv[1]+'.png')
    q('button[data-x=x]').click();time.sleep(.4);q('[data-x=stamp]').click();time.sleep(1.6);q('[data-x=stay]').click();time.sleep(.4);T('the scene ends, and stays seen',J('S.p1')>0 and not J('$("dlg").open'))
    # the five parts: a card, a bill, the partner and the Other Leader
    J('(S.laws=["pencil","team","kettle","bolt"],S.done=false,S.p1=0,S.clue=6,S.card=4,S.seats=70,S.terms=9,S.partner="handshake",S.camp=null,S.age=300,S.talks=null,S.own=DEPTS.map(()=>20),S.forms=1e12,S.apv=60,S.annN=3,S.nextBrief=S.nextAsk=S.nextMove=S.nextGaffe=S.nextBird=1e9,S.scandal=S.gaffe=S.follow=S.brief=null,S.memo=[],S.bill=S.give=null,S.line="attack",carryOn(),0)');time.sleep(.3);T('a new part has its card',H()=='Part 5: The last stretch');d.save_screenshot(k+'_card.png');q('[data-x=ok]').click();time.sleep(.3)
    J('(S.bill={id:null,at:"draft",w:0,odds:0,of:["cones","lids","names"]},S.brief="bill",tray(),paint(),0)');q('.choices button').click();time.sleep(.6);T('three bills to pick from',len(d.find_elements(By.CSS_SELECTOR,'.bud'))==3);d.save_screenshot(k+'_bills.png');q('dialog [data-x=cones]').click();time.sleep(.3);T('and one goes to committee',J('S.bill.at')=='first')
    J('(S.bill={id:"cones",at:"third",w:0,odds:.55},S.brief="bill",Math.random=(R=>(globalThis.RND=R,()=>0))(Math.random),tray(),paint(),0)');q('.choices button').click();time.sleep(.2);J('(Math.random=RND,0)');T('a bill passes',J('S.bill.at')=='law')
    J('(S.give={who:"handshake",i:0,how:"ask"},S.brief="favour",tray(),paint(),0)');q('.choices button').click();time.sleep(.2);T('agreeing with the partner',J('S.give.how')=='gave')
    q('#announce').click();time.sleep(.3);T('the Other Leader, and what works on him','The Other Leader is attacking you' in q('#hugh').text and J('document.activeElement.querySelector("small").textContent')=='Good news');d.save_screenshot(k+'_hugh.png');J('($("dlg").close(),0)');time.sleep(.3)
    J('(S=clean(JSON.parse(KEEP)),setTab("hire"),lights(),tray(),paint(),0)')
    J('(S.pm="H\u0113mi",S.seats=33,window.BL=null,window.OU=URL.createObjectURL,URL.createObjectURL=b=>(window.BL=b,OU.call(URL,b)),HTMLAnchorElement.prototype.click=function(){},$("exp").click(),S.pm="",S.seats=1,0)')
    J('((x=new DataTransfer())=>{x.items.add(new File([BL],"s.json"));$("file").files=x.files;$("file").dispatchEvent(new Event("change"))})()');time.sleep(.5);q('[data-x=y]').click();time.sleep(.2)
    T('save file round trip',J('S.pm==="H\u0113mi"&&S.seats===33'))
    T('kereru catch',J('(releaseBird(),document.querySelector(".bird").click(),S.birds)')==1)
    J('(S.own=S.own.map(()=>40),lights(),paint(),0)');time.sleep(.4);d.save_screenshot(k+'_full.png')
    T('hire buttons in one column',J('(()=>{const a=$("hireAll").getBoundingClientRect();return deptEls.filter(e=>!e.b.hidden).every(e=>{const r=e.pr.getBoundingClientRect();return Math.abs(r.left-a.left)<=1&&Math.abs(r.right-a.right)<=1&&e.pr.scrollWidth<=e.pr.clientWidth+1})})()') if J('tab')=='hire' else (J('(setTab("hire"),paint(),paint(),0)'),J('(()=>{const a=$("hireAll").getBoundingClientRect();return deptEls.filter(e=>!e.b.hidden).every(e=>Math.abs(e.pr.getBoundingClientRect().left-a.left)<=1)})()'))[1])
    T('basements drawn on the lawn',J('Math.abs(document.querySelector(".lawn").getBoundingClientRect().top-$("base").getBoundingClientRect().bottom+28)<3 && $("b3").getBoundingClientRect().height>5'))
    q('#t-set').click();time.sleep(.2);v=J('S.vol');q('#spk').click();m=J('S.vol');q('#spk').click();T('speaker mutes and comes back',m==0 and J('S.vol')==v)
    T('More options starts closed',not q('#bigB').is_displayed());q('#opts summary').click();time.sleep(.2);T('and opens',q('#bigB').is_displayed())
    n=J('S.clicks');q('#skyB').click();T('a switch switches',J('S.sky')==False and q('#skyB').get_attribute('aria-checked')=='false');q('#skyB').click()
    J('($("opts").querySelector("summary").focus(),0)');ActionChains(d).send_keys(Keys.SPACE).perform();time.sleep(.2);T('Space closes it and stamps nothing',not q('#bigB').is_displayed() and J('S.clicks')==n);d.save_screenshot(k+'_settings.png');q('#opts summary').click();time.sleep(.2)
    T('settings fit',J('$("p-set").scrollWidth<=$("p-set").clientWidth+1&&[...$("p-set").querySelectorAll("button,a,summary,.plate,.keep")].every(e=>e.scrollWidth<=e.clientWidth+1)'))
    q('#t-prog').click();time.sleep(.2);q('#t-rec').click();time.sleep(.2);T('Record shows all 18',J('[...document.querySelectorAll("#p-rec dd")].filter(e=>e.offsetHeight&&e.textContent).length')==18)
    J('(Object.assign(S,{budget:null,offer:["roads","feel","diy"],lastBudget:"belt",camp:null,talks:null,terms:6,gentle:false,brief:null}),$("dlg").open&&$("dlg").close(),setTab("bud"),paint(),0)');time.sleep(.2);q('#budB').click();time.sleep(.5)
    T('three Budgets side by side',J('new Set([...document.querySelectorAll(".bud")].map(e=>Math.round(e.getBoundingClientRect().top))).size===1&&document.querySelectorAll(".bud").length===3'));T('Budgets fit',J('[...document.querySelectorAll(".bud,.gain,.loss")].every(e=>e.scrollWidth<=e.clientWidth+1)&&$("dlg").scrollWidth<=$("dlg").clientWidth+1'));d.save_screenshot(k+'_budget.png')
    q('.later').click();time.sleep(.2);T('Decide later keeps the three',J('S.budget')is None and J('S.offer.join()')=='roads,feel,diy');q('#budB').click();time.sleep(.5);q('[data-x=feel]').click();time.sleep(.3);T('a card delivers it',J('S.budget')=='feel' and 'Approval settles 15 higher' in q('#budT').text)
    for w in (1100,): d.set_window_size(w,760);time.sleep(.3);T('no sideways scroll',J('document.documentElement.scrollWidth<=innerWidth'))
    # from the keyboard: Safari can only scroll a page that has something on it to focus, and what you press can go away
    key=lambda *k:(ActionChains(d).send_keys(*k).perform(),time.sleep(.35));on=lambda s:J('document.activeElement===%s'%s);d.set_window_size(1366,700)
    J('($("dlg").open&&$("dlg").close(),S=fresh(),Object.assign(S,{tut:-1,guide:0,tips:TIPS.map(t=>t.id),hon:HONOURS.map((_,i)=>i),own:DEPTS.map((_,i)=>i<6?30:0),best:6,terms:4,seats:20,partner:"farm",forms:1e12,all:1e12,apv:60,budget:"roads",cab:[],age:20,term:1,brief:8,nextBird:1e9,nextGaffe:1e9,nextAsk:1e9,nextBrief:1e9,nextNews:1e9,nextMove:1e9}),tip=null,looks(),lights(),tray(),setTab("hon"),tour(),0)');time.sleep(.3)
    for t,name in (('hon','Honours'),('goals','Goals'),('elect','Election, with nothing to press,')):
        J('(setTab("%s"),$("p-%s").scrollTop=0,$("t-%s").focus(),0)'%(t,t,t));time.sleep(.2);key(Keys.TAB);r=on('$("p-%s")'%t);key(Keys.PAGE_DOWN);T(name+' scrolls from the keyboard',r and J('(p=>p.scrollTop>0||p.scrollHeight<=p.clientHeight)($("p-%s"))'%t))
    J('($("tray").querySelector("button").focus(),0)');key(Keys.ENTER);T('answering a briefing by keyboard lands on the in-tray',J('S.brief')is None and J('$("tray").contains(document.activeElement)'))
    J('(setTab("ups"),document.querySelector(".up").focus(),0)');n=J('document.querySelectorAll(".up")[1].dataset.u');key(Keys.ENTER);T('passing a reform lands on the next one',J('S.ups.length')==1 and J('document.activeElement.dataset.u')==n)
    J('(setTab("cab"),document.querySelector("[data-m]").focus(),0)');n=J('document.querySelectorAll("[data-m]")[1].dataset.m');key(Keys.ENTER);T('appointing a minister lands on the next one',J('S.cab.length')==1 and J('document.activeElement.dataset.m')==n)
    J('(document.activeElement.blur(),0)');key('w');T('a box is called by its heading',J('$("dlg").open&&/^Approval is \\d+%$/.test(document.getElementById($("dlg").getAttribute("aria-labelledby")).textContent)'));J('($("dlg").close(),0)');time.sleep(.2)
    J('(setTab("ups"),0)');q('.up').click();T('a mouse moves nothing',J('document.activeElement===document.body'))
    # what helps you see and press: the arrows on the map fit at any size, outlines on white, and the switch for the one-letter keys
    r=J('(()=>{S.moods=REGIONS.map((_,i)=>[100,55,20][i%3]);const box=document.querySelector(".mapbox"),o=[];for(const w of ["","as on a small phone"])for(const big of [0,1,2]){S.big=big;looks();box.style.maxWidth=w&&292/[1,1.12,1.26][big]+"px";setTab("reg");for(const h of hexes){const a=h.b.getBoundingClientRect(),m=h.b.querySelector(".md").getBoundingClientRect(),v=h.b.querySelector("svg").getClientRects().length>0;if(!m.width||m.left<a.left+1||m.right>a.right-1||v===h.b.classList.contains("content"))o.push([w,big,h.b.className,h.n.textContent,Math.round(a.width),Math.round(m.width)].join(" "))}}box.style.maxWidth="";S.big=0;looks();paint();return o.slice(0,4)})()');T('the arrows on the map fit their hexagons',not r);r and print(r)
    J('(S.brief=8,tray(),setTab("hire"),document.activeElement.blur(),0)');key(Keys.TAB);r=J('(()=>{const of=e=>{e.focus();const c=getComputedStyle(e);return c.outlineStyle==="solid"&&c.outlineColor},co=getComputedStyle(document.querySelector("#tray button")).color;return [of(document.querySelector("#tray button")),of(document.querySelector(".sw [aria-pressed=true]"))].join(" ")})()');T('the outline on white is copper',r=='rgb(140, 74, 51) rgb(140, 74, 51)');r!='rgb(140, 74, 51) rgb(140, 74, 51)' and print(r);J('(document.activeElement.blur(),0)')
    J('(S.keys=false,0)');key('g','w','m','1');T('switched off, the one-letter keys do nothing',J('tab==="hire"&&!$("dlg").open&&bulk===1'));J('(S.keys=true,0)');key('g');T('and switched on, they work',J('tab')=='reg')
    # version 1.7.1: with no announcement ready, a choice stays grey under the pointer. An iPhone keeps the hover colour on whatever was pressed last, so it looked as though it had worked
    J('($("dlg").open&&$("dlg").close(),S.annN=0,S.annCd=100,S.brief=null,S.big=0,looks(),tray(),setTab("hire"),paint(),annMenu(),0)');time.sleep(.5);bg='[...document.querySelectorAll(".topic")].map(b=>getComputedStyle(b).backgroundColor).join("|")';was=J(bg);ActionChains(d).move_to_element(q('.topic')).perform();time.sleep(.3)
    T('with no announcement ready, a choice stays grey under the pointer',J('annOpen&&document.querySelectorAll(".topic.off").length')==3 and len(set(was.split('|')))==1 and J(bg)==was);J('(S.annN=1,paint(),0)');time.sleep(.3);r=J(bg).split('|');T('and lights up again once one is ready',r[0]!=r[1] and r[1]==r[2] and r[1]!=was.split('|')[1]);J('($("dlg").close(),0)');ActionChains(d).move_to_element(q('#t-set')).perform();time.sleep(.2)
    # version 1.7.6: an iPhone drew the ring round a box's first choice, though a finger had opened it. WebKit draws it whenever a script moves the keyboard's place and the last press put it nowhere, as a finger on an iPhone's button does. So: a press on the count of papers, which takes no keyboard, then the box
    ring='(e=>{const c=getComputedStyle(e);return [$("dlg").open&&$("dlg").contains(e),e.dataset.x==="ok"?"out":e.matches(".topic[aria-disabled=false]")?"choice":"other",c.outlineStyle!=="none"&&parseFloat(c.outlineWidth)>0].join()})(document.activeElement)'
    for n,name,want in ((0,'none ready, a box opened after a press draws no ring, and starts on Back to the game','out'),(1,'one ready it draws none either, and starts on a choice you can make','choice')):
        J('($("dlg").open&&$("dlg").close(),S.annN=%d,S.annCd=100,paint(),document.activeElement.blur(),0)'%n);time.sleep(.3);q('#count').click();J('(annMenu(),0)');time.sleep(.5);r=J(ring);T('with '+name,r=='true,%s,false'%want);r=='true,%s,false'%want or print(r)
    key(Keys.TAB);r=J(ring);T('and Tab brings the ring',r.startswith('true,') and r.endswith(',true'));r.endswith(',true') or print(r);J('($("dlg").close(),0)');time.sleep(.3)
    # the phone layout, upright then sideways
    d.set_window_size(500,900);time.sleep(.4);J('($("dlg").open&&$("dlg").close(),S=fresh(),tip=null,tourAt=null,naming=false,booted=false,looks(),lights(),tray(),setTab("home"),tour(),0)');time.sleep(.4)
    still='scrollY===0&&document.documentElement.scrollWidth<=innerWidth&&Math.round($("game").getBoundingClientRect().top)===0&&Math.abs($("tabs").getBoundingClientRect().bottom-innerHeight)<2'
    T('phone: layout, welcome',J('phone&&!side&&document.querySelector(".first")!==null') and J(still));q('#coGo').click();time.sleep(.3);T('phone: asks your name',J('document.activeElement===$("pmNew")'));q('#pmNew').send_keys('Mere');q('#coGo').click();time.sleep(.5)
    for i in range(15): stamp()
    time.sleep(.7);q('.dept').click();time.sleep(.6);T('phone: three steps',J('S.tut===TOUR.length-1&&$("coN").textContent')=='3 of 3');d.save_screenshot(k+'_phone_tour.png');q('#coGo').click();time.sleep(.3);T('phone: walkthrough done, page still',J('S.tut')==-1 and J(still))
    J('(S.tips=TIPS.map(t=>t.id),S.own=DEPTS.map(()=>9),S.terms=8,S.seats=88,S.partner="alone",S.brief=8,S.nextBird=1e9,tray(),paint(),0)');time.sleep(.3);d.save_screenshot(k+'_phone_floors.png');q('#t-home').click();time.sleep(.3);T('phone: Beehive tab in order',J('["mh","newsbar","aim","hive","tray","announce","nx","tabs"].map(i=>$(i).getBoundingClientRect().top).every((y,i,a)=>!i||y>a[i-1])'))
    T('phone: the in-tray is over the Beehive, and clear of the buttons',J('(r=>r("tray").top<r("hive").bottom&&r("tray").bottom<=r("announce").top&&r("tray").top>r("aim").bottom)(i=>$(i).getBoundingClientRect())'))
    d.save_screenshot(k+'_phone_home.png')
    q('#mhA').click();time.sleep(.3);T('phone: boxes come up from the bottom',J('$("dlg").open&&Math.abs($("dlg").getBoundingClientRect().bottom-innerHeight)<2'));J('($("dlg").close(),0)')
    # version 1.7.1: a phone with no room for a whole briefing over the Beehive shows one line, and Open puts the briefing in a box with every answer on screen. They used to be under the buttons, below the edge
    d.set_window_size(500,640);time.sleep(.5);J('(S.big=2,S.forms=1e30,S.card=part(),Math.random=()=>.99,looks(),tray(),paint(),0)');time.sleep(.7)
    T('small phone: the in-tray is one line, on the two buttons, with the Beehive above it',J('(r=>document.documentElement.classList.contains("slim")&&!$("tray").querySelector(".choices")&&$("tray").querySelector("h2").textContent===brief().t&&r($("tray")).bottom<=r($("announce")).top&&r($("tray")).height<=90&&r($("tray").querySelector(".slip")).height>=43.5&&r($("tray")).top-r($("hive")).top>=44)(e=>e.getBoundingClientRect())'))
    q('.slip').click();time.sleep(.7);T('small phone: Open shows the briefing in a box, with every answer on screen',J('(d=>d.open&&d.querySelector("h2").textContent===brief().t&&d.querySelectorAll(".opt").length===3&&d.scrollHeight<=d.clientHeight+1&&[...d.querySelectorAll(".opt")].every(e=>{const r=e.getBoundingClientRect();return r.height>=43.5&&r.top>=0&&r.bottom<=innerHeight+1}))($("dlg"))'))
    d.save_screenshot(k+'_phone_small.png');n=J('S.briefs');q('#dlg [data-x="1"]').click();time.sleep(.6);T('small phone: an answer there counts, and the line goes',J('!$("dlg").open&&S.brief===null&&$("tray").getBoundingClientRect().height===0&&S.briefs')==n+1)
    J('(S.big=0,S.brief=8,looks(),tray(),paint(),0)');d.set_window_size(500,900);time.sleep(.5);T('small phone: with room again, the whole briefing is back',J('!document.documentElement.classList.contains("slim")&&document.querySelectorAll("#tray .choices button").length')==2)
    q('#t-elect').click();n=J('S.clicks');J('(document.activeElement.blur(),0)');q('body').send_keys(' ');T('phone: no stamping away from the Beehive',J('S.clicks')==n and J('![...document.querySelectorAll("button")].some(e=>e.id!=="hive"&&e.offsetParent&&/stamp a paper/i.test(e.getAttribute("aria-label")||""))'))
    d.set_window_size(844,470);time.sleep(.5);T('phone: sideways keeps the tab',J('phone&&side&&tab')=='elect' and J('$("scene").getBoundingClientRect().right<=$("p-elect").getBoundingClientRect().left+1&&Math.abs($("tabs").getBoundingClientRect().right-innerWidth)<2'));d.save_screenshot(k+'_phone_side.png')
    # version 1.7.1: sideways on a small phone, a briefing too long to sit under the two buttons takes their place, with its answers on the screen and nothing to scroll (issue 78)
    d.set_window_size(667,430);time.sleep(.4);d.set_window_size(667,430+375-J('innerHeight'));time.sleep(.5) # each browser's own bars take a different height. The page gets 375, a later iPhone SE on its side
    J('($("dlg").open&&$("dlg").close(),S.big=1,looks(),S.brief=BRIEFS.findIndex(b=>b.t==="The ferry has stopped"),S.nextBrief=1e9,setTab("home"),tray(),paint(),0)');time.sleep(.5)
    r=J('(r=>{const t=$("tray"),a=r(t),all=[...t.querySelectorAll(".choices button")];return [side,document.documentElement.matches(".side.over"),getComputedStyle(document.querySelector(".acts")).display,!t.classList.contains("whole"),all.length===2&&all.every(b=>{const x=r(b),e=document.elementFromPoint(x.left+x.width/2,x.bottom-3);return x.top>=a.top-1&&x.bottom<=Math.min(a.bottom,innerHeight)+1&&!!e&&b.contains(e)}),!$("p-home").scrollTop&&!t.scrollTop].join()})(e=>e.getBoundingClientRect())')
    T('sideways: a long briefing takes the place of the two buttons, and its answers are on the screen',r=='true,true,none,true,true,true');r=='true,true,none,true,true,true' or print(r+' at '+J('innerWidth+" by "+innerHeight'));d.save_screenshot(k+'_side_briefing.png')
    q('#tray [data-k="1"]').click();time.sleep(.3);T('sideways: answer it and the two buttons are back',J('S.brief===null&&!document.documentElement.matches(".over")&&getComputedStyle(document.querySelector(".acts")).display!=="none"&&$("announce").getBoundingClientRect().bottom<=innerHeight'))
    # version 1.7.2: one that would have to scroll whole, answers and all, is one line with Open instead. The two buttons stay, and its box has the two answers side by side (the rest of issue 78)
    J('(S.big=2,S.forms=1e30,S.card=part(),Math.random=()=>.99,looks(),S.brief=BRIEFS.findIndex(b=>b.t==="The ferry has stopped"),tray(),paint(),0)');time.sleep(.6)
    T('sideways: a briefing that would have to scroll whole is one line under the two buttons, which stay',J('(r=>{const t=$("tray"),s=t.querySelector(".slip"),a=r(document.querySelector(".acts"));return side&&!!s&&t.classList.contains("line")&&!t.classList.contains("whole")&&!document.documentElement.matches(".over")&&a.height>0&&r(s).height>=43.5&&r(t).top>=a.bottom&&r(t).bottom<=innerHeight})(e=>e.getBoundingClientRect())'))
    q('.slip').click();time.sleep(.7);T('sideways: Open shows the two answers side by side, with every answer on screen',J('(d=>{const o=[...d.querySelectorAll(".opt")].map(e=>e.getBoundingClientRect());return d.open&&d.querySelector("h2").textContent===brief().t&&o.length===3&&Math.abs(o[0].top-o[1].top)<1&&o[1].left>o[0].right&&o[2].top>Math.max(o[0].bottom,o[1].bottom)&&d.scrollHeight<=d.clientHeight+1&&o.every(r=>r.height>=43.5&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1)})($("dlg"))'))
    d.save_screenshot(k+'_side_line.png');n=J('S.briefs');q('#dlg [data-x="1"]').click();time.sleep(.6);T('sideways: an answer there counts, and the line goes',J('!$("dlg").open&&S.brief===null&&!$("tray").querySelector(".slip")&&S.briefs')==n+1);J('(S.big=1,looks(),0)');time.sleep(.3)
    # version 1.7.1: sideways, the strip over the Beehive holds three lines. A longer headline is shown a few whole lines at a time, and turns over. It used to lose its first and last lines (issue 59)
    d.set_window_size(600,430);time.sleep(.5);J('(S.big=0,looks(),strip=()=>{},lateNews=null,flashT=Date.now()+1e7,0)');time.sleep(.3) # no news of the game's own while this one is looked at
    pages='(()=>{const n=$("news"),b=$("newsbar").getBoundingClientRect(),a=n.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(n);const mid=[];for(const y of [...g.getClientRects()].filter(x=>x.width>0).map(x=>(x.top+x.bottom)/2).sort((x,y)=>x-y))if(!mid.length||y-mid.at(-1)>6)mid.push(y);const pitch=(mid.at(-1)-mid[0])/(mid.length-1),whole=mid.filter(y=>y-pitch/2>=a.top-1.5&&y+pitch/2<=a.bottom+1.5).length,part=mid.filter(y=>y+pitch/2>a.top+1.5&&y-pitch/2<a.bottom-1.5).length-whole;return [side,turns.per.join("+"),turns.i,whole===turns.per[turns.i]&&whole<=3,part===0,a.top>=b.top+2&&a.bottom<=b.bottom+1].join()})()'
    r=J('(headline("Opposition demands an inquiry into the last inquiry, and a review of the review that reviewed it, to report back once the first review is reviewed"),0)') or J(pages);x=r.split(',');T('sideways: a long headline is in pages of whole lines, inside the strip','+' in x[1] and x[0]=='true' and x[2:]==['0','true','true','true']);print(r+' at '+J('innerWidth+" by "+innerHeight'));d.save_screenshot(k+'_side_headline.png')
    r=J('(turns.at=0,turnNews(),turns.swap=1,turnNews(),0)') or J(pages);T('sideways: and the next page is whole lines too',r.split(',')[2:]==['1','true','true','true']);r.split(',')[2:]==['1','true','true','true'] or print(r);d.save_screenshot(k+'_side_headline_2.png')
    T('no script errors '+str(J('ERR')),J('ERR.length')==0)
finally:
    d.quit(); print(k,sum(ok),'of',len(ok))
