# What escorts did after a shot, and how the boat handled

**Status:** research and proposals, 1 Jan 2027. **Harry's call (1 Jan 2027): turning must depend on speed.** Small turns are fairly quick, a 180° turn at slow speed takes a long time, and the radius changes with speed too. The rest is proposal. No game code. It feeds milestone 2 (the escape) and builds on the going-deep paper (`evasion.md`, [PR 8](https://github.com/harrison1155/war-patrol/pull/8)).

## The short version

1. **He came fast.** The middle case is a first depth charge 7 minutes after firing.
2. **He didn't drop many.** The middle case is 11 charges in all. Passes came anywhere from 1 to 30 minutes apart.
3. **Escorts hunted differently.** Some never pinged and only listened. One pair only pinged. So "what kind of hunter is this?" is a fair question to put to the player.
4. **A creeping boat can't dodge.** At 2 knots she turns about 25° in a minute. At 6 knots, about 50°. To get out of the way she has to speed up, and speed is noise.
5. **The game turns her equally fast at any speed.** That should change before milestone 2, because it removes that choice.

## After the shot

From the patrol reports of Drum (first eight patrols) [1], Wahoo's fifth [2] and Archerfish's first [3]. These count only attacks that drew depth charges. Several drew none, usually against ships sailing alone.

| | Middle case | Range | Cases |
| --- | --- | --- | --- |
| Firing to first depth charge | 7 minutes | 2.5 to 110 minutes | 17 |
| Charges in all | 11 | 2 to 31 | 15 |
| First charge to last | 42 minutes | 7 minutes to 7.5 hours | 9, including Kingfish [4] |

**This is mostly one boat.** Counts and middle values are Claude's. Aircraft were often quicker: bombs fell within about 1 to 7 minutes in four of Drum's attacks.

**Five hunts that show the range**

| Boat | What he did | How it ended |
| --- | --- | --- |
| Drum, 17 Aug 1942 | Held his course for three minutes, then turned toward the periscope. Two very close attacks. No sound gear that Drum could detect | Minor damage |
| Drum, 12 Dec 1942 | 9 close charges at 11 minutes, 7 closer still at 25. Passed overhead again at 40 and dropped nothing | Lost her and went back to the carrier |
| Drum, 17 Jun 1943 | 3 charges, then 6 close ones a minute later. Good contact for only about ten minutes. Never pinged | Two stray charges an hour later. Clear after 2 hours 20 minutes |
| Drum, 28 Aug 1943 | Two escorts, always pinging. 27 charges in seven groups over 89 minutes, getting farther off each time | Crept away at 300 feet |
| Wahoo, 8 May 1943 | Stopped to listen, then dropped single charges | Evaded |

**Giving up.** The Navy's report says Japanese escorts lacked persistence, and left on slight evidence of a kill [5]. But not always: Kingfish took eight patterns of 3 to 8 charges, about an hour apart [4].

**How he heard.** Stopped or very slow, he could often pick up a boat at 2,000 meters or more by listening. Many small escorts had only listening gear. Echo-ranging gear was mediocre, and ran at least 15 minutes in every hour [5].

## How the boat handled

| | Figure | How solid |
| --- | --- | --- |
| Turning circle, submerged | 450 yards across at 6 knots, from the 1946 Submarine Warfare Instructions. An earlier figure gives 300 [6] | Secondhand, quoted on a forum from Friedman |
| Check against a smaller German boat | About 5 minutes to turn 180° at 4 knots [7] | US wartime manual |
| Going deeper | 1.5 to 2 feet a second once under [7] | A general figure for Axis boats, not ours |
| Our own check | Drum went from 64 feet to about 295 in no more than 6.5 minutes [1] | Patrol report, worked out by Claude |
| Dive from the surface | 45 to 50 seconds early in the war, 30 to 35 later [8] | Wikipedia |
| Speeding up | A ramp of a few seconds | Harry, 1 Jan 2027. No wartime figure found |

**What she can do in the blind minute** before his charges go off (the going-deep paper explains it). Claude's estimate. The circle is 450 yards at 6 knots [6]. How much it changes is borrowed from a German Type VIIC, listed at 180 to 280 meters submerged "depending on speed" [9]. The source doesn't say which end is which, but Harry confirmed that the circle is tighter when slow, and that these times sound right (1 Jan 2027). **This is the realistic table:**

