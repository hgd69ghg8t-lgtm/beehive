# Version 29: The Short Version

One major release: bug fixes, a simpler game with a clearer goal, the new Budget and the bunker.
It follows `CLAUDE.md` and `RELEASING.md`, with one exception below. This file replaces the earlier Budget brief.

Build count **29**, `ver` **0.29.0**. It isn't 1.0 yet, and `SHOW_VER` stays off.

## How it goes out

1. **Today, the beta.** Build everything on a branch from the latest `main`, and open the live pull request, marked "Don't merge until tomorrow". Then open a second pull request that changes only `beta/`. The owner merges that one today.
2. **Tomorrow, live.** Only fixes go in after the beta is out. The live pull request must match the beta, and `main` must not have moved on without it. The owner merges it.

**The owner's exception:** the beta runs for one day, not seven. Everything else in the rules still applies: every test, older saves, Firefox and WebKit, pacing before and after, a real phone and three testers. Say in the pull request which of those are still to do. Never tick one that nobody has done.

Work in the order below, with a commit for each part. **If a part isn't right by the end of the day, leave it out and say so. The bunker is the first to go.**

## 1. Bug fixes

- **Big numbers without commas.** The Election tab shows "15522 overhang seats", "15642" and "+31884%". Use `fmt` for every seat count and percentage a player can grow.
- **Sideways phones.** The sticky bar with approval and tabs is 165px of a 342px screen. On short screens, only the tabs should stay put.
- **Messages cover the news.** On desktop, pop-up messages sit over the headline. Put them just below the news bar.
- **A lost release note.** Version 25 in `CHANGES` says `fixed:`, but the game reads `fix:`. Correct it, and add a test that every entry uses only known fields.

## 2. A clearer goal

- **A goal line on the main screen,** under papers per second, from when the Election tab appears. Pressing it opens Election. On phones it can scroll away with the building.

  | When | It says |
  |---|---|
  | Under 61 seats, no clauses | 12 of 61 seats to govern alone |
  | 61 or more, no clauses | 84 of 120 seats to write your first clause |
  | Some clauses | 2 of 5 clauses. 88 of 200 seats for the next |
  | Enough seats for a clause | Ready to write clause 3 of 5 |
  | Finished | Constitution finished |

- **The Next bar lasts all game.** It stops after term 2 today. Add what it's missing for later terms: write a clause, fund a regional project you can afford, and answer a warning. Add a "Next bar" switch to More options. It's on by default, but stays off for anyone who skipped the walkthrough.
- **Say what papers are for.** The first card should make clear that papers win seats, 61 seats let you govern alone, and the game ends with a constitution. Keep it as short as it is now.

## 3. A simpler game

- **The constitution has five clauses, not eight** (`FINISHED`). All 13 can still be written after the ending.
- **One clause per convention,** however many seats you hold. Remove the text about doubling seats. A save that is partway through choosing several clauses keeps them all.
- **Saves with five or more clauses that haven't finished** get the ending once, when the game next opens.
- **Challenge terms open after the ending.** Anyone who has started or completed one keeps them.
- **Announcements:** remove the "Good news" button beside "Announce something", and the "review" topic. Good news becomes free, so there is always something to say. The N key still announces good news.
- **Promises become a goal.** From term 6 for new players, the first goal of each term is a promise, tagged "Promise" and picked by the game. Don't pick one twice in a row, or one that this term's challenge makes impossible. Remove the pop-up after elections. Keeping it still wins 20% more seats, at least one. Not keeping it costs nothing, because the player didn't choose it. Promises already made in older saves carry on, and "Promises kept" and its honours still count.
- **Keep all 48 regional projects.** The third is usually the joke.

## 4. The new Budget: pick one of three

The approved mockup is beside this file: `docs/mockups/budget.png` and `budget.html`, on the branch `claude/modest-cray-dw1bxw`. Match how it looks, but don't copy its code.

- Once a term, Treasury offers three Budgets, one from each group. Pressing a card delivers it until the next election.
- Last term's Budget isn't offered. "Same as last term" goes.
- "Decide later" keeps the same three, even after reloading, so save the offer.
- A Budget can't be delivered once the campaign starts, or players would save the Lolly Scramble for polling day. Hide the dot and Next prompt then, and say why on the Budget page.
- Never offer one that can't help. Top-Heavy needs level 6 opened before. "Hands off" rules out DIY. "Deeply unpopular" rules out Feelings and the Lolly Scramble. If a group runs out, fill the gap from another, and always offer three different ones.
- Nothing mentions ten billion. It opens when it does now, and never in caretaker mode.

