# Releasing Beehive

**Anything on `main` is live to players within minutes.** These rules make sure it's meant to be.

## The five rules

1. **Nobody pushes to `main`.** Every change gets there by pull request, including wording.
2. **The owner merges.** Claude chats can write the code, test it and open the pull request. They never merge it, and never publish a release.
3. **Tests pass first.** Never skip or weaken a test to get a release out.
4. **Never lose a player's save.** If a change might, it doesn't ship.
5. **One new version at a time, and the beta gets it first.** Every release, fixes included, goes on the beta before its pull request for the live game is called ready.

## Which number goes up?

Versions are **major.minor.fix**. When a release fits two rows, use the higher one.

| Type | Example | Use it when | Not for |
|---|---|---|---|
| **Major** | 1.6 to 2.0 | The game plays differently: a new system, a new ending, or pacing that changes how long a game takes | A big pile of small things |
| **Minor** | 2.0 to 2.1 | There's something new inside the game as it is: briefings, reforms, honours, a layout change, small balance changes | Anything a returning player would have to relearn |
| **Fix** | 2.1 to 2.1.1 | Something was broken and now works, including typos | New content, however small |

- Numbers aren't decimals. After 2.9 comes 2.10, and 3.0 only when the game really changes.
- Changes players can't see, such as the README, tests or tidying the code, need a pull request but no version number.
- The game also keeps a plain build count (26, 27, 28), which goes up by one every release. It decides who sees "What's new". Players see the version number.
- "What's new" shows only the latest release, and any fixes to it. A new major or minor release replaces the entries in `CHANGES`, in `src/content.js`, and a fix goes on top of them. `CHANGELOG.md` keeps them all.
- "What's new" is a summary. A release gets five lines at most: when more than that changed, group them and keep the jokes. `CHANGELOG.md` has every line.

**1.0 is the first release made under these rules.** It's ready when `main` is protected, there's a feedback link that needs no account, the game has been checked on a real iPhone and Android phone, and three new players have tried it for five minutes each.

## What each release needs

| Step | Fix | Minor | Major |
|---|---|---|---|
| All tests pass, and `index.html` matches `src/` | Yes | Yes | Yes |
| Saves from older versions still open | Yes | Yes | Yes |
| A new test for the bug | Yes | If it fixes one | If it fixes one |
| Played on a real phone | If the bug was on phones | Yes | Yes |
| Tests in Firefox and WebKit | If it's browser-specific | Yes | Yes |
| Pacing simulations, before and after | No | If numbers changed | Yes |
| On the beta before it goes live | Yes | Yes | Yes, for at least 7 days |
| Play test with real people | No | No | At least 3, one of them new |
| `ROADMAP.md` updated | No | Yes | Yes |

**How often:** as soon as they're ready. Fixes go out once they're tested and on the beta, and minor releases once the owner has played them there on a real phone. There's no set wait. Major releases keep their 7 days of beta.

## Making a release

1. **Agree what's in it.** Write a short list in a GitHub issue. While it's in beta, the owner can add what they think of as they play. Once they're happy with it, later ideas wait for the next one.
2. **Build it on a branch,** never on `main`.
3. **Set the version** and write the "What's new" entry in `src/content.js`. Run `node build.js`. Add the same news to the top of `CHANGELOG.md`, in a line or two. `README.md` has only the latest release.
4. **Open a pull request** with the version in the title, what changed, and the steps above ticked off.
5. **Put it on the beta first.** Open a second pull request that changes only `beta/index.html`, built from the release's branch. Once it's merged, check the beta address shows the new version. Only then say the release's own pull request is ready.
6. **Owner plays it on the beta,** then merges the release.
7. **Check the live game** once it has published: it loads, shows the new version, and an existing save still opens.

That's the whole release. GitHub Pages publishes `main`, so there are no tags or GitHub releases. Players only get the online game: there's no download to offer or keep up to date.

## This week's headlines

`headlines.json` changes once a week. It isn't a release: no version number, no What's new, no change log, and no build.

1. **During the week,** a daily brief gathers the real political news.
2. **On Sunday,** Claude picks from the week, writes about six headlines in the game's style, and opens a pull request that changes only `headlines.json`.
3. **In the same pull request,** the oldest and the ones that no longer fit move from `on` to `rested`. No more than 12 run at once. Never delete one.
4. **The owner reads them and merges.** That's the approval. Nothing goes live without it.
5. **The new ones start on Monday,** and the rested ones stop once it's merged.

The rules for writing them are in [ROADMAP.md](ROADMAP.md#rules-that-are-easy-to-break). Only use a story that at least two outlets have reported, and poke fun at both sides. Don't put the real stories in the pull request, because it's public: tell the owner in the chat which story each one came from. If a merged headline turns out to be wrong or unkind, move it to `rested` the same day.

## Beta

For every release. It's where the owner tries a release on a real phone before players get it, so nothing goes live that hasn't been there first.

- It lives at `/beehive/beta/` and says **Beta** on the screen.
- It shows "What's new" to everyone who opens it, new players included, and again each time it's updated.
- **It must use its own save name.** It shares a web address with the live game, so otherwise it would open and overwrite players' real saves.
- Testers can bring their game across with **Save a copy** in Settings.
- Update the beta as often as there's something to try, new features included. For a major release, a new feature still restarts the 7 days.
- Beta goes out by pull request too, and that pull request changes only the `beta/` folder.

## Bugs

| How bad | What it looks like | What to do |
|---|---|---|
| **Critical** | Won't load, loses saves, or leaves players stuck | Stop other work. Release a fix the same day |
| **Serious** | A feature is broken, but you can keep playing | Fix release within a week |
| **Minor** | Typos, layout, a joke that doesn't land | Next release |

Record every bug as a GitHub issue, even one that came from the feedback form. Leave out players' names and contact details, because issues are public.

## When a release goes wrong

**Fix it and release again. Don't put the old version back.** An older version drops anything it doesn't recognise in a newer save, such as a new reform, and players would lose it for good.

Going back is only safe if the release added nothing that gets saved, or if leaving it up would do more damage. If it affected saves, say so in "What's new", in plain words.

## Protecting saves

- Add new floors, briefings and honours to the **end** of their lists. Saves refer to them by position.
- Never rename or reuse the id of a reform, minister, clause or partner.
- Don't change the save name (`beehive-save-v1`) or the save format number.
- For each minor or major release, add a save from the version before it to the tests.

**Moving to a new web address** leaves saves behind, because browsers tie them to the address. Treat it as a major release. At least a month before, release a version that asks players to save their game to a file, and keep the notice up until the move.

## Who decides

| Decision | Who |
|---|---|
| What goes in a release, and its number | Owner |
| Merging, releasing and going back | Owner |
| How to build it, and opening the pull request | The development chat |
| Ideas, priorities and play test plans | The strategy chat, for the owner to approve |

The strategy chat doesn't change the game.
