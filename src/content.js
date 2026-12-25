"use strict";
/* ============ content: edit names, costs and jokes here ============ */
// n = name, d = joke, c = first cost, r = papers per second each
// u = reforms unlocked at each of the TIERS below; each doubles that floor. grow = what the floor turns into at the same numbers, the way that part of government really grows
const DEPTS=[
 {n:"Mailroom temp",d:"Contract ends Friday. Has ended every Friday since 2011.",c:15,r:.1,u:["A second letter opener","Internal mail, but with tracking","The good trolley","Permanent contract","Pigeonholes for the pigeonholes","Letters to the future"],grow:["Temp pool", "Mail team", "Mail unit", "Mail branch", "Business group", "Its own postcode"]},
 {n:"Policy analyst",d:"Three degrees and a very good Keep Cup.",c:100,r:1,u:["Flat whites on the Terrace","Tracked changes","A1 paper for the framework","Option 2 (preferred)","Option 4 (Option 2 again)","A framework for frameworks"],grow:["Policy team", "Policy branch", "Business group", "Private secretary", "Minister's office", "PM's office"]},
 {n:"Select committee",d:"Has read all 4,000 submissions. 3,900 were the same email.",c:1100,r:8,u:["Oral submissions by Zoom","A firmer chair","Reported back early","Minority view, stapled on","Submissions by carrier pigeon","The committee sits forever"],grow:["Subcommittee", "Estimates hearing", "Special committee", "Scrutiny week", "Extended sitting", "The whole House"]},
 {n:"Press office",d:"The Minister is unavailable for comment on why.",c:12000,r:47,u:["Hi-vis for every occasion","Friday 4.55pm release","A bigger podium","Lines to take on the lines to take","A podium for the podium","No further questions"],grow:["Press team", "Social media team", "Leader's office", "Campaign team", "Party HQ", "Its own channel"]},
 {n:"Working group",d:"Formed to consider whether to form a working group.",c:130000,r:260,u:["Terms of reference","Post-it notes, four colours","Interim interim report","A sub-group","Terms of reference for the terms","The group that works"],grow:["Reference group", "Steering group", "Expert panel", "Taskforce", "National summit", "Talkfest"]},
 {n:"External consultants",d:"Borrowed your watch. Invoiced you for the time.",c:1.4e6,r:1400,u:["Slide 47","The 2x2 matrix","Rebuild the capability you laid off","Review of consultant spending","Slide 4,700","They own the building now"],grow:["Scoping exercise", "Preferred supplier", "Contract extension", "Managed service", "The Big Five", "Public service"]},
 {n:"Crown entity",d:"At arm's length. Nobody will say whose arm.",c:3e6,r:7800,u:["Statement of intent","Board fees","Statement of the statement of intent","Merge two, get three","Longer arm","Entity of entities"],grow:["Crown agent", "Autonomous entity", "Independent entity", "Crown company", "State enterprise", "Mixed ownership"]},
 {n:"Agency rebrand",d:"New name, new koru-adjacent swoosh, same phone queue.",c:1.8e7,r:44000,u:["Lowercase logo","New lanyards","Brand guidelines, 140 pages","Change it back","A logo you can only hear","The name is a colour"],grow:["Brand refresh", "New letterhead", "New name", "Merger", "Demerger", "The old name"]},
 {n:"Harbour crossing business case",d:"Bridge, tunnel or both. Decision due 1989.",c:2e9,r:260000,u:["Artist's impression","Light rail, crossed out","Ferries, reconsidered","Indicative detailed business case","Ribbon, pre-cut","Harbour moved closer"],grow:["Strategic case", "Indicative case", "Detailed case", "Fast-track panel", "Sod turning", "Toll booth"]},
 {n:"Royal commission",d:"Findings accepted in principle, which is not the same as accepted.",c:4e10,r:1.6e6,u:["Extended deadline","Volume nine","Extended deadline, extended","Implementation unit","Volume ninety-nine","Accepted in practice"],grow:["Secretariat", "Public hearings", "Interim report", "Phase two", "Final report", "Phase three"]},
 // the real building has four levels below ground, so these are basements
 {n:"Crisis bunker",d:"Fully stocked for any emergency except lunch.",c:6e11,r:1e7,u:["Backup generator","Backup generator's backup","Muesli bars, 1994","The big map","A bigger map","Everything is under control"],grow:["Watch group", "Officials' group", "Crisis centre", "Red warning", "Local emergency", "The 1pm stand-up"]},
 {n:"Archive of lost submissions",d:"They were never lost. They were filed.",c:3.5e12,r:6.5e7,u:["A torch","The Dewey-ish decimal system","Archivist found alive","Microfiche","Box 7 of 90,000","Total recall"],grow:["Filing cabinet", "Records room", "Offsite storage", "Reading room", "National archive", "National treasure"]},
 {n:"Tunnel to the other building",d:"Officially a corridor. Ministers use it when it rains, or when journalists do.",c:1.4e13,r:4.3e8,u:["Better lighting","A travelator","Second tunnel, for the first tunnel","Express lane","Tunnel to Eketāhuna","Tunnel to last week"],grow:["Corridor", "Underpass", "Shared path", "Bus lane", "Rail link", "Significant road"]},
 {n:"Ministry of Everything",d:"Responsible for whatever is left. It turns out that's most of it.",c:6e13,r:2.9e9,u:["A portfolio of portfolios","Memorandum of misunderstanding","All-of-government everything","Everything else","And another thing","That's everything"],grow:["Ministry", "Merged ministry", "Super-ministry", "Mega-ministry", "The government", "The country"]}
];
const LV=i=>i<10?String(i+1):"B"+(i-9);
const TOPUP={after:1800,tenfold:1200}; // seconds before the Treasury helps with a new floor, then seconds for each tenfold cut
const TIERS=[{at:10,x:20},{at:25,x:150},{at:50,x:5000},{at:100,x:5e6},{at:150,x:5e9},{at:200,x:5e12}];
const STAMPS=[
 {id:"s0",n:"Self-inking stamp",c:100,m:2},
 {id:"s1",n:"Both hands",c:1200,m:2},
 {id:"s2",n:"Delegated authority",c:25000,p:.01},
 {id:"s3",n:"Electronic signature",c:1.5e6,p:.02},
 {id:"s4",n:"Pre-approved approvals",c:2e8,p:.03},
 {id:"s5",n:"Stamp that stamps stamps",c:3e10,p:.04},
 {id:"s6",n:"Rubber tree plantation",c:4e12,p:.05},
 {id:"s7",n:"Ink pipeline",c:6e14,p:.06},
 {id:"s8",n:"Consent by silence",c:9e16,p:.08}
];
// House-wide reforms. fx fields are explained at FX0 below.
const HOUSE=[
 {id:"h0",n:"Open-plan offices",c:5e4,d:"All floors process 10% more.",fx:{all:1.1}},
 {id:"h1",n:"Hot-desking",c:4e5,d:"Hiring costs 5% less.",fx:{cost:.95}},
 {id:"h2",n:"Regional roadshow",c:2e6,d:"Announcements lift approval by 4 more points.",fx:{ann:4}},
 {id:"h3",n:"Revised standing orders",c:3e7,d:"Urgency lasts a minute longer.",fx:{urgLen:60}},
 {id:"h4",n:"Miro tree on the forecourt",c:5e7,d:"Kererū visit more often.",fx:{bird:.75}},
 {id:"h5",n:"Talkback line",c:2e8,d:"Approval settles 5 points higher when left alone.",fx:{base:5}},
 {id:"h6",n:"Night shift",c:1e9,d:"Work done while you're away runs 25 points faster.",fx:{away:.25}},
 {id:"h7",n:"Shared services",c:1e10,d:"All floors process 15% more.",fx:{all:1.15}},
 {id:"h8",n:"Overnight courier",c:5e10,d:"Work continues for 8 more hours while you're away.",fx:{cap:8}},
 {id:"h9",n:"Thinner carpets",c:5e11,d:"Hiring costs 5% less.",fx:{cost:.95}},
 {id:"h10",n:"Digital by default",c:1e13,d:"All floors process 20% more. The paper is now a PDF of the paper.",fx:{all:1.2}},
 {id:"h11",n:"Four-day week",c:1e15,d:"All floors process 25% more. Nobody can explain it.",fx:{all:1.25}},
 {id:"h12",n:"One source of truth",c:1e17,d:"All floors process 30% more. There are three of them.",fx:{all:1.3}}
];
// Partnership reforms: the first floor gains 1% for each person on the second
const LINKS=[
 {id:"y0",a:0,b:3,n:"Fan mail desk",c:3e5},{id:"y1",a:1,b:4,n:"Secondments",c:4e6},{id:"y2",a:2,b:6,n:"Annual review season",c:6e8},
 {id:"y3",a:3,b:7,n:"Launch event",c:9e9},{id:"y4",a:5,b:8,n:"Peer review of the peer review",c:2e11},{id:"y5",a:7,b:9,n:"Commission stationery",c:3e12},
 {id:"y6",a:9,b:11,n:"Exhibit A to Exhibit ZZZ",c:6e14},{id:"y7",a:0,b:13,n:"Ministry of Mail",c:8e16}
];
// f = seconds of production gained or lost, a = approval points
const BRIEFS=[
 {t:"Information request, day 19 of 20",p:"A journalist wants every email containing the word “yikes”.",o:[["Release it in full",{a:7,f:-20}],["Release it, mostly in black",{a:-6,f:90}]]},
 {t:"The sausage rolls",p:"Caucus catering came to $4,200. Someone has the receipt.",o:[["Pay it back",{a:5,f:-40}],["Call it stakeholder engagement",{a:-7,f:80}]]},
 {t:"Pothole reaches heritage age",p:"Locals have named it, and it has more followers than you.",o:[["Fill it, in hi-vis",{a:6,f:-45}],["Commission a pothole strategy",{a:-5,f:100}]]},
 {t:"Bird of the Year dispute",p:"The losing bird's campaign manager alleges foreign votes.",o:[["Order a recount",{a:4,f:-15}],["Declare for the kākāpō",{a:-3,f:60}]]},
 {t:"Butter is how much?",p:"A shopper has asked you to explain the price of 500 grams.",o:[["Take the question",{a:6,f:-30}],["Announce a dairy inquiry",{a:-4,f:85}]]},
 {t:"Gusts of 130 at the airport",p:"Your flight circled twice and went back to Auckland.",o:[["Drive down and make a day of it",{a:5,f:-35}],["Work from the Koru lounge",{a:-4,f:70}]]},
 {t:"A gumboot goes missing",p:"Taihape reports the loss of a very large corrugated gumboot.",o:[["Send a minister",{a:5,f:-25}],["Send a questionnaire",{a:-3,f:65}]]},
 {t:"Microphone still on",p:"You were heard describing a question as “a bit of a shocker”.",o:[["Apologise at the next stand-up",{a:4,f:-20}],["Say it was taken out of context",{a:-6,f:75}]]},
 {old:true,t:"The ferry has stopped",p:"It is between the islands. That is all anyone can confirm.",o:[["Fund the repair",{a:8,f:-70}],["Fund a report on ferries",{a:-7,f:110},"ferry"]]},
 {t:"Pavlova origins summit",p:"Australia has sent a delegation and a dessert.",o:[["Refuse to try it",{a:7,f:-20}],["Sign a joint communiqué",{a:-6,f:95}]]},
 {t:"Printer on level 4",p:"It prints only in Wingdings. Staff say it has improved clarity.",o:[["Replace it",{a:2,f:-15}],["Publish as is",{a:-3,f:70}]]},
 {t:"School kids are visiting",p:"One has asked what you actually do.",o:[["Answer honestly",{a:6,f:-25}],["Give them a paper to read",{a:-4,f:80}]]},
 {t:"Daylight saving petition",p:"A farmer says the cows were not consulted.",o:[["Consult the cows",{a:5,f:-30}],["Note the petition",{a:-3,f:55}]]},
 {t:"Lime scooter in the reflecting pool",p:"Third this week. The pool has been reclassified as parking.",o:[["Fish it out yourself",{a:5,f:-20}],["Start a scooter taskforce",{a:-4,f:75}]]},
 {t:"The cones have multiplied",p:"There are 400 road cones on a street with no roadworks.",o:[["Collect them yourself",{a:5,f:-25}],["Add roadworks",{a:-5,f:90}]]},
 {t:"Tie or no tie",p:"Debate on dress standards has entered its third hour.",o:[["Let people wear what they like",{a:4,f:-15}],["Refer it to a committee",{a:-3,f:65}]]},
 {t:"Rugby on a sitting night",p:"The test kicks off at 7.05. So does the third reading.",o:[["Adjourn for the match",{a:7,f:-50}],["Stream it under the desk",{g:[{f:120},{a:-9}]}]]},
 {t:"Penguin on the lawn",p:"Someone in a penguin suit is protesting on the lawn. Good points, actually.",o:[["Meet the penguin",{a:6,f:-25}],["Commission a paper on the penguin",{a:-4,f:80}]]},
 {t:"Census form lost behind couch",p:"One household found theirs. It is from 2006.",o:[["Accept it warmly",{a:3,f:20}],["Fine them, with interest",{a:-6,f:110}]]},
 {t:"Sheep on State Highway 1",p:"The sheep have right of way and appear to know it.",o:[["Wait it out",{a:4,f:-30}],["Consult on a sheep bypass",{a:-4,f:85}]]},
 {t:"The big pineapple question",p:"A breakfast host wants your view on pineapple on pizza.",o:[["Give a straight answer",{g:[{a:10},{a:-8}]}],["Say it's a matter for councils",{a:-2,f:50}]]},
 {t:"Leaked slide deck",p:"It has your name, a strategy and a typo in “public”.",o:[["Own the typo",{a:6,f:-20}],["Launch a leak inquiry",{a:-5,f:95}]]},
 {t:"Sister city visit",p:"The delegation has brought a ceremonial giant spoon.",o:[["Return a larger spoon",{a:4,f:-40}],["Sign a spoon accord",{a:-2,f:60}]]},
 {t:"Boat ramp opening",p:"It is lovely. It is also 40 metres from the water.",o:[["Extend the ramp",{a:6,f:-55}],["Wait for the tide",{g:[{a:8},{a:-6}]}]]},
 {t:"Free lollies at the A&P show",p:"Your stall is between the alpacas and the tractor pull.",o:[["Judge the scones",{a:7,f:-35}],["Hand out surveys",{a:-3,f:70}]]},
 {t:"Statue has a traffic cone hat",p:"It gets removed every Monday and returns every Friday.",o:[["Leave the hat on",{a:6,f:-10}],["Fund a hat removal officer",{a:-5,f:85}]]},
 {t:"Hot pool shut for cleaning",p:"Locals say it was better with the algae.",o:[["Reopen it early",{a:5,f:-30}],["Rename it a wetland",{a:-4,f:75}]]},
 {t:"Parking at the hospital",p:"A ticket now costs more than the car.",o:[["Make the first hour free",{a:8,f:-65}],["Add an app",{a:-6,f:105}]]},
 {t:"Your old yearbook",p:"Voted “most likely to form a subcommittee”.",o:[["Post it yourself",{a:5,f:-10}],["Form a subcommittee",{a:-2,f:60}]]},
 {t:"Supermarket stops selling the good chips",p:"A petition has 90,000 signatures and some tears.",o:[["Sign it",{a:6,f:-20}],["Open a chip inquiry",{a:-3,f:80}]]},
 {t:"Alpine fault drill",p:"Everyone got under a desk. Two people liked it there.",o:[["Run it again properly",{a:4,f:-35}],["Mark it as passed",{a:-4,f:70}]]},
 {t:"Lotto suggests a partnership",p:"They propose settling the budget by draw.",o:[["Buy a ticket",{g:[{f:300},{f:-120}]}],["Decline politely",{a:3}]]},
 {t:"A seal in the car park",p:"It has taken your space and is asleep.",o:[["Cycle to work",{a:6,f:-20}],["Give the seal a lanyard",{a:2,f:25}]]},
 {t:"The auditor would like a word",p:"The word is “receipts”.",o:[["Hand over everything",{a:5,f:-45}],["Hand over a very large box",{g:[{f:160},{a:-11}]}]]},
 {t:"Fibre reaches the last farm",p:"The farmer has used it to email you about the fibre.",o:[["Visit for a cuppa",{a:6,f:-30}],["Put it in a press release",{a:-1,f:55}]]},
 {old:true,t:"New stadium proposal",p:"It has a roof, or a price. Not both.",o:[["Say no, kindly",{a:-3,f:60}],["Commission a scale model",{a:3,f:-40},"stad"]]},
 {old:true,t:"Consultants find an efficiency",p:"It is you.",o:[["Laugh along",{a:4,f:-15}],["Hire them to find another",{a:-5,f:110},"eff"]]},
 {old:true,t:"Koha for the tea fund",p:"The staffroom tea fund is short by $11.40.",o:[["Cover it and stay for a cuppa",{a:5,f:-10}],["Commission a tea fund review",{a:-5,f:75},"tea"]]},
 // follow-ups: these only appear after the choice that leads to them
 {id:"stad",t:"The scale model is bigger than expected",p:"It seats 4,000. A band has asked to book it.",o:[["Book the band",{a:9,f:-40}],["Call it the stadium",{f:200,a:-4}]]},
 {id:"eff",t:"They found another efficiency",p:"It is the invoice for the first one.",o:[["Pay both",{a:-2,f:-60}],["End the contract",{a:4}]]},
 {id:"tea",t:"The tea fund review reports back",p:"It cost $84,000 and recommends biscuits.",o:[["Accept the biscuits",{a:7,f:-30}],["Accept in principle",{a:-6,f:140}]]},
 {id:"ferry",t:"The ferry report has arrived",p:"By ferry. It is late.",o:[["Fund the repair after all",{a:10,f:-70}],["Bet on fine weather",{g:[{f:220},{a:-12}]}]]}
];
// A close election under 61 seats leaves a hung Parliament. Partners then offer `deal` in place of their usual terms, described by `dd`,
// and want three things for the term. Everyone drops the last one left for each minute you hold out
const HUNG={lead:25,every:60,drops:2,cost:3,rival:2};
const PARTNERS=[
 {id:"farm",n:"Farmers for Fewer Papers",d:"Your own stamping counts triple. Floors process 10% less.",click:3,all:.9,
  dd:"Your own stamping counts four times over. Floors process 10% less.",deal:{click:4},wants:[
   {n:"A paddock on the forecourt",d:"Levels 1 to 5 process 5% less.",fx:{lo:.95}},{n:"Gumboots in the House",d:"Approval slips 10% faster.",fx:{decay:1.1}},{n:"A paper about having fewer papers",d:"Everything processes 5% less.",fx:{all:.95}}]},
 {id:"compost",n:"The Compost Party",d:"Approval slips at half speed. Hiring costs 10% more.",decay:.5,cost:1.1,
  dd:"Approval slips at a quarter of the speed. Hiring costs 10% more.",deal:{decay:.25},wants:[
   {n:"Worms on every floor",d:"Hiring costs 5% more.",fx:{cost:1.05}},{n:"The ministerial car becomes a bicycle",d:"Urgency takes 30 minutes longer to be ready.",b:"urgency 30 min slower",fx:{urgCd:1800}},{n:"Cabinet meets by candlelight",d:"Level 6 and up process 5% less.",fx:{hi:.95}}]},
 {id:"handshake",n:"The Handshake Party",d:"Everything processes 25% more. Kererū visit half as often.",all:1.25,bird:2,
  dd:"Everything processes 40% more. Kererū visit half as often.",deal:{all:1.4},wants:[
   {n:"A morning tea for every decision",d:"Everything processes 5% less.",fx:{all:.95}},{n:"A ministry for handshakes",d:"Hiring costs 5% more.",fx:{cost:1.05}},{n:"A say in every announcement",d:"Announcements lift approval by 2 points less.",b:"−2 on announcements",fx:{ann:-2}}]},
 {id:"tunnel",n:"Tunnels First",d:"Level 6 and up, and the basements, process 40% more. Levels 1 to 5 process 20% less.",hi:1.4,lo:.8,
  dd:"Level 6 and up, and the basements, process 60% more. Levels 1 to 5 process 20% less.",deal:{hi:1.6},wants:[
   {n:"A tunnel to the café",d:"Hiring costs 5% more.",fx:{cost:1.05}},{n:"Windows replaced with pictures of tunnels",d:"Approval settles 4 points lower.",fx:{base:-4}},{n:"A tunnel mentioned in every announcement",d:"Announcements lift approval by 2 points less.",b:"−2 on announcements",fx:{ann:-2}}]}
];
const ALONE={id:"alone",n:"Govern alone",d:"You have the numbers. Everything processes 50% more, and there is nobody else to blame.",all:1.5};
// Cabinet: one minister per seat threshold. They stay on through elections.
const SLOTS=[1,10,25,45,61,90];
const MINISTERS=[
 {id:"stat",n:"Minister of Stationery",d:"Stamping by hand counts five times over.",fx:{click:5}},
 {id:"auto",n:"Minister for Automatic Doors",d:"Stamps five papers a second on your behalf. Each counts up to five times over."},
 {id:"freeze",n:"Minister for Hiring Freezes",d:"Hiring costs 10% less. The freeze has exceptions.",fx:{cost:.9}},
 {id:"news",n:"Minister of Good News",d:"Announcements lift approval by 6 more points.",fx:{ann:6}},
 {id:"pop",n:"Minister for Kissing Babies",d:"Approval settles 10 points higher when left alone.",fx:{base:10}},
 {id:"bird",n:"Minister for Birds",d:"Kererū visit far more often and their fever lasts 10 seconds longer.",fx:{bird:.6,fever:10}},
 {id:"whip",n:"Chief Whip",d:"Urgency costs 8 approval, not 15.",fx:{urgA:-7}},
 {id:"house",n:"Leader of the House",d:"Urgency is ready an hour sooner.",fx:{urgCd:-3600}},
 {id:"over",n:"Minister of Overtime",d:"Work done while you're away runs 50 points faster, up to full speed.",fx:{away:.5}},
 {id:"base",n:"Minister for Basements",d:"Basement floors process 60% more.",fx:{bm:1.6}},
 {id:"deleg",n:"Minister of Delegation",d:"Passes reforms for you as soon as you can afford them."},
 {id:"chief",n:"Chief of Staff",d:"Hires for you whenever someone costs under a tenth of your papers."},
 {id:"diary",n:"Diary Secretary",d:"Answers briefings after 10 seconds, taking the more popular option. Leaves you any that can come back. Sends a junior minister to question time if you're about to miss it."}
];
// The three parts of a term, in seconds. Starts with term 2: a first term stays simple. An election can be called at `call`,
// then the campaign runs. fx works as it does for reforms, and `off` is the share taken off the price of a reform
const TERM={from:2,first:180,call:660,camp:180,stop:35};
const PHASES={care:{n:"Caretaker",s:"Caretaker",fx:{all:.75}},first:{n:"First 100 days",s:"100 days",off:.25,fx:{base:10}},gov:{n:"Governing",s:"Governing"},camp:{n:"Campaign",s:"Campaign",fx:{ann:4}},poll:{n:"Polling day",s:"Polling day"}};
// Campaign stops take the place of briefings while the House is up. One choice in each must be free. opp = needs a rival
const TRAIL=[
 {t:"The sausage sizzle",p:"Four stops, four sausages, and a camera at every one.",o:[["Eat all four",{a:3,f:-60}],["Explain your policy on onions",{f:90,a:-3}]]},
 {t:"Your hoarding has a moustache",p:"It suits you. That's the problem.",o:[["Say you drew it",{g:[{a:6},{a:-5}]}],["Print a clean one",{a:2,f:-60}]]},
 {t:"The last hard hat",p:"The building site has one left. It has cat ears.",o:[["Wear it with pride",{g:[{a:6},{a:-5}]}],["Admire the site from the car",{f:90,a:-3}]]},
 {t:"A baby is approaching",p:"The parents are undecided. So is the baby.",o:[["Hold the baby",{g:[{a:6},{a:-5}]}],["Wave at the baby",{a:1}]]},
 {t:"Walkabout at the mall",p:"Three shoppers, eleven cameras, and someone who wants to talk about parking.",o:[["Talk about parking",{a:4,f:-60}],["Buy a scented candle",{f:90,a:-3}]]},
 {t:"The campaign bus won't start",p:"It has stopped outside a rally that isn't yours. They've offered biscuits.",o:[["Accept the biscuits",{a:4,o:3}],["Get out and push",{a:3,f:-60}]]},
 {t:"A reporter has a calculator",p:"They would like to see how the sums add up.",opp:1,o:[["Show your working",{a:2,o:-3,f:-60}],["Point at the other side's sums",{o:-7,a:-3}]]},
 {t:"A very small poll",p:"Two people were asked. One of them drives your car.",opp:1,o:[["Publish it",{g:[{o:-10},{a:-5}]}],["Keep it for morale",{f:90}]]}
];
// Election promises, one of each later term's goals. kept(state) is true, false, or null while undecided. of and at: how many it takes, and how many so far. The two without can only be broken
const hired=s=>s.own.reduce((a,b)=>a+b,0)-s.hs; // not counting the head start
const PROMISES=[
 {id:"tray",n:"Clear the in-tray",d:"Answer 5 briefings or campaign stops this term.",of:5,at:s=>s.tb,kept:s=>s.tb>=5||null,now:s=>`${Math.min(5,s.tb)} of 5 answered`},
 {id:"steady",n:"Steady hands",d:"Never fall below 45% approval this term.",kept:s=>s.tlow>=45,now:s=>`Lowest so far ${Math.floor(s.tlow)}%`},
 {id:"birds",n:"A home for every kererū",d:"Catch 4 kererū this term.",of:4,at:s=>s.tk,kept:s=>s.tk>=4||null,now:s=>`${Math.min(4,s.tk)} of 4 caught`},
 {id:"order",n:"Do things properly",d:"Never go into urgency this term.",kept:s=>s.tu===0,now:s=>s.tu?"You went into urgency":"No urgency so far"},
 {id:"jobs",n:"Two hundred jobs",d:"Hire 200 people this term.",of:200,at:s=>hired(s),kept:s=>hired(s)>=200||null,now:s=>`${Math.min(200,hired(s))} of 200 hired`},
 {id:"build",n:"A hundred-day plan",d:"Pass 25 reforms this term.",of:25,at:s=>s.ups.length-s.hr,kept:s=>s.ups.length-s.hr>=25||null,now:s=>`${Math.min(25,s.ups.length-s.hr)} of 25 passed`}
];
// Order paper: something is on in the capital for a minute, every few minutes
// Budget day. Once a term, Treasury offers one of these from each kind and you pick one, until the next election.
// Saves use the ids, so don't change them. up and dn: what you get and what it costs. once: approval on the day. can: left out when it couldn't help.
// about: which of the two the approval panel should mention, when it isn't already in the sums. h: headlines
const BUDGET={from:2,kinds:["speed","approval","style"]};
const BUDGETS=[
 {id:"roads",kind:"speed",n:"The Roads Budget",q:"Cones for all.",up:"Floors 40% faster",dn:"Approval settles 10 lower",fx:{all:1.4,base:-10},
  h:["Big Budget for roads. Cones to get own ministry","New rail line to connect two car parks"]},
 {id:"belt",kind:"speed",n:"The Belt-Tightening Budget",q:"The belt was over budget.",up:"Hiring costs 40% less",dn:"Announcements lift approval by 4 less",about:"dn",fx:{cost:.6,ann:-4},
  h:["Belts tightened across government. Belt supplier delighted","Bold Budget has one page","Public service grows. Second kettle confirmed"]},
 {id:"top",kind:"speed",n:"The Top-Heavy Budget",q:"It trickles down. Eventually.",up:"Level 6 and up 60% faster",dn:"Levels 1 to 5 at half speed",fx:{hi:1.6,lo:.5},can:s=>s.best>(s.ch==="lean"?5:4),
  h:["Upper floors do well in Budget written on upper floor","Lower floors to receive a trickle, subject to plumbing"]},
 {id:"lolly",kind:"approval",n:"The Lolly Scramble",q:"Something for everyone, briefly.",up:"+25 approval today",dn:"Approval slips 50% faster",about:"dn",once:25,fx:{decay:1.5},can:s=>s.ch!=="grump",
  h:["Lolly scramble goes well. Economists hit by several","Economists agree to disagree, for a lolly"]},
 {id:"feel",kind:"approval",n:"The Feelings Budget",q:"Measured in smiles, audited yearly.",up:"Approval settles 15 higher",dn:"Hiring costs 15% more",fx:{base:15,cost:1.15},can:s=>s.ch!=="grump",
  h:["Budget measured in smiles. Treasury buys a very small ruler","Budget pleases everyone equally, which is not very much"]},
 {id:"ribbon",kind:"approval",n:"The Ribbon Budget",q:"Open everything. Build it later.",up:"Announcements lift approval by 6 more",dn:"Floors 10% slower",about:"up",fx:{ann:6,all:.9},
  h:["Ribbon opened by ribbon. Bridge to follow","Hospital to get new wing, and possibly the rest of the bird"]},
 {id:"diy",kind:"style",n:"The DIY Budget",q:"Bring your own stamp.",up:"Your stamps count triple",dn:"Floors 15% slower",fx:{click:3,all:.85},can:s=>s.ch!=="hands",
  h:["Nation asked to bring own stamp","Public service asked to do more with a pen"]},
 {id:"birds",kind:"style",n:"The Bird Budget",q:"Birds still unaware.",up:"Kererū visit 50% more often",dn:"Urgency costs 6 more approval",about:"dn",fx:{bird:.65,urgA:6},
  h:["Birds win Budget. Birds unaware","Conservation funding soars, lands heavily in tree"]},
 {id:"rain",kind:"style",n:"The Rainy Day Budget",q:"It is always raining.",up:"Full speed while you're away, for 8 hours longer",dn:"Floors 10% slower",fx:{away:.5,cap:8,all:.9},
  h:["Rainy day fund full. Wellington reports light drizzle, asks for it","Treasury saves so much it needs a bigger biscuit tin"]}
];
// Before version 29 a Budget split ten billion five ways. A save partway through a term keeps its bonuses until the election
const OLD_BUDGET={total:10,curve:[0,1.5,2.8,4,5.1,6.1,7,7.8,8.6,9.3,10],areas:[
 {n:"Roads and rail",fx:b=>({all:1+.02*b}),say:b=>`Floors ${r1(2*b)}% faster`},
 {n:"Health",fx:b=>({base:1.5*b}),say:b=>`Approval settles ${r1(1.5*b)} higher`},
 {n:"Public service",fx:b=>({cost:1-.02*b}),say:b=>`Hiring costs ${r1(2*b)}% less`},
 {n:"Conservation",fx:b=>({bird:1-.05*b,fever:b}),say:b=>`Kererū ${Math.round(5*b)}% sooner, fever ${r1(b)}s longer`},
 {n:"Rainy day fund",fx:b=>({away:.025*b,cap:.4*b}),say:b=>`Away work +${r1(2.5*b)} points, for ${r1(.4*b)}h longer`}
]};
const HONOURS=[
 ["First paper","Stamp a paper",s=>s.clicks>=1],
 ["Services to stationery","Stamp 500 papers by hand",s=>s.clicks>=500],
 ["Services to the wrist","Stamp 5,000 papers by hand",s=>s.clicks>=5000],
 ["Fully staffed mailroom","Hire 25 mailroom temps",s=>s.own[0]>=25],
 ["Group of groups","Hire 10 working groups",s=>s.own[4]>=10],
 ["Billable century","Hire 100 of anything",s=>s.own.some(x=>x>=100)],
 ["Lights on upstairs","Occupy all ten floors",s=>s.own.slice(0,10).every(x=>x>0)],
 ["A round million","Process 1 million papers in total",s=>s.all>=1e6],
 ["Paper mountain","Process 1 billion papers in total",s=>s.all>=1e9],
 ["Visible from Picton","Process 1 trillion papers in total",s=>s.all>=1e12],
 ["Honeymoon period","Reach 75% approval",s=>s.apv>=75],
 ["Character building","Fall to 25% approval",s=>s.apv<=25],
 ["Open and transparent","Answer 25 briefings",s=>s.briefs>=25],
 ["Friend of the kererū","Catch 10 kererū",s=>s.birds>=10],
 ["Second term","Win an election",s=>s.terms>=2],
 ["Hold the balance","Hold 20 seats",s=>s.seats>=20],
 ["Outright majority","Hold 61 seats",s=>s.seats>=61],
 ["Awkward question time","Hold all 120 seats",s=>s.seats>=120],
 ["Mind your head","Open the first basement",s=>s.own[10]>0],
 ["Nowhere left to dig","Occupy all fourteen floors",s=>s.own.every(x=>x>0)],
 ["Double century","Hire 200 of anything",s=>s.own.some(x=>x>=200)],
 ["Reformer","Pass 50 reforms in one term",s=>s.ups.length>=50],
 ["True to your word","Keep an election promise",s=>s.kept>=1],
 ["Suspiciously reliable","Keep 5 election promises",s=>s.kept>=5],
 ["Full cabinet","Fill all six cabinet seats",s=>s.cab.length>=6],
 ["Calculated risk","Win a 50/50 briefing",s=>s.gwins>=1],
 ["Inbox zero","Answer 100 briefings",s=>s.briefs>=100],
 ["Miro berry regular","Catch 50 kererū",s=>s.birds>=50],
 ["More papers than sand","Process 1 quadrillion papers in total",s=>s.all>=1e15],
 ["Ten terms","Reach your tenth term",s=>s.terms>=10],
 ["Overhang","Hold more than 120 seats",s=>s.seats>120],
 ["Key performance indicated","Meet 10 term goals",s=>s.gdone>=10],
 ["Clean sweep","Finish the first set of goals in a term",s=>s.sweeps>=1],
 ["Overachiever","Finish the first set of goals in 5 terms",s=>s.sweeps>=5],
 ["Point of order","Get all three right at question time",s=>s.aces>=1],
 ["Hansard regular","Get all three right 10 times",s=>s.aces>=10],
 ["Nothing to see here","End a scandal after it has grown",s=>s.weathered>=1],
 ["Landslide","Win an election with a 60 point lead",s=>s.slides>=1],
 ["Won from behind","Win seats while trailing in the polls",s=>s.upsets>=1],
 ["Safe pair of hands","Keep a minister for 5 terms",s=>Object.values(s.exp).some(n=>n>=5)],
 ["Founding document","Write your first clause",s=>s.laws.length>=1],
 ["Fully drafted","Finish the constitution",s=>s.done],
 ["Every last comma","Write all 13 clauses",s=>s.laws.length>=13],
 ["Extra credit","Complete a challenge term",s=>s.chDone.length>=1],
 ["Nothing left to prove","Complete all 6 challenge terms",s=>s.chDone.length>=6],
 ["Big scissors","Fund a regional project",s=>s.works.some(n=>n>0)],
 ["Something for everyone","Build a project in every region",s=>s.works.every(n=>n>0)],
 ["Nation built","Build all 48 regional projects",s=>s.works.every(n=>n>=3)],
 ["From cape to bluff","Have every region happy at once",s=>s.moods.every(m=>m>=REG.happy)],
 ["Frequent flyer","Send ministers on 10 visits",s=>s.trips>=10],
 ["Worm wrangler","Win all three rounds of a debate",s=>s.debates>=1],
 ["Fiscal responsibility","Deliver 10 Budgets",s=>s.budgets>=10],
 ["All eggs, one basket","Deliver the Bird Budget",s=>s.budget==="birds"],
 ["Confidence and supply","Sign a deal in a hung Parliament",s=>s.hungs>=1],
 ["Vote of no confidence","Have your government fall",s=>s.fell>=1],
 ["Full support of caucus","Win ten elections without falling",s=>s.terms-(s.fell?s.fellT:1)>=10],
 ["Long memory","Finish six stories",s=>Object.keys(s.past).length>=6],
 ["Nothing up your sleeve","See six stories come good",s=>ended(s,"good")>=6],
 ["Got away with it","Have three shortcuts go unnoticed",s=>ended(s,"quiet")>=3],
 ["Read the small print","Read a new paper before you stamp it",s=>s.p1&P1.read],
 ["Signed, unseen","Tell the Archivist you read it",s=>s.p1&P1.claim]
];
const FIRST_NEWS="First paper of new government signed. Contents to be confirmed."; // once, straight after the walkthrough
const NEWS=[
 [s=>s.all<100,["New government promises to hit the ground running. Ground closed for resealing.","Stamp a paper to begin. The nation waits, but politely."]],
 [s=>true,["Wellington wins windiest capital again. Trophy last seen over Miramar.","Report into delays delayed.","Minister rules nothing in, nothing out, nothing else.","Nation unites briefly over an underarm delivery.","Four seasons recorded in one day, two of them in one bus stop.","Poll finds 60% of voters support it, 60% oppose it, and nobody read it.","Local man says yeah, nah. Analysts divided.","Regional town adds second big fruit. First big fruit declines to comment.","Traffic update: Auckland.","Officials confirm the document exists, but not which document.","Prime Minister holds post-cabinet, couldn't find cabinet.","Prime Minister holds an announcement, doesn't say anything.","Cabinet reshuffled. It now opens the other way.","Prime Minister hasn't seen the report. It was behind the cabinet.","Prime Minister's plane breaks down again. Nation offers a lift.","Prime Minister takes one last question. There are eleven."]],
 [s=>s.pm,["{PM} opens new door. Door had been open for some time.","Most voters can now spell {PM}, poll finds.","{PM} declines to rule out Tuesday.","Official portrait of {PM} hung slightly crooked. Inquiry to follow.","{PM} seen carrying own lunch. Analysts divided on the sandwich."]],
 [s=>s.works.some(n=>n>0),["Regional project opened with large scissors. Scissors now a project.","Mayor describes new facility as “actually quite good”."]],
 [s=>regOn()&&s.moods.some(m=>m<REG.grumpy),["Region writes strongly worded letter. Font described as furious."]],
 [s=>s.trip.length,["Minister spotted in the regions, asking where the regions are."]],
 [s=>s.pm&&oppOn(),["The Other Lot promise to do everything {PM} did, but later."]],
 [s=>s.pm&&s.done,["School named after {PM}. Pupils ask who that is."]],
 [s=>s.own[1]>9,["Policy analysts now outnumber policies.","Lambton Quay café introduces a fast lane for people with lanyards."]],
 [s=>s.own[3]>4,["Press office denies issuing denial.","Record hi-vis shortage as ministers visit same digger."]],
 [s=>s.own[5]>4,["Consultants recommend more consultants.","Savings review comes in slightly over the savings."]],
 [s=>s.own[7]>0,["Agency unveils new name. Public still calling it the old, old name."]],
 [s=>s.own[8]>0,["Harbour crossing now closer than ever, say people who have said that before."]],
 [s=>s.own[9]>0,["Royal commission into royal commissions publishes volume one of forty."]],
 [s=>s.apv>=65,["Voters describe the government as “not bad”, the highest praise available.","Approval soars. Opposition leader seen updating their CV."]],
 [s=>s.apv<35,["Government asked to leave own barbecue.","Colleagues give leader full support, in the tone that means otherwise."]],
 [s=>s.seats>=61,["Outright majority leaves the government with no one to blame. Search under way."]],
 [s=>s.own[10]>0,["Officials deny existence of basement, then ask you to mind the step."]],
 [s=>s.own[12]>0,["Tunnel users report good cellphone coverage and poor explanations."]],
 [s=>s.own[13]>0,["Ministry of Everything asks what else there is."]],
 [s=>s.cab.length>2,["Cabinet photo retaken after minister blinks. Minister stands by the blink."]],
 [s=>s.promise,["Opposition asks how the promise is going. Government asks which promise."]],
 [s=>oppOn()&&lead()<0,["The Other Lot measure the curtains. Curtains decline to comment.","Poll shows voters willing to try anything once."]],
 [s=>oppOn()&&lead()>=0,["The Other Lot launch policy. It is the same policy, in a different font.","The Other Lot call for an inquiry into the lack of inquiries."]],
 [s=>s.scandal,["Reporters camped outside the forecourt request a power point."]],
 [s=>onTrial(s),["Clause goes on trial. It's expected to be a short sentence.","Government tries out part of a constitution. It has kept the receipt."]],
 [s=>s.laws.length>0,["Constitutional lawyers spotted smiling. Public advised to remain calm.","Convention runs long after disagreement over the word “shall”."]],
 [s=>s.done,["Constitution complete. Nation already asking about version two."]],
 [s=>s.ch,["Government tries something difficult on purpose. Analysts request a chair."]],
 [s=>s.seats>120,["Overhang seats now sitting in the corridor."]],
 [s=>true,["Road cone celebrates tenth birthday at same intersection.","Scientists confirm the wind was, in fact, a bit much.","Cheese roll recognised as infrastructure in Southland.","Minister opens door. Photographer asks for it again, but slower."]]
];

