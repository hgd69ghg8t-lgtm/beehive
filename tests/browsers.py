# Plays the game in real Firefox or WebKit. python3 tests/browsers.py firefox|webkit (needs selenium)
import sys,time,os
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.action_chains import ActionChains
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
def q(s):
    while J('$("dlg").open&&sureAt&&Date.now()-sureAt<=320'): time.sleep(.05) # a box that can't be undone ignores its first moment (show)
    return d.find_element(By.CSS_SELECTOR,s)
try:
    d.set_window_size(1366,860); U='file://'+PAGE; d.get(U); time.sleep(.6)
    print(k,d.capabilities.get('browserVersion'))
    T('tour opens',J('!$("coach").hidden')); q('#coGo').click()
    for i in range(15): q('#hive').click()
    time.sleep(.4);T('15 stamps, tour moves on',J('S.tut')==2); q('.dept').click();time.sleep(.3);T('hire',J('S.own[0]')==1 and J('S.tut')==3)
    q('#t-ups').click();time.sleep(.5);q('#ups .up').click();time.sleep(.5);T('reform',J('S.ups.length')==1)
    T('card leaves the Beehive clickable',J('(()=>{const r=$("hive").getBoundingClientRect();return !!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest("#hive")})()'))
    for i in range(9): q('#hive').click()
    time.sleep(.3);q('.dept').click();J('(S.forms=21,0)');time.sleep(.4);q('.dept').click();time.sleep(.5);T('last step',J('S.tut')==5);d.save_screenshot(k+'_goals.png');q('#coGo').click();time.sleep(.3)
    T('tour done, next bar says what to do',J('S.tut')==-1 and J('$("nxT").textContent')=='Open level 2')
    T('building drawn: 14 floors of 16 windows',J('wins.every(w=>w.length===16)'));J('(S.guide=0,paint(),0)')
    q('#t-prog').click();time.sleep(.2);T('goals listed',J('document.querySelectorAll("#goals p").length')==3);q('#t-hire').click();time.sleep(.2)
    J('(S.tips=TIPS.map(t=>t.id),S.nextBird=1e9,S.nextDay=1e9,0)')
    n=J('S.clicks');ActionChains(d).send_keys(Keys.SPACE).perform();time.sleep(.1);T('space stamps',J('S.clicks')==n+1)
    n=J('S.clicks');a=ActionChains(d);a.click_and_hold(q('#hive')).pause(1.4).release().perform();time.sleep(.3);h=J('S.clicks')-n;time.sleep(.4);T('hold stamps %d then stops'%h,h>=3 and J('S.clicks')-n==h)
    J('(S.forms=1e9,S.term=1e9,S.all=1e9,0)');ActionChains(d).send_keys('r').perform();time.sleep(.2);T('R passes reforms',J('S.ups.length')>3)
    J('(S.gentle=false,S.camp=S.terms>1?0:null,0)');q('#t-elect').click();time.sleep(.4);d.save_screenshot(k+'_elect.png');q('#callEl').click();time.sleep(.2);q('[data-x=go]').click();time.sleep(.2);q('[data-x=skip]').click();time.sleep(.6);q('[data-x=skip]').click();time.sleep(.2);q('[data-x=compost]').click();time.sleep(.3)
    T('election with head start',J('S.seats')>0 and J('S.own[0]')>0 and J('S.goals.length')==3); st=J('[S.seats,S.own[0]]')
    d.get(U);time.sleep(.5);T('save survives reload',J('[S.seats,S.own[0]]')==st)
    J('(S.seats=40,S.forms=1e12,S.tips=TIPS.map(t=>t.id),S.nextNews=1e9,paint(),0)');q('#t-gov').click();time.sleep(.2);q('#t-reg').click();time.sleep(.3);q('[data-r="12"]').click();time.sleep(.2);q('#regFund').click();time.sleep(.2)
    T('regions: pick and fund',J('S.works[12]')==1 and J('$("regName").textContent')=='West Coast');T('map keeps its shape',J('Math.abs(hexes[0].b.offsetHeight/hexes[0].b.offsetWidth-1.155)<.04'));d.save_screenshot(k+'_regions.png')
    J('(breaking(),0)');T('breaking news',J('$("newsbar").classList.contains("breaking")'));J('(S.big=1,looks(),0)');time.sleep(.2);T('large text fits',J('document.documentElement.scrollWidth<=innerWidth'));J('(S.big=0,looks(),S.brief=null,S.forms=1e9,setTab("hire"),0)')
    J('(S.opp=40,S.nextMove=1e9,S.scandal=null,S.brief="ask",S.askT=45,tray(),paint(),0)');time.sleep(.2);q('.choices button').click();time.sleep(.2)
    for i in range(3):
        k2=J('QUESTIONS[round.pick[round.n]].k');q('[data-x=%s]'%k2).click();time.sleep(.1);q('[data-x=next]').click();time.sleep(.2)
    T('question time',J('S.aces')==1 and J('S.opp')<30)
    J('(S.scandal={i:0,at:0},S.brief="scandal",tray(),0)');q('.choices button').click();time.sleep(.1);T('scandal ended',J('S.scandal')is None)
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
    q('#announce').click();time.sleep(.3);T('the Other Leader, and what works on him','The Other Leader is attacking you' in q('#hugh').text and J('document.activeElement.dataset.x')=='good');d.save_screenshot(k+'_hugh.png');J('($("dlg").close(),0)');time.sleep(.3)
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
    # the phone layout, upright then sideways
    d.set_window_size(500,900);time.sleep(.4);J('($("dlg").open&&$("dlg").close(),S=fresh(),tip=null,tourAt=null,naming=false,booted=false,looks(),lights(),tray(),setTab("home"),tour(),0)');time.sleep(.4)
    still='scrollY===0&&document.documentElement.scrollWidth<=innerWidth&&Math.round($("game").getBoundingClientRect().top)===0&&Math.abs($("tabs").getBoundingClientRect().bottom-innerHeight)<2'
    T('phone: layout, welcome',J('phone&&!side&&document.querySelector(".first")!==null') and J(still));q('#coGo').click();time.sleep(.3);T('phone: asks your name',J('document.activeElement===$("pmNew")'));q('#pmNew').send_keys('Mere');q('#coGo').click();time.sleep(.5)
    for i in range(15): q('#hive').click()
    time.sleep(.7);q('.dept').click();time.sleep(.6);T('phone: three steps',J('S.tut===TOUR.length-1&&$("coN").textContent')=='3 of 3');d.save_screenshot(k+'_phone_tour.png');q('#coGo').click();time.sleep(.3);T('phone: walkthrough done, page still',J('S.tut')==-1 and J(still))
    J('(S.tips=TIPS.map(t=>t.id),S.own=DEPTS.map(()=>9),S.terms=8,S.seats=88,S.partner="alone",S.brief=8,S.nextBird=1e9,tray(),paint(),0)');time.sleep(.3);d.save_screenshot(k+'_phone_floors.png');q('#t-home').click();time.sleep(.3);T('phone: Beehive tab in order',J('["mh","newsbar","aim","hive","announce","tray","nx","tabs"].map(i=>$(i).getBoundingClientRect().top).every((y,i,a)=>!i||y>a[i-1])'));d.save_screenshot(k+'_phone_home.png')
    q('#mhA').click();time.sleep(.3);T('phone: boxes come up from the bottom',J('$("dlg").open&&Math.abs($("dlg").getBoundingClientRect().bottom-innerHeight)<2'));J('($("dlg").close(),0)')
    q('#t-elect').click();n=J('S.clicks');q('#stampB').click();T('phone: stamp button',J('S.clicks')==n+1)
    d.set_window_size(844,470);time.sleep(.5);T('phone: sideways keeps the tab',J('phone&&side&&tab')=='elect' and J('$("scene").getBoundingClientRect().right<=$("p-elect").getBoundingClientRect().left+1&&Math.abs($("tabs").getBoundingClientRect().right-innerWidth)<2'));d.save_screenshot(k+'_phone_side.png')
    T('no script errors '+str(J('ERR')),J('ERR.length')==0)
finally:
    d.quit(); print(k,sum(ok),'of',len(ok))
