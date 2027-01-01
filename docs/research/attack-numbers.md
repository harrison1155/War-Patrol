# The attack's numbers, checked against patrol reports

**Status:** research, 1 Jan 2027. **Harry's call (1 Jan 2027): make both changes, zig timing and short looks.** They get built in the milestone 1 thread. No game code. Harry asked to hold changes to the attack until the research settles what should be accurate. Game numbers are from round three (commit ab07877).

## The short version

| Number | In the game | In the record | Verdict |
| --- | --- | --- | --- |
| Firing distance | Good captain averages about 2,100 yards | Typically 1,700 in a US sample; 1,000 to 3,000 normal | **Matches** |
| First sighting | 9,500 to 12,500 yards | Mostly 10,000 to 20,000, as smoke. Some at 6,000 to 7,000 | **Close enough** |
| Length of an approach | About 26 minutes | Middle value about 60 minutes, from 17 minutes to 3 hours | **Shorter. Keep it, for play** |
| How far he turns | 36° to 60° | 40° to 80° where recorded | **Matches** |
| How often he turns | Every 7 to 14 minutes | Every 3 to 10 minutes where recorded | **Too slow. Change it** |
| Seen before you fire | About half of attacks | Rare: 1 clear case and about 3 possible, in some 30 approaches | **Far too often. Change it** |
| Accuracy with distance | 84% close, 10% past 4,000 yards | 41% close, 33% from 3,000 to 6,000 (British) | **Steeper. Keep it, for play** |
| Torpedo wakes | Can be seen; he turns away about 30 seconds after the alarm | Real. Targets dodged several times, and planes bombed along a wake | **Matches** |

## Where this comes from

Patrol reports I could read online: Drum's first eight patrols [1], Wahoo's third, fourth and fifth [2], Trigger's second [3] and Archerfish's first [4]. All are 1942 to early 1944. **This is a handful of boats, two of them very successful, not a survey.** Counts are Claude's.

## Sighting and approach time

In 25 submerged attacks with both times recorded, mostly by day, sighting to firing took 17 to 180 minutes. The middle value was 60, and half were between about 37 and 95.

| Boat | Date | First sight | Fired | Minutes |
| --- | --- | --- | --- | --- |
| Drum | 9 Oct 1942 | 6,000 yards | 1,200 yards | 17 |
| Wahoo | 21 Mar 1943 | 13,000 yards | 800 yards | 28 |
| Drum | 9 Apr 1943 | Smoke, 12,000 yards | 2,000 yards | 118 |
| Drum | 29 Aug 1943 | Smoke, 20,000 yards | 2,000 yards, missed | 61 |
| Drum | 17 Nov 1943 | Smoke, 24,000 yards | 1,350 yards | 180 |

The game skips the early part, when little happens. That keeps an attack inside the 8 to 12 minutes of play in the milestone paper.

## Zigzags

| Report | Turned through | How often |
| --- | --- | --- |
| Drum, 17 Jun 1943 | 40° | 3 to 5 minutes |
| Drum, 8 Sep 1943 | 40° | 4 minutes |
| Drum, 11 Nov 1943 | Not given | 8 to 10 minutes |
| Drum, 17 Nov 1943 | 50° | 7 minutes |
| Drum, 22 Nov 1943 | 80° | 7 to 8 minutes |
| Archerfish, 22 Jan 1944 | 50° | 3 to 4 minutes |
| Archerfish, 25 Jan 1944 | Not given | About 9 minutes |

Many reports mention no zigzag at all, and some describe a ship weaving constantly. US wartime analysts said they had no figures on how well zigzagging worked [5].

## Being seen

- **The US lookout manual** told lookouts that an attack periscope is no bigger than a swab handle, and is shown for "only about 10 seconds at a time". Moving slowly, it leaves little wake [6].
- **The clear case:** on 8 September 1943 a lone freighter turned toward Drum's periscope at 800 yards. Bombs fell, and the captain judged the ship had known he was there. The possible ones are a convoy on 14 July 1943, a Wahoo target on 25 March 1943, and sailors running aft a minute before Drum fired on 17 August 1942.
- **After firing it was different.** Ships shot at periscopes, turned away, and aircraft bombed within minutes. The danger was real, but it mostly came after the torpedoes.
- **A caution:** a captain couldn't always know he had been seen, and approaches that failed may be recorded less fully. The true rate was probably higher than this.
- **Not found:** any measured distance at which a periscope or a torpedo wake was spotted in this war. A 1918 US patrol doctrine had top lookouts watch for a periscope's wake out to about 3,000 yards [7].

**In the game now**, a 15-second look from 2,000 yards on a calm, clear day has about a 7% chance of being seen by the escort alone. A 30-second look has 15%, and 60 seconds has 37%.

## What the two changes do

1,000 simulated attacks per captain. "Creeps in" waits for a shot inside about 1,400 yards.

| Setting | Good captain hits | Good captain seen first | Creeping captain hits | Creeping captain seen first |
| --- | --- | --- | --- | --- |
| Now | 54% | 49% | 38% | 69% |
| Turns every 3 to 10 minutes | 45% | 53% | 33% | 72% |
| Scope risk cut to a third | 68% | 23% | 44% | 37% |
| Both | 61% | 22% | 41% | 37% |

The "now" row is from 2,000 attacks. Simulated captains follow simple rules, so read these as directions.

## The changes (1 and 2 are Harry's call; 3 is a proposal)

1. **Turns every 3 to 10 minutes.** Small. It makes calling zigs matter more, which Harry likes. The cost is a harder game for new players.
2. **Cut the risk of short looks to about a third, and keep looks past 30 seconds dangerous.** Small, plus retuning. **The strongest case against:** being hunted is where Harry's tension came from, and this moves it until after the shot. History says that is where it belongs, and milestone 2 is where it gets its own gameplay. Until then the approach may feel too safe.
3. **Keep the shorter approach and the steeper accuracy.** Both are less accurate and better to play. The steep drop is the reason to close in.

Together the first two take the good captain to about 61%, above Harry's target of about half. Test with Harry's own attacks before tightening anything else, because the simulated captain judges angles better than a new player does.

## Sources

1. [USS Drum patrol reports](https://drum228.org/patrols.html), patrols 1 to 8.
2. Wahoo's [third](http://warfish.com/report3.html), [fourth](https://warfish.com/report4.html) and [fifth](https://warfish.com/report5.html) patrol reports.
3. [Trigger's second patrol](https://archive.navalsubleague.org/1992/on-patrol-fifty-years-ago-uss-trigger-second-patrol), Naval Submarine League.
4. [Archerfish's first patrol report](http://www.ussarcherfish.com/warptrl/patrol1.htm).
5. [Antisubmarine Warfare in World War II, chapter 9](https://www.ibiblio.org/hyperwar/USN/rep/ASW-51/ASW-9.html).
6. [US Navy Lookout Manual](https://www.ibiblio.org/hyperwar/USN/ref/Lookouts/index.html) (wartime; exact date not found).
7. [American Patrol Detachment, anti-submarine doctrine, July 1918](https://www.history.navy.mil/research/publications/documentary-histories/wwi/july-1918/american-patrol-deta.html).

Firing distances and accuracy are sourced in [doctrine.md](doctrine.md), milestone 1. All reports were read through a tool that quotes and summarizes, so check exact wording before using any of it in the game.