// Headlines that suit what you're doing right now. About half of the news comes from here when any apply.
// Keep them invented: a situation can be familiar, but never use a real name, number or project
const inHouse=s=>["first","gov"].includes(phase());
const TOPICAL=[
 [s=>phase()==="first",["New government cancels last government's bridge. Invoice for bridge arrives.","Government ticks off 46 of 49 promises. Other three asked to wait in the car.","New government scraps big trains, orders nearly as big trains, for later.","Florists freed from 1983 rule on lamp brightness. Florists had not heard of rule.","Ban on offering customers a biscuit lifted. Customers stunned, holding biscuit."]],
 [s=>phase()==="first"&&s.partner&&s.partner!=="alone",["Partners agree to disagree, then disagree on what was agreed.","Deputy leaders to swap at half-time. Oranges provided."]],
 [s=>phase()==="care",["Coalition deals agreed in three separate rooms. Search begins for one big room.","Coalition partner free to meet all week. Government free the week after.","Caretaker government takes great care not to do anything.","Reporters outside talks describe a door opening, then closing.","Every party in talks says every other party is being reasonable. Alarm spreads."]],
 [s=>phase()==="gov",["Pothole hotline closes early, having met its target of closing.","Plan to publish plans no longer planned.","Government runs out of term to ask voters about longer terms.","Minister summons head of cheese. Talks constructive. Cheese still expensive.","Government's arms wide open to a third hardware chain. Arms getting tired.","New visitor slogan, “While Stocks Last”, tests poorly with stock.","Official car breaks down again. Spare car sent to wait with it."]],
 [s=>inHouse()&&s.cab.length>0,["Minister rides mower into lobby. Believed permission had been given.","Minister's advice on late trains: own a horse.","Four ministries become one. Sign now wider than building."]],
 [s=>inHouse()&&s.guest&&s.guest.at!=="ask",["Coalition partner's minister brings own chair to cabinet. Chair brings cushion.","Extra place set at cabinet table. Biscuits recounted.","Spare chair at cabinet “not spare”, says person in it."]],
 [s=>inHouse()&&s.apv<42,["Leader has full support of caucus, says leader, counting again.","Leadership vote held in secret. Result so secret that everybody knows it.","Leader calls surprise vote on leader. Leader wins, looks surprised."]],
 [s=>inHouse()&&s.tu>0,["Bill passes so quickly that its paperwork arrives second.","Law passed overnight. Members keen to find out what it does."]],
 [s=>inHouse()&&s.own[2]>9,["Select committee receives 31,000 submissions and one free afternoon."]],
 [s=>inHouse()&&oppOn(),["Speaker rules that answers are optional. Asked why, Speaker moves on.","Speaker bans badges in the House. Commemorative badge planned.","Member sent out for asking why members get sent out."]],
 [s=>s.scandal,["No inquiry into leak, but leader would love a word with whoever it was.","Leaked memo on stopping leaks praised for its clear layout."]],
 [s=>oppOn(),["The Other Lot launch secret policy early, as everyone has read it.","The Other Lot find $600 million down back of spreadsheet, call it a typo.","The Other Lot's fiscal plan replaced by error page. Error page is costed.","The Other Lot to explain the details after the election, for suspense.","Colleague gives rival leader eight out of ten. Search on for the two.","Government finds hole in rival plan. Rivals find hole in the hole."]],
 [s=>phase()==="camp",["Leader praises local team, names wrong team, then wrong sport.","Candidate calls hecklers “poorly briefed pixies”. Pixies request briefing.","Parties try being funny online. Young voters ask them to stop.","Small parties' debate so polite that viewers check the sound.","Latest leaders' debate praised for its recycling."]],
 [s=>phase()==="poll",["Booth reports that nobody voted. Queue disagrees.","Election coverage crosses live to iceberg. Iceberg too close to call.","Votes counted in a weekend. Checking the counting to take a fortnight."]],
 [s=>s.own[8]>0,["Harbour crossing decision moved to next year, where there's more room.","Price of harbour crossing kept secret, so as not to spoil it."]],
 [s=>s.seats>120,["Party wins more seats than it won. Explainer runs to nine pages.","Parliament runs out of chairs. Newest members bring own stools."]]
];

