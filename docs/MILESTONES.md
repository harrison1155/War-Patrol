# War Patrol: milestone paper

**Status: approved by Harry, 30 Dec 2026, including the first-attack answers.** "Harry's call" means decided. "Proposal" means Claude's suggestion, waiting for Harry.

This paper sets the full scope of version 1, sets the "done" line, keeps a later list, and breaks the work into milestones. Milestones 1 to 3 are detailed. Milestones 4 and on are deliberately rough, and get rewritten once the core loop is playable and Harry has said it's fun.

The vision and the designs for the attack, boat, patrol map and port live in [DESIGN.md](DESIGN.md). This paper doesn't repeat them.

---

## 1. Honest scope check (read this first)

**The short version: my estimate (I haven't seen Automotive Icon's code, so it's a guess from its milestone count) is that this game is two to three times its size, and it has two deep layers where most indie games of this kind have one.** That doesn't make it impossible. It means the done line has to be firm, and new ideas have to go on the later list by default.

What makes it big:

- **Two deep layers.** The attack is the hardest thing in the game to build and to tune. The boat layer is also meant to be deep (XCOM 2's mobile base is a whole game's worth of management on its own). Most games in this space pick one: Cold Waters is almost all attack, and UBOAT is mostly boat.
- **Length.** About 4.5 hours with 13 to 15 attacks. Each attack needs a setting (time of day, sea, targets, escorts, water depth) that feels different from the last. If every attack is built by hand, that is 13 to 15 small levels to make and test. (Most attacks are built from rules to avoid this: Harry's call, section 9.)
- **Three patrols with different rules.** Patrol 1 has failing torpedoes, Patrol 2 adds aircraft, radar-era night attacks and rescues, and Patrol 3 adds shallow water, mines and a harbor raid. Each is effectively a new feature on top of the attack.
- **Many crew systems.** Wounds, death, exhaustion, fear, readiness, qualification boards, the engineer, the wardroom. Each is small to medium on its own. Together they are large, and each one only earns its place if it changes an attack.
- **Browser limits.** Believable escort behaviour without smart AI, layered sound (sonar, screws, depth charges, alarms, music) and a lot of art are the three hardest things to do well in a browser. None is a blocker, but each needs to be kept simple on purpose.

**Comparison with the last game.** Automotive Icon planned 7 milestones and finished at 18. If that happened here, the first draft below (12 milestones) would become 30 or more. The two habits that drove the growth there were adding content without a finish line, and adding things that didn't connect to other systems. Both are real risks here, because the wishlist is long and most of it is appealing.

**What keeps it finishable:**

1. Build the attack first, ugly, and don't build anything else until Harry says it's fun (milestones 1 to 3).
2. Every other system has to answer one question before it gets built: **what new decision does it give the player, and how does it change an attack?** If the answer is "none", it goes on the later list.
3. Make attacks from rules and data where possible, not by hand (Harry's call, section 9).
4. Every new request gets asked: done line, or later list?

---

## 2. Full scope of version 1

Sizes: **small** (a small part of one milestone), **medium** (most of a milestone), **large** (a whole milestone or more, with real risk). "Designed" means there's a written design in DESIGN.md. "Outlined" means Harry has set the direction (30 Dec 2026, in DESIGN.md) and the details get worked out before its milestone. "Open" means it needs design work with Harry first.

### Tactical layer (the attack)

| Feature | Size | Status | Notes |
| --- | --- | --- | --- |
| Turn-based approach on the tactical plot | Large | Designed | The core loop. Milestone 1. |
| Periscope view (turnable, low and high power), bridge view when surfaced | Medium | Designed, look tested | Player judges angle on the bow and range by eye. |
| Firing solution that improves with each look | Medium | Designed | Based on how the real TDC position keeper worked. |
| Commit and fire: count, spread, depth, tubes, range | Small | Designed | |
| Real-time torpedo run with countdown and sound | Small | Designed | The "thick thick thick" moment. |
| Depth-charge evasion, real time | Large | Designed in outline | Depth, speed, silent running, turns, damage control. Milestone 2. |
| Escort behaviour | Large | Open (details) | Hardest technical piece. Simple, readable search patterns, not smart AI. |
| Aircraft attacks | Medium | Designed in outline | Same system as evasion in a simpler form. |
| Mark 14 failures (runs deep, duds, prematures) | Small | Designed | Patrol 1 only. |
| Day and night, sea state, visibility | Medium | Designed in outline | Changes detection both ways. |
| Battery and diesel | Small | Designed | |
| Night surface attack with radar (Patrol 2 onward) | Medium | Open | SJ radar gives range at night. Needs design. |
| Shallow water, mines, harbor raid (Patrol 3) | Medium | Open | You can't dive to escape. Needs design. |
| Lifeguard rescue (Patrol 2) | Medium | Open | Is it a tactical scene or a map event? Needs design. |
| Seam between turns and real time | n/a | Open | Decide by playing it (milestone 1). |
| Pause in the real-time part | n/a | Open | Decide by playing it (milestone 2). |

### The boat (cross-section and crew)

| Feature | Size | Status | Notes |
| --- | --- | --- | --- |
| Side cross-section of the boat with six rooms | Large | Outlined | Was medium. Six rooms in dense pixel art is more work. Proposal: build the conn, wardroom and engine room first, then the radio room and torpedo room, then the crew's mess (first to cut). |
| Crew assignments and watch sections | Medium | Outlined | |
| Named officers and key sailors with skill, fatigue and fear | Medium | Outlined | This is what reaches the attack (error narrowing, speaking up). |
| Readiness and drills | Medium | Outlined | |
| Empowerment against micromanagement (delegating to officers) | Medium | Partly designed | Delegating the approach to the XO is in the attack design. The rest is open. |
| Equipment wear and maintenance | Medium | Outlined | "Pushing equipment without maintenance fails when you need it most." |
| Wounds and death | Medium | Outlined | Rare, high consequence, from bad luck as well as bad decisions (Harry's call). Needs care with tone. |
| Qualification boards for junior officers | Small to medium | Outlined | |
| The engineer (talking to and relying on him) | Small | Outlined | |
| Wardroom management | Small to medium | Outlined | |
| Between-attack events (appendectomy at depth, stuck torpedo, net on periscope) | Medium | Listed | Real events, each with a source. Content, so it can grow forever. Cap the number. |
| Cribbage easter egg | Small | Harry's call | Do last. |

### Patrol map

| Feature | Size | Status | Notes |
| --- | --- | --- | --- |
| Grid map per patrol region | Medium | Outlined | Main job: geography and history. |
| Searching, contacts, positioning for an approach angle | Medium | Outlined | Positioning feeds straight into the attack's starting geometry. |
| Aircraft spotting and diving | Small | Outlined | |
| Day and night, fuel, time on station | Small to medium | Outlined | |
| Typewritten message traffic (orders, news, other boats) | Small | Outlined | |
| Text events (trawler gun actions, picket boat boarding) | Small | Designed in outline | Text only, by Harry's call. |

### Port (between patrols)

| Feature | Size | Status | Notes |
| --- | --- | --- | --- |
| Choose who comes aboard and who leaves | Small to medium | Outlined | |
| Choose what maintenance and refits get done | Small | Outlined | |
| Supplies (torpedoes, food, spares) | Small | Outlined | |
| Patrol report and endorsement | Small | **Open** | Real patrol reports got endorsed by the chain of command. A natural scorecard. |

### Whole game

| Feature | Size | Status | Notes |
| --- | --- | --- | --- |
| Name the boat, choose an emblem | Small | Harry's call | |
| Saves and coming back | Medium | Harry's call | Browser storage can be wiped by the player clearing their browser. A downloadable save file is a later item. |
| Ending screen (submarines' impact on the war, boats on eternal patrol) | Small | Harry's call | Needs sources. |
| Ship silhouettes based on real ship types | Medium | Harry's call | After the core loop is fun. |
| Explosion and sinking animations | Medium | Harry's call | After the core loop is fun. |
| Sound effects: dive alarm, sonar, screws, depth charges, hull | Medium | Harry's call | Check each recording's rights before use. |
| Period-style music | Small to medium | Harry's call | Licensed 1940s recordings or new period-style music. Either has a cost. |
| Red light at night, pencil-and-paper plot, typewritten messages | Medium | Harry's call | The look of the whole game. |
| Tutorial (Patrol 1 teaches the game) | Medium | Implied | Often forgotten in estimates. Outside players will need it. |
| Saving between attacks, never during one | Small | Harry's call | Losing the boat returns the player to the last save, before that attack. Part of the saves item above. |
| Settings, accessibility basics (volume, text size) | Small | Proposal | Needed to ship. |

---

## 3. Version 1 done line

**Agreed by Harry, 30 Dec 2026.** All three patrols are in.

> Version 1 is done when a player who has never seen the game can name their boat, sail all three patrols and reach the ending in about 4 to 6 hours, with saves, and with no known bugs in two browsers. Every layer (attack, boat, map, port) gives at least one decision that changes how attacks play out. At least three outside players have finished Patrol 1 without help, and at least one has finished the whole game.

Why it's worded this way:

- It is a **test you can check**, not a list of features. A feature list grows; a test either passes or doesn't.
- "Every layer changes the attack" is the core rule from the project instructions, turned into a check.
- It doesn't say how many crew systems, events or silhouettes there are. That's deliberate: it leaves room to cut breadth without missing the line.

**The risk Harry accepted:** including all three patrols is most of the risk. The smaller option was to release Patrol 1 alone as a free demo. It stays available as a fallback if the work after milestone 6 runs long.

---

## 4. Later list (proposal)

Things that came up and are **not** in version 1 unless Harry moves them. Anything new that comes up goes here first.

- **Hands-on controls (Harry, 1 Jan 2027).** Raising, lowering and turning the scope should feel like the real thing, and the button layout should improve. **Split (Harry's call, 1 Jan 2027):** the scope motion and a button layout for the new orders are in milestone 2. The full redesign waits until the conn is drawn, and needs ideas and mockups first. How Harry remembers it: you raise and lower the scope by turning a control above your head that works the hydraulics, and you see the scope break the water. It's all one motion, so **not** a key you hold down.
- Tokyo Rose radio channel (period music can carry the mood without it; it also needs careful handling of real propaganda).
- More than three patrols, or a free-play mode.
- A downloadable save file and cloud saves.
- Steam or other store release (version 1 is a public browser release; a store version is its own project).
- Restarting the whole patrol when the boat is lost, as an optional harder mode.
- More between-attack events beyond the version 1 cap.
- More than one submarine class, wolfpacks, detailed physics, on-screen gun actions (already out of scope by Harry's call; listed here so they stay visible).

**Never, in any version:** voice acting (Harry's call, 30 Dec 2026).

---

## 5. Open design work

Harry answered the boat, map and port questions on 30 Dec 2026. The answers are written up in [DESIGN.md](DESIGN.md) under "Boat design", "Patrol map design" and "Port design". Each still gets a short design session before its milestone. What is left:

**The boat (before milestone 4)**

- One decision for the radio room that changes an attack. Proposal: whether to transmit.
- Numbers for exhaustion, fear and readiness.

**The patrol map (before milestone 5)**

- Real patrol boat and aircraft patterns for each region, with sources.

**Port (before milestone 7)**

- The list of about five either-or choices per visit, and what the player gets when a good officer is promoted off the boat.

**Art direction** is in DESIGN.md. Harry approved the periscope look on 30 Dec 2026 and the crew portraits as a good start, with more variation to come later. No boat room has been drawn yet, so the sizes of the cross-section, silhouettes and milestone 10 still need checking again.

---

## 6. Milestones

Each milestone ends with: a plain-English explanation, test steps, a playable link, and a save to GitHub. Before Harry says "go" on the next one, he plays it at least twice and says what he'd change.

### Milestone 0: pre-production (in progress)

- **Done:** this paper, vision, three-patrol arc, attack design, periscope look test, pixel style test, done line, direction for the boat, map and port.
- **Left:** a few technical setup choices (section 7).

### Milestone 1: the ugly approach (core loop, part 1)

**Status: passed, 1 Jan 2027.** Harry, after 9 logged attacks: the core loop and planning is engaging, and "it seems fairly tense and reactive". The escort is still too mild, and becomes a real threat in milestone 2. What changed is in DESIGN.md, "Milestone 1 as built". Steering and follow-up shots after firing were moved up from milestone 2; depth charges were not. [Playable link](https://claude.ai/artifact/DJQ8MqVVhkTGV1BBUx9JxU) (private to Harry). Simulated results are in section 8.

**Goal:** find out whether the approach and the shot are fun with nothing but boxes, lines and text.

**Size: large.** It's the riskiest milestone in the game, on purpose.

**What fun means here (Harry, 30 Dec 2026):** "Needs to feel tense and reactive. You need to plan the shot well and then get away from retaliation."

**How that gets judged (Harry's call, 30 Dec 2026):** getting away isn't built until milestone 2. So milestone 1 is judged on planning and tension only, and the full fun verdict comes after milestone 2.

**What's in it:**

- One scenario: daylight, calm sea, one freighter on a zigzag course, one escort on a simple patrol pattern.
- The tactical plot: own boat, the target's true position hidden, the player's estimated track, bearing lines from each look, range rings.
- Turn-based approach: set course and speed by dragging on the plot, choose depth (surface or periscope depth), end turn. **One turn is 3 minutes** (Harry's call). Battery drains submerged, recharges on the surface.
- Periscope looks: a simple version of the look test. The player turns the scope, judges angle on the bow and range by eye, and the estimate goes into the solution. The plot team works out the target's speed from repeated looks (Harry's call).
- Crew callouts (Harry's call): angle on the bow is hard to see, so the crew suggests what it looks like, such as "looks like he's drawing right" or "sonar indicates he's opening". In milestone 1 the team has one fixed skill level. Better and worse teams come in milestone 3.
- Rough sonar bearings, with no range (Harry's call), so there is a reason to keep the scope down.
- The solution: the plot team says in plain words how good it is, with no percentage and without giving away the truth (Harry's call).
- Exposure: each look, and being on the surface, raises the chance the escort spots you. If it does, the escort turns toward the player, who can still fire, or submerge and escape (Harry's call). In milestone 1 choosing to escape ends the scenario. The escape itself is played in milestone 2.
- Fire: bow tubes only for now (Harry's call). Choose number of torpedoes and spread, then the torpedo run in real time with a countdown, then hit or miss.
- After-action screen: where the target really was against where you thought it was. This is how the player learns.
- **Smaller limits (agreed by Harry, 30 Dec 2026):** no torpedo depth setting until milestone 3; running on the surface is shown only on the plot, with no bridge view; a target that gets away counts as a loss.
- A random start each time (target speed, zigzag, start position) so it can be replayed.
- All numbers in a separate, editable file.

**Not in it:** crew skill and fatigue, evasion, damage, night, Mark 14 failures, art, sound beyond a beep.

**Done when:**

1. Harry can play an attack from first sighting to hit or miss in **6 to 12 minutes** (Harry's call, 1 Jan 2027; it was 8 to 12).
2. After a miss, Harry can say **why** he missed from the after-action screen.
3. "Another look" is **not always** the right move: in Harry's playtests, at least some attacks are lost by looking too much, and some by firing too early. (Measured from a log the game keeps.)
4. Harry has played it at least 5 times and says whether the planning is tense and reactive. **If it isn't, milestone 1 repeats with changes, and nothing else gets built.**

**How Harry tests it:** open the link, play five attacks, try one where you fire early and one where you look a lot, then send the after-action numbers. Note anything that felt like "pick from a menu and press next".

**What it decides:** where the switch from turns to real time goes.

### Milestone 2: the escape (core loop, part 2)

**Goal:** make firing have a cost. After the shot (or after being detected), the player has to get away.

**Size: large.** Escort behaviour is the hardest technical part of the game.

**The detailed plan is in [milestone-2-plan.md](milestone-2-plan.md)**: build order, target numbers and what's left out. Where the two differ, that plan is newer. Harry gave the go on 1 Jan 2027.

**Build order, each step played before the next:** (1) she handles like a boat, (2) the hunter, then stop and judge whether he's frightening, (3) the heavy boat. And the escape report comes with step 2. "Until dark" moved to the later list on 1 Jan 2027 (Harry), to make room for a random temperature layer.

**What's in it:**

- Harry, 1 Jan 2027: the escort should get more engaging here, through escape, evasion and damage.
- Harry's test (30 Dec 2026): escaping "needs to be gamified as well to feel exciting, and surviving depth charges and minimizing damage depends on good decisions."
- Real-time evasion against one escort: it searches, gets contact, makes depth-charge runs.
- The player's choices: depth, speed, silent running, turns. Simple ideas only: going deep and slow is quieter but slower; turning away changes your aspect.
- What the player hears and sees: sonar bearings to the escort, the escort's screws getting louder, the charges' click and boom. Placeholder sounds are fine.
- Simple damage: hull damage, a leak or two, and one damage-control decision under pressure.
- Outcomes: escape, damaged but away, or lost. Losing the boat ends the run (with a plain, respectful screen).
- Whole attack joined up: sighting, approach, fire, run, evade.
- Two kinds of escape (Harry, 1 Jan 2027): slipping away is quick, and being hunted can take about as long as the attack.
- The scope raised in one motion, and buttons grouped for the new orders (Harry, 1 Jan 2027).
- Try it with and without a pause, and decide.

**Done when:**

1. A whole attack, from first sighting to escape or loss, plays without anyone explaining it.
2. Harry gets "rattled" (his word) at least once in five evasions, and can describe what he did that saved or lost the boat.
3. Escape rates in testing land near the targets in section 8 (Harry agreed the good-captain numbers on 1 Jan 2027).
4. The pause question is settled.
5. Harry gives the full fun verdict on the whole attack: tense, reactive, a well-planned shot, then getting away.

**How Harry tests it:** play five full attacks. Once, fire from close range in daylight on purpose and try to survive. Report escape and loss counts.

### Milestone 3: the crew reaches the attack, and first outside players

**Goal:** prove the core rule: choices made outside the attack change how the attack plays out. And put the game in front of people who aren't Harry.

**Size: large.**

**What's in it:**

- A mini-patrol: three attacks in a row, with torpedoes, battery, damage and fatigue carrying over between them. No map yet: a simple "next contact" screen between attacks.
- The attack team by name: XO, plot officer, TDC operator, sonarman, diving officer. Each with skill and fatigue.
- Error narrowing: a rested, skilled team pulls the player's estimate toward the truth, or speaks up ("Captain, plot makes the angle on the bow 50 starboard, not 30"). A tired or green team doesn't.
- Delegation: hand the approach to the XO, or run it yourself.
- Between attacks: one simple choice about rest against drills (a first taste of the boat layer, as plain menus).
- Night attacks against day attacks.
- Mark 14 failures (running deep, duds), plus the choice of depth setting.

**Done when:**

1. In playtests, a well-rested, well-chosen team gives **clearly better** results than a tired one (target: at least a 15-point difference in hit rate, to be confirmed in section 8).
2. Harry can name a moment where a choice made between attacks changed an attack.
3. **At least two outside players** have played the mini-patrol with no help from Harry, ideally people who know the history. Harry has their comments, the time they took, and where they got stuck.
4. Harry has decided, from the above, whether the core loop is fun enough to build the rest of the game on. If yes, milestones 4 onward get rewritten in detail. If no, fix the loop first.

**How Harry tests it:** play the mini-patrol twice, once looking after the crew, once running them into the ground, and compare. Then watch an outside player without helping, and write down where they hesitate.

### Milestones 4 onward (rough, to be rewritten after milestone 3)

| # | Milestone | Size | Main risk | Depends on |
| --- | --- | --- | --- | --- |
| 4 | **The boat layer, first version:** conn, wardroom and engine room first; watchbill, drills, fatigue and fear, maintenance | Large | It turns into a spreadsheet with a picture | Boat design session; art style test |
| 5 | **The patrol map, first version:** grid, search, contacts, positioning sets up the attack, aircraft, message traffic | Medium | It eats time without adding decisions | Map design session |
| 6 | **Patrol 1 start to finish:** 4 to 5 attacks, Mark 14, text events, saves, tutorial. First timed outside playthrough | Large | Content work; balancing a whole patrol | 4 and 5 |
| 7 | **Port and deeper crew:** port choices, wounds and death, qualification boards, the engineer, wardroom | Medium | Many small systems that don't touch the attack | Port design session |
| 8 | **Patrol 2:** aircraft, radar night surface attacks, lifeguard rescue | Large | New attack rules on top of old ones | 6 and 7 |
| 9 | **Patrol 3:** shallow water, mines, harbor raid, readiness decides the escape | Large | The finale has to pay off everything before it | 8 |
| 10 | **Look and sound:** ship silhouettes, explosion and sinking, music, alarms, red light, typewritten traffic | Large | Art can swallow any amount of time; needs a limit set in advance | Art direction decision |
| 11 | **Finish:** naming and emblem, ending screen, cribbage, settings, two-browser testing, outside full playthroughs, fix all known bugs | Medium | "One more thing" | Everything |

That's 11 milestones after this one. Honest guess: it will grow. The most likely to split are 4, 6, 8 and 10.

---

## 7. Technical setup (decide at the start of milestone 1)

These are routine technical calls, sized and recommended. Claude will make them and say what it did unless Harry wants a say.

- **How the game is built:** plain web code that runs in any browser, with no game engine to start. A game engine (such as Phaser) helps with sprites and physics, which this game barely needs; the plot and the periscope are drawings. **Proposal:** no engine. Revisit at milestone 10 if animation gets heavy. Size: small.
- **Where the playable link lives:** GitHub Pages, so every milestone has a link that works on any computer. Size: small.
- **Separate, editable files** for numbers (balance), choices and events (text), and art, as the project rules ask. Size: small.
- **A playtest log:** the game writes down what happened in each attack (looks taken, time, hit or miss, detected or not) so balancing uses numbers, not feel. Size: small. This is how section 8 gets checked.

---

## 8. Target numbers (set before balancing)

These are **starting proposals** for Harry to change. Results get reported against them.

| Number | Proposed target | Why |
| --- | --- | --- |
| Time for one whole attack, sighting to escape (from milestone 2) | 7 to 13 minutes if you slip away, 11 to 20 if hunted, no more than 14 on average | An easy escape is quick and a hunted one is not (Harry, 1 Jan 2027). 4 to 5 attacks plus map and boat time in 1.5 hours |
| Good captain, once hunted | 60% away clean, 38% damaged, 2% lost | Harry's call, 1 Jan 2027: a good target, and it should depend on skill. Other kinds of captain are in milestone-2-plan.md |
| Share of a patrol spent in attacks | Half to two-thirds | The attack is the heart of the game; the rest is boat and map |
| Attacks in milestone 1 where a good player gets a hit | More than half is fine | Harry's call, 1 Jan 2027 (it was about half). Damage, depth charges, night and faulty torpedoes will pull it down later |
| Hit rate per torpedo, Patrol 1 (with Mark 14 failures) | 20 to 35% | Hard on purpose; historically worse than later in the war |
| Hit rate per torpedo, Patrol 2 and 3 | 40 to 55% | Torpedoes fixed, but the enemy is better |
| Difference in hit rate, rested skilled team against tired green team | At least 15 points | The crew has to matter, and it has to be noticeable |
| Chance of being detected per look, daylight calm sea, close range | To be set in milestone 1 | The key number for "don't polish the cannonball" |
| Chance of losing the boat in one patrol, for a careful player | Under 10% | It has to feel risky without being a constant reload |
| Chance of losing the boat in one patrol, for a reckless player | Over 40% | Risk has to be real |
| Key people killed in one full game, for a careful player | 1 to 3 | Harry wants death to be rare and high consequence |
| Fear freezes in one full game | 1 to 3, always with a warning sign first | Rare explosions, not day-to-day drag |
| Choices per port visit | About 5, each an either-or | Harry's call |
| Time per map turn (one day) | 20 to 30 seconds on average | Keeps the map under a third of a patrol |

Losing the boat returns the player to the save before that attack, so a loss costs one attack, not a patrol.

**Milestone 1, simulated (1 Jan 2027).** After Harry approved cutting the risk of short looks and having the target zig every 3 to 10 minutes, to match patrol reports. 1,000 attacks for each kind of captain, from `node tools/playtest.js 1000`. These are computer players with set habits, not people.

| Captain | Hit | Sunk | Reached by the escort |
| --- | --- | --- | --- |
| Good, fires four (target: about half hit) | 61% | 46% | 3% |
| Good, fires three and saves three | 63% | 41% | 4% |
| Same estimates, never calls a zig | 53% | 25% | 3% |
| New player, rougher estimates | 49% | 26% | 4% |
| Fires too early | 24% | 10% | 1% |
| Looks somewhat too much | 39% | 28% | 3% |
| Looks far too much | 8% | 4% | 5% |
| Good, but stays too long after firing | 65% | 48% | 13% |

- **The good captain is above the target of about half.** Harry was told about 61% and chose it. Torpedo failures, which come later, will pull it down.
- **His scope gives him away** in 23% of attacks, against 52% before. An attack takes about 32 game minutes, up from 26.
- **Later the same day,** sonar lines were made to drift instead of jumping about. The good captain then hit 66% and sank him in 50%, possibly because false sonar warnings held him back less often. Harry said more than half is fine for so simple a scenario, so it was not retuned.
- **Snapshots at the escort** sink him 16% of the time (235 fired).
- **Hits by torpedo run, single salvos:** under 1,000 yards 82%, 1,000s 85%, 2,000s 76%, 3,000s 51%, 4,000s 34%.

---

## 9. Questions for Harry

**Answered (30 Dec 2026)**

- **Done line:** agreed, with all three patrols.
- **Losing the boat:** reload the last save. The game saves between attacks.
- **What was missing:** the rooms and what each is for, now in DESIGN.md. Voice acting is out for good.
- **Art direction:** periscope style approved; crew portraits approved as a good start, with more variation later (see DESIGN.md). Still open: the look of the boat's rooms. Twenty test portraits exist, built from swappable parts, so the full set is now small.
- **Hand-built or rule-built attacks:** rules for most, built from each patrol's period and region. The famous moments, such as the Namkwan raid and the Woleai rescue, are made by hand.
- **Officer titles:** XO and Navigator, Engineer, Torpedo and Gunnery Officer, Communications Officer.
- **Named key sailors:** three or four, as well as the officers.
- **When an attack happens within a day:** a contact interrupts the day at a set hour. Attack now, or trail it for a better hour and risk losing it.
- **Pace:** no dates. This is a passion project at Harry's own pace, so the done line and the later list are what keep it finishable.

- **The first attack:** Harry's answers are written into milestones 1 and 2. Milestone 1 is judged on planning and tension, with the full fun verdict after milestone 2.

No design questions are open before milestone 1. It starts when Harry says "go". Section 5 lists what later milestones still need.
