# Change log

Every release from version 22, newest first. "What's new" in the game shows only the latest.

**We've changed how we number releases.** They used to be counted, up to version 31. The release after that is 1.0.0. The first number goes up when the game plays differently, the second when there's something new, and the third for fixes.

## Version 1.9.1

- The visitor count has three more things in it, so we can see where new players stop, whether people come back, and what breaks. The info button in Settings and `PRIVACY.md` both say so.
- The tour: starting it, stamping the 15 papers and hiring the first worker are each counted once a player, and the end of it says whether it was finished, skipped or waved away with "I know how to play". A replay isn't counted, and neither is anyone who was past the tour already.
- Coming back on a later day, at least four hours after last playing: "1 day", "2 to 6 days", "7 to 29 days" or "30 days or more", and whether it's the first time. It counts a tab or a phone that was left open, too. Someone who was already playing before this release has their next return counted as their first.
- If the game stops itself, what went wrong and where in the code, with the prime minister's name taken out if it's in there.
- Seven taps on the version, in About Beehive, leave that browser out of the count, and seven more put it back. It's so our own visits don't drown out everyone else's.

## Version 1.9.0: The Fine Print

- The front page at the end has a text version under the picture, headed "The front page in words": the name, the terms and seats, the headlines that were drawn and the six statistics. Before, a screen reader got the headlines alone, sometimes with one the picture had dropped.
- The clauses statistic says "Clauses written, 3 of 5" until the constitution is finished and "Constitution finished, 5 of 13 clauses" after. It said "5 of 13" and never that five finishes it.
- The latest story you finished can be a headline on the front page, by its Record title only.
- The election box says what resets and what stays. A first-term player was told "Your cabinet stays" with no cabinet. It also says "A kept promise wins at least one extra seat" when one applies.
- Seats are "Seats you hold", not "Seats, kept for good": a convention takes them all and losing the House's confidence takes 35%. The Election tab says so once confidence shows, and says what seats are worth: each of the first 120 adds 5%, and each one past 120 adds 2%.
- "What voters remember" gives its limits: the last 12 are remembered, and together they can't take off more than 75% of the seats you'd win or add more than 100%.
- With one clause to go, the Record says when a story isn't over yet.
- "Back from the bach" lists first whatever is pressing: coalition talks, a lost confidence vote, a scandal, a minister in the news, question time, a campaign stop or a briefing. It names the kind of thing and never what it's about. It leaves out a briefing the Diary Secretary is about to answer, unless a scandal will outlast the answer.
- When that box lists both staff and reforms you can afford, the second starts "Or": they are the same papers. A Budget or a free cabinet seat now goes ahead of the second of them.
- The last scene has one more line, which depends on how the last part's own story ended. A game that never finished that story reads as it did.
- Phone tabs with a keyboard: each of the two lists has its own Tab stop, and the arrow keys, Home and End stay inside one list and wrap. Sideways, Up and Down work too. Turning the phone keeps keyboard focus. Alt, Ctrl or Cmd with an arrow is left to the browser.
- Tests: three new suites (`first-election`, `souvenir`, `tab-keys`), and more checks in `back`, `finale` and `phone`.

## Version 1.8.0: In Due Course

This holds what was built as 1.7.6 and 1.7.7. Those went to the beta or were waiting for it, and never reached the live game.

