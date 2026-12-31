# Beehive roadmap

How the game works now, why it works that way, and what's next. What changed in each release is in [CHANGELOG.md](CHANGELOG.md), and how to release is in [RELEASING.md](RELEASING.md).

## How it works now

One HTML file, played online on GitHub Pages. There's no version to download. Players get two other files: `apple-touch-icon.png`, the Home Screen icon, and `headlines.json`, this week's headlines. The game works without either.

The website gives out the game, the beta and a few pages for people: `PRIVACY.md`, `PLAYTEST.pdf` and `LICENSE.txt`. It holds back everything else, source included. `_config.yml` is the list, and `tests/published.js` fails if something new at the top of the repo isn't on it.

| What's in it | How many |
|---|---|
| Floors | 14 |
| Reforms | 114 |
| Briefings | 38 national, 22 regional |
| Stories | 16: ten from the capital, six warnings from the regions |
| Bills | 8 |
| Regions and projects | 16 regions, 48 projects |
| Honours | 61 |
| Ministers | 13 |
| Budgets | 9 |
| Promises | 6 |
| Question time | 40 questions, and 12 for the leaders' debate |
| Breaking news | 30 |
| Seasons | 8 |
| Constitution | 13 clauses, five to finish |
| Challenge terms | 6 |

### The loop

- **Stamp, hire, get faster.** Papers buy staff and reforms. Approval sets how fast everyone works, and slips if you do nothing.
- **Elections trade progress for seats.** The building resets, and seats make the next term faster.
- **The constitution is the finish.** At 80 seats, with the full confidence of the House, trade them all, your cabinet and the building for one clause that changes the rules for good. After five you see the ending, and you can carry on. The sixth needs 320 seats, and each one after that 40 more.
- **A clause on trial.** From 40 seats, halfway to the first clause, you pick one of three to try: one for speed, one for approval, one for kererū. It's a draft, so it's weaker than the clause it becomes. It lasts until you write your first, through elections and falls, and there's no second go.
- **The last scene is played, not read.** It takes six short screens, uses how your stories ended, and starts again if the game closes partway. Six small clues come before it, in order: two early on and one after each of the first four clauses. They never change the balance. The words are in `CLUES` and `ending()` in `src/tales.js`. That file gives the ending away, so keep it out of pull request titles, the change log, the readme and “What's new”.
- **Players who finished before the last scene existed** get an invitation in the in-tray, once a term, until they accept.
- **Challenge terms open after the ending.** Take on a restriction for a term, and everything gets 10% faster for good.

### The five parts

Each clause starts the next part, and a card says what changes. After the ending, the game keeps the last part's rules. The code is in `src/tales.js`, and `part()` works out the part from the clauses you've written.

| Part | Starts after | What's different |
|---|---|---|
| **1. Settling in** | The start | The game as it was |
| **2. The bill** | Clause 1 | “Pass a bill” takes the place of the promise |
| **3. The partner** | Clause 2 | Your partner asks for one more thing each term |
| **4. The other leader** | Clause 3 | The Other Lot have a new leader, and one announcement beats what he's up to |
| **5. The last stretch** | Clause 4 | All three, and voters bring up your own stories |

- **Bills.** Pick one of three. After about 90 seconds, a select committee reports: taking its advice costs 4 approval for an 85% chance, and ignoring it gains 4 for 55%. The vote is about two and a half minutes later, and a lead of 20 points adds 10%. Passed, it's law until the election and wins 30% more seats. Failed, it costs a confidence. Pulled, it loses 15%. Calling an election first loses it at no cost. You can also have none that term and get another goal. “Status quo” has none. A bill that's due brings the next briefing forward to 3 seconds, but only when that briefing would be the bill (`deskFirst()` in `src/game.js` says what goes ahead of it). Brought forward behind a scandal, it put the scandal back on the desk every 3 seconds, so a bill waits behind a scandal you ride out.
- **The partner** asks once a term. Agree, and you live with it for 15% more seats. Call their bluff, and half the time they fold, for 30% more. The other half they walk, and you lose a confidence and everything they give you. With no partner, the Backbencher asks, and only the confidence is at risk.
- **The Other Leader** takes a new line each time his party launches a policy. The announcement that answers it counts double and the others half, and the box says which.
- **The last stretch.** Half the campaign stops are about stories you've finished, and how they ended decides your choices. That part's own story comes back within 2 to 6 minutes, and it doesn't wait its turn: it opens at the first opening with no coin toss, and goes ahead of campaign stops, question time, favours and other stories. It waits only for the first briefing, a complaint, a minister in trouble, a scandal and a bill stage that's due. After an answer to it, a waiting favour is asked within 20 seconds.

