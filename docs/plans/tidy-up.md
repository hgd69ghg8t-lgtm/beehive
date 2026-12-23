# Tidy-up: documents and spare files

**Start only once version 30 is live,** from the latest `main`. Version 30 changes some of the same files.

One pull request. It changes nothing players see, so there's no version number and no "What's new" entry. Don't touch `src/`, `index.html` or `tests/`.

This list comes from a review of `main` at version 28. **Check each point again first,** and skip any that version 30 has already dealt with.

## 1. `ROADMAP.md`

Cut it to three things: how the game works now, why it works that way, and what's next. It was 209 lines, mostly about finished work.

**Correct**
- The counts. It says 51 honours, but version 28 had 54. Count everything in the game itself, not from this file or the old roadmap.
- "It has not been tried on a real Mac or iPhone." Say only what has really been checked, and on what.
- The play test is listed as both done and still to do. Three new players are still needed, unless the owner says otherwise.
- "Decisions for you" asks whether to put the game on a website. It's on GitHub Pages now.
- "Suggested order" and every "next" list. Use the current plan: the play test, then the bunker (`docs/plans/bunker.md`), then ideas not yet agreed.
- Pacing figures. Use version 30's, and say they come from simulated players.

**Keep**
- Rules someone could break by accident: what saves refer to by position or id, at least one free choice in every briefing, how to write topical headlines, and the device names the feedback form accepts.
- The reasons behind big decisions, in a line or two each.
- "Not planned", and the note that te reo Māori needs a fluent speaker.
- Ideas not built yet. Shorten them, but don't drop any.

## 2. `RELEASING.md`

- It says players see the version number. They see the build count until the owner switches `SHOW_VER` on.
- Change nothing else. These are the owner's rules. List anything else that looks wrong in the pull request.

## 3. The play test guide

Update `docs/playtest.html`, then make `PLAYTEST.pdf` from it again. Keep it to the same number of pages.

- New players no longer see "What's new" first.
- The Budget is now pick one of three, not a split.
- Check every step against version 30: the phone layout, the goal line, promises and challenge terms.
- Keep the rule about not writing down names.

## 4. `README.md`

- Take a new `docs/screenshot.png` if the main screen looks different, and update its description to match.
- Keep only the latest few releases, with the rest in `CHANGELOG.md`, if version 30 hasn't done that.

## 5. Spare files

- Delete pull request pictures from `docs/screenshots/`. First check that nothing in the repo uses them, and that old pull requests link to a fixed commit, so their pictures still show.
- Bring `docs/plans/bunker.md` across from the branch `claude/modest-cray-dw1bxw`. Leave the finished plans and the mockups there.

## Leave alone

- "Accept the biscuits" appears in two briefings. It may be a running joke.
- The licence. That's the owner's decision.
- Branches, tags and releases. The owner looks after those.

## Before opening the pull request

- `node build.js` leaves `index.html` unchanged, and every test passes.
- Every link works, and every file or setting mentioned exists.
- Look at each page of the PDF.
- In the pull request, list what was removed from the roadmap, so the owner can ask for anything back.