- The Floors tab has a yellow dot, like Reforms, Government and Election. It shows when hiring is worth the trip: your papers would open a new floor, or add a fifth or more to papers a second, and a button there can be pressed. Being able to afford one temp doesn't count: in simulated games that was true 98% of the time or more. It doesn't show during the walkthrough.
- The ring that shows where the keyboard is now waits until a key is pressed. iPhones drew it whenever a box opened, round the first choice, as if it had been chosen. A finger or a mouse takes it away again and any key brings it back; typing in a box doesn't, but Tab does. A phone starts without it. Windows' high contrast mode keeps it.
- With no announcements ready, the announcement box opens on Back to the game. It used to open on its first choice, which was grey and could only say when the next one is ready. With one ready it still opens on the choice marked as best, or the first.
- A scandal you ride out comes back at the ordinary pace, 110 to 180 seconds, whether or not a bill is waiting. A bill due for its next stage hurried the desk along on every tick, but a scandal goes ahead of a bill, so the scandal landed instead, 3 seconds later, every time: four times in 10 seconds before it blew up, or 20 times a minute under No surprises. The bill now hurries the desk only when the next opening is its own, and has it within 3 seconds of the scandal ending. A bill waits behind a scandal for as long as you ride it out.
- Replaying the walkthrough with a bill due no longer brings an ordinary briefing every 3 seconds.
- Breaking a promise is remembered by The Other Lot, like their other four grudges: their next launch can "remind everyone about the promise you broke", for 3 more points. The line was written and nothing set it.
- An opened briefing fits the shortest phones held sideways. At 568 by 320 with the largest text, the answers could be cut off behind Decide later with nothing to say the box scrolled. Now the words scroll behind the answers, with a shadow where they go under. Where even that can't fit, the whole box scrolls and Decide later moves to the end.
- The Empty chairs card says "Your ministers do nothing in the building. They can still visit regions." That was already the rule. During the challenge the Visit box no longer warns that you go without a minister's help while they're away.
- On a computer, only the Beehive takes a click. The stamp button fills the left of the screen, so a click on the sky or the lawn beside the building stamped a paper. With a mouse, clicks now go to the building's outline, its flag where it hangs, and any basements dug. The mouse is a hand over the building and an arrow over the sky. A thumb still has the whole button, so phones are as they were, and so are Space, Enter and press and hold.
- The line above the Beehive on a computer reads "25,431 per second." and no longer adds what a stamp is worth: the flying paper says that. With Flying paper switched off in Settings, the line still says it.
- The last part's own story gets its turn. In 200 simulated games it was finished in 1; other papers always had the desk, and a coin toss could refuse it when it did get there. In the last part it now opens at the first opening, with no coin toss, and its replies go ahead of campaign stops, question time, favours and other stories. It still waits for the first briefing, a complaint, a minister in trouble, a scandal and a bill stage that is due. In the same simulation it now finishes in 96 of 100 active games and 99 of 100 casual. Every other story, and every earlier part, is as before.
- After an answer to that story, if a favour is waiting, the next briefing comes within 20 seconds. The story takes an opening the favour would have had, and a favour is gone once the campaign starts.
- That story's worst moment is a choice between votes and confidence: "−75% at the polls", or "−30% at the polls, −1 confidence". The second used to cost 2 confidence, in the part where the last clause needs all 3. A game that took it at the old cost opens as it was.
- The campaign box says "This part's own story can still reach you" in the last part, where it now can.
- The Chief of Staff hires anyone who costs half your papers or less. The rule was a tenth, so it kept nine tenths of your papers back: left alone for ten minutes it sat on three to five minutes of income, and after Hire all it could do nothing for a minute or more, which looked broken. At half it holds about a minute of income and hires 10 to 20 percent more people in that time. Best value first and five people a second, as before. In 15 simulated games before and 15 after, a game took the same time.
- Tests: the pacing simulations share one seeded player that can be repeated, with a second player that sends ministers on visits, waits for unlocks and takes time to read. The time-away simulation, which had crashed since 1.7.0, runs again.

## Version 1.7.5

- "Go to the polls?" is worked out again when you press Open the polls. If the seats, the cabinet places, confidence, a hung Parliament or a challenge's result have moved against what the box said, it shows the new numbers and asks again. More seats than quoted, with nothing else changed, goes straight through. If your only seat has gone, a box says so and takes you back to your desk; before, the button did nothing.
- What the election box promises and what election night does now come from one sum. A snap election's starting rate counted ministers who were about to lose their seats.
- If the government is due to fall, the Election button and the campaign box show that instead, and an ordinary election can no longer be held ahead of it.
- Question time and the leaders' debate are saved as they go. Loading the page again brings back the same questions, score, answer on screen and seconds left, once. Closing the tab is not a walkout; walking out is still charged, once.
- Each retraction is kept in turn instead of the latest replacing the one before. It takes back only the strategy time its own announcement added and you haven't used, oldest time first, and its fall in approval is held to 20 points. Saves from before this open with the one retraction they had, which takes back no strategy time.
- A partner who has signed for all three demands asks for nothing more that term, and one who has signed for some asks only for the rest. A save that was being charged twice for one demand is charged once when it opens.
- On a campaign, a story you've finished comes round again even when there are four or fewer to tell.
- The good van only begins when there is a partner to want it.

