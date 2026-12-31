# Going deep: how boats really evaded, and what it means for milestone 2

**Status:** research and proposals, 31 Dec 2026. Nothing here is decided except lines marked "Harry's call". No game code. It feeds milestone 2 ("the escape") in [MILESTONES.md](../MILESTONES.md) and changes nothing in milestone 1.

**Harry's call (31 Dec 2026):** going deep has to make the captain think about the best direction to evade, how much battery is left, and what speed to use.

## The short version

1. **The best rule in the record is about timing.** Run when he is loud, creep when he is quiet. The wartime manual says to run at high speed while he comes in to attack, and to stop and coast when he stops to listen [1].
2. **The right answer depends on how he is hunting.** Against an escort that only listens, hold a slow, steady speed. Against one that is pinging, change speed and course [2]. Working out which one you face is a captain's judgment, like calling a zig.
3. **Turn late.** Between losing you on his sonar and his charges going off, he is blind for most of a minute. That is when a turn works.
4. **Battery is a clock measured in hours, not minutes.** This is the biggest design problem in this paper. See "The battery problem".
5. **In 1942, deep was safer than it was later.** Japanese charges were set too shallow, and they had no way to measure your depth [3].

## What the record says

### Direction

- Keep your bow or stern toward the nearest escort, so you are the smallest target [2].
- When he comes close, turn sharply to put him astern, then turn inside his turning circle [2].
- A quick turn at high speed, across his path, may make him miss astern [1].
- Use the target's wake and noise. Escorts "probably will not drop depth charges near" the ships they protect [1].
- After firing, leave the firing point as fast as conditions allow [1].

### Speed and noise

- Silent running is a slow speed found by testing each boat, with no speed changes [1].
- Use bursts only. Long runs at high speed let him hold contact [2].
- Use speed when propellers, charges and torpedo explosions are loudest [1].
- Machinery gives you away too. Puffer's trim pump was too noisy to run in October 1943 [4].

### Depth

| Charge | In use | Could be set to | Sinks at |
| --- | --- | --- | --- |
| Type 95 | First half of the war | 98 or 197 ft; 292 ft added later (date not found) | about 6 ft a second |
| Type 2 | Adopted 1942, in service 1943 | 98, 197, 292, 390 or 480 ft, normally no deeper than 390 | about 10 ft a second |

Settings are from the Navy's damage report [3]. Sinking speeds and the service year are from NavWeaps [5], which also lists a 394 ft setting for later Type 95 charges, so the two disagree there.

- A Gato-class boat's test depth was 300 ft [6]. Balao and later boats were allowed deeper [7].
- The manual refuses to name a best depth. It says charges bursting above you are always better than below [2].
- **Depth alone did not beat a pinging escort.** It needed help from the water, such as a sharp temperature change [1]. Getting below such a layer could greatly reduce detection [8].
- Boats did go past test depth, and it was often damage rather than choice: Puffer about 500 ft [4], Salmon about 600 ft [9].

### How long it lasted

| Boat | When | Charges | How long |
| --- | --- | --- | --- |
| Thresher, Kwajalein | 6 Jul 1942 | 19 | 3 hours, no damage [10] |
| Pike, off southern Honshu | 14 Jan 1943 | 69, plus 2 bombs | about 8 hours, reached 365 ft [4] |
| Harder, off Japan | 25 Jun 1943 | 7 | 67 minutes [11] |
| Puffer, Makassar Strait | 9 Oct 1943 | 46 | 14 hours, then 12 more of tracking. Down 38 hours in all [4] |
| Trigger, Marianas | 8 Apr 1944 | 33 | boxed in 17 more hours, 130°F inside [4] |

These are memorable cases, and most come from a list of damaged boats. The ordinary counterattack was probably shorter. The manual warns that a persistent enemy may stay 24 hours or longer [1].

### How dangerous it was