// This week's headlines, from headlines.json. long: the most letters in one. max: the most that run at once. days: how long one lasts if nobody takes it out
const PRESS={file:"headlines.json",long:82,max:12,days:35};

// The Opposition. Points are poll points out of 100
const RIVAL="The Other Lot";
const OPP={start:35,rest:24,pull:.35, // where they settle: rest, plus pull for each point your approval is under 55
  poppyAt:75,poppy:1.6, // tall poppy syndrome: extra for each point you are over 75
  perTerm:1,perMinute:.1,maxPush:14,speed:.005, // they get stronger each term and the longer one runs
  comeback:.35, // launches hit harder the further behind they are
  launch:[8,18],every:[260,420], // policy launches: points gained, seconds between
  askRight:-6,askWrong:3,skip:2,late:{a:-5,o:4}};
const LAUNCHES=["promise two of everything","unveil a policy with a very good jingle","announce free parking, everywhere, somehow","pledge to fix the weather by winter","launch a plan to have a plan","visit a sheep, and the sheep likes them","propose a public holiday for each public holiday","release a costed budget, in crayon","offer every household a small ferry","promise fewer promises"];
const pollX=lead=>lead>=60?1.1:lead>=20?1:Math.max(.5,.75+lead*.0125); // election result by poll lead
// Question time: k is the reply that works. a = answer, d = dodge, j = joke
const REPLIES={a:"Answer it straight",d:"Dodge it",j:"Make a joke"};
const QUESTIONS=[
 {q:"How many papers were processed last week?",k:"a",r:"You read out the number. It is a very large number."},
 {q:"When will the new boat ramp open?",k:"a",r:"“Saturday.” The House is unsure how to respond to a date."},
 {q:"Who approved the new letterhead?",k:"a",r:"“I did.” Somewhere, a chair creaks."},
 {q:"How much did the lanyards cost?",k:"a",r:"“$3.20 each.” A front bench quietly puts away its follow-up."},
 {q:"Has the pothole on Main Street been filled?",k:"a",r:"“Yes, on Tuesday.” You table a photo of the pothole."},
 {q:"What time does the public counter close?",k:"a",r:"“Half past four.” It is the most useful thing said all day."},
 {q:"Did the Minister read the report?",k:"a",r:"“Yes, twice.” There is a gasp from the gallery."},
 {q:"How many people work on level 4?",k:"a",r:"You give the figure, then wave at them. They wave back."},
 {q:"Will the Minister rule out ever changing anything?",k:"d",r:"“I don't deal in hypotheticals.” A classic, well delivered."},
 {q:"Which of your colleagues is the least capable?",k:"d",r:"“I'm proud of the whole team.” The whole team breathes out."},
 {q:"Will you resign if it rains on Saturday?",k:"d",r:"“The weather is a matter for forecasters.” Safe ground."},
 {q:"Do you stand by every statement you have ever made?",k:"d",r:"“In the context in which they were made.” Textbook."},
 {q:"Can you guarantee nothing will go wrong?",k:"d",r:"“We're focused on getting on with the job.” Nobody can object to that."},
 {q:"Is it true you called the plan “a bit average”?",k:"d",r:"“I don't comment on private conversations.” The plan remains a bit average."},
 {q:"If you had to scrap one region, which would it be?",k:"d",r:"“They're all my favourite.” Sixteen mayors put down their phones."},
 {q:"Will you promise no new papers, ever, on your life?",k:"d",r:"“We'll announce our papers policy in due course.” There's a paper for that."},
 {q:"Has the Prime Minister considered being replaced by a sheep?",k:"j",r:"“I'd lose the preferred sheep poll.” Even the Speaker smiles."},
 {q:"Why is the Minister's tie so loud?",k:"j",r:"“It has asked to be heard under standing orders.” Laughter, on both sides."},
 {q:"Is the building really shaped like that on purpose?",k:"j",r:"“We asked for a hive of activity.” Groans, then applause."},
 {q:"Who ate the last lamington?",k:"j",r:"“That's before the Privileges Committee.” There is coconut on your sleeve."},
 {q:"Can the Prime Minister name a single good Wellington summer?",k:"j",r:"“Yes. It was a Thursday.” The capital nods in recognition."},
 {q:"Does the Minister know what day it is?",k:"j",r:"“Recycling day. I'd check your benches.” Uproar."},
 {q:"Is the Prime Minister secretly three kererū in a coat?",k:"j",r:"“Coo.” The clip is everywhere by dinner."},
 {q:"How many meetings did the Minister hold last week?",k:"a",r:"“Eleven. Two were about meetings.” Honesty stuns the chamber."},
 {q:"What does the new sign say?",k:"a",r:"“It says ‘Way out’.” Members make a note of it."},
 {q:"How long is the walking track?",k:"a",r:"“Four kilometres. Five if you're lost.” The answer is adopted by the region."},
 {q:"Which floor is the lost property office on?",k:"a",r:"“Level 2.” Three members leave at once."},
 {q:"When was the photocopier last serviced?",k:"a",r:"“March.” The photocopier is given a moment of applause."},
 {q:"Which of your promises do you regret most?",k:"d",r:"“I'm focused on the ones ahead.” So are the ones ahead."},
 {q:"If the answer were yes, would you tell us?",k:"d",r:"“I refer the member to my earlier answer.” There was no earlier answer."},
 {q:"Will you name the colleague who microwaved the fish?",k:"d",r:"“That's an operational matter.” Everyone looks at the same person."},
 {q:"Are you certain you will win the next election?",k:"d",r:"“That's a matter for voters.” Voters are reported to be pleased."},
 {q:"Would you swap jobs with the member opposite?",k:"d",r:"“I have full confidence in where we're both sitting.” Smooth."},
 {q:"Who is your least favourite mayor?",k:"d",r:"“I look forward to working with all of them.” Relief is felt from cape to bluff."},
 {q:"Can the Prime Minister moo?",k:"j",r:"“I'd want to see the herd's response first.” The rural benches are delighted."},
 {q:"Is the building powered by hot air?",k:"j",r:"“Only on sitting days.” Even the vents seem pleased."},
 {q:"Has the Prime Minister lost the remote again?",k:"j",r:"“It's under review. Or the cushion.” The nation checks its own couch."},
 {q:"Does the Minister always wear odd socks?",k:"j",r:"“They're a coalition.” Order is not restored for some time."},
 {q:"Why did the Minister cross the road?",k:"j",r:"“To announce the other side.” The Speaker needs a minute."},
 {q:"Would the Minister like a biscuit?",k:"j",r:"“Is it a leading question or a gingernut?” The biscuit is tabled."},
 {q:"Did the Prime Minister read Paper 1 before signing it?",k:"d",r:"“I read all papers in the usual way.” Nobody asks what the usual way is.",clue:true} // only asked as a clue. See CLUES
];
// Scandals grow a step each time you ride one out
// The debate, once a term: f = figures, v = vision, c = charm
const DEBATE_REPLIES={f:"Give the figures",v:"Share a vision",c:"Be charming"};
const DEBATE=[
 {q:"“They've hired nobody and processed nothing!”",k:"f",r:"You read out the totals. It takes a while. Nobody asks for more."},
 {q:"“This government has spent a billion on lanyards!”",k:"f",r:"“$3.20 each.” The fact checkers get an early night."},
 {q:"“Waiting times have doubled, or tripled, or something!”",k:"f",r:"You have a chart. It's a good chart. The camera lingers on it."},
 {q:"“Name one thing you have built!”",k:"f",r:"You name nine, with dates. The moderator thanks you to stop."},
 {q:"“Where will this country even be in thirty years?”",k:"v",r:"“Roughly here, but with better bus stops.” Hope fills the hall."},
 {q:"“They have no plan for our grandchildren!”",k:"v",r:"“They'll inherit a tidy filing system.” A grandparent wipes away a tear."},
 {q:"“What does this government actually stand for?”",k:"v",r:"“A country where every paper is the last paper.” The hall stands for that too."},
 {q:"“Nobody over there dares to dream!”",k:"v",r:"You describe a rail timetable so beautiful that people cheer."},
 {q:"“My opponent has never even smiled!”",k:"c",r:"You smile. It polls extremely well."},
 {q:"“Nobody would want to sit next to you on a bus!”",k:"c",r:"“I'd save you the window seat.” The hall says aww."},
 {q:"“Your jacket is from last century!”",k:"c",r:"“So are my manners.” Applause, and one offer to buy the jacket."},
 {q:"“You can't even make a decent cup of tea!”",k:"c",r:"“Come round and judge it.” The moderator asks if that includes them."}
];
// The rival remembers these and brings them up at a policy launch
const GRUDGES={promise:"remind everyone about the promise you broke",blown:"replay your worst scandal, with music",skip:"film your empty chair at question time",sacked:"have lunch with the minister you stood down",grumpy:"hold a rally in a region you upset"};
const SCANDALS=[
 {n:"Lanyard-gate",s:["A blog says the gold lanyards were not in the budget.","The gold lanyards have their own hashtag.","Someone has made a gold lanyard costume.","The gold lanyards are leading the evening news."]},
 {n:"The missing minutes",s:["A meeting has no minutes. It did have a cheese board.","The cheese board has minutes.","The cheese supplier is giving interviews.","A documentary about the cheese is in production."]},
 {n:"The helicopter lunch",s:["You were seen landing near a pie shop.","The pie shop has put up a plaque.","The pie is now named after you.","Pie sales are being quoted in the House."]},
 {n:"The wrong inbox",s:["You replied all.","The reply has been set to music.","The song has entered the charts.","The song has been certified gold."]},
 {n:"The consultant's cousin",s:["A contract went to a consultant's cousin.","The cousin has a cousin.","Someone has drawn a chart of the cousins.","The cousins have hired a hall."]},
 {n:"The spare office",s:["Reporters found an office with nobody in it.","The empty office has a higher budget than the full one.","The empty office has been promoted.","The empty office is polling ahead of two ministers."]}
];
// What each minister might say on breakfast radio
const LATE=["Prime Minister answers all three questions with “I'll have to come back to you on that”","Prime Minister arrives at question time holding someone else's lunch order","Officials found outside the House, still waving the briefing notes","Prime Minister reads out the parking receipt, asks for it to be tabled"];
// A partner sometimes wants a minister of their own at the table. d: what they look after. fx works as it does for reforms, and does says it in words.
// oops: the silly thing, after "They ". h: the headline for it. bye: the headline when they go
const GUEST={odds:.5,good:.25,first:[120,420],again:[180,480],back:-5,go:-2,out:-3}; // how often they ask, how often one behaves all term, seconds until something silly, and the approval it costs
const GUESTS={
 farm:[
  {id:"gates",n:"Minister for Gates",d:"every gate, and whether it was open or closed when we found it",fx:{urgCd:-1800},does:"Urgency is ready 30 minutes sooner",oops:"left every gate open. There are sheep in the lobby, and they've been given lanyards",h:"Sheep in Beehive lobby. Minister for Gates says gate was like that",bye:"Minister for Gates let go, leaves gate open on way out"},
  {id:"mud",n:"Minister for Mud",d:"the nation's mud, its quality and its whereabouts",fx:{lo:1.1},does:"Levels 1 to 5 process 10% more",oops:"drove a tractor up the steps of Parliament. It can't find reverse",h:"Tractor driven up Parliament's steps. Police ask it to back down",bye:"Minister for Mud let go. Steps to be hosed down"},
  {id:"dogs",n:"Minister for Working Dogs",d:"dogs with jobs, and jobs for the other dogs",fx:{click:1.25},does:"Stamping by hand counts 25% more",oops:"let a sheepdog count the votes. It has rounded up 14 members and won't give them back",h:"Sheepdog rounds up 14 members, holds them in corner of chamber",bye:"Minister for Working Dogs told to stay, then told to go"}],
 compost:[
  {id:"leftovers",n:"Minister for Leftovers",d:"anything with cling film on it",fx:{cost:.95},does:"Hiring costs 5% less",oops:"composted the only copy of the Budget, and say it's doing very well",h:"Only copy of Budget composted. Treasury expects strong growth",bye:"Minister for Leftovers let go, labelled, and put at back of fridge"},
  {id:"worms",n:"Minister for Worms",d:"40,000 hard-working staff, nearly all of them worms",fx:{decay:.85},does:"Approval slips 15% more slowly",oops:"gave the worms a conscience vote. The count is taking some time",h:"Worms given conscience vote. Worms split",bye:"Minister for Worms let go. Worms stay on in senior roles"},
  {id:"buckets",n:"Minister for Buckets",d:"saving the shower water, and telling people about it",fx:{base:3},does:"Approval settles 3 points higher",oops:"cut every shower in the Beehive to a trickle. Cabinet now meets with the windows open",h:"Beehive showers cut to a trickle. Ministers asked to sit further apart",bye:"Minister for Buckets let go. Dripping sound continues"}],
 handshake:[
  {id:"firm",n:"Minister for Firm Handshakes",d:"the first four seconds of every meeting",fx:{all:1.05},does:"Everything processes 5% more",oops:"shook on four deals at once, for the same boat ramp",h:"Boat ramp promised to four mayors. All four have shaken on it",bye:"Minister for Firm Handshakes let go, eventually"},
  {id:"scones",n:"Minister for Morning Tea",d:"scones, and who got one",fx:{ann:2},does:"Announcements lift approval by 2 more points",oops:"spent $11,000 on a scone. In fairness, it came with jam",h:"Scone costs nation $11,000. Minister for Morning Tea points to jam",bye:"Minister for Morning Tea let go. Scone kept as evidence"},
  {id:"both",n:"Minister for Both Sides",d:"agreeing with you, and also with them",fx:{urgA:-4},does:"Urgency costs 4 less approval",oops:"voted for a bill and against it, then asked for a recount",h:"Minister for Both Sides votes both ways, loses",bye:"Minister for Both Sides is going, and also staying, says minister"}],
 tunnel:[
  {id:"holes",n:"Minister for Holes",d:"holes, and whatever is at the bottom of them",fx:{hi:1.1},does:"Level 6 and up process 10% more",oops:"started a tunnel in the wrong place. It has come up in the library",h:"New tunnel comes up in library. Librarian asks it to keep noise down",bye:"Minister for Holes let go, leaves large gap"},
  {id:"shortcuts",n:"Minister for Shortcuts",d:"getting there first, by going underneath",fx:{urgLen:60},does:"Urgency lasts a minute longer",oops:"took a shortcut on Monday and haven't come out. The search party took it too",h:"Minister for Shortcuts missing in shortcut. Search party also took shortcut",bye:"Minister for Shortcuts let go, was already in car park"},
  {id:"daylight",n:"Minister for Daylight",d:"daylight, and keeping it out",fx:{cost:.95},does:"Hiring costs 5% less",oops:"had the Beehive's windows bricked up, to help people focus",h:"Beehive windows bricked up. Minister for Daylight can't see the problem",bye:"Minister for Daylight let go, last seen blinking"}]
};
const GAFFES={stat:"called email “a passing fad”",auto:"got stuck in a revolving door, live",freeze:"announced a hiring freeze and three vacancies",news:"described the bad news as “pre-good”",pop:"kissed a baby that turned out to be a pumpkin",bird:"named a favourite bird, and it was a seagull",whip:"read out the wrong list of names",house:"moved that breakfast be adjourned",over:"fell asleep during a question about overtime",base:"gave the exact location of the secret basement",deleg:"asked the host to answer for them",chief:"offered the host a job",diary:"turned up on the wrong day, to the wrong station"};