## Version 1.7.4

- While the announcement box is open it now follows the Other Leader's line: the advice, the choice marked in yellow and what each choice pays always agree. A press within a second of the advice changing spends nothing and says "The advice just changed. Choose again."
- The game now decides which briefing comes next before anything is taken out of a queue. A radio complaint, or the first briefing of a new game, could use up a returning story, a new story's place in the term, a bill's draft or a partner's request without showing it.
- Nothing lands on the desk while a clause is being chosen, and the waits for the next briefing and for stories stand still. Goals, promises, bills, favours and stories made in that gap belonged to the part that was ending. The new part starts once, when the last clause is picked.
- Replaying or leaving the walkthrough no longer swaps a bill goal for another or hands out a promise.
- Starting a campaign replaces a bill goal that can no longer be met before the game is saved, not a moment after. Older saves holding such a goal are put right.
- A region's word, number, arrow, colour and spoken label come from one decision. At 39.7 the map said content and the region's own panel said grumpy; the same happened at 69.7. Mood numbers now round down, the average included.
- With the question time timer off, screen readers are no longer told there are 45 seconds to go in. A new briefing is announced once.

## Version 1.7.3

- Bringing back your last game used to take the old copy away before the browser had taken the new one. If the browser refused that save, a government was left in neither place and was gone when the page closed. Now both games are written down together first, and the change is finished from that note, straight away or the next time the game opens.
- Starting over and opening a copy are done the same way. If the browser won't keep the game you're playing, nothing changes, and the last game already kept is left alone.
- The game says a game is kept, opened or back only once the browser has confirmed it. When it hasn't, the message says the browser is blocking saves. Every save is now read back.
- A saved game that can't be opened is never written over unless there's a spare copy of it. If the browser won't keep one, the box says so, and saving the damaged copy as a file lets the new game be saved.
- A box that promised to keep your game keeps that promise, even if saving stopped working while the box was open.
- A tab that has just been taken over by another tab can no longer change the saved games in the moment before it notices.
- A browser that kept the game on an earlier visit and keeps nothing now no longer says "Playing in another tab" for good.

## Version 1.7.2

- Sideways on the smallest phones, at the larger text sizes, some briefings still made you scroll for the answers. Those are now one line with an Open button, as on small phones held upright, and the two buttons stay where they are.
- Sideways, a briefing's box runs across the screen, with the two answers side by side and Decide later under them, like a joint press conference. Nothing in it scrolls.
- The briefing's box is a little tighter. On the smallest phone at the largest text, two of them scrolled when an answer said how many papers you were short.
- Other boxes with Decide later, like choosing a bill, have their full-size headings back. The briefing box had lent them its smaller one without asking.

## Version 1.7.1

- With no announcements left, the choices stay grey when you press them. They used to light up as if something had been said. Nothing had, which was at least realistic.
- The choice that answers the Other Leader waits in grey with the rest, and goes yellow again once you can use it.
- Announcements you can make are green, like the Announce button, and the ones you can't are grey. Telling them apart no longer takes a select committee. In High contrast, ready ones are dark green and the rest are white.
- On small phones held upright, a briefing's answers sat below the edge of the screen. The in-tray there is now one line over the foot of the Beehive, with an Open button, and the briefing opens in a box with every answer in reach. The answers come to you, for once.
- The box says what each answer does, greys out one you can't pay for, and has Decide later if you'd rather not. Question time counts down on the Open button.
- An empty in-tray no longer takes up room on those phones, so the Beehive is bigger. It was always that size. You can just see more of it.
- On the smallest phone, at the largest text, in a campaign, the two buttons under the Beehive scroll instead of being cut off. It's a lot to ask of four inches.
- Sideways on a small phone, long headlines lost their first and last lines. A headline too long for the strip now turns over a few whole lines at a time, and comes round again. The press gallery asked to be quoted in full.
- A headline in three pages or more stays until it has been read through once. The sideways strip is 4 pixels taller.
- Sideways, a briefing too long to sit under Announce and Urgency takes their place until you've dealt with it. Its words scroll and its answers stay in reach. Briefings were always going to come first.
- A tap just after answering one doesn't press the button that comes back under your thumb.
- On the smallest phones held sideways, at the larger text sizes, some briefings still have to be scrolled whole. There is only so much sideways.

