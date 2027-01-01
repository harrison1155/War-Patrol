# The 1942 torpedo failures

**Status:** research for milestone 3, 1 Jan 2027. Not a go to build. **Harry's call (1 Jan 2027): make the failures historical for now.** He sees them as part of the reason for firing a salvo. The other ideas under "What it could mean for the game" are still Claude's proposals. This goes deeper than the torpedo notes in [doctrine.md](doctrine.md), milestone 3.

## The short version

1. **Nobody knows the true failure rate.** The Navy's weapons bureau and the submariners disagreed by five to one on one fault alone. The best figure I found from a real 1942 patrol is the captain's own: of 23 torpedoes, 5 certainly failed and 4 more almost certainly did. That is 22% to 39%.
2. **There were three separate faults, and each hid the next.** They ran too deep, the magnetic trigger fired early or not at all, and the contact trigger jammed on a square hit.
3. **In summer 1942 a captain could really act on only one: depth.** The trigger could be changed too, but against orders. Nobody knew about the angle problem until 1943.
4. **Depth can be a real decision, because both answers had a cost.** Set deep, the torpedo passes under. Set shallow, it is more likely to explode early.
5. **A good starting number: about 1 in 3 torpedoes that should have hit doesn't explode.** In simulation, the good captain then hits in 57% of attacks instead of 66%, and sinks him in 29% instead of 50%.

## The three faults

| Fault | What the captain saw | How bad | When it was settled |
| --- | --- | --- | --- |
| **Ran too deep** | The wake crosses under the ship. Nothing happens | About 10 to 11 feet too deep [1][2] | Net tests on 20 June 1942. The bureau told the fleet on 1 August 1942 [1][3] |
| **Magnetic trigger** (meant to fire under the keel) | An explosion well short of the ship, or a pass underneath with no explosion | Early explosions: submariners said about 10%, the bureau said no more than 2% [1] | Switched off in the Pacific Fleet on 24 June 1943, and in the Southwest Pacific around December [2][3] |
| **Contact trigger** | A thud against the hull and no explosion | 7 of 10 failed in drop tests simulating a square hit, about half that at 45° [4][5] | Found in summer 1943. Fixed from about September 1943 [2][4] |

**Why it took so long:** torpedoes that ran under never tested the contact trigger. Each fix exposed the next fault.

**Why the numbers disagree**

- The drop tests were a worst case: a dead-square blow on flat steel. Don't read them as "70% of torpedoes failed in 1942".
- On the other side, a mid-1943 report listed only nine contact failures in more than 1,800 torpedoes fired, against over 600 reported hits [1]. That counts only the failures somebody recognised and wrote down.
- A private study of 408 torpedoes found 5% seen to hit without exploding, 1.4% exploding early and 1.4% running wild [6]. It can't count the ones that quietly ran under.

## What real captains got

Torpedoes fired on patrols off Japan in 1942. Hits are what the crews claimed, and claims ran high.

| Patrol | Fired | Hits claimed | |
| --- | --- | --- | --- |
| Drum, 1st, Apr to Jun [7] | 17 | About 4 | "Misses cannot be explained" after one salvo |
| Silversides, 1st, Apr to Jun [8] | 12 | 7 | |
| Guardfish, 1st, Aug to Sep [9] | 23 | 9 | |
| Drum, 3rd, Sep to Nov [10] | 23 | 4 | 9 of 23 judged certain or near-certain failures |
| **Together** | **75** | **About 24 (32%)** | |

Four patrols is a small sample, and two of these are famous successes. Across the whole of 1942 the Pacific boats fired 1,442 torpedoes, and postwar study credited them with 109 ships [11]. That is about 13 torpedoes for each ship sunk.

## Three real cases

**Sargo, December 1941 [12].** Her captain, Tyrell Jacobs, fired at a freighter and the torpedo exploded after 18 seconds. He stopped trusting the magnetic trigger and went to contact only. He then fired 12 more at close range and got nothing, worked out they were running deep, and corrected for it. After the last miss he broke radio silence to question the torpedo. In all, 13 fired and no hits. Another account says that switching off the trigger "got him into considerable difficulty" [3].

**Skipjack, May 1942 [13].** James Coe watched a torpedo pass under his target from 800 yards. He reported that the torpedoes could be relied on to explode only about 40% of the time even when they passed beneath a ship. He asked whether getting in to 500 to 1,000 yards, where "you can't miss", was still worth it.

