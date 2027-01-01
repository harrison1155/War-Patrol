# Wartime doctrine, milestone by milestone

**Status:** research and proposals, 31 Dec 2026. There is no game code. "Harry's call" means decided (1 Jan 2027). "Proposal" means Claude's suggestion. Milestone 2 (going deep) has its own paper, [evasion.md](https://github.com/harrison1155/war-patrol/pull/8), and isn't repeated here.

Harry asked for doctrine, context and real examples that lead to compelling decisions. Each section gives what the record says, one or more real cases, and the decision it could become.

## The short version

1. **The rulebook changed during the war, and that can be the game's arc.** In December 1941 captains were told to be careful. By February 1944 the manual wanted boats on the surface at night until they might be seen. Real attack records show the same shift (table below).
2. **They fired from closer than Harry has been.** About 1,000 to 3,000 yards was normal, and about 1,700 typical in one US sample (see milestone 1). Harry's first two logged hits came from about 3,800 to 4,000. *Corrected 1 Jan 2027: an earlier version stressed 650 to 1,250 yards, but most of those shots were Harder's at destroyers, not at merchants.*
3. **Caution had a price.** Captains who came home with nothing could lose their boats. The game has no such pressure yet, so slinking away is free.
4. **The captain keeps the periscope (Harry's call).** The manual agrees. Wahoo's captain gave it to his XO, which was the exception.
5. **Rescues depended on friendly planes overhead.** With air cover, 51 of 60 calls led to a rescue. Without it, 7 of 75 did.

## How attacks changed

Torpedo attacks in the Navy's wartime attack records, where one row is one target fired at.

| Patrol | How they attacked |
| --- | --- |
| Guardfish, 1st patrol, Aug to Sep 1942 [1] | All 10 in daylight, submerged. 23 torpedoes, 9 hits claimed |
| Tang, all patrols, Feb to Oct 1944 [2] | 23 of 42 at night on the surface. On the last patrol, 13 of 14 |
| Barb, 11th patrol, Jan 1945 [3] | 8 Jan: submerged by day, then on the surface with radar about three hours later. Later attacks: all on the surface |

This supports the arc Harry already chose: 1942 periscope, 1944 night surface, 1945 shallow coast. These are three star boats, not an average. Hits are what the crew claimed, which ran high: a later study found about 20% of claimed sinkings were misses [4].

**A caution on the manual.** The wartime manual quoted here is dated February 1944 [5]. It fits patrols 2 and 3. For patrol 1 it is only a guide, and I haven't found the text of the 1942 rules.

---

## Milestone 1: the approach and the shot

**What the record says**

- Shoot from the shortest range you can without being discovered. The minimum was 500 yards [6].
- Fire as soon as possible after the target starts a new zigzag leg [6].
- Always use a spread, covering at least 80% of the target's length [6].
- Being discovered when you fire is "almost inevitable" except in favorable seas [6].
- Hurting one ship badly beats hurting two a little [6].
- Track angles (where the torpedo meets the ship's side) under 90° let you fire earlier, with less chance of being found [6].

**Real cases**

| Boat | Date | Shot |
| --- | --- | --- |
| Wahoo | 10 Dec 1942 | 4 torpedoes at 700 yards, 3 hits. About 40 depth charges followed. Two officers urged a second attack and the captain declined [7] |
| Wahoo | 24 Jan 1943 | 4 misses at a destroyer, then a hit with the fifth at 800 yards [7] |
| Harder | 13 Apr 1944 | 4 torpedoes at a destroyer within 900 yards, 2 hits [8] |
| Harder | 6 to 8 Jun 1944 | Hits on destroyers at 1,100, 1,000 and 650 yards. Six torpedoes at 1,250 yards all missed [8] |

**What was a normal range?** About 1,000 to 3,000 yards, which Harry also expects (1 Jan 2027).

| | All shots | Successful shots |
| --- | --- | --- |
| US boats, sample of 408 torpedoes, 1942 to 1944 [28] | Typically 1,700. Day average 1,512, night 2,035 | Not given |
| British-controlled boats, 1,701 attacks, 1941 to 1945 [29] | Average about 2,700, median about 2,100 | Average about 2,400, median about 1,900 |
| Our game, good captain | Average about 2,100, median about 1,900 | Average about 1,800, median about 1,700 |

The British averages are Claude's estimates from a table in 1,000-yard bands. The US sample leans toward successful boats, and no war-wide US average was found. The Navy did study it (a 1944 report on hit rate against range [20]), but the text wasn't found.

**Real hit rates fell slowly with distance.** British attacks hit 41% of the time under 1,000 yards, 46% from 1,000 to 2,000, 44% from 2,000 to 3,000, and 33% from 3,000 to 6,000 [29]. Roscoe, as quoted on a forum, has US hits averaging 36% and roughly constant from 1,000 to 3,000 [26]. Our game falls much faster, from 84% to 10%. Another article puts the best range at about 1,200 yards [27].

**What our game does** (round three build, commit ab07877, 2,000 simulated attacks per captain; distance to the target when fired, hit means at least one torpedo of the salvo):

| Distance | Salvos that hit, good captain |
| --- | --- |
| Under 1,250 yards | 84% |
| 1,250 to 2,000 | 77% |
| 2,000 to 3,000 | 65% |
| 3,000 to 4,000 | 42% |
| Over 4,000 | 10% |

| Captain | Attacks with a hit | Seen before firing | Middle distance of hits |
| --- | --- | --- | --- |
| Good: fires inside about 2,600 | 54% | 49% | about 1,700 |
| Creeps in: waits for about 1,400 | 38% | 69% | about 1,200 |

So a close shot is the better shot, but trying for one loses, because the boat is usually seen first. What changes that:

| Change tested | Good captain hits | Creeping captain hits | Creeper seen first | Game minutes, creeper |
| --- | --- | --- | --- | --- |
| None | 54% | 38% | 69% | 30 |
| Start closer and further ahead | 56% | 37% | 67% | 22 |
| Scope risk cut by 40% | 62% | 44% | 53% | 36 |
| Both | 64% | 43% | 52% | 28 |

The simulated captains follow simple rules, so read these as directions, not predictions.

**What it could change**

- **Range (Harry's direction: make close shots more likely, with detection and a quicker approach).** A closer start saves time but doesn't help anyone get close unseen. Lower scope risk does, and even then creeping still pays less than firing at middle range.
- **The new-leg shot (proposal, small).** Calling the zig already belongs to the captain. Doctrine supplies the reward: just after a zig is the best moment to fire, because he is least likely to turn again soon. Wait for the next leg, or fire now?
- **After the hit.** Wahoo on 10 December is exactly the pull Harry wants after firing. He was right to ask for it.

## Milestone 3: the crew reaches the attack

**What the record says**

- **Who holds the scope.** The manual puts the captain at the highest periscope, with the XO as his assistant [6]. On Wahoo, Morton gave the periscope to his XO, O'Kane. Their shipmate George Grider wrote that this left the captain "in a better position to interpret all factors involved" [7].
- **Lookouts.** At least three, and nobody for more than 45 minutes at a stretch. Men with poor night vision were excluded [9].
- **Night.** Stay on the surface for its speed until you might be seen, then go down to radar depth, and to periscope depth once you can see him [6]. Boats were sighted at 12,000 yards in bright moonlight [6].
- **Breaking.** On 13 December 1941 Sailfish attacked destroyers and took about 20 depth charges. Her captain, Morton Mumma, went to his cabin. The XO radioed "Commanding Officer breaking down" and asked to return [10].
- **How common was that?** The usual figure is about two psychiatric cases per 1,000 submariners. A later study argues the data was incomplete and the true number higher [11]. "Rare, with a big impact" fits the record.

**Torpedoes that fail (patrol 1)**

- War shots ran about 10 feet deeper than set. Net tests ordered by Admiral Lockwood proved it after June 1942 [12].
- The magnetic exploder could fire early. It wasn't ordered off in the Pacific Fleet until 24 June 1943 [12].
- The contact exploder failed most on a square, 90° hit. The stopgap was to hit at an angle [12].
- The Navy's weapons bureau first blamed the crews, and some captains had already lost their commands [12].

**What it could change**

- **Who takes the scope: always the captain (Harry's call).** The periscope is a key feature of the game. Handing it to the XO is dropped.
- **Trust the torpedo (proposal, small).** A summer 1942 captain could suspect his torpedoes but couldn't know why they failed. Set them shallower on a hunch, or follow the book? The report should say "no explosion" and not explain it. The danger is that failures feel like the game cheating, so the player needs clues.
- **Moonlight (proposal, small).** It lets you see him and lets him see you.

## Milestone 4: the boat

- **Patrols ran 30 to 60 days**, with a refit of about two weeks and then 7 to 10 days of training and loading [13].
- **Doctors flagged men** unlikely to be fit for the next patrol, so the captain could replace them early [13]. In the game, that could be a key sailor the player is attached to.
- **Real trouble between attacks.** Silversides did an appendectomy on Christmas Eve 1942 and had an armed torpedo stuck in a forward tube on 20 January 1943. Her captain chose to fire it again, and it cleared [14].

**What it could change**

- **Lookout rotation (proposal, small).** Short watches keep eyes sharp but use up rested men. Long ones save men and spot the plane late.
- **The stuck torpedo (proposal, small).** Refire it at once, or leave with a live weapon in the tube? It is a real event with a real either-or.

## Milestone 5: the patrol map

- **Busy water is dangerous water.** Focal points bring more targets and stronger anti-submarine patrols, and boats should shift position often [15].
- **Codebreaking shaped where boats went.** Lockwood estimated that about half of the merchant ships sunk by submarines came from it. It could give a convoy's route and make-up, and sometimes its exact course and speed [16].
- **Captains also worked it out alone.** Before Namkwan, Fluckey reasoned that convoys were hugging the coast, and asked the Navy's group in China about the channel [17].
- **Get ahead first.** The approach starts by reaching a position ahead of the enemy, on the surface while undiscovered [6].
- **Radio.** Make a contact report if other boats are near, without risking the attack [6].

**What it could change**

- **The intercept message (proposal, small).** "Convoy expected at this position at noon tomorrow." Race there on the surface by day and risk aircraft, or go slowly and maybe miss it? The message should sometimes be wrong or late.
- **Hot or quiet water (proposal, small).** More targets and more escorts, or fewer of both.

## Milestone 6: patrol 1, and the pressure to produce

This is the biggest gap I found in the current design.

- Before their first patrols, boats were told to "use caution and feel their way" [18].
- Then the commander in Asia said he would keep captains who "produce results". He relieved two in December 1941 and six more later [18].
- **Historians disagree on the scale.** The best-known history says about 40 of 135 captains were relieved in 1942. A 2018 study counts 29 of 131 for cause, many of them for health, and argues it "did little to change the odds" [4a].
- About 545 of 1,700 patrols made no attack at all [4a].

**What it could change**

- **The endorsement (small to medium). Harry's call: yes, command judges an empty patrol.** The details are still a proposal. Your report is judged. An empty patrol costs standing, and standing buys crew and refit choices in port. That puts a price on slinking away without punishing it with a game over. It should also reward a well-reasoned decision not to attack, or it just teaches recklessness.

## Milestone 7: port

- **Which torpedo to load, by early 1944 (proposal, small).** This is the cleanest either-or I found, and it feeds Harry's rule that wakes give you away.

| | Mark 14 | Mark 18 (electric) |
| --- | --- | --- |
| Speed | about 46 knots | 29 knots |
| Wake | Points back at you | None |
| Range | 4,500 yards at high speed | 4,000 yards |
| Problem | Easier to see and dodge | Bigger miss if your speed estimate is off; constant battery care |

About 30% of torpedoes US boats fired in the war were Mark 18s [19]. The Navy's analysts blamed its low speed for poorer results [20]. One circled back and sank Tang on 25 October 1944 [12]. That risk was real but outside a player's control, so I'd mention it and not simulate it.

## Milestone 8: patrol 2, rescues, aircraft and night

- **Air cover decided rescues.** In 1944, 51 of 60 calls with air support led to a rescue, against 7 of 75 without. US submarines rescued 504 airmen in all [21].
- **Woleai, 1 April 1944.** Harder grounded about 1,200 yards off the beach. Three men went in with a rubber boat. A floatplane cut their line and a fourth man took in another [8].
- **Truk, April 1944.** 35 airmen came down and Tang picked up 22. O'Kane asked for fighters so he could reach men near the shore [21].
- **It could kill your own men.** Skate stayed on the surface off Wake in October 1943, and strafing killed Lt. (jg) Willis Maxson [21].
- **It cost attacks.** Lockwood said lifeguard duty seldom let a boat do its main job, sinking ships [21].
- **Aircraft.** Treat every plane as hostile and assume it has seen you [22]. On 13 April 1944 a plane reported Harder's position to a destroyer, which came for her, and Harder sank it [8].
- **Radar fear.** The manual limited air-search radar to about five seconds at a time in case it was detected [9]. Analysts later found no basis for that fear: aircraft contacts were the same with it on or off [20].

**What it could change**

- **Call for fighters or go now (proposal, medium).** Waiting for cover makes the rescue far more likely, but the man drifts toward the beach and your time on the surface grows.
- **Who goes in the rubber boat (proposal, small).** You choose from men you know. This is where attachment and risk meet, and it needs no invented drama.
- **The plane as a messenger (proposal, small).** Being seen by air doesn't have to mean bombs. It can mean the next escort knows where you are.

## Milestone 9: patrol 3, the harbor

- **Convoys changed.** After autumn 1944 they were smaller with many more escorts, and the Singapore route moved to the Asian coast [23].
- **Aircraft that could find a submerged boat.** At most about 36 search bombers, half with radar and half with a magnetic detector their commander called very effective [23].
- **Namkwan, 23 January 1945.** Barb fired from 3,000 yards at anchored ships, in about 30 feet of water, then ran at over 21 knots for 1 hour 19 minutes. The Japanese made no effective response [24].
- **Fluckey's problem was the way out**, not the way in: over an hour on the surface before he could dive [24].

**What it could change**

- **Plan the exit first (proposal, medium).** Before going in, choose how far to go. Deeper in means better shots and a longer run out through rocks and possible mines.
- **An honest problem for the finale.** The real escape met almost no pursuit. Inventing a chase would break the "no invented drama" rule. The tension has to come from rocks, mines, engines pushed past their limit and not knowing whether anyone is behind you. This is also where maintenance from earlier patrols pays off.

## Hard truth: prisoners aboard

On 12 September 1944 Sealion and Pampanito sank two transports carrying Allied prisoners of war. 1,559 died and about 150 were rescued by US submarines [25]. If the game includes this, I'd have the player learn it afterward by message, as a consequence nobody could see from the periscope. It should never be a score or a trick.

---

## What I'd take, in order

Each still needs Harry's answer: in the done line, or on the later list?

| Pick | Milestone | Size | Pushes out |
| --- | --- | --- | --- |
| Make close shots pay (detection and approach) | 1 | Being sized | To be set in the build thread |
| Torpedo you can't fully trust, with clues | 3 | Small | Already planned |
| Report judged by command | 6 | Small to medium | Some between-attack events |
| Mark 14 or Mark 18 | 7 | Small | One other port choice |
| Call for fighters or go now | 8 | Medium | Shelling the airstrip |

**What I'd leave out:** Mark 18 circular runs, radar detection rules and separate night-vision ratings. They are true, but they add rules without adding a good decision.

## Not found, or weakly sourced

- The text of the 1942 rules, and of the January 1945 patrol instructions. The Navy library lists the 1945 plan, but I couldn't get its contents.
- How good Japanese radio direction finding was. The risk of transmitting still has no solid source.
- **Sources disagree on Namkwan.** The Navy history says ten torpedoes, six from the bow and four from the stern [24]. The attack records show eight [3]. On ships sunk, postwar records credit one, while Chinese witnesses support about four [24].
- **They also disagree on codebreaking and Barb.** The Navy history says it led her to the 8 January convoy [24]. Another article says Fluckey reported having none for the convoys he attacked [17].
- I read these through a tool that quotes short passages and summarizes the rest. Check exact wording before quoting any of it in the game.

## Sources

1. [Attack records: Guardfish](https://www.combinedfleet.com/sorg.php?q=217). Counts are Claude's.
2. [Attack records: Tang](https://www.combinedfleet.com/sorg.php?q=306). Counts are Claude's.
3. [Attack records: Barb](https://www.combinedfleet.com/sorg.php?q=220).
4. [Naval Submarine League: how reliable the attack records are](https://archive.navalsubleague.org/?p=5088). 4a. [Naval Submarine League: "The First Skipper Problem"](https://archive.navalsubleague.org/?p=7086), 2018.
5. [Current Doctrine, Submarines, February 1944](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/index.html).
6. [Same, chapter 4: attack](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-4.html), sections 4201 to 4204, 4301, 4609 to 4638 and 4801 to 4805.
7. [Navy ship history: Wahoo](https://www.history.navy.mil/research/histories/ship-histories/danfs/w/wahoo-i.html).
8. [Navy ship history: Harder](https://history.navy.mil/research/histories/ship-histories/danfs/h/harder-i.html).
9. [Current Doctrine, chapter 2](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-2.html), sections 2204, 2402 and 2507.
10. [Naval History, "Commanding Officer Breaking Down"](https://www.usni.org/magazines/naval-history/1992/september/commanding-officer-breaking-down).
11. [Revisiting the submarine psychological casualty rate](https://law-journals-books.vlex.com/vid/revisiting-the-u-s-874204974) (abstract only).
12. [Navy history: torpedo failures](https://history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-008/h-008-3.html).
13. [History of Submarine Medicine in World War II](https://collections.nlm.nih.gov/ocr/nlm:nlmuid-35410810R-bk), 1947.
14. [Navy ship history: Silversides](https://www.history.navy.mil/research/histories/ship-histories/danfs/s/silversides-i.html).
15. [Current Doctrine, chapter 3](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-3.html), section 3304.
16. [Lockwood's 1947 letter on codebreaking](https://stationhypo.com/?p=65336).
17. [Naval History, "Who Helped the Barb?"](https://www.usni.org/magazines/naval-history/2001/june/who-helped-barb).
18. [Naval History, "Bleak December"](https://www.usni.org/magazines/naval-history/2021/december/bleak-december).
19. [Mark 18 torpedo (Wikipedia)](https://en.wikipedia.org/wiki/Mark_18_torpedo). Mark 14 figures are those already in milestone 1.
20. [Navy operations research summary, December 1945](https://generalstaff.org/WW2/Stats/ORG_Summary/ORG_Summary_Report_1-DEC-45.htm).
21. [National Archives: submarine lifeguards](https://www.archives.gov/publications/prologue/2014/fall/submarine-lifeguards).
22. [Current Doctrine, chapter 5](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-5.html), section 5504.
23. [Postwar interview with Rear Admiral Horiuchi](https://ibiblio.org/hyperwar/AAF/USSBS/IJO/IJO-47.html), First Escort Fleet.
24. [Navy history: Barb](https://history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-041/h-041-2.html).
25. [Australian War Memorial: Rakuyo Maru](https://www.awm.gov.au/articles/blog/70th-anniversary-sinking-rakuy-maru).
26. [NavWeaps forum quoting Roscoe, *United States Submarine Operations in World War II*, p. 54](https://www.tapatalk.com/groups/warships1discussionboards/during-wwii-what-was-the-typical-range-at-which-su-t48410.html) (secondhand).
27. [Naval Submarine League: fire control in tanks and submarines](https://archive.navalsubleague.org/2008/a-comparison-of-second-world-war-fire-control-methodology-in-u-s-tanks-and-u-s-submarines), 2008.
28. [US Submarine Torpedo Accuracy in the WWII Pacific theater](https://dionysus.biz/torpedoaccuracy.html), a private study of patrol reports.
29. [Hezlet, *British and Allied Submarine Operations in World War II*, chapter 33](https://www.rnsubmusfriends.org.uk/hezlet/volume1/chapter33.htm).