## Version 1.7.0: Back from the Bach

- Come back from the bach to a list of what's ready, instead of one very large number.
- On a computer, the browser tab now says when a briefing, question time or the polls are waiting. You can pretend not to see it.
- Your legacy now has a Share button, where your browser allows one. Choose your group chat carefully.
- Hire all and Pass all now arrive with your first election win. If you already have them, you keep them.

## Version 1.6.2

- The Regions map has arrows for happy and grumpy, so you don't have to judge by colour. The regions still judge you by everything.
- The open tab has a yellow bar on a computer, as it already had on phones.
- The outline that follows your keyboard is copper on white, so you can see it there. It was there before, in principle.
- Empty seats have an outline, and the finished parts of the term are easier to read.
- You can turn off the one-letter keyboard shortcuts in Settings. H will no longer hire everyone without consultation.
- If your device asks for more contrast, the game starts in High contrast. You can still turn it off. The request was read and acted on. We're looking into how that happened.
- The volume slider and the number of seats you hold show up in Windows' high contrast mode. Ministers had been turning one by feel and guessing the other.
- On the smallest phones, prices and tab names are bigger, and tab names grow with the text size.

## Version 1.6.1

- Zoom a long way in on a computer and you can now read everything and reach every button. The numbers at the top had been sharing a seat, and election night was mostly a button.
- With a keyboard, answering a briefing, passing a reform or appointing a minister keeps your place. It used to send you back to the top of the page to reflect.
- Holding Enter down passes one reform, not the whole programme.
- Screen readers now hear when a kererū lands, and so does everyone else, if the sound is on. The kererū has been asked to knock.
- Screen readers now say what each box is about, which part of the term you're in, and what the second row of tabs is for.
- Voice control can find both “Why?” buttons by asking “Why?”.
- Honours and Goals can be scrolled with a keyboard in Safari. It turns out they go on for some time.
- Headlines wait while your mouse or keyboard is on them. Breaking news can wait too.
- Messages stay up for at least four seconds, and longer when there's more to read. When several turn up at once, they share.

## Version 1.6.0: Bring Your Own Chair

- Coalition partners may now want a minister of their own in your cabinet. You can say no. They've already brought the chair.
- Announcements can now go wrong. You choose what to say and where. The rest is out of your hands.
- Every floor now has its own steps to grow through. Policy analysts can reach the PM's office. Working groups can reach a talkfest.
- Reforms now says which floor gets faster. The clever name comes second, as it should.
- The game has stopped telling you what to do next. After your first election, it only speaks up when something needs a decision.
- On most phones held upright, the Beehive sits lower, closer to your thumb, and the in-tray pops up over it. The thumb was consulted.
- On phones held upright, you now stamp on the Beehive and nowhere else. The spare stamp has gone back to Stationery.
- Urgency is rarer but stronger: triple speed for 3 minutes, for 15 approval, then three hours until the next one. Members need the sleep.
- The Government tab now arrives with your first seat. Before that, it was just furniture.
- On phones held upright, messages now appear at the bottom. They've stopped standing in front of Hire all.

## Version 1.5.1

- The Diary Secretary can now cope with a campaign stop that has only one answer. It used to stop the game.
- In High contrast, you can read the buttons on Reforms and Cabinet again.

## Version 1.5.0: Unnamed Sources

- Fresh headlines every week, inspired by the real news. Names are withheld, mostly out of kindness.

## Version 1.4.2

- “Take me to the best next step” no longer stops the game during coalition talks. The best next step was the talks.
- New games start by hiring one person at a time. Some had been asking for ten, with 15 papers.
- Papers a second now counts the Minister for Automatic Doors, who had noticed.
- The Diary Secretary takes the more popular choice on the campaign trail too, and a double click no longer answers the next question for you.
- Max is back in the hire switch on small phones with bigger text. Windows' high contrast mode shows the approval bar, the edges of buttons and the tab you're on.
- An empty Reforms tab says what brings the next one. Several sentences have learnt to count to one.

## Version 1.4.1

- On an iPhone's Home Screen, turning the phone or popping out of the game could leave only the Beehive working. Everyone else is back at their desks.
- Each cabinet seat now changes hands once a term. One government had reshuffled its way down to 5% approval.
- Cabinet's buttons no longer crowd the tabs above them. Personal space has been restored.

