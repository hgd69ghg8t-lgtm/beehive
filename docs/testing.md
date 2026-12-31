# Testing

How to run Beehive's tests, what each file in `tests/` is, and how to add one.

## Setting up

You need Node 22 and one browser.

```
npm install --no-save --no-package-lock playwright@1.63.0
npx playwright install --with-deps chromium
```

That's the version the check on GitHub uses (`.github/workflows/tests.yml`). The repository has no `package.json` and no lockfile, on purpose: the game has no dependencies, and the tests have this one.

Then:

```
node build.js        # writes index.html from src/. The tests open index.html, not src/
node tests/run.js    # every suite, about six minutes
```

## What's in `tests/`

| Files | What they are | Who runs them |
|---|---|---|
| The suites listed in `jobs` in `tests/run.js` | The tests. Each opens the game and prints `pass` or `FAIL` a check | `node tests/run.js`, four at a time, and the check on GitHub |
| `night.js` | A suite that times how long election night takes to draw | `run.js`, alone, after the others, so nothing else is using the machine |
| `published.js` | A suite with no browser: what the website gives out | `run.js` |
| `run.js` | Runs the suites | You |
| `play.js` | Opens the game for every suite, with the season switched off so results don't depend on the date | The suites |
| `simulate.js` | One simulated player, seeded, so a game can be played again exactly | `simulation-rules.js`, `pacing.js`, `habits.js` |
| `pacing.js`, `habits.js` | Simulated games, to read. Slow, and they measure the game, they don't pass or fail it | By hand |
| `browsers.py` | The game in real Firefox or WebKit | By hand, before a release. Not by GitHub |
| `old-saves.json` | Saves from old versions, which must always open | Read through `play.js` |
| `out/` | Logs (`out/<suite>.log`) and pictures from the last run. Not committed | Written by `run.js` |

`node tests/run.js list` prints the suites. `node tests/run.js check` checks the list and runs nothing.

## Adding a suite

1. Put `your-suite.js` in `tests/`. Start from a short one, such as `tests/chief.js`.
2. Print `pass <what>` or `FAIL <what>` for each check, at the start of a line.
3. Add its name to `jobs` in `tests/run.js`.

`run.js` won't start if a file in `tests/` is in neither list, if a suite is listed twice, or if a listed suite isn't there. A helper that isn't a suite goes in `NOT_SUITES` in `run.js`, with a reason.

## What counts as a failure

`run.js` marks a suite `BAD` if any of these is true:

- it ended with a failure code,
- it printed a line starting `FAIL`, or a line with `CRASH`, `OFF`, a tray overflow, an overlap or a page error,
- it printed no `pass` line at all, so it can't have run,
- it took over 180 seconds.

A suite that printed a `FAIL` line ends with a failure code by itself, too (`play.js` sees to that), so `node tests/short.js && echo fine` can be trusted.

Never skip or weaken a test to get a release out. `RELEASING.md` has the rules.

## When a failure is about time

- **A suite took over 180 seconds.** The longest take about 50 seconds alone. GitHub's machine, running four at once, has taken them past 90. A real hang shows as `CRASH took over 180 seconds`. Run that suite alone before believing it.
- **`night` missed its time.** It wants sixteen regions drawn in under 20 seconds, at under 8 milliseconds each. Run `node tests/night.js` alone on an idle machine, three times if it misses. Don't average a miss away, and don't raise the limit.
- **It passes here and fails on GitHub.** GitHub's machine draws text up to 3% wider, so a layout check with no room to spare can fail there alone. The logs and pictures of a failed run are kept on the run's page as `tests-out`.

## Firefox and WebKit

`tests/browsers.py firefox` or `webkit` plays the game in the real browser. GitHub doesn't run it, so nothing else catches a change that breaks it. Run both before a release that changes boxes, timing, saving or sound.

On Ubuntu:

```
pip install selenium
apt-get install -y webkit2gtk-driver
xvfb-run -a python3 tests/browsers.py webkit
FIREFOX=/path/to/firefox GECKODRIVER=/path/to/geckodriver python3 tests/browsers.py firefox
```

- WebKit hangs with no output unless it runs under `xvfb-run`.
- Firefox needs a downloaded build and `geckodriver`: Ubuntu's own Firefox is a snap and won't do.
- Headless Firefox gives no running sound, so sound can only be checked in WebKit.
- A pass ends with the browser and a count, such as `webkit 60 of 60`: the two numbers must match.

Neither stands in for a real phone or a screen reader. Say so in the pull request if those weren't tried.
