# Milestone 2 plan: the escape

**Status:** Harry gave the go for milestone 2 on 1 Jan 2027. **Step 1 is built and waiting for his playtest** (details in [DESIGN.md](DESIGN.md), "Milestone 2, step 1 as built"); the scope motion waits until he picks from the sketches. He plays each step before the next. He hasn't commented on this plan line by line, so points marked as proposals are still open to change. [MILESTONES.md](MILESTONES.md) has the short version.

**Goal:** make firing have a cost. Harry should be more worried about the escort than he is now. Today the escort can't hurt him: if he reaches you, the attack just ends.

**Size: large.** It's the hardest technical part of the game, because the escort has to be believable without smart AI.

## What Harry has decided

- The captain has overall control. The diving officer, sonar and damage control report and recommend.
- **Direction, speed and battery** are what the captain thinks about when going deep.
- Running with him astern leaves your own sonar deaf, unless you're creeping.
- **Battery:** chasing is free to choose, and the bill comes due at the attack.
- **Damage:** holding up a heavy boat without being heard. The diving officer gives a recommendation and the options, and the tradeoffs must be clear. He speaks for the boat, and sonar speaks for the escort.
- **Handling:** turning depends on speed, and is about 20% faster than real. A speed change takes only a few seconds.
- **Real time** stays. An attack of 6 to 12 minutes is a good length, before the escape is added. Hitting more than half the time is fine for now.
- **An easy escape is quick.** If you're undetected, or the escorts are far off, it shouldn't be drawn out. If you're hunted or he's close, it can take about as long as the attack, and should be tense.
- **How deadly he is:** the good-captain target below is a good one, and it should depend on the player's skill.
- **Raising the scope** is one motion, like turning the ring overhead, and you see it break the water. No holding a key.

## Build order

Each step is playable. Harry plays it before the next one starts.

| Step | What gets built | Size | The new decision |
| --- | --- | --- | --- |
| **1. She handles like a boat** | Turning and turning circle change with speed. Depth becomes an order. Going deep no longer ends the attack | Small to medium | Turn now while slow, or speed up first and be heard |
| **2. The hunter** | One escort who listens, pings, runs in, drops, and searches again. His sounds: screws, pings, the click and the boom. Close charges damage the hull, and enough of it loses the boat | Large | When to run and when to creep; which way; how deep |
| **3. The heavy boat** | A leak, the diving officer's five options, sonar's report on screen at the same moment | Medium | How to hold her up without being heard |
| **4. Until dark** | After you break contact, one jump to nightfall, paid for in battery. The report shows his real path against yours | Small to medium | Fire now or later in the day; spend battery or save it |

**Stop and judge after step 2.** If the hunter isn't frightening with plain sounds and simple damage, steps 3 and 4 won't save him. We'd fix him first.

**The report in step 4** uses what Harry likes most in milestone 1: seeing what you believed against the truth. This time it's where he really was, and which move lost him.

### Two kinds of escape (Harry's call)

- **Slipping away.** He hasn't found you, or he's far off. You order the boat to clear the area, and it's over in under a minute of play. If he picks you up on the way, it becomes a hunt.
- **Being hunted.** He has you, or he's close. It stays in real time until you lose him.

Slipping away arrives in step 1, and being hunted in step 2. The player isn't told which one it will be, only what sonar hears.

### How the hunter works (step 2)

- **Two kinds, drawn at random:** one only listens, and one pings. Small Japanese escorts often had only listening gear. Against a listener, hold slow and steady. Against a pinger, change course and speed. You work out which he is from what you hear.
- **Simple rules, not smart AI.** He goes to where he last had you, runs in, drops, loses you for a while, and searches outward. After two to four passes he starts to lose interest, and sometimes he comes back once.
- **Time is squeezed.** In the patrol reports we read, mostly Drum's, the first charge fell about 7 minutes after firing and the passes were spread over about 40. In the game the first charges fall 2 to 4 minutes after firing, and the passes come 1 to 2 minutes apart, with one long silence. The order of events stays true.

### Screens and extras