### A term

A first term has no parts. From term 2 it has three:

| Part | Length | What's different |
|---|---|---|
| **First 100 days** | 3 minutes | Reforms cost 25% less, and approval settles 10 points higher |
| **Governing** | Until you call an election, 11 minutes into the term at the earliest | Briefings, question time and scandals |
| **Campaign** | 3 minutes | Campaign stops replace briefings (the last part's own story still lands), announcements win 4 points more, and rivals launch policies twice as often. Polling day then waits for you |

New things arrive a term at a time for new players: Cabinet in term 2, the Budget in 3, the rival and question time in 4, regions (with 10 seats) and hung Parliaments in 5, and promises in 6.

### The parts

- **The Other Lot** rise when your approval drops, the longer you govern, and when you pass 75%. A 20 point lead wins your full seats, and trailing costs up to half. They remember five things: a scandal that blew up, a skipped question time, a minister you stood down, a region you upset and, from 1.8.0, a promise you broke. They keep the last three, and use one on a launch for 3 more points.
- **Hung Parliament.** Under 61 seats, with a lead below 25 points, nobody wins outright. So does the first result that can. You're a caretaker until you sign a deal: floors work at 75%, with no reforms, urgency or Budget. Holding out drops up to two demands, for 3 approval each.
- **A partner's own minister.** Straight after you choose a partner, they may ask for a seat at the cabinet table: always the first time once The Other Lot have arrived, then half the time, and never in an “Empty chairs” term. The minister brings their own chair, so none of your seats go, and gives a small bonus. Three in four do something silly, 2 to 7 minutes in. Backing them costs 5 approval, and the next silly thing costs 3 and they go. Letting them go costs 2. Either way it makes the news, and they're gone by the election. Saying no costs nothing.
- **Confidence of the House.** You have three. From term 4, a scandal that blows up costs one, a story that blows up costs one or two, and each election you win gives one back. It shows beside approval once you lose some or hold 61 seats, and a clause needs all three.
- **Snap elections.** At no confidence your government falls: you lose seats, voters judge the term, and you start again on one. It never happens while you're away, or again for two terms.
- **Election night.** The result is saved, then shown region by region over the 120 seats, in 20 seconds at most. A fallen government sees its losses first. The last few slow down when it ends within 8 seats of 61. The final screen lists what made the result, in seats, and always adds up. **Skip to the result** is there from the start, and a switch in Settings, or asking your device for less motion, goes straight to it. The new term's clock waits until every region is in. It's in `src/night.js`.
- **What voters remember.** Good and bad marks from this term, on the Election tab. Each moves your next result by 15%, then they're cleared. Together they can't take off more than 75% or add more than 100%.
- **Stories.** Some briefings come back. One new one starts each term from term 2, in place of an ordinary briefing, and up to three can wait. Four of them belong to parts 2 to 5, and each comes first in its part. The last part's is the exception to the queue: see "The last stretch". Once you've had them all, they come round again. The straight way costs approval now and comes good later. The shortcut wins approval and seats now, and two times in three it's noticed later. Then you own up, or dig in and risk it blowing up, which costs seats and confidence. Warnings from the regions are a small certain cost or a coin toss, and staff on level B1 make the certain cost smaller. Each ends one of four ways, kept under Record.
- **Budget day.** Once a term, pick one of three: one for speed, one for approval, one for style of play. Each has a cost and lasts until the next election.
- **Regions.** Each has a mood, three projects and its own briefing. The average mood moves where your approval settles. Under 40, a region's projects close until it cheers up.
- **Goals** come in threes, for as long as the term lasts. The first set earns an extra seat. A promise can be one of them. Keeping it wins 20% more seats. Breaking it, or not finishing it, loses 15%. In a snap election a kept one earns nothing, an unfinished one is let go, and only a broken one counts.
- **Announcements can go wrong.** You pick what to announce and see where you'd say it, never what it will do, because real ones don't come with a number. The place is the only hint, so it's a fair one. The post-cabinet press conference goes well 85% of the time, and otherwise nobody notices. Talkback radio lifts approval 1.8 times as much, but goes wrong 35% of the time. An email at 4.55pm on a Friday counts for half and the next announcement is ready 90 seconds sooner, but one time in five a reporter reads it.
  - **On radio it goes wrong four ways:** callers don't like it, you take it back a minute later, your partner heard it with everybody else, or The Other Lot do better out of it. An annoyed partner stops helping for three minutes, or until you say sorry for 5 approval. What they cost you stays.
  - **It's fair.** One is ready every three minutes and three can wait. Nothing goes badly wrong in a first term. One can't lift approval by more than 30, drop it by more than 20 or take it below 20, and it never touches confidence.
  - **Each is one of three kinds:** good news, a strategy that speeds every floor up for three minutes, or a swipe at The Other Lot. There's always one of each on offer. The kind only shows when the Other Leader has a line to answer.
  - **It used to be one a minute, five waiting, with what each gave on its button.** Active players made about 220 a game and knew every answer. The words are in `SAYS` in `src/content.js`.
- **Treasury help.** After half an hour without a new floor, the Treasury pays part of the next one, up to 99%.
- **Feedback.** “Tell the Beehive” in Settings opens a form with the version, term and type of device filled in, and nothing else from the save.

### On a phone

Used when the screen is up to 900px wide or 500px tall. `shape()` in `src/input.js` decides, and the rest is the last section of `src/style.css`.

- **The page never moves.** Only lists and boxes scroll, and two fingers can always zoom.
- **The Beehive is a tab,** called `home`, which computers don't have.
- **Held upright, the in-tray pops up over the foot of the Beehive,** so the building can sit lower, within reach of a thumb. `popTray()` in `src/view.js` shows the whole briefing there when at least `PEEK` pixels of the building would still show, or a little less during a campaign. On a phone with less room it's one line with an Open button, and `openBrief()` shows the briefing in a box. Until 1.7.1 it stayed under the buttons on those phones, with its answers below the edge. An answer pressed in the box counts once the box has shut, as if it had been pressed in the in-tray, because some answers open a box of their own. The longest briefings scroll, so there's always some building to stamp. A press there only answers if it began on the in-tray, half a second after the last stamp and a second after the briefing landed, so one that lands under a busy thumb isn't answered by accident. After three seconds any press does.
- **Held sideways, a briefing too long to sit under the two buttons takes their place** until it's answered. `popTray()` measures the page beside the Beehive and sets `.over`. Only the briefing's words scroll, so its answers stay on the screen. A briefing whose answers leave no room for its heading and a line of its words (`.whole`) scrolled whole until 1.7.2. It's now the one line with Open, as on a small phone held upright, and the two buttons stay. `drawTray()` decides, measuring the briefing with every answer saying what you're short of, so it doesn't change as papers come and go. That only happens on the smallest phones at larger text. Sideways, the briefing's box runs across the screen with the two answers side by side. When the two buttons come back, a tap in the next half second is ignored, because a thumb that was answering may still be there.
- **A headline too long for a phone's strip turns over.** The strip's height is fixed so nothing shifts when a headline changes, and sideways it sits over the Beehive, in a column too narrow for a long headline on a small phone. `layNews()` in `src/view.js` counts the lines the browser drew and shows a few whole lines at a time (`.turns`), `turnNews()` turns the page, and a headline in three pages or more stays until it has been read through. The lines are measured, not worked out from the style sheet, because browsers don't agree on how high a line of 14.95 pixels is. All the words stay in the page for a screen reader.
- **Held upright, stamping is done on the Beehive and nowhere else.** The other tabs had a stamp button of their own until 1.6.0. The space bar follows the same rule there. On a computer, or sideways, the Beehive is always in view, so nothing changes.
- **The Government tab arrives with the first election win,** even for players who skipped the walkthrough. Until then there's nothing in it to use, so the other four tabs fill the row. A new constitution takes the seats but not the tab, because one clause gives a cabinet seat at no seats at all.
- **Hire all and Pass all arrive with the first election win too.** The switch for hiring 10 at a time still comes at 10 temps. The owner worried that players would only ever press those two, so a first term is played by hand. In 12 simulated first terms that was 58 to 78 hires and 4 to 9 reforms, over 10 to 15 minutes. Nobody loses them: not a game begun before this, nor anyone who skips the walkthrough because they know how to play. `earned()` in `src/guide.js` decides, and new games start with `guide` at 3 so it can tell.
- **Floors has a dot only when hiring is worth the trip:** a floor to open, or a fifth more papers a second (`worthHiring()` in `src/staff.js`), as Election has one only when it's worth going. A temp can nearly always be afforded, so a dot for "you can hire" was lit 98% of the time or more in simulated games, and said nothing. After Hire all it goes out, and takes about a minute to come back.
- **The Chief of Staff spends up to half your papers on a hire** (`CHIEF` in `src/content.js`), best value first, five people a second. It was a tenth, which kept so much back that it looked as if it wasn't hiring at all. It still does nothing on a regional visit, in an Empty chairs term, on election night or while the game is closed.
- **Floors is for hiring, and Reforms makes the people you've hired better.** Under each floor is the next thing it grows into, with a bar: a Working group of 6 is on its way to being a Reference group at 10. The steps are 10, 25, 50, 100, 150 and 200, when that floor's reforms turn up. The names follow how each part of government really grows. Policy analysts start in an agency and end up in a Minister's office, a press office is on the political side, and Crown entities move further out of a Minister's reach. They're only names, so they can change without touching a save. A bar is left off when nine floors wouldn't fit on a computer's screen with it, or when large text is on and the phone is held sideways.
- **Reforms says what gets better before it says the joke.** The page is in three groups: a floor, stamping, or the whole building. A floor's reform has the same number and name as on Floors, and the step that brought it, so a “Next: Policy branch at 25” there becomes “Policy branch: twice as fast” here. The groups are only how the page is laid out: Pass all still buys the cheapest first.
- **On a phone, messages wait at the foot of the page,** except on the Beehive tab, because the buttons used most are at the top.
- **The first screen shows the Beehive at dusk.** It's the building already on the page, with one window lit. Words go below it, or beside it sideways and on a computer.
- **The bar names a goal. It doesn't give orders.** It used to say “Next: Pass a reform” and put a yellow box around what to press, and the owner said that felt like a tutorial that never ended. In the first term it names what you're working towards, such as “Policy branch, 21 of 25 on level 2”. After the first election it says nothing about hiring, reforms or low approval, and only appears when something needs you: a free cabinet seat, a Budget, a clause, a bill, a region's project, or an election worth calling. Once it has said an election is worth calling, it doesn't take that back that term.
- **It's only a button when it has somewhere to take you.** Then it has an arrow. On the right page, with the thing itself in view, it's a plain line of text. It gives papers and rough times, never how many taps are left.
- **When it comes or goes, Announce and Urgency move.** For three seconds they ignore a press that comes straight after a stamp, so nobody goes into urgency by accident.
- **The walkthrough has three steps, not five.** Tips marked `dup` repeat the Next bar, so phones skip them.
- **A shorter screen of the same width is the keyboard opening,** not the phone turning.
- **A window that's short and narrow is a computer zoomed a long way in,** not a phone. At 300% or 400% it's about as wide as a phone and half as tall, so everything between the top bar and the tabs scrolls together. `shape()` calls it `squat`.

### On an iPhone or iPad

- **Safari can delete a game nobody has opened for a week.** It's Safari's rule for every website, and games opened from the Home Screen are exempt.
- **The game says so once,** in a box after the first election, a minute into a term. It's always in Settings, as “Keep it on your Home Screen”. Other browsers and computers never see it.
- **The Home Screen keeps its own save,** so it starts empty. The box saves a copy first, and the welcome there has a button to open it.
- **`onApple()` in `src/panels.js` works out which one it is.** When it isn't sure, it says nothing.
- **iPhones before iOS 26 need the page to ask** to open as an app. Without `apple-mobile-web-app-capable` in `src/page.html`, their icon would open Safari, and Safari's save.
- **The icon is drawn in `docs/icon.svg`.** The Beehive in Settings is the same drawing. If it changes, make `apple-touch-icon.png` again: 180 by 180, with nothing see-through.

### How long it takes

**These are simulated players, not real people.** Each figure is the middle of 30 games of version 1.0.0, picking Budgets at random. Version 30 took about 3 h 40 min and 24 terms of active play, or 9 h 15 min and 38 terms of casual play.

| Milestone | Active play | Casual play |
|---|---|---|
| First election | about 30 min | about 1 h |
| Level 10 | about 1 h 20 min | about 2 h 55 min |
| First clause | about 1 h 30 min | about 3 h 30 min |
| Constitution finished | about 3 h 30 min | about 7 h 35 min |
| Terms played | about 14 | about 23 |

- **The first clause is the longest wait.** After it, an active player writes one every 15 to 45 minutes, and a casual one every 30 to 90 minutes. More than half the game comes after it.
- **Shortcuts catch up with you.** Taking every one makes an active game about 24% longer, and the government falls in most of them. Honest and coin-tossing players never fell in 15 games each. The table is for the honest way.
- **Ignoring bills, partners and the Other Leader costs about 10%.** Active games are 8 to 9% longer and casual ones 9 to 11%, a little under the 10% aimed for. Making elections harder shrank the gap.
- **Watch the Top-Heavy Budget.** Taken every term, it's the fastest or second fastest for everyone. The rules don't allow that, because last term's Budget isn't offered.
- **The Automatic Doors build is no longer a different game.** Farmers, Stationery, the DIY Budget and the stamp clause behind the Minister for Automatic Doors. Over five games each it finishes in 188 minutes of active play against 204 the usual way, and 454 of casual play against 439. The minister makes three to five times what the floors do. Before their stamps had a limit it was about 240 times.
- **Leaving the tab open is the same as closing it.** A casual player who leaves for 12 hours after every half hour finishes in about 5 h 25 min at the screen either way. With the tab left open it used to be about 5 h.

To run them again: `node tests/pacing.js`, or `node tests/habits.js` for five styles of play. `node tests/pacing.js 1 1 diy 1 doors` plays the Automatic Doors build.

### What's been checked

| Where | What |
|---|---|
| Chromium | Every test, on every pull request |
| Firefox and WebKit | 72 checks each, on version 1.7.0. WebKit is the engine inside Safari, but it isn't Safari |
| A real iPhone | Versions 29 and 30, the 1.0.0 beta on an iPhone 17 Pro, and the 1.7.0 beta, by the owner |
| A real Android phone | Version 30, by the owner, and the 1.0.0 beta |
| A real Mac | The 1.0.0 beta |
| New players | Three tried the 1.0.0 beta. No problems, the owner said on 24 December 2026 |

## Rules that are easy to break

**Saves.** They hold these by position, so only ever add to the end of the list:

- floors and their six reforms each, briefings (national, regional and campaign stops), honours, question time questions and scandals
- regions, and each region's three projects (the lines regions say on election night, `DECLARES`, are in the same order)
- what each partner `wants`
- the walkthrough's steps

They hold these by id, so never rename or reuse one: reforms, ministers, partners, the ministers partners bring, clauses, challenges, promises, Budgets, tips, stories and their parts, bills, the Other Leader's lines, the kinds of goal, and the steps in the visitor count (`MILES`). Never change the save name, `beehive-save-v1`.

The browser holds six more things beside the save, each named after it: `-last` is the game put away when you start over or open a copy, `-unreadable` is a save that couldn't be opened, `-kept` counts how often the browser has been asked to keep the game's storage, `-tab` says which tab is playing, `-move` is there only while two games change places, and `uncounted` (after `beehive-`, not the save's name) is there if this browser is left out of the visitor count. The beta has its own of each. A game put away is a whole save, so everything above applies to it too.

**Anything that replaces the game goes through `bringIn()`** in `src/storage.js`, which puts the game being played away first. Both games are written under `-move` before either slot changes, and `endMove()` finishes the change from it, so a refused write or a closed page can't leave a game in neither. Every write is read back, and a damaged save is never written over without a spare copy (`canWrite()`). Only one game is kept, so the box must say which one goes. Don't add another way to replace a game, or to write the save, around these.

**Briefings.** At least one choice must be free, so nobody gets stuck. A test checks it.

**Stories.** The words are in `TALES` in `src/tales.js`, and the numbers in `PAY` and `TALE`. If the balance is off, change the numbers. Titles fit 40 characters, text 95 and buttons 32. A button says if its story may come back, and the waiting stops while the game is closed or in the background. The Diary Secretary never answers one, because the popular choice is the shortcut.

**People have titles, not names.** Write the Backbencher or the Other Leader, never an invented name. Headlines drop “The”. The ids and names in the code, such as `BUSTER` and `HUGH`, stay as they are.

**Bills, the partner and the Other Leader.** The words are in `BILLS`, `BUSTER` and `LINES` in `src/tales.js`, and the numbers in `BILL`, `FAVOUR` and `HUGH`. They're saved as `S.bill`, `S.give` and `S.line`, and all three are cleared by an election. `S.card` is the last part whose card has been read. The Diary Secretary never answers a bill or a partner.

**A partner's own minister.** The words are in `GUESTS` and the numbers in `GUEST`, in `src/content.js`. They're saved as `S.guest`, which an election clears, and `S.met`, the ones who have asked, so new ones come first. Each partner has three. Their trouble uses the same briefing as your own ministers' trouble, and the Diary Secretary never answers it.

**The building.** `drawHive()` in `src/view.js` draws it, measured from a photo taken on the forecourt. Every level keeps 16 windows, because the lights count them. The legacy picture copies the same shapes, so use only plain fills, lines and the `round` shading. `tests/building.js` checks both.

**Topical headlines,** in `TOPICAL` in `src/content.js`. A situation can be familiar, but change every name, number and object. Balance the government with The Other Lot. Leave out anything where people were hurt, lost work or were singled out for who they are.

**This week's headlines,** in `headlines.json`. They follow the same rules as the topical ones, and change every week without a release. [RELEASING.md](RELEASING.md#this-weeks-headlines) has the steps. `readWeek()` in `src/view.js` reads the file when the game opens and every hour, and `thisWeek()` picks the ones to show.

- `on` is what's running. Each starts on the Monday in `since`. If a week's approval is missed they carry on, but none runs for more than five weeks.
- `rested` is what has been taken out. Nothing is deleted, and one can come back with a new `since`.
- They join the topical headlines, so new players don't see them until they've learned to play. Nothing about them is saved.
- `tests/headlines.js` checks every change: length, dates, repeats, and that each one fits on the smallest phone.

**The feedback form** accepts only `Computer`, `Tablet` or `Mobile`, spelt exactly like that. `device()` sends nothing when it isn't sure. The game doesn't say where the form is kept, which is the owner's choice.

**The visitor count.** `VISITS` in `src/content.js` holds the key, and `report()` in `src/panels.js` sends it. It sends `opened`; `came_back` when they return on a later day, from `reportBack()`; each of `MILES` the first time a player gets there; and `stopped` if the game stops itself, from `reportStop()`. Don't send anything else without changing what `about()` and `PRIVACY.md` tell players. Aptabase's free plan stops counting at 20,000 a month, so count steps, not presses. Only the live address counts: never the beta, a downloaded copy or a test. The owner's own browsers can be left out: seven taps on the version in About Beehive, once in each browser, and once more in the game on the Home Screen, which keeps its own storage.

**A clause on trial.** The three are in `DRAFTS` in `src/content.js`, and each draft is the `t` of its clause. It must stay weaker than the clause, or writing the first one feels like a loss. `S.trial` is saved by id and never cleared: `onTrial()` ignores it once a clause is written.

**Budgets.** One that can't help is never offered, using its `can` rule. A new challenge that switches something off may need one too. The three on offer are saved, so reloading doesn't change them.

**Phones.** Give anything you press 44px, and run `tests/phone-sizes.js`. It looks for anything cut off, covered or too small.

**The ring round the keyboard's place** is only drawn once a key has been pressed (`ringOn()` in `src/view.js`, and `.byhand` in `src/style.css`). An iPhone draws it wherever a script puts the keyboard's place, even after a finger, so every box opened with its first choice ringed. Don't take the outline off anything to hide it: a keyboard player needs it. A box with nothing to choose opens on its way out.

**Windows' high contrast mode** takes away background colours and shadows. Anything new that's drawn with one, such as a bar or a dot, needs a line in the `forced-colors` part of `src/style.css`.

**Keyboards and screen readers.** `tests/access.js` covers them. A list that's redrawn when you press something in it loses the keyboard's place, so it needs `keepPlace()`, as Reforms and Cabinet have. Every box needs an `h2`, because that's what a screen reader calls it. A button's `aria-label` starts with the words you can see on it. A new one-letter shortcut goes below the `S.keys` line in the key handler, so the switch in Settings turns it off.

**Seeing it.** `tests/seeing.js` covers this. Never tell things apart by colour alone: the regions have arrows too. The keyboard's outline is kōwhai on green and copper on white, and needs 3 to 1 against what's behind it. `highC()` says whether High contrast is on, because until a player touches the switch it goes along with their device.

**Papers a second.** `baseFps()` is the floors alone, and prices and rewards are worked out from it. `speed()` adds the Minister for Automatic Doors, and is only for showing.

**Where a click stamps.** `tests/stamping.js` covers this. The stamp button is as wide as the sky. With a mouse it takes no clicks itself: they go to `#hit`, the building's outline, and `#hitF`, the flag's, which `drawHive()` in `src/view.js` draws from the same rings as the building. So a click on the sky does nothing, and a change to the drawing needs the outline changed with it. A thumb still gets the whole button, and so does the keyboard. The outlines stay outside `.bld`, because a stamp squashes the building and the legacy picture paints everything in it. A test that stamps should press the building, not the corner of the button.

**The line above the Beehive** gives papers a second. What a stamp is worth is on the flying paper, so the line only says it when Flying paper is switched off.

**Switches in Settings** need an entry in `SWITCHES` in `src/view.js` and a button in `src/page.html`.

**Source.** Edit `src/`, run `node build.js`, then `node tests/run.js`. For other browsers, `python3 tests/browsers.py firefox` or `webkit`. The tests need Playwright and Selenium.

## Why it works this way

- **One file, no server.** Anyone can keep a copy. The live game counts visits and how far players get. Nothing else about a player leaves their device unless they send it.
- **The visitor count says how far, not who.** The owner chose [Aptabase](https://aptabase.com) on 24 December 2026, to see how many people play and where they stop. It never gets the prime minister's name or the save. It's always on, which was also the owner's choice, and the info button in Settings says what it counts. On 31 December 2026 they added the tour's steps, coming back, errors that stop the game, and a way to leave out their own visits.
- **One thing at a time.** Players said it was overcrowded. So there are five tabs, briefings and incidents take turns, and new things arrive a term at a time.
- **Say it before you press it.** Most early feedback was that people couldn't tell what something did. Buttons show their result first, and “Why?” explains papers and approval.
- **An election can be called after 11 minutes,** so a term is at least 14 with the campaign. Terms had once shrunk to about 3 minutes, too short for a Budget, a promise or a debate to matter. Fewer, longer terms make each one count, and clauses at 80 seats keep the whole game about as long.
- **A government falls in front of you.** The box waits until you're there and nothing else is open, and any choice that can cost confidence says so first.
- **Question time waits for you.** You get 45 seconds to go in, and the clock stops while a box is open or the game is in the background.
- **A hidden tab is time away.** After two minutes out of sight a tab's clock stops, and coming back counts the gap as a closed tab's would be: slower, and for a limited time. It used to run at full speed for as long as it stayed open, so on a computer the reforms for time away did nothing.
- **Coming back says what's ready.** “Back from the bach” gave one number and a button. It now lists up to three things as well, and pressing one takes you there without spending anything. What won't keep comes first, as one row that names the kind of thing and never what it's about: talks, a lost confidence vote, a scandal, a minister in the news, question time, a campaign stop or a briefing. Then the biggest decision, such as open polls or a clause, then the best thing your papers will buy, then other decisions, then the second-best buy, which starts “Or” because it's the same papers, then Urgency. It says what's there, not what to do, like the bar. `onDesk()` in `src/game.js` picks them. It leaves out what a minister is about to do for you, and points only to things already on the page.
- **The browser tab says what's waiting,** on a computer, while you're looking at another one: a briefing, question time or open polls. In view it's always the game's own name, because that's what a bookmark keeps.
- **Sharing is up to the device.** “Share it” on the legacy page opens the device's own share sheet with the picture, and only shows where the browser can share one. It sends nothing else, because an iPhone given a picture and words sent only the words. So the game's address is on the picture. The game isn't told where it went, and doesn't count it.
- **Urgency is rare and worth it.** Its button turns up with Announce, before the first briefing, so players know it's there. After that it's greyed out until it's ready. It triples everything for 3 minutes, costs 15 approval and takes three hours to be ready again, through elections and time away. However much is stacked up, it never takes less than half an hour. It used to be 30 seconds for 8 approval every three minutes, which paid 7.5 seconds of papers a point. Briefings pay 8 to 25, and about 12 in the middle. It now pays 24. Over three simulated games each way the time to the ending moved less than it does from one game to the next. Nobody is asked to promise to stay out of it while it can't be used.
- **One minister can't replace the building.** The Minister for Automatic Doors' stamps count up to five times over. Five is what the Minister of Stationery gives, so the pair still works. With no limit, everything that multiplies stamping stacked to 225 times.
- **Replacing a game keeps it.** Starting over and opening a copy both said they couldn't be undone, and they couldn't. The game being replaced is now put away, and Settings brings it back by swapping the two.
- **A game that goes wrong stops.** Three failures in a row and it stops running and saving, and says so. A game that quietly freezes keeps saving whatever it has.
- **A draft before the first clause.** It's the longest wait in the game, and nothing new arrived after term 6. A casual player reaches 40 seats at about term 7. It takes the place of a locked box that said “Needs 80 seats”. It's there for something to choose, not to hurry anyone: the whole game takes as long as it did.
- **Five clauses, not thirteen.** Casual games took nearly 14 hours. The other eight are there to carry on with.
- **Pick one Budget of three.** It began as five sliders, and every split we simulated finished in about the same time.
- **Treasury help stays gentle.** Stronger help hardly shortened casual waits, and let active players finish about an hour sooner.
- **Every part changes a rule.** The second half used to be the first half again. Each clause now brings something new to decide, and it replaces something instead of adding to the pile.
- **Three steps on phones.** The owner found the longer walkthrough too long. Nothing slides or scrolls by itself.
- **Settings holds only what people come for.** Statistics are in Record, under Progress.
- **Invented politics.** Avoiding real people and parties ages better and doesn't take sides. The people are titles because the joke is the job. This week's headlines start from real news, but keep to the same rule.
- **Headlines once a week, and never by themselves.** The owner chose a weekly approval on 24 December 2026. A joke that went live unread could be wrong, or land on a bad day.
- **“What's new” shows one release.** Nobody needs to catch up on old ones. `CHANGELOG.md` keeps them.
- **“What's new” is a summary.** Version 1.6.0's list had grown to ten lines, and the owner asked on 25 December 2026 for long lists to be summarised and kept funny. A release gets five lines at most, and `CHANGELOG.md` has every line.
- **The beta shows “What's new” to everyone, each time it's updated.** People open the beta to try what's new, so the owner asked on 25 December 2026 for the box to come back there. New players see it ahead of the welcome, as everybody did before version 29. `build.js` gives each beta a mark of its own, and the beta remembers that mark instead of the build count. The live game is as it was: once per release, and new players go straight to the welcome.

## What's next

1. **Feedback on version 1.0.0.** Fix anything broken as it turns up. After two weeks, read all of it and choose what to change.
2. **Choose what to build next** from the [options](#options) below. None is agreed, and nothing is built.

For later play tests, [PLAYTEST.pdf](PLAYTEST.pdf) is the guide. It passes if a new player can say what to do next, and why, without help.

**Ask players:**

- Does a campaign feel like an event or a wait? Do they do anything different in the first 100 days?
- Does it feel calm, and is anything hard to find?
- Do they stop to think about the three Budgets, or take the first?
- Does each of the five parts feel different, or do bills, partners and the Other Leader blur together?
- Is it still fun in hour four? Nobody has told us yet.

## Options

None of these is agreed. The owner picks. Each should replace something, not add to the pile.

| Option | What it is | Size |
|---|---|---|
| **A campaign you run** | Send a bus to five regions, in place of random stops. There's a mockup, not yet signed off. [More below](#a-campaign-you-run) | Large |
| **A reason to keep governing** | In simulated games, active players finish soonest by calling every election the moment they can. Staying past 11 minutes should sometimes pay | Not sized |
| **A choice when you catch a kererū** | Now it's a sack of papers or a productive mood, by luck. You'd pick | Not sized |
| **Dress the Beehive** | Flags, lights and seasonal decorations, earned through honours | Medium |
| **Today's order paper** | One small challenge a day, picked from the date, so it needs no server. Missing a day costs nothing | Small |
| **The scrapbook** | Headlines, quotes and incidents you've seen, with gaps for the ones you haven't | Small |
| **Personal bests** | Fastest first election, biggest win, longest government, kept on the device | Small |
| **An app store version, or leaderboards** | It can already go on a Home Screen. Leaderboards would need a server | Not sized |
| **Te reo Māori version** | It needs a fluent speaker to translate it, not a machine | Not sized |

### A campaign you run

A campaign is three minutes of random stops, and there are only eight. A simulated active game shows about 63 stops, so each one comes up about eight times. This makes the campaign something you play:

- **The regions map takes the Beehive's place** until election night. On a computer, the Beehive moves to the corner.
- **You send a bus to five regions.** Each region is yours, undecided or theirs, depending on its mood. At a stop, pay to be sure of it, or take a free 50/50.
- **Regions win seats.** Each one that's yours adds to the result, with its own line on election night. For now, a region's mood decides who declares for you, not how many seats you win.
- **It replaces the random stops** once the regions are open. New players keep those until then.

**To settle first:**

- **A bus for The Other Lot?** It would show its next stop and take regions off you, so you choose between winning a region and defending one. Suggested, not decided.
- **The balance.** The mockup adds 4% more seats for each region, which is a guess. Run the pacing simulations before and after.
- **Your own stories.** They're half the stops in the last part, and need a place on the map.
- **Small phones.** On an iPhone SE in Safari, the map is too small to press, so it needs a simpler layout.
- **The words.** Each of the 16 regions needs a stop of its own.
- **The version.** The game would play differently, so it's probably a major release, with a beta.

## Not planned

- Real politicians or parties
- Paid upgrades, ads or timers you can pay to skip
- Jokes at the expense of Māori culture, Te Tiriti or any community. The target is bureaucracy