// The constitution. Clauses are for good; fx works as it does for reforms, the rest are looked up with law(id)
const CLAUSE_STEP=40; // each clause written makes the next one cost this many more seats
const FINISHED=5; // clauses needed to finish it
const CLAUSE_SEATS=80; // two thirds of the House, for every clause up to the one that finishes it
// Halfway to the first clause, the House lets you put one of three on trial. t is the draft, which is weaker than the clause: q is the joke, d what it does, f what the whole clause does, h the headline
const TRIAL_SEATS=40;
// The confidence of the House. Lose all of it and the government falls. from: first term it can be lost in. need: what a convention asks for.
// after: what you have left after a fall. hit: share of your seats a fall costs. half: share of the usual gain you still win. spare: terms before you can fall again
const CONF={max:3,from:4,need:3,after:1,hit:.35,half:.5,spare:2};
// What voters remember about this term. Each mark is worth `each` of the next election's seats, up or down. vow: marks a broken promise costs
const MARK={each:.15,lo:.25,hi:2,vow:1};
const MEMOS={blown:"The scandal that blew up",passed:"The bill you passed",pulled:"The bill you pulled",failed:"The bill that failed",gave:"The favour you agreed to",bluff:"The bluff you called",walked:"The bluff that wasn't one"}; // what can leave a mark, or cost you confidence, as well as any story. Saves refer to these by id
const CLAUSES=[
 {id:"pencil",n:"Papers may be signed in pencil",d:"All floors process twice as much.",fx:{all:2},
  t:{q:"It can be rubbed out if anyone minds.",d:"Floors 50% faster",f:"twice as fast",fx:{all:1.5},h:"Papers now signed in pencil. Government reserves right to rub it out"}},
 {id:"team",n:"The transition team never goes home",d:"Head starts are doubled, and never smaller than a 10 seat one."},
 {id:"kettle",n:"Every floor is entitled to a kettle",d:"Hiring costs 15% less.",fx:{cost:.85}},
 {id:"bolt",n:"Seats shall be bolted down",d:"Each of your first 120 seats adds 7%, not 5%."},
 {id:"car",n:"There shall be a second ministerial car",d:"One extra cabinet seat, open from the start."},
 {id:"bird",n:"Kererū are citizens",d:"Kererū visit twice as often and their fever lasts 15 seconds longer.",fx:{bird:.5,fever:15},
  t:{q:"Passport photos must be side on.",d:"75% more kererū",f:"twice as many, with a longer fever",fx:{bird:1/1.75},h:"Kererū made citizens, on trial. Several ask where to vote"}},
 {id:"stamp",n:"The stamp has standing",d:"Stamping by hand counts five times over.",fx:{click:5}},
 {id:"round",n:"Approval shall be rounded up",d:"Approval settles 12 points higher and slips more slowly.",fx:{base:12,decay:.7},
  t:{q:"To the nearest 50.",d:"Approval settles 8 higher",f:"12 higher, and it slips more slowly",fx:{base:8},h:"Approval to be rounded up. Pollsters rounded up too"}},
 {id:"mind",n:"Urgency is a state of mind",d:"Urgency lasts 3 minutes longer and is ready 90 minutes sooner.",fx:{urgLen:180,urgCd:-5400}},
 {id:"calm",n:"No surprises",d:"Scandals can never grow past their first step."},
 {id:"wit",n:"Wit is admissible",d:"Good replies at question time hurt your rivals twice as much."},
 {id:"view",n:"A basement counts as a view",d:"Basement floors process three times as much.",fx:{bm:3}},
 {id:"nap",n:"The right to put your feet up",d:"Work carries on at full speed for 16 more hours while you're away.",fx:{away:.5,cap:16}}
];
const DRAFTS=["pencil","round","bird"].map(id=>CLAUSES.find(c=>c.id===id)); // the ones that can go on trial: speed, approval and luck, like the Budgets
// Challenge terms: a restriction for one term. Each one completed adds 10% for good
const CHALLENGES=[
 {id:"lean",n:"No consultants",d:"Level 6 stays empty all term."},
 {id:"hands",n:"Hands off",d:"You can't stamp papers yourself."},
 {id:"grump",n:"Deeply unpopular",d:"Approval can't go above 40%."},
 {id:"rise",n:"Pay rise",d:"Hiring costs twice as much.",fx:{cost:2}},
 {id:"chairs",n:"Empty chairs",d:"Your ministers do nothing."},
 {id:"quo",n:"Status quo",d:"You can't pass any reforms."}
];
// Headlines for the legacy page, best match first
const LEGACY=[
 [s=>s.p1===P1.invite,s=>`Constitution finished after ${s.terms} terms. Pencil included.`],
 [s=>s.done&&s.p1!==P1.invite,s=>`Constitution signed ${s.terms} ${s.terms===1?"term":"terms"} ago, by accident`],
 [s=>s.chDone.length>=6,()=>pmOr("Prime Minister")+" completes every challenge, asks for harder ones"],
 [s=>s.works.every(n=>n>=3),()=>"All 48 regional projects built. Ribbon supplier retires"],
 [s=>s.works.reduce((a,b)=>a+b,0)>=10,s=>`${s.works.reduce((a,b)=>a+b,0)} regional projects opened, including one very large fruit or similar`],
 [s=>s.birds>=50,s=>`${fmt(s.birds)} kererū caught. Kererū describe relationship as “fine”`],
 [s=>s.weathered>=3,s=>`Government survives ${s.weathered} scandals, one of them about cheese`],
 [s=>s.slides>=3,s=>`${s.slides} landslides recorded. Engineers relaxed about it`],
 [s=>s.upsets>=1,()=>"Wins from behind, blames the polls anyway"],
 [s=>s.aces>=5,s=>`Perfect at question time ${s.aces} times. Hansard runs out of commas`],
 [s=>s.kept>=5,s=>`${s.kept} election promises kept. Voters unsure what to do now`],
 [s=>s.own[13]>0||s.best>=13,()=>"Ministry of Everything opens in basement, asks what is left"],
 [s=>s.clicks>=5000,s=>`Leader stamped ${fmt(s.clicks)} papers by hand. Wrist honoured`],
 [s=>s.briefs>=50,s=>`${fmt(s.briefs)} briefings answered, most of them on purpose`],
 [s=>s.own[5]>=50,()=>"Consultants leave building with good memories and the chairs"],
 [s=>s.seats>=61,()=>"Outright majority leaves nobody else to blame"],
 [s=>s.apv>=70,()=>"Voters call government “not bad”. Tears in the Cabinet room"],
 [s=>s.apv<40,()=>"History will be kinder, says government, checking watch"],
 [()=>true,()=>"Wind continues"],
 [()=>true,()=>"Harbour crossing still being considered"],
 [()=>true,()=>"Papers processed. Reasons for papers under review"],
 [()=>true,()=>"Building remains hive shaped"]
];

