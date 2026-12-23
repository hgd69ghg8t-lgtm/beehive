# Tidy-up: README, roadmap and spare files

**Start only once version 30 is live** (pull request 13), from the latest `main`.

One pull request. Players see no change, so there's no version number and no "What's new" entry. Don't touch `src/`, `index.html`, `beta/` or `tests/`.

Checked against the version 30 branch on 23 December 2026. Version 30 has already updated the README's release notes, added `CHANGELOG.md` and taken a new screenshot, so this is what's left. Check each point again before changing it.

## 1. `README.md`

It's in good shape. Keep its length and its jokes.

- **Retake `docs/screenshot.png` in full colour.** Its colours were cut down to save space, so the red News tag looks brown. Keep it under about 700 KB.
- **Correct its description.** It says "at night, with question time about to start", but the picture shows daytime and a ferry briefing. Either match the words to the picture, or take the night one again.
- **Add a phone picture** beside or below the desktop one, since phones are the news. Use a real screenshot of the Beehive tab, with a plain description for screen readers.
- **Say it works on phones,** in one line under Play: upright or sideways, in the browser, nothing to install.
- **Play offline** is for computers. Say so, and point phone players to the link.
- **Say what you're aiming for,** in one line near the top: win 61 seats, then write five clauses of a constitution.
- **Check the facts:** the newest release is described correctly, every link works, and both pictures match the live game.
- Don't mention Google or a form. The feedback link stays as "Tell the Beehive".

## 2. `CHANGELOG.md`

- Check every release from 22 to 30 is there, in order, and agrees with `CHANGES` in `src/content.js`.
- Otherwise leave it.

## 3. `ROADMAP.md`

Cut it to three parts: **how the game works now, why it works that way, and what's next.** At the moment it's mostly a history of finished stages. `CHANGELOG.md` has the history.

**Correct**
- It says 51 honours. There are 54. Count the rest in the game too.
- "It has not been tried on a real Mac or iPhone." It has been played on the owner's iPhone. Ask the owner which other devices have been checked, and don't guess.
- The play test is listed as both done and still to do. Three new players are still needed, unless the owner says otherwise.
- "Decisions for you" asks whether to put the game on a website. It's there already.
- "Suggested order" starts with the Caretaker Update, from version 19. The order now is: the play test, then the bunker (`docs/plans/bunker.md`), then ideas nobody has agreed yet.
- Election counts under The Full Term don't match the newer table. Keep only the table.
- "Worth watching" says the second clause is about an hour's wait. Check that against version 30, or take it out.

**Keep**
- Every rule someone could break by accident: what saves refer to by position or id, one free choice in every briefing, how to write topical headlines, the device names the feedback form accepts, and the 44px rule on phones.
- The reasons behind big decisions, in a line or two each.
- Ideas not built yet, shortened but none dropped, and "Not planned".
- The note that te reo Māori needs a fluent speaker.

## 4. `RELEASING.md`

- It says players see the version number. They see the build count until the owner switches `SHOW_VER` on.
- Change nothing else. If something else looks wrong, say so in the pull request.

## 5. The play test guide

Update `docs/playtest.html`, make `PLAYTEST.pdf` from it again, and keep the same number of pages. Version 30 changed the page but not the PDF, so they don't match.

- Go through every step on a phone and a computer, and correct anything that's different. New players no longer see "What's new", and phones have a shorter walkthrough.
- Ask whether they noticed the goal line, and what they think it means.
- Keep the rule about not writing down names.

## 6. Spare files

- Delete `docs/screenshots/`: 32 pictures, 2.7 MB, only there for pull requests. First check that nothing in the repo uses them, and that the old pull requests link to a fixed commit, so their pictures still show.
- Bring `docs/plans/bunker.md` across from `claude/modest-cray-dw1bxw`. Leave the finished plans and mockups there.

## Leave alone

- "Accept the biscuits" appears in two briefings. It may be a running joke.
- The licence, branches, tags, releases and the repo's description. The owner looks after those.

## Before opening the pull request

- `node build.js` leaves `index.html` unchanged, and every test passes.
- Every link works, and every file and setting mentioned exists.
- Look at the README on GitHub, on a computer and a phone, and at each page of the PDF.
- In the pull request, show the new README pictures and list what was cut from the roadmap, so the owner can ask for anything back.
