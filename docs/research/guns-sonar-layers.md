# Guns, sonar and layers in the hunt

**Status:** research and proposals, 1 Jan 2027. It replaces guesses in the milestone 2 hunt with facts where there are any. Nothing here is decided except what is marked as Harry's call. No game code. Numbers checked are in `mockups/hunt-reversed/hunter.js` on [PR 14](https://github.com/harrison1155/war-patrol/pull/14), as of 1 Jan 2027.

**Harry's calls already made (1 Jan 2027):** being shot at is part of the hunt. Sonar acts realistically at each depth. Layers aren't everywhere, you don't know the depth, they dull sound both ways, and the diving officer can tell you the odds.

**Harry's calls after reading this (1 Jan 2027):**
1. A hit on the scope from gunfire is rare but possible, and the splashes blot out the view.
2. Yes to going deeper letting you move faster without being heard.
3. Yes to layers helping you slip away but not protecting you once he's on top of you, to none in nearly half of attacks, and to no layer instrument on the first patrol.

The exact numbers below are still Claude's suggestions, to be tuned in testing.

## The short version

1. **Ships often fired at periscopes. I found no case where a raised scope was hit.** The hits on record struck boats that were surfaced or just diving.
2. **Depth doesn't hide you from his pings. It lets you move faster without being heard,** and he loses you sooner as he runs in.
3. **Layers were real and patchy.** Where boats measured, they sat anywhere from under 100 feet to about 300, and some days there was none.
4. **A layer helps you slip away. It's a poor shield once he's on top of you.**
5. **No 1942 boat I found had the instrument that finds layers.** It appears in reports from spring 1943.

## Guns

| Boat and date | She was | Who fired | Result |
| --- | --- | --- | --- |
| Drum, 12 Dec 1942 [1] | At the periscope, about 1,200 yards | A damaged carrier | No hit |
| Wahoo, 26 Jan 1943 [2] | At the periscope, about 1,000 yards | A transport, "continuously", with deck guns and rifles | No hit. Wahoo sank her |
| Wahoo, fourth patrol, Mar 1943 [3] | At the periscope | A freighter | No hit reported |
| Wahoo, 26 and 27 Jan 1943 [2] | Surfaced | A freighter, then a destroyer at about 7,000 yards | One shell bounced over her and forced a dive. The destroyer's salvo passed over and landed 500 yards ahead |
| Archerfish, 22 and 25 Jan 1944 [4] | Surfaced | Escorts | "Fairly close" fire drove her down for 2.5 hours. Later, about 15 rounds with no splashes seen |
| Grampus, 17 May 1942 [5] | Diving, passing 30 feet | A patrol vessel, first seen about 1,500 yards off at night | One hit, two minutes after sighting. Superficial damage |
| Bowfin, 28 Nov 1943 [6] | Surfaced attack at night | A merchant ship or transport | One hit. Pipes holed. Patrol ended |
| Rock, 29 Feb 1944 [6] | Surfaced attack at night, five seconds into her dive | A destroyer, close | One hit on the scope supports. Both periscopes ruined. Patrol ended |

Across the Navy's 110 damage cases, 4 were from medium guns and 58 from depth charges alone [7]. Of 42 boats lost at sea, 1 was sunk by gunfire and 3 more possibly or probably were [7].

Wahoo's captain wrote that merchant fire was "in general inaccurate, but their destroyers should not be underestimated" [2].

**How sure:** the record favors boats that came home. Periscope fire that missed was probably under-reported.

### What it means for the game

- **The sketch's guns are far too deadly to a raised scope.** They hit about 3 times in 4 if you leave it up for six salvos, roughly 35 seconds. The note citing Rock should change, because she was on the surface. The version in the game now is milder, about 1 in 15 per salvo at 1,000 yards, but still looks high.
- **Proposal:** fire on a scope almost never hits, perhaps 1 in 100 per salvo inside 1,000 yards. Its real effects are splashes that blot out your view and proof that he knows where you are. Small.
- **On the surface it's different.** There, a hit within a couple of minutes at 1,500 yards is fair, and it ends the patrol. That makes surfacing near an escort a real gamble. It belongs with night attacks in milestone 3.
- **Once you're deep, guns are over.** The fear moves to the depth charges.

