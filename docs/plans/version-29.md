# Version 29: urgent phone fixes

A fix release for issues 8 and 9, out as soon as it's ready. Build count **29**, `ver` **0.28.1**.
Only these fixes. Everything else is in `version-30.md`.

## 1. The screen zooms in on the name box (issue 9, and most of issue 10)

`.named input` in `src/style.css` has `font:600 17px/1.3 inherit`. That isn't valid, so the browser ignores it and the text is 13.3px. iPhones zoom in on any box under 16px and don't zoom back out, which then breaks the walkthrough.

- Make the text 17px, in the game's own font.
- Don't stop people zooming in themselves.
- **Test:** every box a player can type in is at least 16px, at every text size.

## 2. The page scrolls behind boxes (issue 8)

- While a box or the welcome card is open, the page behind it stays still, on iPhones too. `overflow:hidden` alone may not be enough there.
- When it closes, the page is where the player left it.
- Long boxes still scroll inside.
- The later walkthrough steps move the page themselves, so don't hold it still for those.
- **Test:** swipe on and around an open box. The page doesn't move, then does once it's closed.

## 3. New players go straight to the welcome

Someone with no saved game shouldn't see "What's new" first. Mark it as seen, so it doesn't appear until the next release. Returning players still see it. The "First time here?" line can go.
- **Test:** a new player, a returning player, and a returning player who missed several versions.

## Before it goes live

- Every test, WebKit, and older saves.
- **The owner checks it on a real iPhone.** The zoom can't be reproduced in our tests, so say that in the pull request.
- Put "Fixes #8" and "Fixes #9" in the pull request. Leave 10 and 11 open for version 30.
- The entry's `fix` list: "The screen no longer zooms in when you type your name on an iPhone." and "The page stays still behind open boxes."