**Drum, October 1942 [10].** This is the best model for patrol 1: the right waters, the right year and every fault in one patrol. Two probably ran under. Two exploded early, one of them 30 seconds after firing. Two more failed to explode in one attack. Between these, she still got four hits.

## What a captain could do in 1942

| Option | Did they do it? | The cost |
| --- | --- | --- |
| **Set them shallower** | Yes. Drum set 14 to 24 feet in May, 14 in July, and 10 or less from August [7][10][14]. The timing fits the 1 August warning, though her reports don't give the reason. One article says most captains went all the way to zero [5] | The bureau said in April 1943 that the trigger was prone to early explosions when set at 12 feet or less [2] |
| **Switch off the magnetic trigger** | Some did, and hid it in their patrol reports [15] | Against orders. It also leaves only the contact trigger, which had its own hidden fault |
| **Fire more per target** | Salvos ran from one to five | Torpedoes ran short. All three factories together built only about 2,000 submarine torpedoes in 1942 [15] |
| **Hit at an angle, not square** | **Not in 1942.** Lockwood advised it in 1943, after the drop tests [5] | Harder shot |
| **Complain** | Yes, Jacobs and Coe both did | Transmitting was a risk, and the bureau blamed the crews first |

## What it could mean for the game

**1. Make depth the decision (small, already in milestone 3).** Before firing, choose *by the book* or *set shallow*. By the book often runs under. Shallow fixes that and brings more early explosions, which warn the target.

**2. Let the player work it out from clues.** Each fault leaves a different sign, so a failure becomes evidence and not bad luck:

| The player gets | It means |
| --- | --- |
| The wake crosses under him, no explosion | Too deep |
| An explosion short of the ship | The magnetic trigger |
| Sonar: "Heard it hit, sir. No explosion." | The contact trigger |

The crew should report what they saw and heard, never the cause. This matters most, because a failure with no sign will feel like the game cheating.

**3. Use the 1 August message (small).** Patrol 1 is set in summer 1942. Partway through, a radio message can confirm that the torpedoes run 10 feet deep. A player who already worked it out gets to have been right.

**4. Leave the angle out as a choice.** It was unknown in 1942, and it doesn't pay (below). The dud chance can still depend on the angle quietly.

**5. Put the trigger on the later list (small to medium).** Switching it off against orders is a strong, true dilemma. It belongs in the torpedo room in milestone 4. Adding it now makes two unknowns at once, and the player could not tell which change helped.

### What it does to the balance

1,000 simulated attacks per row, good captain firing four, on the main build (commit 25831fe). Scratch test only, no game files changed. "Fail" means a torpedo that reached the ship and didn't explode.