/* ============ breaking news and quotes ============ */
// Incidents that happen by themselves. a = approval, f = seconds of production, o = rival points
const BREAKING=[
 {t:"Sheep enters lobby, joins queue, is served before others",e:{a:2}},
 {t:"Lift stops between levels 6 and 7. Occupants form a working group",e:{f:-20}},
 {t:"Fire alarm turns out to be toast. Toast turns out to be excellent",e:{a:2}},
 {t:"Minister waves at crowd. Crowd was waiting for a bus",e:{a:-1}},
 {t:"Lost paper found behind radiator, dated 1987. It is still valid",e:{f:60}},
 {t:"Wind steals speech. Critics say it read better outside",e:{a:1}},
 {t:"Seagull takes minister's chips live on air. Seagull up in the polls",e:{a:-1,o:-1}},
 {t:"Nation's kettle boils at half-time. Lights dim, nobody minds",e:{f:-15,a:1}},
 {t:"Printer apologises. Staff unsure how to respond",e:{f:45}},
 {t:"Escaped goat found chairing meeting. Meeting finishes early",e:{f:70}},
 {t:"Giant cheque too big for door. Ceremony moved to car park",e:{a:2,f:-20}},
 {t:"Rivals launch new logo. It is a circle, but bolder",e:{o:2}},
 {t:"Rivals' campaign bus gets lost, visits wrong island",e:{o:-3}},
 {t:"Microphone left on. Minister heard complimenting everyone",e:{a:4}},
 {t:"Microphone left on. Minister heard ranking the biscuits",e:{a:-2}},
 {t:"Intern sends draft policy to entire country. Entire country suggests edits",e:{a:-2,f:60}},
 {t:"Duck family crosses motorway. Productivity pauses, morale soars",e:{a:3,f:-20}},
 {t:"Man returns library book after 41 years, asks about extension",e:{a:1}},
 {t:"Stapler shortage enters third day. Paper clips called up",e:{f:-30}},
 {t:"Emergency lamington drop reaches level 9",e:{a:2,f:30}},
 {t:"Minister cuts ribbon, also tie",e:{a:1}},
 {t:"Tractor parked in Prime Minister's spot. Tractor has a permit",e:{a:-1}},
 {t:"Swimming pool opens. Nobody told the water",e:{a:-2}},
 {t:"Weather presenter says “fine”. Umbrella sales collapse",e:{f:25}},
 {t:"Security guard asks cabinet for ID. Cabinet fails to agree on one",e:{a:-1}},
 {t:"Jigsaw donated to nation is missing one piece. Inquiry begins",e:{f:-25}},
 {t:"Missing jigsaw piece found in minister's cardigan",e:{a:-1,f:30}},
 {t:"Penguin seen near ferry terminal, better informed than the timetable",e:{a:2}},
 {t:"Karaoke night raises record sum on condition it stops",e:{f:80}},
 {t:"School kids tour building, find three rooms nobody knew about",e:{a:2,f:40}}
];
// Breaking news set off by something you did. {R} is a region, {N} a number
// Seconds between things: briefings, a random bit more, question times. bell: how long you have to get to the House
const GAP={bell:45,brief:110,more:70,ask:330,news:300};
// Announcements. One becomes ready every 3 minutes and up to `max` wait. You see what it's about and where you'd say it, never what it will do.
// Seconds: every, plan, planMax, sulk, turn, quick (how much sooner the next one comes after an email). Points: swipe, rival, sorry. One can't take approval below
// floor, lift it by more than most or drop it by more than worst
const ANN={max:3,every:180,plan:180,planX:1.5,planMax:540,swipe:12,rival:8,sorry:5,sulk:180,turn:60,quick:90,floor:20,most:30,worst:20};
// What kind of thing it is. The Other Leader's lines are answered by one of these, so the ids are used in src/tales.js
const TOPICS=[{id:"good",n:"Good news",a:1},{id:"plan",n:"A new strategy",a:.4},{id:"swipe",n:"A swipe at The Other Lot",a:.3}];
// Where you say it. good: how often it goes well. lift: how much that counts for. The place is the only hint players get, so it has to be a fair one
const PLACES=[
 {id:"press",n:"At the post-cabinet press conference. Everybody has been told.",good:.85,lift:1},
 {id:"radio",n:"On talkback radio. Nobody has been told.",good:.65,lift:1.8},
 {id:"email",n:"By email, at 4.55pm on a Friday.",good:.8,lift:.5}
];
// The announcements. S.cards and S.said keep the ids, so don't change those. at: a place. k: a kind. up: the headline when it goes well.
// down: when it doesn't. Nobody notices, or callers don't like it, or a reporter reads it. back: for radio, when you take it back a minute later
const SAYS=[
 {id:"tunnel",at:"press",k:"good",n:"A new harbour tunnel",up:"Harbour tunnel announced. Harbour surprised",down:"Harbour tunnel announced again. Harbour didn't look up"},
 {id:"hospital",at:"press",k:"good",n:"A new hospital",up:"New hospital announced. Same hospital as last time, new sign",down:"Hospital announced for the third time. It has fewer beds each time"},
 {id:"ferries",at:"press",k:"good",n:"Two new ferries",up:"Two new ferries ordered. Somebody has measured the wharf",down:"New ferries announced. Reporters ask about the last new ferries"},
 {id:"butter",at:"press",k:"good",n:"Cheaper butter",up:"Minister has words with the butter people. Butter comes down",down:"Minister has words with the butter people. Butter unmoved"},
 {id:"lunch",at:"press",k:"good",n:"A better school lunch",up:"School lunch arrives hot, and on time. Principal sits down",down:"New school lunch announced. Pupils ask what it is"},
 {id:"quarter",at:"press",k:"plan",n:"An action plan for the quarter",up:"Action plan has 38 actions. Six of them are verbs",down:"Action plan launched. First action is to write the next one"},
 {id:"lane",at:"press",k:"good",n:"A new bus lane",up:"New bus lane opened by ute",down:"New bus lane announced. Bus running late"},
 {id:"ten",at:"press",k:"plan",n:"A ten-year strategy",up:"Ten-year strategy to be ready in eleven years",down:"Strategy has four pillars. Roof to follow"},
 {id:"thirty",at:"press",k:"plan",n:"A 30-year infrastructure plan",up:"Thirty-year plan announced. Pipes to be told",down:"Thirty-year plan launched. It's good until the election"},
 {id:"tape",at:"press",k:"plan",n:"A ministry to cut red tape",up:"Ministry to cut red tape opens. Ribbon was red",down:"Ministry to cut red tape held up by a form"},
 {id:"hole",at:"press",k:"swipe",n:"A hole in The Other Lot's sums",up:"Minister finds hole in rival sums. Economists peer in",down:"Minister finds hole in rival sums. Economists can't find the hole"},
 {id:"count",at:"press",k:"swipe",n:"The Other Lot's maths",up:"Minister brings prop to debate. Prop wins",down:"The Other Lot can't count, says Minister, holding up four fingers for five"},
 {id:"mess",at:"press",k:"swipe",n:"The mess we inherited",up:"Prime Minister blames the last lot. Nation nods",down:"Prime Minister blames the last lot. That was us, says staffer"},
 {id:"graph",at:"press",k:"swipe",n:"A graph about The Other Lot",up:"Minister brings graph. The Other Lot are the line going down",down:"Minister brings graph. Graph was upside down"},
 {id:"vote",at:"radio",k:"good",n:"A referendum on how we vote",up:"Callers love the referendum. Caucus finds out from the callers",down:"Referendum floated on talkback. It sinks",back:"Referendum was “thinking out loud”, says Prime Minister"},
 {id:"tax",at:"radio",k:"good",n:"No new tax, ever",up:"Prime Minister rules out new tax. Callers ask for that in writing",down:"New tax ruled out. Minister had just finished writing it",back:"New tax ruled out, then in, then “on the table”"},
 {id:"fish",at:"radio",k:"good",n:"The world's biggest fish sanctuary",up:"Giant fish sanctuary announced. Fish delighted",down:"Fish sanctuary announced. The people who fish there weren't told",back:"Fish sanctuary put on ice. Fish have questions"},
 {id:"flag",at:"radio",k:"good",n:"A new flag",up:"New flag idea a hit. One caller has drawn a kiwi with lasers",down:"New flag floated. Callers are fond of the old one",back:"New flag dropped after $26 million. Old flag gracious in victory"},
 {id:"screens",at:"radio",k:"good",n:"Nobody under 16 online",up:"Under-16s to go offline. Parents cheer, and ask them how",down:"Under-16s to go offline. Under-16s already around it",back:"Under-16s back online. They hadn't noticed leaving"},
 {id:"houses",at:"radio",k:"plan",n:"100,000 new houses",up:"100,000 houses promised on air. Builder drops hammer",down:"100,000 houses promised. First 47 look very nice",back:"100,000 houses was “more of a feeling”, says Minister"},
 {id:"rail",at:"radio",k:"plan",n:"Light rail to the airport",up:"Light rail promised by next term. Callers pack their bags",down:"Light rail announced. Caller has been at the stop since 2017",back:"Light rail scrapped. $228 million of drawings to be framed"},
 {id:"speed",at:"radio",k:"plan",n:"New speed limits, again",up:"Speed limits to change back. Sign writer buys boat",down:"Speed limits to change again. Callers stuck behind the sign truck",back:"Speed limits to go back to what they went back from"},
 {id:"mic",at:"radio",k:"swipe",n:"What you really think of The Other Leader",up:"Microphone was on. Transcript raises $100,000 for charity",down:"Microphone was on. Prime Minister's mum rings in",back:"Prime Minister sorry for remark. Station plays it again"},
 {id:"dare",at:"radio",k:"swipe",n:"A debate, any time, any place",up:"Other Leader dared to debate. Other Leader's phone on silent",down:"Other Leader dared to ring in. Other Leader is on line two",back:"Debate offer withdrawn. Prime Minister washing hair"},
 {id:"bill",at:"radio",k:"swipe",n:"What The Other Lot would cost you",up:"The Other Lot would cost $90 a week, says Prime Minister. Callers gasp",down:"Rival costings read out on air. Callers think they sound quite good",back:"Rival costings withdrawn. Decimal point has been spoken to"},
 {id:"travel",at:"email",k:"good",n:"The ministers' travel bill",up:"Travel bill out at 4.55pm. Reporters out at 4.50pm",down:"Reporter stays late. Reporter finds the helicopter"},
 {id:"oia",at:"email",k:"good",n:"An official information request",up:"Official information released. It says “the”",down:"Reporter holds blacked-out page up to the light. It works"},
 {id:"review",at:"email",k:"good",n:"A review of the last review",up:"Review of the last review to be reviewed",down:"Reporter reads the review. Reporter finds the invoice"},
 {id:"record",at:"email",k:"good",n:"A correction to the record",up:"Minister corrects the record. Nobody was playing it",down:"Minister corrects the record. Record was right the first time"},
 {id:"advice",at:"email",k:"plan",n:"Fewer consultants",up:"Consultants cut. Consultants brought in to help",down:"Advice on fewer consultants cost $2 million. It said “fewer”"},
 {id:"target",at:"email",k:"plan",n:"New targets, to replace the old targets",up:"Old targets thanked for their service",down:"Reporter finds old targets in the recycling, still missed"},
 {id:"frame",at:"email",k:"plan",n:"A strategy for the last strategy",up:"Framework to guide framework, says framework",down:"New strategy is the old strategy. Reporter kept a copy"},
 {id:"list",at:"email",k:"swipe",n:"A list of The Other Lot's mistakes",up:"List of rival mistakes sent out. It has a contents page",down:"Reporter reads list of rival mistakes. Number 14 was yours"},
 {id:"pie",at:"email",k:"swipe",n:"A question about their costings",up:"Rival costings found on back of a pie bag",down:"Minister emails out rival costings. Own costings attached"},
 {id:"promise",at:"email",k:"swipe",n:"A promise The Other Lot forgot",up:"The Other Lot forgot a promise. They'd rather not say which",down:"Reporter checks forgotten promise. You'd forgotten it as well"}
];
// Radio again: your partner heard it with everybody else, or The Other Lot did better out of it. {P}: your partner
const ON_AIR={
 sulk:["{P} heard the news on the radio, like everybody else","{P} pull over to listen","{P} ask which government that was","{P} ring in. They're caller number nine"],
 rival:["The Other Lot like the idea. They say it was theirs","The Other Lot ring the same show, and are very good on it","Other Leader asked for a comment. Listeners ask for another"]
};
const FLASH={
  shaky:["Government down to its last bit of confidence. It's in a drawer","House nearly out of confidence. More on order"],
  fell:["Government falls. It had been leaning for some time","House loses confidence. Search of House under way"],
  hung:["Hung Parliament. Everybody gives a victory speech","Nobody wins election. Everybody thanks their volunteers"],
  stall:["Partners drop a demand. Nobody admits it was theirs","Talks enter another day. Only the plain biscuits are left"],
  signed:["Coalition signed. Ownership of pen disputed","Coalition agreement signed. Appendix longer than agreement"],
  settled:["First 100 days end. Government asks for another 100","Honeymoon over. Sunburn to be reviewed"],
  called:["Election called. Nation reaches for the remote","Election called. Corflute shortage feared"],
  polls:["Polls open. Sausages already gone","Polling day. Orange pen on a string reported missing"],
  landslide:["Landslide confirmed. Geologists asked to stop ringing","Election night over by 7.04 pm. Snacks untouched"],
  behind:["Winner trails in polls, wins anyway. Pollsters lie down in dark room"],
  election:["Election result in. Returning officer returns","Voters return government, keep the receipt","Polling booth sausage named the real winner"],
  blown:["Scandal explodes. Confetti cannon also a scandal"],
  ended:["Government fronts up. Press gallery has nothing prepared"],
  sacked:["Minister stood down, asks to keep the lanyard"],
  aces:["Question time won three-nil. Rivals request a recount of the questions"],
  urgency:["House sits late. Pizza order now needs its own bill"],
  ribbon:["Ribbon cut in {R}. Ribbon industry reports strong quarter","{R} opens new facility. Mayor cries, blames the wind"],
  grumpy:["{R} is not angry, just disappointed. It is also angry"],
  bird:["Kererū seen leaving scene, wobbling"],
  table:["Coalition partner “fine with it”, says so for 40 minutes on breakfast radio"]
};
// Things overheard around the building. Shown like headlines
const QUOTES=[
 [s=>true,["Overheard in the lift: “I'm across it.” Nobody is across it.","Overheard on level 2: “Per my last email” has been said aloud.","Overheard in the café: “It's a flat white, not a commitment.”","Overheard on the stairs: “We'll circle back.” They are still circling.","Overheard at the lost property desk: “It's grey, and it's an umbrella.”","Overheard in the lobby: “Is this the queue, or are we just standing?”","Overheard on a ferry: “It'll be right.” It was adjacent to right.","Overheard at a barbecue: “I don't follow politics, but here's forty minutes on it.”","Overheard on hold: “Your call is important to us.” The music disagreed.","Note on the office fridge: “Whoever took my yoghurt, I have your extension number.”","Sign in the lift: “Out of order.” Lift works perfectly. Sign is under review.","Reply-all sent to 4,000 staff. 3,999 reply to all, asking people not to."]],
 [s=>true,["Survey finds 9 in 10 people did not finish the","Local dog elected to school board on a platform of walks.","Weather forecast: yes.","Bach owner locates correct key on fourteenth attempt.","Trolley with good wheels found at supermarket. Police are guarding it.","Town's only traffic light changes. Crowd gathers.","Man reads terms and conditions, asks to speak to the author.","Neighbourhood sausage sizzle runs out of bread, invents dinner.","Council approves shorter meetings after nine-hour debate.","Expert says it depends. Second expert says that depends.","Nation agrees to talk about it after the long weekend.","Pie voted best pie. Losing pies gracious.","Gumboots left on porch overnight. Something now lives there.","Scientists confirm the good scissors were in the other drawer."]],
 [s=>s.own[2]>9,["“I'll take that as a comment,” says select committee, of a sandwich.","Submission number 3,901 praised for being a drawing of a cat."]],
 [s=>s.own[4]>9,["Working group finds its own terms of reference, frames them.","Overheard on level 5: “Let's set up a group to look at the group.”"]],
 [s=>s.own[6]>4,["Level 7 orders a round table. It arrives square, pending consultation."]],
 [s=>s.own[10]>0,["Basement staff ask what year it is. Reply is being drafted.","Overheard in B1: “Is that daylight, or a memo?”"]],
 [s=>s.cab.includes("stat"),["“A pen is just a sword that has done the reading,” says Minister of Stationery."]],
 [s=>s.cab.includes("auto"),["“I walked towards it with confidence,” says Minister for Automatic Doors, from hospital waiting room."]],
 [s=>s.cab.includes("freeze"),["“The freeze is going well. We've hired six people to run it,” says minister."]],
 [s=>s.cab.includes("news"),["“There's no bad news, only news with potential,” says Minister of Good News."]],
 [s=>s.cab.includes("pop"),["“That one bit me,” says Minister for Kissing Babies. “I respect it.”"]],
 [s=>s.cab.includes("bird"),["“They know where I live,” says Minister for Birds, looking up."]],
 [s=>s.cab.includes("whip"),["“I've counted the votes twice and got two answers. Both are ours,” says Chief Whip."]],
 [s=>s.cab.includes("over"),["“I'll sleep when it's gazetted,” says Minister of Overtime."]],
 [s=>s.cab.includes("base"),["“It has great bones, and we've stopped asking whose,” says Minister for Basements."]],
 [s=>s.cab.includes("deleg"),["“I'll let someone else answer that,” says Minister of Delegation, to applause."]],
 [s=>s.cab.includes("diary"),["“You're booked in for a spontaneous moment at 2.15,” says Diary Secretary."]],
 [s=>oppOn(),["“We'd do it all differently, but keep the lanyards,” say The Other Lot.","The Other Lot unveil shadow cabinet. It is mostly shadows.","The Other Lot promise a chicken in every pot, pending advice from the chickens."]],
 [s=>s.pm,["“{PM} said hello to me once,” says local, for the ninth time today.","{PM} caught using the phrase “at the end of the day” at 9.15 am."]],
 [s=>s.kept>2,["Another promise kept. Voters check it for a catch."]],
 [s=>s.birds>9,["Kererū asks for government card. Request approved by accident."]],
 [s=>s.weathered>0,["Old scandal seen at airport, looking well."]]
];