- A 300 lb charge probably ruptured the hull within 14 ft, and seriously disabled the boat within 28 ft (the Navy's estimate) [2].
- 110 cases of damage to fleet boats that survived. About 15 were severe, 50 moderate and 45 minor. 49 ended the patrol [12].
- 52 boats were lost from all causes. Of 42 lost at sea to the enemy or unknown causes, about 21 were probably or possibly sunk by depth charges or bombs [12].
- Japanese escorts often broke off too soon, on weak evidence of a kill [3].

**A leak could be what killed you.** Silversides (Jan 1943) let out an air bubble and trailed oil, and was attacked again [4]. Thresher (Jul 1942) left vents open and was tracked by her bubbles [4]. The manual also suggests releasing oil and debris to shake off pursuit [1].

### The blind minute (Claude's arithmetic)

US ships attacking submarines lost sonar contact at about 175 to 280 yards, and one worked example gives 50 seconds from lost contact to explosion [13]. That is US data, used as a stand-in, because I found no measured figures for Japanese sonar. An escort at 15 knots crosses 200 yards in about 24 seconds. A Type 95 charge then takes about 33 seconds to reach 197 ft. So you get roughly 50 to 60 seconds.

In one minute the boat covers about 100 yards at 3 knots and 200 at 6. The same study found an attacker's average miss grew from 91 yards against a 3-knot boat to 152 against a 7-knot boat that was dodging [13].

## The battery problem

Harry named battery as one of the three things to think about. Using the battery numbers already in milestone 1, which are sourced only at 2 knots and flat out:

| Speed | 10 minutes costs | From 40%, lasts |
| --- | --- | --- |
| 2 knots | under 1% | about 19 hours |
| 3 knots | under 1% | about 8 hours |
| 4 knots | about 2% | about 4 hours |
| 6 knots | about 6% | about 1 hour |
| Flat out | about 17% | about 24 minutes |

**In a 10-minute escape played in real time, a careful captain never notices the battery.** It only matters if the hunt lasts hours, as the real ones did. Three ways to handle it:

| Option | Size | For | Against |
| --- | --- | --- | --- |
| **A. Real time under attack, jumps in between.** After each pass, choose how to spend the next half hour or so; time skips until he finds you or loses you | Medium | True to the record. Battery, air and darkness all matter | A jump can let the tension out |
| **B. All real time, battery drains faster than life** | Small | Simple, unbroken tension | Not true, and Harry would notice |
| **C. All real time, true battery** | Small | Honest and simple | Battery stops being a decision |

**Recommendation: A.** The strongest case against it is that Harry has said real time is really important. The jumps must stop the moment he regains contact.

## Proposal: how the escape plays

**The question the player keeps answering: is he listening, pinging or running in?** This keeps the idea at the heart of the attack (you never know everything) and swaps the periscope for sound.

| What you hear | What he is doing | What works | The trap |
| --- | --- | --- | --- |
| Screws slow or stop | Listening | Slow, steady, no speed change | Running, or starting a pump |
| Slow, regular pings | Searching by echo | Bow or stern to him, open the range | Showing him your side |
| Pings quicken, screws speed up | Running in | Wait, then turn hard and go fast | Turning too early, so he follows it |
| Charges going off | Deaf for a while | Sprint and change depth | Staying fast after the noise ends |

The pings quickening is a **proposal** for the game. I haven't sourced it.

**Each choice has a price**

| Order | Buys | Costs |
| --- | --- | --- |
| Direction | Smaller target, or distance from where he last had you | The way out may lead away from the target you wanted to confirm |
| Speed | Clears the charges | Noise, battery |
| Depth | Charges burst above you, not below | Leaks worsen, and a flooded boat needs a noisy pump or more speed to hold depth |
| Pump out | Stops her sinking | He hears it |

**The risk to watch:** if deep is always right, it isn't a decision. In 1942 it nearly was, because of the shallow settings. Leaks, pumps and losing sight of the target have to push back. By patrol 2 his charges reach deeper, and in patrol 3 there's no depth to hide in. History supplies the difficulty curve.

**Damage-control decision for milestone 2 (proposal):** a leak aft. Pump now and be heard, or carry the weight and spend battery on speed to hold depth. It comes from Puffer's trim pump, and from Sculpin holding 280 ft at two-thirds speed with a steep up angle [4].

## Draft plan for milestone 2, in build order

Each step is played before the next. None starts without Harry's "go".

| Step | What | Size | New decision |
| --- | --- | --- | --- |
| 1 | One escort that listens, pings, runs in, drops and searches again, with placeholder sounds | Large | When to run and when to creep |
| 2 | Orders for course, speed and depth, given from the plot | Medium | Which way, how fast, how deep |
| 3 | Time jumps between passes, with battery and air | Medium | Spend battery now or be held down longer |
| 4 | Hull damage and one leak | Small to medium | Pump or carry it |

**Suggested to wait:** temperature layers (step 5 if deep proves too simple, or patrol 2 with the instrument that finds them), several escorts, aircraft, wounds.

**Done when** is already in MILESTONES.md. This adds one check: Harry can say, after each depth charging, whether he moved too early, too late or at the right time.

### Target numbers to agree before tuning (proposal)

The paper sets the chance of losing the boat over a whole patrol: under 10% if careful, over 40% if reckless. Spread over 4 or 5 attacks, that is only about 2% and 11% per attack.

| Per escape | Careful captain | Reckless captain |
| --- | --- | --- |
| Away clean | about 70% | about 35% |
| Damaged but away | about 28% | about 54% |
| Lost | about 2% | about 11% |

So a careful player almost never dies in one attack. **The fear has to come from damage that follows you, not from dying.**

## Not found, or weakly sourced

- Range and quality of Japanese shipboard sonar and listening gear.
- When US boats got the instrument that records temperature against depth. I'd assume a summer 1942 boat has none, until sourced.
- How often an attack was answered with depth charges, and the typical length.
- Whether our own sonar was deaf astern when running stern-to. **Ask Harry.**
- I read the sources through a tool that quotes short passages and summarises the rest. Check exact wording before quoting any of it in the game.

## Sources

1. [Current Doctrine, Submarines, chapter 4](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-4.html), sections 4402 and 41101 to 41106.
2. [Current Doctrine, Submarines, chapter 5](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-5.html), sections 5308, 5309 and 5402.
3. [War Damage Report 58, section III: Japanese weapons](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-3.html).
4. [War Damage Report 58, appendix I: 110 damage cases](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-I.html).
5. [NavWeaps: Japanese depth charges](https://navweaps.com/Weapons/WAMJAP_ASW.php).
6. [Gato class (Wikipedia)](https://en.wikipedia.org/wiki/Gato-class_submarine).
7. [War Damage Report 58, section I](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-1.html).
8. [Fleet Submarine: the bathythermograph](https://fleetsubmarine.com/bathythermograph.html) (enthusiast site).
9. [War Damage Report 58, section VII: Salmon](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-7.html).
10. [Naval History, "Peril at Fifty Fathoms"](https://www.usni.org/magazines/naval-history/1988/september/peril-fifty-fathoms): Thresher in 1942.
11. [DANFS: Harder](https://history.navy.mil/research/histories/ship-histories/danfs/h/harder-i.html).
12. [War Damage Report 58, section II](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-2.html).
13. [Antisubmarine Warfare in World War II, chapter 11](https://ibiblio.org/hyperwar/USN/rep/ASW-51/ASW-11.html).