**The strongest case against:** if guns never hit, players learn to ignore them, and Harry asked for them to matter. Losing the view at the moment you want to confirm a hit should still sting. If testing says it doesn't, raise the chance a little and call it a game choice.

## Sonar at each depth

**What the sources say about his gear**
- **Listening:** often 2,000 meters or more, if he was stopped or very slow [8].
- **Pinging:** about as good as an American set from 1937 [8]. One website lists 1,600 to 6,600 yards for the main set, which reads like a best case [9].
- **Small escorts** often had only listening gear [8]. But one pair that attacked Drum only pinged, and showed no sign of listening [10].
- **He couldn't measure your depth** [8].
- **No figure found** for how well Japanese gear held a boat at each depth or speed.

**What can be worked out**

| Effect | Evidence | Number to use |
| --- | --- | --- |
| He loses you under his bow sooner when you're deep | US ships lost contact at 176 yards on average in 1942, and 279 by 1944 and 1945 as U-boats went deeper [11] | The sketch's rule gives about 195 at 64 feet and 360 at 300. Reasonable. Keep |
| Your speed spoils his aim | In US trials, the error grew from 55 yards against a still target to 124 against one at 7 knots, both on a straight course [11] | Speed on the final run roughly doubles his miss |
| Deep water quiets your screws | Physics: pressure holds off the bubbles that make the noise. No wartime figure found | The same speed sounds like 85% at 100 feet, 65% at 200, 55% at 300. The sketch has 94, 80 and 68 |
| Depth alone doesn't beat pinging | Earlier research ([evasion.md](evasion.md)) | The sketch cuts his chance of an echo by about a quarter at 300 feet. Take that out |

**What each depth would then mean to the player (proposal):**

| Depth | Good for | Bad for |
| --- | --- | --- |
| Periscope depth | Seeing | Loudest at any speed. He holds you almost until he's on top |
| 100 feet | Getting under quickly | Little gain by itself |
| 200 feet | Moving at 3 knots for about the noise of 2 | May still be above the layer |
| 300 feet | Moving at 4 knots for a bit more than the noise of 2. More time in his blind spot | Leaks are worse, and nothing below you |

Harry felt no difference between 100, 200 and 300 feet when he played step 1. **This gives them one: the deeper you are, the faster you can creep.**

**The strongest case against:** the quieting covers the screws and not pumps or machinery, and it's physics and not a wartime figure. Harry is the better judge of how big it felt.

## Layers

**What boats recorded**

| Where and when | What they found |
| --- | --- |
| Drum, off Japan, May and Oct 1942; Truk, Aug 1942 [12, 13, 14] | None noticed. No instrument mentioned |
| Wahoo, near 4°N 140°E, Jan 1943 [2] | "Two density layers" while evading a destroyer |
| Wahoo, off northeast Honshu, 9 May 1943 [15] | 5 degrees colder by 100 feet: "this alone prevented the echo ranging AS vessel from gaining sound contact". Also a 2 degree change at 170 feet, which gave them "extra confidence" at 300 |
| Drum, near the equator, Jun 1943 [16] | One definite layer: 5 degrees colder between 150 and 250 feet |
| Drum, near the equator, 28 Aug 1943 [10] | 3 degrees between 150 and 250 feet. It "did not afford much protection" early in the attack |
| Drum, near the equator, Nov 1943 [17] | Cards at four places: a change at 130 feet, one at 230, and two with none listed. "Few and far between" |
| Archerfish, east of Formosa, Jan 1944 [4] | 5 degrees between 100 and about 200 feet |
| Guitarro, 1944 [18] | Hid under a sharp change at 240 feet |

Degrees are Fahrenheit.

**When boats got the instrument.** The submarine version was created in 1942 [18]. Wahoo was using one in May 1943 [15], and Drum's went in just before her June 1943 patrol [16]. **So the 1942 patrol has none,** and the later two can. That also moves the earliest use I've found a month before Herring's, which the milestone plan cites.

**The Japanese had none on their escorts** [8]. He can't tell that you're under a layer.

**Where and when (for the patrol map later)**