| Speed | Circle across | Turns in 60 seconds | 20° turn | 90° turn | 180° turn |
| --- | --- | --- | --- | --- | --- |
| 2 knots | 290 yards | 27° | 45 seconds | 3.4 minutes | 6.7 minutes |
| 4 knots | 380 yards | 41° | 30 seconds | 2.2 minutes | 4.4 minutes |
| 6 knots | 450 yards | 52° | 25 seconds | 1.7 minutes | 3.5 minutes |
| 8 knots | 490 yards | 63° | 20 seconds | 1.4 minutes | 2.8 minutes |

These leave out the few seconds before the rudder bites.

**For the game, Harry suggested turning about 20% faster,** so it's easier to play. Claude read that as 20% more degrees per second at the same speed, which also makes the circle a sixth smaller:

| Speed | Circle across | Degrees a second | 20° turn | 90° turn | 180° turn |
| --- | --- | --- | --- | --- | --- |
| 2 knots | 240 yards | 0.53 | 35 seconds | 2.8 minutes | 5.6 minutes |
| 4 knots | 315 yards | 0.81 | 25 seconds | 1.8 minutes | 3.7 minutes |
| 6 knots | 375 yards | 1.03 | 20 seconds | 1.5 minutes | 2.9 minutes |
| 8 knots | 410 yards | 1.26 | 15 seconds | 1.2 minutes | 2.4 minutes |

**Speeding up (Harry's call, 1 Jan 2027):** a ramp that takes only a few seconds. The game now takes 75 seconds from 2 to 8 knots. Claude's rough estimate from the boat's weight and motor power is 20 to 30 seconds from 2 to 6 knots, and 35 to 60 to reach 8. So a few seconds fits the screws and their noise better than the whole boat. Build it Harry's way, and lengthen it only if last-second dodges prove too easy in testing.

She can also change depth by about 90 to 120 feet in that minute. **So depth is the quicker escape when creeping, and turning needs speed first.**

**In the game now,** she turns 0.7° a second at any speed. That is about right at 4 knots, well over one and a half times too fast at 2, and too slow at 8 (commit ab07877).

## What it could become (proposals)

1. **Turning depends on speed (Harry's call).** Small. Both the rate and the radius change, as in the game table above. Do this first in milestone 2, because it makes speed a real choice in the escape. It would also make the milestone 1 approach slower to line up at creeping speed, so that needs a fresh simulation run.
2. **Three kinds of hunter.** Medium. A listener, who stops and drops a few. A pinger, who keeps hold of you longer. A rusher, who charges the periscope at once. The player works out which one from sound. This uses one set of rules with different numbers, not smarter AI.
3. **Two or three passes, then he starts to lose you.** Small. First charges 3 to 7 minutes after firing, in groups of 2 to 9.
4. **He sometimes leaves early, or comes back.** Small. It keeps the quiet tense: is he gone, or listening?

**Where I'd bend history.** Real hunts ran around 40 minutes from first charge to last, with long empty gaps. Harry wants real time, and a whole attack should take 8 to 15 minutes of play. So I'd keep the real order of events and shorten the gaps. **The strongest case against:** the waiting was the worst part for the crews, and cutting it loses something true. One long silence per escape could keep it.

## Not found, or weak

- How fast a fleet boat sped up, slowed down or changed depth, from a US source. The Navy's submarine manuals are on [a site](https://legacy.maritime.org/doc/fleetsub/chap18.php) that failed to load on 1 Jan 2027. Try it again before building.
- How often an attack drew depth charges, across the whole fleet.
- The escorts' own instructions, from a Japanese source.

## Sources

1. [USS Drum patrol reports](https://drum228.org/patrols.html), patrols 1 to 8.
2. [Wahoo's fifth patrol report](https://warfish.com/report5.html).
3. [Archerfish's first patrol report](http://www.ussarcherfish.com/warptrl/patrol1.htm).
4. [War Damage Report 58, section 5: Kingfish](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-5.html), 23 Mar 1943.
5. [War Damage Report 58, section 3: Japanese weapons](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-3.html).
6. [Subsim forum, quoting Norman Friedman](https://www.subsim.com/radioroom/archive/index.php/t-221290.html?login=1).
7. [Axis Submarine Manual, ONI 220-M](https://www.ibiblio.org/hyperwar/USN/ref/AxisSubs/index.html), questions 10 and 18.
8. [Gato class (Wikipedia)](https://en.wikipedia.org/wiki/Gato-class_submarine).
9. [Hobby project notes citing uboatarchive.net](https://github.com/thegreystone/searobots/blob/master/docs/physics-research.md) (secondhand).

Read through a tool that quotes short passages and summarizes the rest. Check exact wording before using any of it in the game.