## Version 1.4.0: Consultation Draft

- At 40 seats, halfway to your first clause, you can put one on trial. Pick one of three. Submissions have closed.

## Version 1.3.1

- Settings has an info button, with the version and what we count.

## Version 1.3.0: Kept on File

- Start over, or open a copy, and the game you were playing is put away. Settings can bring it back. Prime Ministers rarely get this.
- A tab left out of sight for two minutes now counts as time away. The public service had noticed you'd gone.
- The Minister for Automatic Doors' stamps count up to five times over. The doors had been running the country.
- If a saved game can't be opened, the game says so and keeps the damaged copy.
- Sound comes back after a phone call or a locked screen.

## Version 1.2.1

- On phones, the welcome shows all of its last picture, and the box for your name has its bottom edge back. Both had been cut to find savings.
- Everyday news now has a green label. Red is kept for news that's breaking, or says it is.

## Version 1.2.0: Building Consent

- The Beehive has been redrawn from a photo of the real one, with square ledges, fins and a proper roof. It's still round.
- The balcony has gone. Nobody can say who approved it.

## Version 1.1.0: Change of Address

- On an iPhone or iPad, Beehive can live on your Home Screen, with an icon of its own. Safari can delete a game that's been left alone for a week, so the game now warns you, and helps you move out.
- The small Beehives, in Settings and on the tabs, now look like the Beehive. Nobody was consulted.

## Version 1.0.2

- A second Enter can't start over, call an election or open the polls. Irreversible things now need to be asked for on purpose.
- The way out of a long box stays on screen, and "Playing in another tab" can't be closed with Escape.
- The Diary Secretary waits quietly for an answer you can't afford, and the report on what you missed still arrives after "Form a government".
- Leaving question time with Escape costs what a junior minister does, and its clock waits while you're in another tab.
- Urgency takes at least 30 seconds to be ready again, and Enter on a floor hires after you've held one down.
- On a computer, messages and tips no longer cover the paper counter, the Next bar or the tabs. On a phone held sideways, a tip's button stays on screen.

## Version 1.0.1

- "See your legacy" closes again. The front page was so good it wouldn't let you leave.
- On the welcome, Escape no longer means "I know how to play", and Space stamps nothing behind it.

## Version 1.0.0: Matters Arising

- Some briefings now remember what you did, and come back when you've forgotten. Lose the confidence of the House and there's a snap election.
- Election results come in region by region. Every clause starts a new part of the game, and there's a new ending.
- Terms are fewer and longer. Promises now cost votes when you break them, starting with ours that they wouldn't.

## Version 31

- On phones, messages no longer cover the news. Version 30 said this was fixed. The news disagreed.
- Your first briefing is now a real choice. Honesty is free, for a limited time.

## Version 30: The Short Version

- A layout made for phones, with tabs by your thumb. You can now run the country one-handed, as is tradition.
- Treasury offers three Budgets a term. Pick one, and live with it.
- The main screen shows what you're aiming for, and five clauses finish the constitution. Nobody was reading past five.
- Promises are now one of your goals. Breaking them still costs nothing.

## Version 29

- Typing your name on an iPhone no longer brings you closer to the paperwork than anyone needs to be. The page stays still behind open boxes.

## Version 28: A Tidier Office

- Settings has been tidied into fewer, larger things. Your statistics are now in Record, where the record can reflect them.

## Version 27: Tell the Beehive

- A feedback button in Settings. Submissions are open, and nobody will form a committee.

## Version 26

- Forms are now papers. A paper explaining this is on its way up to you.

## Version 25: The Floors, Tidied

- The floors have been tidied up. Every button is the same size and in a straight line, which took a working group.

## Version 24: Hung Parliament

- Fall short in a close election and nobody can govern. Haggle with four small parties, or hold out while the biscuits last.

## Version 23

- Headlines now keep up with you, from coalition talks to the long count. All of them are invented.

## Version 22: The Full Term

- From your second term, you get 100 days of goodwill, then you have to govern, then you have to campaign.
- Campaign stops: sausages, babies, and a hoarding with a moustache.
- Polling day waits until you're ready. This is not how it works for anyone else.
