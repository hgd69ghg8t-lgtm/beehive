# Beehive

**`main` is live to players. Read [RELEASING.md](RELEASING.md) before changing anything, and follow it.**

- Never push to `main`, merge a pull request or publish a release. The owner does that.
- Work on a branch and open a pull request. Never skip or weaken a test.
- Edit `src/`, never `index.html`. Then run `node build.js` and `node tests/run.js`, and commit the built `index.html` too.
- Never lose a save: add to the end of lists that saves refer to, and don't change ids or the save name.
- Each release needs an entry at the top of `CHANGES` in `src/content.js`: `v` is the build count, up by one, and `ver` is major.minor.fix. Players see the build count until the owner says to switch `SHOW_VER` on.
- `node build.js beta` writes `beta/index.html`. Only commit it in a pull request that puts out a beta.

`ROADMAP.md` explains how the game works and why.