| Region | Layer |
| --- | --- |
| Off Japan, warm months | Shallow. The mixed water on top is only a few tens of meters deep [19], so roughly 60 to 150 feet. Wahoo's layer there in May was above 100 |
| Off Japan, late winter | Mixed down to 300 or 400 meters in the current east of Japan [19]. Nothing a boat could reach |
| Western Pacific near the equator | One survey averaged 64 meters, about 210 feet [20]. It fits the boats' cards |
| China coast, winter | Not found. Probably mixed to the bottom in shallow water (Claude's guess) |

### What it means for the game

- **Depth of the layer:** the sketch's 130 to 270 feet fits the tropics. For patrol 1, off Japan in summer, use about 60 to 150.
- **How often:** the sketch has a sharp layer in 40% of attacks, a weak one in 30% and none in 30%. The record looks thinner. I'd use about 20% sharp, 35% weak and 45% none. That's a judgment from a handful of reports.
- **How much it hides:** no measurement found. Keep the sketch's guesses.
- **When it hides you:** it should work much better at long range than close in. Sound that meets the layer at a shallow angle bends away, and sound from almost overhead goes straight through. That's physics, and it fits Drum's August report. **Proposal:** little help inside about 500 yards, full help beyond 1,000. Small.
- **The decision it gives:** the layer isn't a place to hide from a charge run. It's how you stop him finding you again afterward. So you have to shake him first, then go under.
- **Patrol 1:** no instrument, so the diving officer guesses from how the boat rides. **Patrols 2 and 3:** he can read it off a card once you've been down through it. A small way the war changes the boat.

**The strongest case against:** a layer that works only at a distance is harder to explain. Sonar has to say it plainly: "He's too close for the layer to help, Captain."

## Not found

- How often escorts fired at periscopes, across the fleet.
- Japanese figures for sonar against depth and speed. The Navy's postwar mission to Japan wrote a report on it, which wasn't reachable online.
- US measurements of submarine noise at each speed and depth, and of how much a layer cut sonar range.

## Sources

1. [Drum, fourth patrol](https://drum228.org/warpatrols/warpatrol04.html).
2. [Wahoo, third patrol](https://warfish.com/report3.html).
3. [Wahoo, fourth patrol](https://warfish.com/patrol4nar.html), a narrative.
4. [Archerfish, first patrol](http://www.ussarcherfish.com/warptrl/patrol1.htm).
5. [War Damage Report 58, section 12: Grampus](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-12.html).
6. [War Damage Report 58, case list](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-I.html).
7. [War Damage Report 58, section 2](https://www.ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-2.html).
8. [War Damage Report 58, section 3](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-3.html).
9. [Naval Encyclopedia, Type D escort](https://naval-encyclopedia.com/ww2/japan/type-d-escort.php).
10. [Drum, seventh patrol](https://drum228.org/warpatrols/warpatrol07.html).
11. [Antisubmarine Warfare in World War II, chapter 11](https://www.ibiblio.org/hyperwar/USN/rep/ASW-51/ASW-11.html).
12. [Drum, first patrol](https://drum228.org/warpatrols/warpatrol01.html).
13. [Drum, second patrol](https://drum228.org/warpatrols/warpatrol02.html).
14. [Drum, third patrol](https://drum228.org/warpatrols/warpatrol03.html).
15. [Wahoo, fifth patrol](https://warfish.com/report5.html).
16. [Drum, sixth patrol](https://drum228.org/warpatrols/warpatrol06.html).
17. [Drum, eighth patrol](https://drum228.org/warpatrols/warpatrol08.html).
18. [Naval Submarine League on Woods Hole and submarines](https://archive.navalsubleague.org/1991/observations-on-woods-holeoceanography-and-submarines).
19. [Rainville and others, 2014](https://www.pmel.noaa.gov/people/cronin/articles/RainvilleetalJCl14.pdf), on the Kuroshio Extension.
20. [Sprintall and Tomczak, 1992, on the surface layer of the tropics](https://pordlabs.ucsd.edu/jsprintall/pub_dir/92JC00407.pdf), citing Lukas and Lindstrom.

Read through a tool that quotes short passages and summarizes the rest. Check exact wording before using any of it in the game.