// Term goals. Each needs text, progress so far, and a target; g is the stored goal {k,i,n}
const HEAD=8; // staff on level 1 per seat held
const GOAL_PAY=600; // seconds of production paid out per goal
const GOALS={
 vow:{t:()=>promise()?promise().d.replace(/\.$/,""):"",now:s=>{const p=promise();return !p?0:p.at?p.at(s):p.kept(s)&&(s.camp!==null||s.goals.every(g=>g.done||g.k==="vow"))?1:0}}, // one that can only be broken pays when the campaign starts, or when it's the last goal left
 bill:{t:()=>S.bill?.id?`Pass ${billOf().n.replace(/^The/,"the")}`:"Pass a bill",now:s=>s.bill?.at==="law"?1:0},
 open:{t:g=>`Open level ${LV(g.i)}, the ${DEPTS[g.i].n.toLowerCase()}`,now:(s,g)=>Math.min(1,s.own[g.i])},
 staff:{t:g=>`Have ${g.n} on level ${LV(g.i)}`,now:(s,g)=>s.own[g.i]},
 stamp:{t:g=>`Stamp ${g.n} papers by hand`,now:s=>s.tc},
 brief:{t:g=>`Answer ${g.n} briefings`,now:s=>s.tb},
 bird:{t:g=>`Catch ${g.n} kererū`,now:s=>s.tk},
 loved:{t:g=>`Reach ${g.n}% approval`,now:s=>Math.floor(s.apv)},
 talk:{t:g=>`Make ${g.n} announcements`,now:s=>s.ta}
};
const SIDE_GOALS=[{k:"brief",n:5},{k:"stamp",n:300},{k:"loved",n:80},{k:"bird",n:3},{k:"talk",n:3}];