| Group | Budget | Joke | Gain | Cost | Effects |
|---|---|---|---|---|---|
| Speed | The Roads Budget | Cones for all. | Floors 40% faster | Approval settles 10 lower | all 1.4, base -10 |
| Speed | The Belt-Tightening Budget | The belt was over budget. | Hiring costs 40% less | Announcements lift approval by 2 less | cost 0.6, ann -2 |
| Speed | The Top-Heavy Budget | It trickles down. Eventually. | Level 6 and up 60% faster | Levels 1 to 5 at half speed | hi 1.6, lo 0.5 |
| Approval | The Lolly Scramble | Something for everyone, briefly. | +25 approval today | Approval slips 50% faster | 25 once, decay 1.5 |
| Approval | The Feelings Budget | Measured in smiles, audited yearly. | Approval settles 15 higher | Hiring costs 15% more | base 15, cost 1.15 |
| Approval | The Ribbon Budget | Open everything. Build it later. | Announcements lift approval by 3 more | Floors 10% slower | ann 3, all 0.9 |
| Style | The DIY Budget | Bring your own stamp. | Your stamps count triple | Floors 15% slower | click 3, all 0.85 |
| Style | The Bird Budget | Birds still unaware. | Kererū visit 50% more often | Urgency costs 6 more approval | bird 0.65, urgA 6 |
| Style | The Rainy Day Budget | It is always raining. | Full speed while you're away, for 8 hours longer | Floors 10% slower | away 0.5, cap 8, all 0.9 |

- Give each at least two headlines, reusing old ones that fit.
- Three cards side by side on desktop, stacked on phones. Up and down arrows as well as colour. Screen readers hear "You get" and "It costs you".
- An older save's five-way Budget keeps its exact bonuses, and shows them, until its next election.
- Refer to Budgets by id. "All eggs, one basket" becomes "Deliver the Bird Budget", in the same place in the list.
- Update the tip, both "Why?" panels, the election table and any other wording about splitting money.

## 5. The bunker

Start from the parked work, `beehive-bunker-wip.patch`. It was built on version 26, so fit it to the newer code. Keep its timing, regions, 60-second warning, honours and tests, with these changes:

- **Opening the bunker must be worth it.** Today, staff soften the damage even if you never open it. Staff should only count when you open it. Carrying on is always 50/50: +3 approval, or the full 10 approval and 20 mood lost with a clean-up.
- **The torch has no clean-up.** Its cost is 90 seconds at half speed, 3 approval and 8 mood.
- **No storms, floods, slips, quakes or volcanoes.** People here have died in them recently. Use only these six events:

  | Title | Warning | If it goes badly | Clean-up | Fix |
  |---|---|---|---|---|
  | A trampoline warning | Strong winds are due in {R}. So are trampolines. | Trampolines reach {R}. Several bounce on | Every trampoline in {R} is in the wrong garden. | Return the trampolines |
  | A possum near a substation | A possum in {R} has found a large switch. | Lights out in {R}. Possum unavailable for comment | {R} is running on one long extension cord. | Find the switch |
  | This may be a drill | Someone booked a drill in {R}. The email is missing. | Drill in {R} taken for the real thing. Rated better than a drill | All of {R} is still under a table. | Send the all-clear |
  | Fog, with intentions | Fog has reached {R}. It has a one-way ticket. | Fog closes airport in {R}. Fog offered use of lounge | Stranded travellers in {R} have eaten all the scones. | Send scones |
  | A digger beside the internet | It has parked on {R}'s “do not dig” sign. | Internet down in {R}. Neighbours meet, get on well | {R} is offline and starting to enjoy it. | Reconnect them anyway |
  | Snow, more or less | {R} may get snow, or “something white”. | Snow settles on {R}. Good jersey deployed | {R} is closed until its one snow plough is found. | Look in the shed |

- **It must fit the in-tray,** at every text size, down to 360px wide. That was the unfinished part. Put how much the staff soften in the button's small print, not in the warning.
- Only one thing uses the in-tray at a time, as now.

## Saves

- Every older save in `tests/old-saves.json` opens and keeps its seats, clauses, honours, projects and promises. Add one from version 28, one partway through a term with a five-way Budget, one with six clauses and no ending, and one partway through choosing clauses.
- Add only to the ends of lists that saves refer to. Don't remove or move the "review" topic or any honour if a save or test refers to its place.
- Damaged or unknown values never stop a save from opening.

## Tests

- Cover every rule above. Don't weaken or delete a check, except where this file changes the rule, and list those in the pull request.
- Teach `tests/pacing.js` to pick Budgets, use urgency, write one clause at a time and answer warnings. Give before and after figures.

| Rough target | Active | Casual |
|---|---|---|
| Finish the game | 3 h 15 min to 4 h 15 min | 9 to 11 hours |
| First clause | about 1 h 40 min | about 3 h 45 min |

  Those come from a prototype without the bunker, promise or announcement changes. If you land outside them, say so and don't tune it quietly.
- Every suite, Firefox and WebKit, and screenshots of each changed screen at desktop and phone sizes.

## Words

"What's new", from the player's side:

- **New:** pick one of three Budgets. The crisis bunker has a job. The main screen shows what you're aiming for.
- **Better:** five clauses finish the constitution, written one at a time. The Next bar stays all game, and can be turned off in More options. Promises are now one of your goals. Challenge terms open after the ending.
- **Fixed:** the four faults above.

Update `ROADMAP.md` and `README.md`.
