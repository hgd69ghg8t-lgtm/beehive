# Beehive roadmap

Stages 1 to 4 are built, apart from the te reo Māori version, which needs a fluent speaker. **Stage 5 is built, except the play test, which is yours to run.** Budget day, from stage 6, is built.

**The Short Version (version 30) is built.** A phone layout, a clearer goal, a shorter constitution and a simpler Budget.

**The Full Term (version 22) is built.** Later terms had shrunk to about 3 minutes, too short for a Budget, a promise or a debate to matter.

**The Caretaker Update (version 19) is built.** Players said the game was overcrowded, so it does less at once. The rest of stages 6 and 7 are on hold until players say it feels right.

## Where it stands

14 floors, 114 reforms, 42 national briefings and 22 regional ones, 16 regions with 48 projects, 51 honours, 13 ministers, 6 promises, term goals, a rival party, question time, debates, scandals, breaking news, 8 seasons, a constitution of 13 clauses (five finish the game), 6 challenge terms, an ending and a guided tour. One HTML file, no internet needed.

Simulated players show how it paces. These are estimates from a bot, not real people:

| Milestone | Active play | Casual play |
|---|---|---|
| First election | 25 to 30 min | 50 to 60 min |
| Level 10 | about 1 h 30 min | about 3 h to 3 h 40 min |
| First clause | about 1 h 35 min | about 3 h 50 min |
| Constitution finished | about 3 h 40 min (3 h 30 min to 3 h 55 min) | about 9 h 15 min (8 h 55 min to 9 h 45 min) |
| Elections on the way | about 24 | about 38 |

A simulated beginner who only follows the Next bar reaches a first election in about 18 to 43 minutes, depending on how much they click. Each figure comes from 30 simulated games picking Budgets at random, and the ranges leave out the fastest and slowest tenth. Version 28 took active players just as long, and casual players about 13 h 45 min.

The biggest gap now: **the later game hasn't been reported on by a real player.** The numbers say it works. They can't say whether it's fun in hour four.

## The Full Term (built)

From term 2, a term has three parts. A first term is as it was.

| Part | Length | What's different |
|---|---|---|
| **First 100 days** | 3 minutes | Reforms cost 25% less, and approval settles 10 points higher |
| **Governing** | From 3 minutes until you call an election, 7 at the earliest | Nothing: briefings, question time and scandals as usual |
| **Campaign** | 3 minutes | The House rises. Campaign stops replace briefings, announcements win 2 points more, and rivals launch policies twice as often. Then polling day waits for you |

**Measured with simulated players,** a few runs each: active players used to hold 50 to 68 elections and now hold 16 to 21. Their game is about 10% shorter, mostly because promises can now be kept. Casual players hold about 55 elections, down from about 70, and take about 5% longer.

**Ask players:** does the campaign feel like an event or a wait? Do they do anything different in the first 100 days?

**Topical headlines (built, version 23).** Over 40, in `TOPICAL` in `src/content.js`, each tied to a moment: first 100 days, governing, low approval, a scandal, the campaign or polling day. About half the news comes from there. When adding more, change every name, number and object, balance the government with The Other Lot, and leave out anything where people were hurt, lost work or were singled out for who they are.

**Hung Parliament (built, version 24).** From term 5 for new players, a result under 61 seats with a lead below 25 points hangs, and so does the first one that can. Until you sign you're a caretaker: floors at 75%, no reforms, urgency or Budget, and the term's clock waits. Partners offer `deal` instead of their usual terms and want three things from `wants`. You can refuse one, and each minute you hold out drops another (two at most) for 3 approval. Numbers are in `HUNG` in `src/content.js`. A save refers to demands by position, so don't reorder `wants`. Simulated active games hang 2 or 3 times, casual ones about 17.

## The Short Version (built, version 30)