/* ============ tour ============ */
// at = element to point at, done(state) = the player did it, so move on
const TOUCH=matchMedia("(hover:none)").matches;
// The prime minister's name. Typed by the player, so use esc() wherever it goes into HTML
const NAME_MAX=24;
const tidyName=v=>typeof v==="string"?[...v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069]/g,"").replace(/\s+/g," ").trim()].slice(0,NAME_MAX).join("").trim():"";
const pmOr=other=>S.pm||other;
const withComma=()=>S.pm?", "+S.pm:"";
const TAP=TOUCH?"Tap":"Click",tempsFor=()=>S.own[0]<3?costOf(0,1):0; // price of the next temp the tour asks for
// The tour teaches one loop: stamp, hire, get faster. One instruction a card. bar = [so far, needed, what]
const TOUR=[
 {t:"Kia ora, Prime Minister",p:"There's a paper on your desk. There will be others.",go:"Start",skip:"I know how to play"},
 {t:"Stamp 15 papers",tab:"home",at:()=>document.querySelector("#hiveSvg .bld"),p:()=>phone?"Tap the Beehive. No need to read them.":TAP+" the Beehive. Each "+TAP.toLowerCase()+" stamps one paper. No need to read them.",bar:()=>[S.own[0]?15:S.forms,15,"papers"],done:s=>s.forms>=15||s.own[0]>0},
 {t:"Hire your first worker",tab:"hire",at:()=>deptEls[0].b,p:()=>phone?"Tap Mailroom temp. They'll stamp for you, even while you're away.":TAP+" Mailroom temp to spend your 15 papers. They'll stamp papers for you, even while you're away.",done:s=>s.own[0]>0},
 {t:()=>tab==="ups"||S.ups.length?"Pass this reform":"Open the Reforms tab",at:()=>tab!=="ups"?$("t-ups"):$("ups").querySelector('[data-u="s0"]')||$("passAll"),enter(){if(!S.gift&&!S.ups.length){S.gift=true;earn(100)}},p:()=>tab!=="ups"?(S.gift&&!S.ups.length?"The mailroom has found you 100 papers. ":"")+"Spend papers here to get faster.":"Self-inking stamp makes every "+TAP.toLowerCase()+" worth twice as much.",done:s=>s.ups.includes("s0")},
 {t:()=>S.own[0]<3&&S.forms<tempsFor()?"Stamp for another worker":"Hire another worker",tab:()=>S.own[0]<3&&S.forms<tempsFor()?"home":"hire",at:()=>S.own[0]<3&&S.forms<tempsFor()?document.querySelector("#hiveSvg .bld"):deptEls[0].b,
  p:()=>S.own[0]<3&&S.forms<tempsFor()?"Each one costs a little more than the last. Your first worker is stamping too.":"You have enough papers. More workers means more papers every second.",
  bar:()=>S.own[0]<3&&S.forms<tempsFor()?[S.forms,tempsFor(),"papers"]:[S.own[0],3,"workers"],done:s=>s.own[0]>=3},
 {t:()=>"Over to you"+withComma(),tab:"hire",at:()=>$("nx").hidden?null:$("nx"),p:()=>phone&&guided()?"This is what you're working towards. New things are explained as they turn up.":"That's the whole game: stamp, hire, get faster, and win elections. "+(guided()?"This is what you're working towards. New things will be explained as they turn up.":"Your goals for the term are under Progress."),go:"Start governing"}
];
// One-off tips, each shown the first time it matters. over = no longer relevant. dup = the Next bar says it too, so phones leave it to that
const TIPS=[
 {id:"apv",t:"Voters have opinions",at:()=>phone?$("mhA"):document.querySelector(".approval"),when:()=>early()&&(S.own[1]>0||S.own[0]>=8),over:()=>!early(),p:"This is your approval. The higher it is, the faster everyone works. It slowly slips if you do nothing."},
 {id:"ann",t:"Lift your approval",go:"Later",at:()=>$("announce"),when:()=>early()&&S.tips.includes("apv")&&!S.ta&&!annStop(),over:()=>S.ta>0||!early(),p:()=>TAP+" Announce something, then choose what to say. A new one is ready every 3 minutes, and up to three can wait."},
 {id:"brief",t:"Your first briefing",go:"Later",at:()=>$("tray"),when:()=>early()&&S.brief!==null&&!S.briefs,over:()=>S.brief===null||!early(),p:()=>slim||lined?"Someone needs a decision. Open it, and the small print on each answer shows what you gain and lose. There's no wrong answer.":"Someone needs a decision. The small print on each button shows what you gain and lose. There's no wrong answer."},
 {id:"house",t:"This is how you win",at:()=>$("t-elect"),when:()=>early()&&shown("elect")&&seatGain()<1&&tab!=="elect",over:()=>tab==="elect"||!early(),p:()=>`Win elections to collect seats. Hold 61 of the 120 and you govern alone. At ${clauseNeeds()} you can start on the constitution. Your first election opens at about a million papers, so keep growing.`},
 {id:"goal",t:"Three things to aim for",at:()=>way("goals"),when:()=>early()&&shown("goals")&&tab!=="goals",over:()=>tab==="goals"||!early(),p:"Your goals are under Progress. Each one pays papers, and finishing all three wins you an extra seat."},
 {id:"bird",t:"A kererū!",when:()=>document.querySelector(".bird")?.getBoundingClientRect().top>0,over:()=>!document.querySelector(".bird"),p:"Catch it before it flies off. It carries either a sack of papers or a very productive mood."},
 {id:"next",t:"Hire faster",at:()=>$("bulk"),when:()=>S.own[0]>=10&&tab==="hire",over:()=>tab!=="hire"||bulk!==1,p:()=>"You can now hire 10 at a time, or as many as you can afford with Max."+(earned()?" “Hire all” spends your papers on the best hires across every floor.":"")},
 {id:"urg",t:"In a hurry?",at:()=>$("urgency"),when:()=>S.own[2]>=3&&S.urgCd<=0&&S.apv>=50,over:()=>S.urgCd>0,p:"Going into urgency triples everything for a short time, but it costs you approval, and it takes three hours to be ready again. Best used when you're popular."},
 {id:"elect",dup:true,t:"You could win a seat",at:()=>$("t-elect"),when:()=>seatGain()>0,over:()=>tab==="elect",p:"You can call an election whenever you like. Waiting for 2 or 3 seats makes the reset more worthwhile, and higher approval wins more."},
 {id:"opp",t:"You have a rival",at:()=>phone?$("mhA"):$("day"),when:()=>oppOn(),over:()=>!oppOn(),p:()=>`${RIVAL} rise in the polls when your approval drops, and the longer you govern. Their policy launches lift them for a few minutes, so watch when you call an election. The red marker shows where they are. A close race costs you seats, and falling behind costs more.`},
 {id:"ask",t:"Question time",go:"Later",at:()=>$("tray"),when:()=>S.brief==="ask",over:()=>S.brief!=="ask",p:"It starts at 2:00pm. Go in before then and your officials will have briefed you. Miss it and you walk in unprepared, which costs you. Plain questions want an answer, traps want a dodge, and silly ones want a joke. Do well and your rivals slip."},
 {id:"scan",t:"A scandal has started",at:()=>$("tray"),when:()=>S.brief==="scandal",over:()=>!S.scandal,p:"It drains approval until you deal with it. Fronting up ends it now. Riding it out might work, or it might grow."},
 {id:"tale",t:"Look who's back",at:()=>$("tray"),when:()=>S.brief==="tale"&&S.beat.b!=="start",over:()=>S.brief!=="tale",p:"You've met this one before. Some briefings remember what you did."},
 {id:"reg",t:"The regions would like a word",at:()=>way("reg"),when:()=>regOn()&&tab!=="reg",over:()=>tab==="reg"||!regOn(),p:"Under Government, there are now sixteen regions, each with a mood. Fund their projects for bonuses that last through elections and conventions, and send ministers to visit. Happy regions lift your approval."},
 {id:"trial",dup:true,t:"Halfway to a constitution",at:()=>$("t-elect"),when:()=>trialDue()&&tab!=="elect",over:()=>tab==="elect"||!trialDue(),p:()=>`You hold ${TRIAL_SEATS} seats, so the House will let you try out a clause. Pick one of three in the Election tab. It's a draft, and it lasts until you write your first.`},
 {id:"con",dup:true,t:"Time to write a constitution",at:()=>$("t-elect"),when:()=>lawsDue()>0&&tab!=="elect",over:()=>tab==="elect"||!lawsDue(),p:()=>`You hold enough seats, and the House has confidence in you. In the Election tab you can trade them all for a clause that changes the rules for good. Write ${FINISHED}, one at a time, to finish the constitution, and the game.`},
 {id:"dare",t:"Challenge terms",at:()=>$("t-elect"),when:()=>daresOn()&&tab!=="elect"&&!lawsDue(),over:()=>tab==="elect"||!daresOn(),p:"You can now take on a restriction for a term, such as no consultants. Each one you complete makes everything 10% faster for good. They're at the bottom of the Election tab."},
 {id:"cab",dup:true,t:"Appoint a minister",at:()=>way("cab"),when:()=>slots()>S.cab.length,over:()=>tab==="cab",p:"You've earned a cabinet seat. Each minister bends one rule in your favour, and they stay on through elections."},
 {id:"term",t:"A term now has three parts",at:()=>$("term"),when:()=>S.terms>=TERM.from&&!$("term").hidden,over:()=>S.camp!==null,p:()=>`In your first 100 days, reforms cost ${PHASES.first.off*100}% less and approval holds up better. Then you govern. From ${TERM.call/60} minutes in you can call an election, which starts a ${TERM.camp/60} minute campaign. The polls wait for you.`},
 {id:"conf",t:"The House is losing confidence",at:()=>phone?$("mhA"):$("conf"),when:()=>S.lostTo!==null&&S.conf>1&&S.conf<CONF.max,over:()=>S.conf>=CONF.max||S.conf<1,p:"You have three. Lose them all and there's a snap election, and it won't go well. Each election you win gives you one back."},
 {id:"last",t:"Your last bit of confidence",at:()=>phone?$("mhA"):$("conf"),when:()=>S.lostTo!==null&&S.conf===1&&!spared(),over:()=>S.conf!==1,p:"One more and the House will vote you out. Winning an election gives you 1 back."},
 {id:"bud",dup:true,t:"It's Budget day",at:()=>way("bud"),when:()=>budgetDue()&&tab!=="bud",over:()=>tab==="bud"||!budgetDue(),p:"Once a term Treasury offers three Budgets, and you pick one. Each helps with one thing and costs you another, until the next election. Pick before the campaign starts. It's under Government."}
];