**Harry's call (1 Jan 2027):** the scope motion and the button layout are in milestone 2. The full redesign waits until the conn is drawn. Stern tubes are still a proposal.

| Extra | Size | Where it goes |
| --- | --- | --- |
| **Scope raised in one motion,** with the view breaking the water | Small | In, step 1. Harry's own memory of it, and he'll use it in every attack |
| **Buttons grouped by who you're talking to:** helm, diving officer, sonar, torpedo room | Small to medium | In, step 2. The new orders need a place to go anyway |
| **Stern tubes** | Small to medium | Wait for milestone 3. They're a good idea, but they add a second way to fight while we're testing running away |
| **The full redesign of the screens** | Large | Waits until the conn is drawn |

## Left out on purpose

Temperature layers, a second escort, aircraft, fires, jammed planes, wounds, the bottom, and surfacing to fight. Crew skill comes in milestone 3.

## Target numbers

Set before tuning, and reported against. Computer captains play 1,000 attacks of each kind, then Harry's own results are compared.

| Number | Target | Why |
| --- | --- | --- |
| Slipping away | Under 1 minute | Harry's call: an easy escape is quick |
| Being hunted | 4 to 10 minutes, usually about 6 | Harry's call: up to about as long as the attack |
| A whole attack, slipping away | 7 to 13 minutes | The attack alone runs 7 to 12 now |
| A whole attack, hunted | 11 to 20 minutes, usually about 15 | A rare long hunt goes past the 10 to 16 first proposed |
| Average over a patrol | No more than 14 minutes an attack | 4 to 5 attacks then take about an hour of a 1.5 hour patrol |
| Attacks that hit, and then draw depth charges | At least 2 in 3 | Firing has to cost something |
| Good captain, once hunted | 60% away clean, 38% damaged, 2% lost | 2% an attack is about 9% over a patrol. The paper's limit is 10% |
| New player, once hunted | 40% clean, 52% damaged, 8% lost | Skill should show (Harry's call). About 31% over a patrol |
| Reckless captain, once hunted | 30% clean, 59% damaged, 11% lost | 11% an attack is about 40% over a patrol, the paper's target |
| Any one fixed habit, such as always going deep and creeping | Gets away clean at least 15 points less often than a captain who reads him | Otherwise there's no decision |
| Always taking the diving officer's recommendation | Does worse than also heeding sonar | His half isn't the whole picture |
| Any one of the five damage options | Best in no more than half of situations | Same reason |
| Good captain's hit rate | Leave it, about 66% now | Harry's call. Faulty torpedoes and night will lower it |

**Changed since the research paper:** "away clean" for the good captain drops from about 70% to 60%, because Harry wants to be more worried. The extra goes to damage, not to losing the boat.

## Done when

1. A whole attack, from sighting to escape or loss, plays without anyone explaining it.
2. Harry is rattled at least once in five escapes, and can say what saved or lost the boat.
3. Simulated results are near the targets above.
4. Harry can tell a listener from a pinger by ear or from sonar's reports.
5. We've settled whether the escape can be paused. Today a pause covers the plot, so it can't be used to plan.
6. Harry gives the full verdict on the whole attack: tense, reactive, well planned, then getting away.

## Main risks

- **The hunter is either stupid or unfair.** Most of the tuning will go here. When he finds you, the report has to show why.
- **Scope growth.** The steps are bigger than the first outline of this milestone. Battery until dark is the easiest to cut, because the fear comes from steps 2 and 3.
- **Turning more slowly will make the approach harder** at creeping speed. Step 1 reruns the milestone 1 simulations to check.
- **Sound can't be the only clue.** Every sound that matters also appears as a report from sonar.

## Questions for Harry

**Answered (1 Jan 2027):** the length of an escape, how deadly he is, and the screen changes. All three are written in above.

**Still a proposal:** stern tubes waiting for milestone 3.

## Research behind this

[Going deep](research/evasion.md), [sights and sounds](research/atmosphere.md), [damage](research/damage.md), and "What escorts did after a shot, and how the boat handled" ([handling](research/escorts-and-handling.md)).
