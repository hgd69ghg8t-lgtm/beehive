# Where the game's code is

`build.js` joins these files, in this order, into the one page players open. They are plain scripts that share everything, so the order matters: a file can only run code from the files above it while the page is loading. Inside a function, anything in any file can be used.

The first five were always separate. The other fifteen were one file, `src/game.js`, until it was cut along its own headings, byte for byte. Joined end to end they are that file.

| Order | File | What's in it |
|---|---|---|
| 1 | `content.js` | Every word and number: floors, reforms, briefings, honours, clauses, What's new |
| 2 | `places.js` | The regions, their projects and ministers' visits |
| 3 | `tales.js` | Stories, bills, favours, clues and the last scene |
| 4 | `scenery.js` | Weather and seasons |
| 5 | `night.js` | Election night |
| 6 | `state.js` | Save names, a new game (`fresh()`), reading a save safely (`clean()`), the list of reforms |
| 7 | `rules.js` | The parts of a term, talks, effects, prices, sums, promises, confidence and goals |
| 8 | `staff.js` | Stamping, hiring, reforms, cabinet and partners' ministers |
| 9 | `announcements.js` | What you can announce, where, and what comes of it |
| 10 | `briefings.js` | Briefings: choices, costs and results |
| 11 | `questions.js` | Question time, the debate, The Other Lot and the kererū |
| 12 | `elections.js` | Calling an election, conventions, the legacy page, election results and forming a government |
| 13 | `view.js` | Boxes, the keyboard's place, drawing, the in-tray, tabs, Settings and the news |
| 14 | `guide.js` | The walkthrough, the goal bar and tips |
| 15 | `game.js` | Time: the step that runs the game, what arrives next, the Diary Secretary, time away |
| 16 | `panels.js` | Feedback, the visitor count, the Home Screen, What's new, the Budget and the Why panels |
| 17 | `runtime.js` | One tab at a time, saving, what happens when the game goes wrong, the loop |
| 18 | `input.js` | Keys, presses, switches, resizing and phones |
| 19 | `storage.js` | Saving a copy, your last game, opening a copy, starting over |
| 20 | `start.js` | Opening the game: finish any change cut short, read the save, first draw, the timers |

## What crosses the lines

- `S`, the game being played, is made in `state.js` and used everywhere.
- `save()` is in `runtime.js` and is called from almost every file.
- `step()` in `game.js` calls into `tales.js`, `places.js`, `announcements.js`, `briefings.js` and `questions.js` to decide what happens next.
- `clean()` in `state.js` calls `cleanTales()` and `cleanParts()` in `tales.js`. A new saved field needs both a line in `fresh()` and one in `clean()`.
- The names saves are kept under are in `state.js` (`KEY`), `runtime.js` (`TAB`, `MOVE`) and `storage.js` (`LAST`). The functions using them only run once the page has loaded, so that order is safe.
- `start.js` must stay last. It runs the game.

## Adding a test

Put the file in `tests/` and add its name to the list in `tests/run.js`. A file that isn't on a list there stops the run. [testing.md](testing.md) has the rest.