/* ============ state ============ */
// The feedback form. The numbers are the form's own names for two of its questions
const FORM={url:"https://docs.google.com/forms/d/e/1FAIpQLSf7CXhbALP9frjocFkzS1TwrVk9SF79pSDSEVCwradYfENaTg/viewform?usp=pp_url",device:"entry.1901406207",version:"entry.1381161421",
  vote:"One election down. Any feedback? “Tell the Beehive” is in Settings.",end:"If you have thoughts on how it went, “Tell the Beehive” is in Settings. We read it all."};
// The visitor count, kept by Aptabase. The key is public: it can add to the count, but not read it. With no key, nobody is counted
const VISITS={key:"A-EU-6433739578",site:"hgd69ghg8t-lgtm.github.io"};
// What's new. The screen shows only the latest release, and any fixes since.
// v is the build count, up by one each release. Players never see it, but it decides who gets the screen.
// ver is major.minor.fix, which players do see. A release whose ver doesn't end in .0 is a fix, and doesn't open the screen by itself.
// A new major or minor release replaces everything in this list. A fix goes on top. CHANGELOG.md keeps the older ones
// It's a summary: five lines at most for a release. When more than that changed, group them and keep the jokes. CHANGELOG.md has every line
const CHANGES=[
 {v:54,ver:"1.7.6",better:["Floors gets a yellow dot like the other tabs, when hiring is worth the walk: a floor to open, or a fifth more papers a second. You can always afford a temp, so a temp alone doesn't count."],fix:["On an iPhone, every box opened with a ring round its first choice, as if you'd already made up your mind. The ring now waits for a keyboard, which is more patience than the press gallery has.","With no announcements left, the box opens on Back to the game, not on a choice you can't make."]},
 {v:53,ver:"1.7.5",fix:["The election box could quote a result the voters had since withdrawn. It now checks again when you press it, and says so if the numbers moved. A snap election no longer counts ministers who are about to lose their seats.","Reloading the page in the middle of question time used to get you out of it. The Speaker has noticed. You come back to the same questions, the same score and the same clock.","A retracted announcement took back every strategy second you had, whoever earned them, and could cost more than 20 points of approval. It now takes back only what it gave.","A coalition partner who already had everything could ask for one of them again and bill you twice. They now ask for each demand once, like anyone with manners.","Campaign stops kept coming round only if you had five or more stories to hear. Now they come round however few there are."]},
 {v:52,ver:"1.7.4",fix:["If the Other Leader changed their line while you were choosing an announcement, the one marked as best could pay half. The box now keeps up, and if the advice changes under your thumb it asks again before spending anything.","A radio complaint could push a story, a bill or a partner's request off your desk for good. Now everything waits its turn, like a proper order paper.","Choosing a clause, replaying the walkthrough or starting a campaign could leave you a goal from the wrong part, or one nobody could meet. Goals now belong to the part you're in.","A region could be content on the map and grumpy when you asked it. It has been made to pick one. Mood numbers now round down, so 39.7 is 39 and still grumpy."]},
 {v:51,ver:"1.7.3",fix:["If the browser refused a save just as you brought back your last game, a government could vanish. Now both are written down before either moves, like a proper handover.","The game only says a game is kept, opened or back once the browser confirms it. Otherwise it says the browser is blocking saves, which is more candour than most press releases manage.","A damaged save is no longer written over unless there's a spare copy of it, in the browser or in a file you've saved."]},
 {v:50,ver:"1.7.2",fix:["Sideways on the smallest phones, at the larger text sizes, some briefings still made you scroll for the answers. They get the Open button too, and the answers arrive side by side, like a joint press conference.","Boxes with Decide later, like choosing a bill, have their full-size headings back. The briefing box had lent them its smaller one without asking."]},
 {v:49,ver:"1.7.1",better:["Announcements you can make are green, and the ones you can't are grey. Telling them apart no longer takes a select committee."],fix:["With no announcements left, the choices stay grey when you press them. They used to light up as if something had been said. Nothing had, which was at least realistic.","On small phones, a briefing's answers sat below the edge of the screen. Now it has an Open button, and the answers come to you.","Sideways on a small phone, long headlines lost their first and last lines. They now turn over a few lines at a time. The press gallery asked to be quoted in full.","Sideways, a long briefing stands in front of Announce and Urgency until you've dealt with it, answers in reach. Briefings were always going to come first."]},
 {v:48,ver:"1.7.0",n:"Back from the Bach",add:["Come back from the bach to a list of what's ready, instead of one very large number.","On a computer, the browser tab now says when a briefing, question time or the polls are waiting. You can pretend not to see it.","Your legacy now has a Share button, where your browser allows one. Choose your group chat carefully."],better:["Hire all and Pass all now arrive with your first election win. If you already have them, you keep them."]}
];
