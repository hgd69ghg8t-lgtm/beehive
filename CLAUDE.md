# Beehive

**`main` is live to players. Read [RELEASING.md](RELEASING.md) before changing anything, and follow it.**

- Never push to `main`, merge a pull request or publish a release. The owner does that.
- Work on a branch and open a pull request. Never skip or weaken a test.
- Edit `src/`, never `index.html`. Then run `node build.js` and `node tests/run.js`, and commit the built `index.html` too.
- Never lose a save: add to the end of lists that saves refer to, and don't change ids or the save name.
- Each release needs an entry at the top of `CHANGES` in `src/content.js`: `v` is the build count, up by one, and `ver` is major.minor.fix. Players see `ver`. The list holds only the latest release and its fixes, so a new major or minor release replaces what's there. An entry is a summary, five lines at most and still funny. `CHANGELOG.md` has every line.
- `node build.js beta` writes `beta/index.html`. Only commit it in a pull request that puts out a beta.
- Every release goes on the beta first. Don't say a release's pull request is ready to merge until the beta is showing it.

## Saving tokens

- Helpers (subagents) run on Opus, even when the chat doesn't: pass `model: "opus"` when you start one.
- Helpers never wait for long test runs. They finish and report back, and the main chat runs the tests.
- Use at most 3 helpers for a job and one round of review, unless the owner asks for more.
- Before starting a job, check that no other chat is already doing it: look at the open pull requests and recent branches.

`ROADMAP.md` explains how the game works and why.
