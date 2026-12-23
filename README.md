# Beehive

An idle game of government, set in a certain round building in Wellington. Stamp forms, hire staff, pass reforms, win elections, and be in the House by 2:00pm.

![The Beehive at night, with the floors you can hire on beside it](docs/screenshot.png)

## Play

Download `index.html` and open it in a browser. That one file is the whole game: nothing to install, and it works offline. Your progress saves in the browser, and Settings can save it to a file.

To update, replace the old `index.html` with the new one, keeping the same name and folder. Saved games carry on.

## Change it

Edit the files in `src/`, never `index.html`, then run:

```bash
node build.js
```

| File | What's in it |
|---|---|
| `src/content.js` | Words and numbers: floors, reforms, briefings, questions, honours, what's new |
| `src/places.js` | Regions, local projects and regional briefings |
| `src/scenery.js` | Weather and seasons |
| `src/game.js` | How it all works |
| `src/page.html`, `src/style.css` | The page and how it looks |

Two rules:

- **Never break a save.** Add new floors, briefings, questions, scandals, regions and honours to the end of their lists. Saves refer to them by position.
- **Every briefing keeps one free choice,** so nobody gets stuck.

For each release, add an entry to the top of `CHANGES` in `src/content.js`. Players see it once when they open the new version.

## Test it

The tests need [Playwright](https://playwright.dev) with Chromium.

```bash
node tests/run.js
```

`python3 tests/browsers.py firefox` (or `webkit`) plays the game in another browser, and needs Selenium. `node tests/pacing.js 1` simulates an active player, and `0` a casual one.

## What's next

See [ROADMAP.md](ROADMAP.md).

## Credits

The typeface is [Overpass](https://github.com/RedHatOfficial/Overpass), under the SIL Open Font License 1.1. Everyone in the game is made up, and so are both parties.