**Phone layout.** Used when the screen is up to 900px wide, or up to 500px tall. `shape()` in `src/game.js` decides, sets `.ph` (and `.side` when it's held sideways), and moves the few parts that sit somewhere else on a phone. The rest is the last section of `src/style.css`.

- **The page never moves.** Only lists and boxes scroll. Two fingers can always zoom.
- **Upright:** papers, approval, Progress and Settings along the top. The open tab in the middle. The Next bar, a stamp button and five tabs at the bottom.
- **Sideways:** the building and Next bar on the left, the open tab on the right, tabs down the edge.
- **The Beehive is a tab,** called `home`, which computers don't have. A dot on it means a briefing is waiting. In question time it counts down.
- **A phone turns only when its width changes.** A shorter screen of the same width is the keyboard opening.
- **Adding something?** Give it 44px to press, and run `tests/phone-sizes.js`, which looks for anything cut off, covered or too small at ten sizes.

**A shorter walkthrough on phones,** after the owner found it long. A welcome, your name, then three steps: stamp, hire, and what the Next bar is for. The Next bar teaches reforms and more hiring. Cards and highlights appear in place and don't slide. Tips marked `dup` say what the Next bar already says, so phones skip them. Computers keep five steps.

**A clearer goal.** A line on the main screen says what you're aiming for (`aimText()`), and the Next bar stays all game unless it's switched off in More options.

**A simpler game.** Five clauses finish the constitution, one per convention. Promises are the first goal of a term, picked by the game. Challenge terms wait for the ending. Good news is free, and the free review has gone.

## Budget day: pick one of three (built, version 30)

Once a term, Treasury offers one Budget for speed, one for approval and one for style of play. There are nine, in `BUDGETS` in `src/content.js`, and each has something to gain and something to lose. Pressing a card delivers it until the next election.

- **No second go.** The three are kept in the save (`S.offer`), so reloading doesn't change them. Last term's Budget isn't offered.
- **Not during a campaign,** or players would keep the Lolly Scramble for polling day. Starting a campaign without a Budget warns you first.
- **Never one that can't help.** Each has a `can` rule, and a gap is filled from another kind. A new challenge that switches something off may need one too.
- **Saves use ids,** so don't change them. Saves from before version 30 can hold a five-way split, which keeps its bonuses until the election (`OLD_BUDGET`).

**Pacing.** Simulated full games, in hours of play, 20 to 30 of each. A single Budget here is taken every term, which the real rules don't allow.

| Player | Version 28 | Random pick | No Budget | Fastest | Slowest |
|---|---|---|---|---|---|
| **Active** | 3.7 | 3.7 | 3.8 | DIY or Top-Heavy, 3.5 | Rainy Day, 4.0 |
| **Casual** | 13.7 | 9.3 | 9.7 | Top-Heavy, 8.5 | Rainy Day, 10.1 |
| **Casual, away every night** | 8.8 | 6.7 | 6.9 | Top-Heavy, 6.2 | DIY, 7.0 |

Most of the casual saving is the shorter constitution. Top-Heavy is first or second for everyone, so watch it. The Rainy Day Budget brings in far more from a night away, but doesn't make a whole game shorter.

## Settings and Record (built, version 28)

Settings has only what people come for: the prime minister's name, sound, saving, feedback, and everything else under **More options**, which is closed at first. Record, the third section under Progress, holds all 18 statistics and the legacy page.

- **Sound:** the speaker mutes, then goes back to `S.loud`, the last volume you settled on.
- **Saving:** opening Settings saves straight away, so what the panel says is true. It turns yellow when the browser refuses, and goes back once a save works.
- **Switches** are in `SWITCHES` in `src/game.js`, with what each says when it's on and off. To add one, put a button in `src/page.html` too.
- **Feedback wording:** the game doesn't say where “Tell the Beehive” goes. That's the owner's choice.

## Feedback (built, version 27)

“Tell the Beehive” in Settings is a link to a Google form (`FORM` in `src/content.js`). It fills in the version, term and type of device, and nothing else from the save. The device must be exactly Computer, Tablet or Mobile, because those are the form's own answers, so `device()` leaves it out when it isn't sure. The form is mentioned once after a player's first election, as a short message, and once in the ending. `S.told` remembers both, and starting over keeps it.

## The Caretaker Update (built)

| Change | How it works |
|---|---|
| **Five tabs, not eight** | Floors, Reforms, Government (Cabinet, Budget, Regions), Election and Progress (Goals, Honours, Record). Settings is the cog. A plain dot marks a tab only when something there is worth your time |
| **One thing at a time** | Briefings, question time, scandals and minister trouble take turns in the in-tray |
| **Question time at 2:00pm** | It arrives with 45 seconds on the clock and you choose when to go in. Miss it and you walk in unprepared: 5 approval lost, rivals up 4. The clock waits while a box is open or the game is in the background, and Settings can turn it off |
| **Fewer interruptions** | Briefings and incidents come about half as often and count for more. The one-minute day events are gone, and rivals' launches are headlines, not pop-ups |
| **Simpler hiring** | 1, 10, Max or Hire all |
| **A gentler start** | New players meet Cabinet in term 2, the Budget in term 3, the rival and question time in term 4, regions from term 5 with 10 seats, and a promise among their goals in term 6. Older saves, and anyone who skips the walkthrough, get everything as before |

**Measured the same way before and after,** in the middle of a game: 29 buttons on screen, down from 34. Things that turn up by themselves fell from one every 27 seconds to about one a minute, not counting the announcement and urgency timers. The target for buttons was about 20. Most of what's left is one Hire button per floor.

**Ask players:** does it feel calmer, and does anything now feel hard to find?

## 1. Fix the middle (built, one part left)

Head start, pacing and term goals are done, and the game runs in Chromium, Firefox and WebKit, which shares its engine with Safari. It has not been tried on a real Mac or iPhone.

**Play test:** done, with no big problems reported. No timings or notes were passed on, so the pacing figures above are still from simulations. `PLAYTEST.pdf` is the guide to print for any later round.

Casual players still wait nearly an hour and a half for some of the deepest floors. Stage 5's fix, saved-up announcements and Budget day each brought that down.

**Walkthrough, rebuilt after feedback that it wasn't clear.** On a computer, five hands-on steps teach one loop: stamp, hire, get faster. In a first term, tabs and buttons turn up only when they matter, each with a short explanation. A Next bar shows one clear thing to do, all game.

**Goals keep coming.** Finish three and you get three harder ones, for as long as the term lasts. They sit under Progress, which leaves room for nine floors on the screen. After that the list scrolls, and moves down by itself when a new floor turns up. Each floor says what you have, and its button says what a hire adds and costs. The first set earns the extra seat. Later sets pay papers and 5 approval.

**The building** is drawn from a photo of the real one: nine glazed floors, and level 10 in the copper roof.

**Hire all** spends your papers on the best-value hires across every floor, and says what you'd get first.

**Briefings** lock any choice you can't afford and say how many more papers you need. At least one choice is always free, so nobody gets stuck. Keep to that when adding new ones: a test checks it.

**What's new** opens once after each update, for new and returning players. For each release, add an entry with the next number to the top of `CHANGES` in `src/content.js`.

## 2. The Opposition (built)

| Feature | How it works |
|---|---|
| **A rival party** | The Other Lot appear after your first election, or in term 4 for new players. They rise when your approval drops, the longer you govern, and when you pass 75% (tall poppy syndrome). A 20 point lead wins your full seats, a close race costs some, and trailing costs up to half |
| **Policy launches** | Every few minutes they surge for a while, so timing an election matters |
| **Question time** | Three quick questions at 2:00pm: answer, dodge or joke. The clocks can be turned off |
| **Scandals** | Unpopular choices can start one. Front up to end it, or ride it out and risk it growing |
| **Minister trouble** | Ministers get 10% better with each election they serve through, up to 50%, and sometimes say the wrong thing on the radio |

**In simulations:** active players average a lead of about 21 points and are below the safe 20 about half the time. Casual players average about 13 and trail about a tenth of the time.

**Added since:** 40 questions in place of 24. A leaders' debate, once a term, from the election screen. And a rival with a memory: let a scandal blow up, skip question time, stand down a minister or upset a region, and they may bring it up at a policy launch.

## 3. A proper ending (built)

| Feature | How it works |
|---|---|
| **Write a constitution** | At 120 seats, trade every seat, your cabinet and the building for a clause that changes the rules for good. Each clause needs 40 more seats than the last. Five finish the game, and there are 13 to find |
| **Challenge terms** | After the ending, take on a restriction for a term. Six to choose from, and each one completed makes everything 10% faster for good |
| **Your legacy** | A front page of headlines drawn from how you played, saved as a picture. Available any time in Record, under Progress |

The ending is a real finish, and you can carry on afterwards.

**Worth watching in a play test:** the second clause is the longest wait, at about an hour of active play. The first clause you choose may need to be stronger.

## 4. Out of Wellington (built)

| Feature | How it works |
|---|---|
| **Regions map** | 16 regions on a honeycomb shaped like the country, open from 10 seats (and term 5 for new players). Each has a mood that drifts with your approval. The average mood moves where your approval settles |
| **Local projects** | Three for each region, 48 in all, with bonuses that last through elections and conventions. Funding one cheers up its region and slightly annoys the rest. A region under 40 mood closes its projects until it cheers up |
| **Regional briefings** | One for each region and six that can happen anywhere. They change the mood of that region |
| **Ministerial travel** | Send ministers away for 4 minutes to lift a region's mood by 20, and go without their help. Every minister can be away at once, one to a region |

## 5. Clear at a glance (built, play test to do)

Nearly all the feedback had been about the same thing: people couldn't tell what something did, or what they'd get.

| Feature | How it works |
|---|---|
| **Where do my papers come from?** | Press Why? beside "per second". It names the best next step, then multiplies out staff, reforms, approval, seats and the rest, and shows which floors do the most |
| **Why is approval moving?** | Press Why? beside the approval bar. It shows where approval is heading, how fast, everything pulling on it, and what a point is worth |
| **Say it before you press it** | Reforms, ministers, projects, urgency and elections show their result first. They use the same sums as the game, and a test checks each one against what then happens |
| **A shorter middle** | After half an hour without a new floor, the Treasury pays part of the next one, up to 99%. It also helps reopen the three floors on the way |

**The middle is better, but short of its target.** The aim was no wait over an hour. In simulations a casual player's longest wait fell from about 6 hours to about 2 (four runs gave 1 h 42 min to 2 h 19 min), and an active player's from about 2 hours to about 1. Stronger help hardly shortened casual waits and let active players finish about an hour sooner, so it stays gentle.

**Still to do, and only you can:** three new players for five minutes each, one person for a full evening, and the game opened on a real iPhone, Android phone and Mac. The stage is done when a new player can answer "what should I do next, and why?" without help.

## 6. The business of government

New things to do in the long middle, where a term currently feels much like the last one.

| Feature | What it does | Size |
|---|---|---|
| **Budget day (built, changed in version 30)** | From the second term, pick one of three Budgets, under Government. Each helps with one thing and costs you another until the next election | Medium |
| **Pass a bill** | Choose a bill and take it through first reading, select committee and third reading. Each step is a choice, and lobbyists turn up. It becomes law for that term, or dies in committee | Large |
| **Stories that remember** | Briefings that run over three or four parts, where an early shortcut comes back later. Start with three stories | Medium |
| **Coalition moods** | Your partner wants things. Keep them happy for a bigger bonus, or call their bluff | Medium |

**Budget day came first** because it's the smallest. It began as five sliders, and every split we simulated finished in about the same time. Now ask players whether they stop to think about the three, or just take the first. If they stop, they want more decisions, and bills are worth building.

## 7. Reasons to come back

| Feature | What it does | Size |
|---|---|---|
| **Today's order paper** | One small challenge a day, picked from the date, so it works offline and is the same for everyone. Missing a day costs nothing | Small |
| **The scrapbook** | Collects the headlines, quotes and incidents you've seen, with gaps for the ones you haven't | Small |
| **Personal bests** | Fastest first election, biggest win, longest government, all kept on the device | Small |
| **Dress the Beehive** | Flags, lights and seasonal decorations, earned through honours | Medium |

## Announcements (built)

- **Choose what to say:** good news, which is free, a new strategy (floors work 50% faster for a minute), or a swipe at The Other Lot. Each shows its result first.
- **Up to five can wait.** One is ready every minute, as before, so the number you can make hasn't changed. A new term starts with one.
- **Repeats within 45 seconds are half strength.** One good news a minute works exactly as it always did.
- **Not built yet:** announcements that come back later ("on track"), topics that suit the moment, and the Friday afternoon release.

## Suggested order

1. Hear back on the Caretaker Update, and fix whatever still feels busy
2. A play test with new people, to finish stage 5
3. Today's order paper and the scrapbook (stage 7)
4. Pass a bill, stories and coalition moods, if Budget day goes down well. Each should replace something, not add to the pile

## Small things (built, one left)

- **Name your prime minister** and **save a copy.**
- **Breaking news.** 30 funny incidents that nudge your numbers, and headlines set off by what you do.
- **Overheard quotes** from around the building, and from your own ministers.
- **Seasons** tied to the date on the player's device, each with a small bonus.
- **Text size** in three steps, and **high contrast.**
- **Wellington weather:** rain, wind, day and night. It can be turned off.
- **More sound**, with a volume slider.
- **Not built: te reo Māori version.** It should be translated by a fluent speaker and not by machine.

## Under the bonnet

- **The tests are with the game.** `node tests/run.js` runs them all, as does GitHub on every pull request, and `python3 tests/browsers.py firefox` plays it in another browser. They need Playwright and Selenium.
- **The source is split** into `src/`. Edit there, then run `node build.js` to make `index.html`. `node build.js beta` makes a beta that keeps its own saves. Players only need `index.html`.
- **Never break a save.** Add new floors, briefings and honours to the end of their lists, because saves refer to them by position.

## Decisions for you

Neither of these holds up the next stage.

1. **Does it stay a single offline file?** Installing it as a phone app, or having leaderboards, means putting it on a website. Everything so far works without that.
2. **How pointed should the satire be?** It currently avoids real people and parties. I'd keep that: it ages better and doesn't take sides.

## Not planned

- Real politicians or parties
- Paid upgrades, ads or timers you can pay to skip
- Jokes at the expense of Māori culture, Te Tiriti or any community. The target is bureaucracy
