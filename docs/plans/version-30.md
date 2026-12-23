# Version 30: The Short Version

One major release: bug fixes, a simpler game with a clearer goal, the new Budget and a phone layout.
It follows `CLAUDE.md` and `RELEASING.md`, with one exception below. This file replaces the earlier Budget brief.

It follows version 29, the urgent phone fix, which must be live first. The bunker isn't in this release: see `bunker.md`.

Build count **30**, `ver` **0.29.0**. It isn't 1.0 yet, and `SHOW_VER` stays off.

## How it goes out

1. **First, the beta.** Build everything on a branch from the latest `main`, and open the live pull request, marked "Don't merge until the owner says". Then open a second pull request that changes only `beta/`. The owner merges that one.
2. **Then live,** once it works on the owner's iPhone and on an Android phone. Only fixes go in after the beta is out. The live pull request must match the beta, and `main` must not have moved on without it. The owner merges it.

**The owner's exception:** the beta can run for one day, not seven. Everything else in the rules still applies: every test, older saves, Firefox and WebKit, pacing before and after, a real phone and three testers. Say in the pull request which of those are still to do. Never tick one that nobody has done.

Work in the order below, with a commit for each part. **If a part isn't right, leave it out and say so. The phone layout stays: the others wait for it.**

## 1. Bug fixes

- **Big numbers without commas.** The Election tab shows "15522 overhang seats", "15642" and "+31884%". Use `fmt` for every seat count and percentage a player can grow.
- **Messages cover the news.** On desktop, pop-up messages sit over the headline. Put them just below the news bar.
- **A lost release note.** Version 25 in `CHANGES` says `fixed:`, but the game reads `fix:`. Correct it, and add a test that every entry uses only known fields.

## 2. A clearer goal

- **A goal line on the main screen,** under papers per second, from when the Election tab appears. Pressing it opens Election. On phones it goes on the Beehive tab, under the news.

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

## 5. The phone layout

The approved mockup is beside this file on the branch `claude/modest-cray-dw1bxw`: `docs/mockups/phone-portrait.png`, `phone-landscape.png`, and `phone.html` to try. Match how it looks and works, but don't copy its code: it's patched over version 28. It settles issues 10 and 11.

**When:** screens up to 900px wide, or up to 500px tall. Desktop doesn't change. Check an upright tablet too, which gets this layout.

**The frame**
- The page never scrolls, bounces or zooms by itself. Only lists and boxes scroll. Never block pinch zoom: some players need it.
- Keep clear of the notch, the home bar and Safari's floating address bar, whether that bar is showing or tucked away.
- Turning the phone keeps the tab, any open box and anything typed.

**Upright, from the top**
- Papers and papers per second, approval and its bar, Progress and Settings. Pressing papers or approval opens its "Why?" panel. The bar keeps the opposition's mark.
- The open tab fills the middle.
- The Next bar, with a stamp button at its right on every tab but Beehive. If Next is switched off, the stamp button stays.
- Five tabs with icons and words: Beehive, Floors, Reforms, Government, Election. They appear as they open up, as now.

**The Beehive tab** holds the news, the goal line, the building, both action buttons and the in-tray. The building stays the same size when a briefing arrives, so nobody taps the wrong thing.

**Sideways:** news, building and Next on the left, the open tab on the right, and tabs down the right edge. The building is always there to stamp. The Beehive tab shows the action buttons and in-tray.

**Nothing gets lost by being on another tab**
- The Beehive tab shows a dot when a briefing is waiting. For question time it shows the seconds left.
- Kererū fly across whichever tab is open. Only the bird itself catches taps.
- The parts of the term, and the line about the Other Lot, move to the top of the Election tab. During a campaign, show the countdown above the tabs.
- Messages appear just below the top bar.

**First minutes**
- Two full screens: the welcome, then "What should we call you?" with the box at the top, clear of the keyboard. New players don't see "What's new".
- The walkthrough card stays at the bottom, or on the half you aren't using when sideways. It never covers what it points at, and never scrolls the page. Each step opens the right tab.
- One-off tips use the same card, and point at the phone's own buttons.

**Boxes** slide up from the bottom, or fill the right side when sideways. Their buttons can always be reached.

**Sizes:** right at 360px wide and up, upright and sideways, at all three text sizes and in high contrast. Usable at 320px, where the mockup is still rough: no overlaps, nothing cut off. Anything you press is at least 44px tall. Tabs, dots and bars are read out properly by screen readers.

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

  Those come from a prototype without the promise or announcement changes. If you land outside them, say so and don't tune it quietly.
- Phone tests with real taps and swipes, upright and sideways, at 320, 360, 390 and 430 wide: the page never moves, the whole walkthrough can be finished, nothing overlaps, and turning the phone keeps your place.
- Every suite, Firefox and WebKit, and screenshots of each changed screen at desktop and phone sizes.

## Words

"What's new", from the player's side:

- **New:** a layout made for phones, with tabs by your thumb. Pick one of three Budgets. The main screen shows what you're aiming for.
- **Better:** five clauses finish the constitution, written one at a time. The Next bar stays all game, and can be turned off in More options. Promises are now one of your goals. Challenge terms open after the ending.
- **Fixed:** the faults above.

Update `ROADMAP.md` and `README.md`.