| How often they fail | Attacks with a hit | Target sunk | Hits per torpedo |
| --- | --- | --- | --- |
| Never (now) | 66% | 50% | 37% |
| 1 in 5 | 61% | 37% | 29% |
| **1 in 3 (closest to the record)** | **57%** | **29%** | **24%** |
| 3 in 5 (Coe's figure, set by the book) | 42% | 14% | 14% |

- **The target in the milestone paper is 20 to 35% hits per torpedo in patrol 1.** One in 3 lands inside it. Three in 5 falls below it, which is a fair price for never adjusting.
- **Sinkings fall much faster than hits,** because it takes two explosions to sink him. Expect many crippled ships and a pull to fire again. That is good for tension, but watch that it doesn't become a grind.
- **Aiming for an angled hit made things worse.** With duds at half the drop-test rate and 5% exploding early, the good captain hit in 61% of attacks, and a captain holding out for an angled shot hit in 48%. He loses more chances than he saves duds. The simulated captain isn't built for angled shots, so a person might do somewhat better.
- **The simulation leaves things out:** failed torpedoes don't alert anyone, and the later escape build isn't included.

### The salvo is the insurance (Harry's point)

Same test, 1,000 attacks per row, changing how many he fires first.

| First salvo | Hit, none fail | Hit, 1 in 3 fail | Sunk, none fail | Sunk, 1 in 3 fail | Fired per attack, 1 in 3 fail |
| --- | --- | --- | --- | --- | --- |
| 2 | 63% | 49% | 21% | 13% | 3.3 |
| 3 | 67% | 57% | 38% | 21% | 3.7 |
| 4 | 66% | 57% | 50% | 30% | 3.9 |
| 6 (wide) | 64% | 57% | 52% | 39% | 4.9 |

- **With good torpedoes, six is barely better than four. With 1942 torpedoes, it sinks clearly more ships** (39% against 30%). So failures give the player a real reason to fire more, and a patrol's limited torpedoes give a reason not to.
- **A caution:** the February 1944 manual explains spreads mainly by errors in the target's course, speed and range, not by bad torpedoes ([chapter 4](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-4.html), sections 4619 to 4622). I haven't found a 1942 captain writing that he fired extra to cover duds.

**The strongest case against all of this:** a player who does everything right and still fails one time in three may just feel robbed. History says that is exactly how the captains felt. But they couldn't quit and play something else. If outside players get angry and not curious, strengthen the clues first, then lower the number.

## Not found, or weakly sourced

- **Any measured failure rate for 1942.** The 1 in 3 is a judgement between Drum's 22% and 39%, not a fact.
- **Depth settings and failures for Guardfish and Silversides.** The attack records don't list them. Silversides' reports are on Scribd, but I couldn't read them.
- **Sources disagree.** The bureau's history dates the trigger order 24 July 1943, and most others say 24 June. For Tinosa's famous attack that July, counts of duds run from 11 to 13 of 15. One article [16] has the angle test backwards, so I didn't use it.
- I read these through a tool that quotes and summarizes. Check exact wording before quoting any of it in the game.

## Sources

1. [Navy Bureau of Ordnance in World War II, chapter 6](https://ibiblio.org/hyperwar/USN/Admin-Hist/BuOrd/BuOrd-6.html). The bureau's own history, so it leans its own way.
2. [Bowling, "The Mark 14 Torpedo Tribulations"](https://archive.navalsubleague.org/2002/the-mark-14-torpedo-tribulations), Naval Submarine League, 2002.
3. [Milford, "The Great Torpedo Scandal, 1941-43"](https://www.oocities.org/Pentagon/1592/ustorp2.htm), The Submarine Review, 1996.
4. [Mark 6 exploder (Wikipedia)](https://en.wikipedia.org/wiki/Mark_6_exploder), citing Blair, *Silent Victory*.
5. [Shireman, "U.S. Torpedo Troubles"](https://historynet.com/us-torpedo-troubles-during-world-war-ii/), World War II magazine, 1998.
6. [US Submarine Torpedo Accuracy in the WWII Pacific theater](https://dionysus.biz/torpedoaccuracy.html), a private study that leans toward successful boats.
7. [Drum, first patrol report](https://www.drum228.org/warpatrols/warpatrol01.html).
8. [Attack records: Silversides](https://www.combinedfleet.com/sorg.php?q=236). Counts are Claude's.
9. [Attack records: Guardfish](https://www.combinedfleet.com/sorg.php?q=217). Counts are Claude's.
10. [Drum, third patrol report](https://www.drum228.org/warpatrols/warpatrol03.html).
11. [Defense Media Network: the Mark 14 and the Bureau of Ordnance](https://defensemedianetwork.com/stories/torpedo-scandal-rear-adm-charles-lockwood-the-mark-14-and-the-bureau-of-ordnance).
12. [USS Sargo (Wikipedia)](https://en.wikipedia.org/wiki/USS_Sargo_(SS-188)), citing Blair. The 13 torpedoes are also in ["Hit or Miss"](https://www.inventionandtech.com/content/hit-or-miss-1).
13. [Naval History, "Mk XIV Torpedo: Lessons for Today"](https://www.usni.org/magazines/naval-history/1992/december/technical-report-mk-xiv-torpedo-lessons-today), 1992.
14. Drum's [second](https://drum228.org/warpatrols/warpatrol02.html) and [fourth](https://www.drum228.org/warpatrols/warpatrol04.html) patrol reports.
15. [Mark 14 torpedo (Wikipedia)](https://en.wikipedia.org/wiki/Mark_14_torpedo), citing Blair.
16. [Tschanz, "Fizzling Fish and Hidebound Bureaucrats"](https://militaryhistoryonline.com/WWII/MarkXIVTorpedo).
