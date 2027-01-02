# War Patrol: design doc

This is the shared memory between work threads. Update it at the end of each thread.

**Status:** milestone 1, the ugly approach, is built and passed by Harry (1 Jan 2027). Milestone 2 has his "go", and step 1 is built and waiting for his playtest. The game is in `game/` ([how it's laid out](../game/README.md)), and what was built is under "Milestone 1 as built" below.

**Milestone paper:** [MILESTONES.md](MILESTONES.md) holds the version 1 scope, the agreed done line, the milestones and the target numbers. Approved by Harry, 30 Dec 2026.

## Vision (Harry's one page, finished 16 Dec 2026)

These are Harry's own words, tidied only for grammar. Where an answer was revised, the newer one is used. The earlier draft notes follow below for the detail behind each answer.

1. **Pitch.** "Step into the shoes of a submarine captain in the Pacific war. Lead during high-stakes attacks, survive the aftermath, and manage your crew and ship on the open ocean. There is no time for perfect information: winning the war takes decisive captains and well-drilled crews. Based on real patrols from WWII."
2. **Who it's for.** Adults who know history and like serious strategy games. It sits near **UBOAT**, **Cold Waters** and **XCOM**. XCOM is comparable for its management layer, not its shooting. **XCOM 2's mobile base** (a cross-section of the ship you manage) is the direction for the boat layer.
3. **The main decision.** When and how to attack, weighing readiness, putting the right people in the right places, day or night, and when to wait.
4. **The feelings.** The creep up on a convoy, the long wait while the torpedo runs, being rattled by depth charges, and getting attached to your crew.
5. **How preparation pays off.** Choices made away from the attack change how the attack goes:
   - **Equipment:** pushing equipment to the limit without maintenance leads to failure when you need it most.
   - **Crew:** a trained and empowered crewmember backs you up during an attack. An untrained or exhausted crew does not.
   - **Day or night:** attacking at night or by day changes the chance of success, and also how hard it is to get away.
   - **Torpedoes:** firing more torpedoes raises the chance of a hit, but waste leaves fewer for later attacks.
   - **Battery or diesel:** speed on the surface against staying hidden on a battery that runs down.
   - **Surface or periscope depth:** how to make the approach.
   - **Port:** who you take aboard, and what maintenance gets done.
   - **Patrol map:** positioning, the angle you approach from, and spotting aircraft.
6. **One attack, moment to moment.** See "Attack design" below.
7. **The three patrols.** See "The three war patrols" below.
8. **Length and saves.** About 4.5 hours in all: 3 patrols of about 1.5 hours, with 4 to 5 attacks each. Saving and coming back is supported.
9. **The look and sound.** It should feel authentic, like you're in the boat. Concrete pictures: **red light at night**, a **pencil-and-paper approach plot**, and **typewritten message traffic**. Alarms and sonar should sound realistic, with period-style music. (US Navy recordings are usually public domain, so real dive alarms and sonar may be usable. Check each one before use.)
10. **Not in version 1.** See the "Not in scope" item in the vision notes below.

## Vision notes (draft, Harry's words)

Harry is still writing the one-page vision. These are his answers so far, kept close to his own words. They are his calls, not Claude's.

- **Three layers, all in version 1:** "a full captain experience." The attack and evasion layer has to be deep. The boat layer is also deep, but mostly menus alongside a cross-section view, not a space you walk through. The strategic map can be lighter, but must give geographical and historical context.
- **Historical standard:** "no added drama, incorporate real stories from WWII." A fictional boat on missions closely inspired by real actions. The player names the boat and may choose an emblem.
- **The main decision:** when and how to attack. Balance the crew's and the boat's readiness, put the right people in the right positions, train and drill them, and "know when to attack and when to slink away and wait for the right moment." Day versus night attacks should matter.
- **Target feelings:** "it should feel exciting to creep up on a convoy, and once you fire you should feel the tension thick thick thick as you wait for the explosion while the torpedo travels." Breaking contact and avoiding depth charges should rattle the player. The player should get attached to key sailors and the wardroom of officers over the war.
- **Crew:** key sailors and officers can be wounded or killed. Exhaustion, fear and readiness are real factors to balance. Empowerment versus micromanagement is "an essential tension for a submarine captain."
- **Length:** 3 patrols covering the war, each escalating in intensity. About 1.5 hours per patrol, with 4 to 5 meaningful attacks. Saving and coming back; several hours for a full game. Between attacks the player spends time looking at the boat and managing the crew.
- **Not in scope:** more than one submarine class; wolfpacks (we hunt alone and get news through message traffic); detailed physics; surface gun actions, except as text events on the strategic layer (such as shooting at fishing boats, as in Thunder Below).
- **Aircraft:** a more abstract threat; its gameplay can be similar or identical to depth-charge evasion.
- **Sound and music:** sonar and dive-signal sound effects are essential. Period music, 1940s recordings or new music in period style, perhaps a Tokyo Rose radio channel.
- **Visuals:** better than Harry's previous game.
- **Inspiration:** Fluckey's *Thunder Below* (used for inspiration and events only; it is copyrighted).

## The three war patrols (decided 16 Dec 2026)

The player commands one fictional US fleet boat for three patrols. Each patrol adds a new kind of danger and a new kind of decision. The finale rewards how well the player built up the crew in the first two patrols.

| # | Period and region | Main danger | New decision | Real actions it draws on |
| --- | --- | --- | --- | --- |
| 1 | Off Japan, summer 1942 | The boat's own torpedoes fail; a green crew. Escorts are a lighter threat. This patrol teaches the game. | Trust the torpedo or not; depth settings and firing angles. Fights with trawlers and fishing boats happen only as text events. | Guardfish 1st patrol (Aug to Sep 1942, northeast Honshu); Silversides 1st patrol (Apr to Jun 1942, Kii Suido); Mark 14 torpedo failures |
| 2 | Central Pacific, spring 1944: lifeguard duty plus attacks | Aircraft, more escorts, shore guns | How much to risk the boat to rescue a downed airman; night surface attacks with torpedoes that now work | Harder 4th patrol (Apr 1944: Woleai pilot rescue, destroyer Ikazuchi sunk, airstrip shelled); Tang rescues 22 airmen off Truk (29 Apr to 1 May 1944) |
| 3 | China coast, Dec 1944 to Feb 1945 | Water too shallow to dive, mines, few targets | Whether to go into the harbor; readiness built across the game decides the escape | Barb 11th patrol under Fluckey: picket-boat boarding (1 Jan 1945, as a text event), convoy attack (8 Jan), Namkwan harbor raid in about 30 feet of water (23 Jan) |

Each real patrol behind these has 4 to 5 attacks or encounters, which is the target per patrol (about 1.5 hours of play each).

### Sources

- Mark 14 torpedo failures: [NHHC H-Gram 008](https://history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-008/h-008-3.html). Failure rates, captains' workarounds and proposals: [torpedo-failures.md](research/torpedo-failures.md)
- [DANFS: Guardfish](https://history.navy.mil/research/histories/ship-histories/danfs/g/guardfish-i.html), [DANFS: Silversides](https://www.history.navy.mil/research/histories/ship-histories/danfs/s/silversides-i.html)
- [DANFS: Harder](https://history.navy.mil/research/histories/ship-histories/danfs/h/harder-i.html), [DANFS: Tang](https://www.history.navy.mil/research/histories/ship-histories/danfs/t/tang-i.html), [National Archives, Prologue: Submarine lifeguards](https://www.archives.gov/publications/prologue/2014/fall/submarine-lifeguards)
- [NHHC H-Gram 041: Barb](https://history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-041/h-041-2.html)
- The full research, with 17 candidate patrols and the alternatives considered, is in the "Candidate war patrols for War Patrol" doc in the project.

### Considered and set aside

- **Harder's destroyer hunt (June 1944)** for Patrol 2: intense, but lifeguard duty fits the game's flow better.
- **The Sakhalin train (Barb, July 1945)** in Patrol 3: it happened six months later and about 2,000 miles north of Namkwan. Combining them would bend history, so it was dropped.

## Other decisions so far

- **Famous moments:** the boat sails into the real, famous moments, not fictional stand-ins.
- **Hunting alone:** no wolfpacks on screen. Other boats appear only as radio and message traffic.
- **Hard truths:** shown where they arise naturally (for example, prisoners on ships sunk by US submarines). This is a mature game for adults. It does not censor the war.
- **Between-attack events:** real small events (an appendectomy at depth, a periscope caught in a fishing net, a deck gunner killed fighting a trawler, a torpedo stuck in its tube) become events, likely on the strategic map.
- **Crew and officers:** exhaustion, fear and readiness are real factors to balance. The tension between empowering officers and micromanaging is central. The player interacts with the engineer, manages officers in the wardroom, and holds qualification boards for junior officers.
- **Easter egg:** cribbage.
- **Music:** 1940s recordings, or new music in period style.
- **Ending:** after Patrol 3, an ending screen on the impact of submarines on the war, and how many US submarines from WWII are still on eternal patrol.

## Attack design (agreed 17 Dec 2026)

This is the heart of the game. It records what Harry decided in the project chat on 17 Dec 2026. Anything marked **open** is not settled yet.

**Size: large.** It is the biggest and riskiest layer in the game.

### The idea in one line

An attack is an **information problem, not an aiming problem**. The captain never knows exactly where the target is going. Every look through the periscope, every sonar bearing and every radar range makes the firing solution better, and every one of them also raises the chance of being seen. The tension is choosing between certainty and exposure. There are no twitch reflexes and no shooter-style aiming.

This matches how the real boats fought. The Torpedo Data Computer's position keeper kept a running guess of where the target was. The crew corrected the guess each time a new look disagreed with it, until the prediction and the observation matched. The doctrine of the time said to use the periscope "as sparingly as practicable", with several short looks of under 30 seconds instead of one long one.

### Pillars

1. **Don't polish the cannonball** (Harry's rule, from real submarine service). Waiting for a perfect solution always has a real cost, and decisive early action is often right. The difficulty curve teaches this: Patrol 1 forgives waiting, and by Patrol 3 waiting gets punished.
2. **Commitments can't be undone.** Once torpedoes are fired, they are gone: the count, the spread and the depth setting are locked in.
3. **Tension comes from three things:** hidden information, commitments you can't undo, and clocks running out (the battery, daylight, the escort's next zigzag, the target passing out of reach).
4. **Your earlier choices show up here.** How the player managed the crew, the boat and the patrol changes how the attack plays out.

### Timing: a hybrid (Harry's decision)

- **Being tested since 31 Dec 2026: the approach runs in real time too**, with a 3-minute speed-up (Harry's call). The original plan follows.
- **The approach is turn-based.** Each turn is 3 minutes of game time (Harry's call, 30 Dec 2026). The player gives orders, then the clock runs. Choices made here: chase, end-around or let it go; speed and depth; diesel on the surface against battery submerged; when to look and with what.
- **The attack is real time.** From the moment of firing: the torpedo run with its countdown and sound, then depth-charge or aircraft evasion. By then the player has committed, so tension is the point.
- **Open:** exactly where the switch happens. Firing is the natural line, but the last minute before firing (final looks, "set... fire") may feel better in real time too. Decide by playing it.
- **Open:** whether the real-time part has a pause. A pause helps new players but can drain the tension.

### The two views

1. **The tactical plot.** This is the board the player reads, and it is what the control room really had: own boat, the target's estimated track, escorts, bearing lines from each look, with range rings. Geometry and relative motion are the puzzle: get ahead of the target, close its track, keep the escort's path off you. A player should be able to see a bad position before they can explain why it's bad. Orders should be given on the plot where possible (for example, dragging a new course), not from a list of buttons.
2. **The periscope view, or the bridge view when surfaced.** The player raises the scope, turns it to find the target, and judges the target's **angle on the bow** (which way it is pointing relative to you) and its **range** from what they see. Harry would like a periscope the player can turn in real time. Low power (wide view) to search, high power (narrow view) to measure.

**The player's own judgment matters, and the crew backs it up.** The player's estimate goes into the solution. A rested, drilled, well-led team (XO, plot officer, TDC operator) narrows the error, or speaks up: "Captain, plot makes the angle on the bow 50 starboard, not 30." A tired or green team passes the player's mistake through. This is the main way crew management reaches the attack.

**Who works out what (Harry's calls, 30 Dec 2026).** The captain judges angle on the bow and range. The plot team works out speed from repeated looks, and says in plain words how good the solution is, never as a percentage. Angle on the bow can be hard to see, so a good crew suggests what it looks like: "looks like he's drawing right", or "sonar indicates he's opening". Sonar gives rough bearings with no range.

**Being spotted (Harry's call, 30 Dec 2026).** It doesn't end the attack. The escort turns toward the boat, and the player can fire, or submerge and escape.

### Where decisions bite

| Choice | What it buys | What it costs |
| --- | --- | --- |
| Run on the surface on diesels | Speed (around 20 knots) for an end-around; charges the battery | Easy to see by day; aircraft |
| Run submerged on the battery | Hidden | Slow (under 9 knots at best, and only briefly); every knot drains the battery, which takes hours on the surface to recharge |
| Another look | A better solution | Exposure. The risk grows with time up, closeness, daylight, calm sea and alert escorts |
| Wait for a better shot | Better odds of a hit | The target zigzags away, the escort closes, daylight changes, the battery drains |
| Fire now, rough solution | Keeps the initiative, less exposure | More misses; torpedoes are scarce for the whole patrol |
| Delegate the approach to the XO | Saves the captain's own fatigue and attention | Less control; the result depends on the XO's skill and rest |

**Commit:** number of torpedoes, the spread, the depth setting, which tubes (bow or stern), and firing range. In Patrol 1 the Mark 14 runs deep and the exploders fail, so a perfect shot can still be a dud. That's historical, and it is the reason Patrol 1 is about learning to trust or not trust the weapon.

**Evade (real time):** this has to be as much of a game as the shot. Surviving depth charges and keeping damage down depends on good decisions (Harry, 30 Dec 2026). The player works with depth, speed, silent running and turns while escorts search and then make depth-charge runs. Damage-control choices come under pressure. Aircraft can use the same system in a simpler form.

### Crew links

- **Fatigue and skill** change how accurate the solution is and how early escorts are heard.
- **Empowerment against micromanagement:** hand parts of the approach to the XO, or run them yourself. Each has a cost.
- **Open:** which officers and ratings the attack screens show by name (XO, plot officer, TDC operator, sonarman, diving officer), and how much the player sees of each one's state during the attack.

### Will it feel like a game, not a menu? (Harry's worry, answered honestly)

Menu games feel like menus because the choices don't live in a space you have to read. Four things in this design push against that:

1. **Space.** The plot is a board. Choices are about positions and angles that the player can see and misjudge.
2. **The player's own eye.** Judging angle on the bow and range through the scope is a real skill that improves with practice. It isn't a reflex.
3. **Pressure.** Every look and every minute costs something, and the real-time finish turns all of it into a payoff you sit through.
4. **Consequences that carry over.** Torpedoes spent, crew worn out and damage taken follow the player out of the attack.

**What could still go wrong:** if each turn is just "pick an order from a list, press next", it will feel like a menu, however good the plot looks. The test is to build an ugly core loop first and have Harry play it. If it isn't fun with boxes and lines, nicer art won't save it.

### Main risks

- **The seam** between turns and real time could feel jarring.
- **"Another look" always being right** would kill the decision. The cost of a look has to be tuned with target numbers, not by feel.
- **Escort behaviour** has to be believable without smart AI, which is hard in a browser. Keep it to simple, readable search patterns.
- **Too much information on the plot** hurts clarity. Too little makes it a guessing game. This is a depth-against-clarity trade-off to test.
- **Visuals:** the periscope view has to carry the moment. That is why there's an early look test (below).

### Look test

A throwaway mockup of the periscope view and the plot is in `mockups/attack-look-test/` ([viewable link](https://claude.ai/artifact/3g443cHF3pqb2k7b7qYRS1), private to Harry). It's for judging the look only. It is not game code and will not be reused as-is.

Harry's verdict (17 Dec 2026): a good start, and the real-time periscope works. **In version 1** (Harry's call): authentic ship silhouettes based on real ship types, and proper explosion and sinking animations. Build them after the core loop is fun.

### Milestone 1 as built (round three, 31 Dec 2026)

[Playable link](https://claude.ai/artifact/DJQ8MqVVhkTGV1BBUx9JxU), private to Harry. Harry played round one and called it "the bones of something interesting". Lining up your calls with the truth is "awesome core gameplay", so protect it.

**Harry's calls, now in the game**

- **Time always runs**, on the plot and with the scope up. A button speeds through 3 minutes and stops early if something happens. This replaces the turn-based approach, as a test. There is no speed-up while torpedoes run or the escort is hunting.
- **The track comes only from the captain's calls.** Sonar never moves it. The plot team works out speed from the calls, and warns when sonar disagrees.
- **The plot looks like a wartime maneuvering board** (Harry's ask, 1 Jan 2027): chart paper with printed range circles, bearing lines and a compass ring, and pencil marks. Submarine [radar plotting manuals](https://ibiblio.org/hyperwar/USN/ref/RADFIVE/RADFIVE-3.html) used the same kind of printed board.
- **Range is called on a sliding tape**, a log scale like the [approach omnimeter](https://cdn08.usni.org/magazines/proceedings/1922/june/approach-omnimeter), a slide rule submariners used. Yards along the top, scope marks along the bottom, in 50-yard steps.
- **Only the newest sonar line is drawn.** Its label says whether it fits your track, allowing for sonar's own error. A small blue ring shows where your track had him when it was heard.
- **Calls can be removed** by right-clicking them. The track is then reworked as if the call was never made. Your calls, the track, sonar and escort sightings each have their own look and can be hidden.
- **Named spreads, with width and number both counting.** The shot screen draws the spread against his length and says how wrong your speed or angle can be and still hit.
- **Surfaced in daylight is as good as seen.** Night is different, and comes in milestone 3.
- **Every torpedo's wake adds a little risk** of being seen.
- **After firing you can steer, look and fire again** while the escort hunts.

**Added in round three, all Harry's calls**

- **Two contacts, named Target and Escort.** Each has its own calls, track and speed. The target is the focus of the plot. The escort is drawn faintly, with only his latest call, until he hunts you or you aim at him.
- **Only the captain calls a zig.** Sonar and the XO hint, and can be wrong. A called zig is marked on the track with its time and starts a new leg. Earlier calls still count towards his speed, but not his new course. If you never call it, the plot averages his old and new courses together.
- **Scope risk climbs steadily, and faster after 30 seconds.** It also depends on your speed, the distance, the sea and the sky. With the escort at 2,000 yards on a clear, calm day, the chance of being seen is about 2% after 10 seconds, 7% after 30, 16% after 45 and 33% after 60. Harry cut the risk of short looks to about a third on 1 Jan 2027, because patrol reports show boats were rarely seen before firing. By 45 seconds a look is as dangerous, second for second, as it was before.
- **The escort's guns.** He fires at the scope inside 2,000 yards if he has seen it. A hit wrecks the scope and you are blind. Depth charges come next, in milestone 2.
- **A snapshot at the escort, to survive.** Three torpedoes, tight, aimed on your last sighting as if he's coming straight at you. He may see the wakes and turn away.

**Claude's working choices, for Harry to change**

- One hit sinks the escort. Sea and sky are drawn at random for each attack; a rough sea hides the scope but makes the marks harder to read.
- He turns 36 to 60 degrees at each zig. He zigs every 3 to 10 minutes (Harry's call, 1 Jan 2027, to match patrol reports), on a steady rhythm within one attack.
- One hit cripples the freighter and two sink him. Six bow torpedoes, no reloading.
- The escort goes to where he last saw you, or where the wakes began, then slows down and circles outward, listening. Moving away from the firing point works.
- The attack ends when you go deep, the escort reaches you, or he sinks. Depth charges are milestone 2.
- A sinking has to be confirmed: seen through the scope, or heard breaking up a minute later. Leave early and it's only probable.
- Pausing covers the plot, so it can't be used to plan.
- The after-action screen is worded as a report. Sending it from the radio room waits for that room.

**Guesses that need Harry:** submerged turning rate (0.7 degrees a second), how fast she gains and loses speed (about 5 knots a minute), 50 seconds to dive, our sonar going deaf above 5 knots, and how far off the escort can hear you (about 850 yards at 3 knots). All are in `game/data/numbers.js`.

### Milestone 2, step 1 as built: she handles like a boat (1 Jan 2027)

Waiting for Harry's playtest. Same playable link as milestone 1. This replaces the milestone 1 rules for turning, speeding up and going deep.

- **Turning depends on speed (Harry's call).** The rates are the game table in [escorts-and-handling.md](research/escorts-and-handling.md). A 90 degree turn takes about 2.8 minutes at 2 knots and 1.2 at 8. The plot draws the curve she will really take, and the panel says how long the turn will be.
- **A speed change takes a few seconds (Harry's call):** 1 knot a second. Claude's choice: the escort hears the new speed as soon as it is ordered, and the old one until she has slowed.
- **Depth is an order:** surface, periscope depth (64 feet), 100, 200 or 300. Below 64 feet she changes 1.75 feet a second. Going deep no longer ends the attack, and she can come back up to look and shoot. **Depth itself doesn't protect her yet.** It starts to matter with depth charges.
- **Clear the area (slipping away).** The clock runs 40 times as fast on the captain's own course, speed and depth. It ends when she's clear, and drops to real time if the escort gets contact. Sonar refuses the order while he still has contact.
- **The escort is a stand-in until step 2.** He runs in at where he last had you, deaf to a quiet boat, then searches outward for 7 to 15 minutes. He gives up after that, or after hearing you four times. If he gets within 120 yards while he has contact, he has caught you and the attack ends.
- **The report** adds how close he came, and when he heard you, at what range and speed.
- **Fixed:** in milestone 1 the escort could vanish from the attack if the alarm was raised when he was already on the spot.

**Simulated, 1,000 attacks each.** The good captain now hits 64% (66% before) and the new player 48% (49% before), so slower turning barely changes the approach. Slipping away takes about 22 seconds of play, and 27 or less nine times in ten (target: under 1 minute).

| Once the alarm is raised | He hears you at least once | He catches you |
| --- | --- | --- |
| Run while he's loud, creep when he slows | 34% | 10% |
| Creep all the way at 2 knots | 52% | 16% |
| Steady 4 knots | 87% | 6% |
| Flat out | 93% | 3% |

**Known weakness, for step 2 to fix:** running flat out is nearly always heard but rarely caught, because nothing punishes being heard yet.

### Surface or submerged (agreed 31 Dec 2026)

Most night attacks were made on the surface and most daylight attacks by periscope. Counting torpedo attacks in the SORG records of five boats (Guardfish, Silversides, Barb, Harder, Tang), surface attacks were about 1 in 10 in 1942, 1 in 3 in 1943 and half in 1944. Five well-known boats aren't the whole fleet. [Guardfish](https://www.combinedfleet.com/sorg.php?q=217), [Silversides](https://www.combinedfleet.com/sorg.php?q=236), [Barb](https://www.combinedfleet.com/sorg.php?q=220), [Harder](https://www.combinedfleet.com/sorg.php?q=257), [Tang](https://www.combinedfleet.com/sorg.php?q=306).

- **Patrol 1:** daylight periscope attacks. **Patrol 2:** night surface attacks arrive as the big new choice. **Patrol 3:** often too shallow to dive.
- Surface attacks at night can do better than submerged ones (Harry), at the price of being seen, shelled or forced to dive.
- The night surface attack has to keep the core gameplay, your calls and the plot, perhaps through a different view (Harry). **Proposal:** radar gives range only, so angle on the bow stays the captain's call.
- Built in milestone 3, after the periscope attack is right (Harry).

### Attack sources

- [Current Doctrine, Submarines, Chapter 4 (HyperWar transcription)](https://ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-4.html): periscope used "as sparingly as practicable", short exposures, the approach officer, plot and TDC roles, saving the battery.
- [Torpedo Data Computer (Wikipedia)](https://en.wikipedia.org/wiki/Torpedo_Data_Computer): the position keeper and how the solution was corrected against new looks.
- The same doctrine chapter gives the numbers used in milestone 1: looks under 30 seconds at the slowest possible speed, 500 yards minimum firing range, small gyro angles, track angles of 70 to 110 degrees, spreads from 80% to 200% of target length, and firing just after a zigzag.
- [Gato class (Wikipedia)](https://en.wikipedia.org/wiki/Gato-class_submarine): six bow tubes, 9 knots submerged, 48 hours at 2 knots.
- [Naval Ordnance and Gunnery, chapter 12](https://eugeneleeslover.com/USNAVY/CHAPTER-12-I.html): Mark 14 at about 46 knots for 4,500 yards.
- [Periscope notes, J.T. McDaniel](https://jtmcdaniel.com/periscope.html): 1.5 and 6 power, and range from masthead height. The widths of view used (32 and 8 degrees) still need a source.
- Mark 14 failures: see NHHC H-Gram 008 above.

## Boat design (outline, Harry's answers of 30 Dec 2026)

Harry set the direction below. Lines marked **proposal** are Claude's and are not decided.

### What the player does between attacks

Order drills, set the watchbill (two or three shifts), handle events such as promotions and qualifications, answer maintenance requests, check the torpedo inventory, read message traffic and send reports.

### The rooms

| Room | What it's for | How it reaches an attack |
| --- | --- | --- |
| **Conn** | Driving the boat: moving between regions and leading attacks | The attack is fought from here |
| **Wardroom** | Managing officers; discipline, promotions, cribbage. Becomes the hospital when there are casualties | Who is on watch, and in what state |
| **Engine room** | The ship's systems: air, diesel against battery, fires and flooding | **Proposal:** put off a repair to stay on station, and risk it failing during evasion |
| **Torpedo room** | Weapon readiness and inventory | How many torpedoes are left, and how reliable they are |
| **Radio room** | Receiving orders and sending reports | **Proposal:** transmit a report and risk giving away the boat's position, or stay silent |
| **Crew's mess and galley** | Crew assignments and stores | **Proposal:** rest against drills. The first room to cut if time runs short |

**The conn is drawn as a two-level cutaway** (Harry's call): the conning tower above, the control room below. On the real boats the conning tower held the periscopes, torpedo data computer, radar and sonar. The control room held the diving controls, with a chart table in the middle.

**How the rooms are drawn (Harry's calls, 1 Jan 2027):** the radio room is part of the conn picture, and the maneuvering room shares a picture with the engine room. That makes five drawings: conn, wardroom, engine and maneuvering, torpedo room, crew's mess. Between attacks, the home screen is the conn.

**Research on how each room looked, and proposals for what to show:** [research/boat-rooms.md](research/boat-rooms.md). Not decided beyond the line above.

The wardroom as hospital is historical: on 11 Sep 1942 an appendectomy was done on USS Seadragon's wardroom table.

### The people

- **Officers are named.** The department heads are the **XO and Navigator**, the **Engineer**, the **Torpedo and Gunnery Officer** and the **Communications Officer**, who owns the radio room. Junior officers sit below them and fill the watchbill. (Harry's call. The titles are meant to match the period, but the source so far is a forum discussion, so find a better one.)
- **Three or four key sailors are named** (Harry's call), such as the chief of the boat, the lead sonarman and the pharmacist's mate.
- **The rest of the crew are grouped by role** under each department head.

### Exhaustion, fear and readiness

| | What it does | How often |
| --- | --- | --- |
| **Exhaustion** | Slower reactions, subtle mistakes, less precision | Steady |
| **Fear** | A huge mistake, or a man freezing and becoming unusable during an attack. Balanced out by readiness | Rare, with a big impact |
| **Readiness** | A spectrum of proficiency: higher readiness makes the crew steadily better | Steady |

**Proposal:** fear always shows a warning first, so the player can choose to pull the man off his station or trust him. Without a warning, a freeze is a dice roll, not a decision.

### Wounds and death

Not too often, but high consequence. Bad luck and bad decisions can both get men killed: "that's the way of war." The game saves between attacks, so a death in an attack the boat survives is permanent.

### Empowerment against micromanagement

Department heads run the day-to-day of their people. They bring the captain the big decisions, with a recommendation. A well-trained officer calls out information while the captain is on the periscope. A green one doesn't.

### Qualification boards

Department heads ask most of the questions. The player chooses the follow-ups, then passes or fails the officer. **Proposal:** passing a weak officer fills a gap in the watchbill now and shows up as mistakes later.

## Patrol map design (outline, Harry's answers of 30 Dec 2026)

- **One turn is a day.**
- **Finding targets:** message traffic gives clues. Smoke or radar makes the contact. Known shipping lanes are where that is most likely.
- **Positioning sets up the attack:** where the player meets a contact sets the attack's starting geometry.
- **Risks:** patrol boats and aircraft, on historically and geographically realistic patterns. Weather events. Fuel is tracked but isn't the main concern.
- **Time:** no more than a third of a patrol is spent on the map.
- **The hour of an attack (Harry's call):** a contact interrupts the day at a set hour. The player then chooses to attack now or trail it for a better hour, such as dusk, at the risk of losing it. This also makes day against night a map decision.

## Port design (outline, Harry's answers of 30 Dec 2026)

- **About five choices per visit, each a tradeoff:** this person or that one, this equipment or that, this maintenance or that, with no time for both.
- **People leave.** A good XO may be promoted to his own command. The player loses him, but gets something for having raised him, such as more choice of equipment or crew, or refit priority.
- **Proposal:** the reward should never fully make up for the loss, or losing him stops being a hard choice.
- **History:** Vice Admiral Lockwood arranged for about 20 percent of each crew and wardroom to rotate off after each patrol.

### Boat and port sources

- Conn layout: USS Cavalla museum, [conning tower](https://cavalla.org/tour_conntower.html) and [control room](https://cavalla.org/tour_controlroom.html).
- [NHHC: the submerged appendectomy on Seadragon](https://history.navy.mil/browse-by-topic/wars-conflicts-and-operations/world-war-ii/world-war-ii-profiles/submerged-appendectomy.html).
- Crew rotation: [Naval Submarine League on Lockwood](https://archive.navalsubleague.org/2000/a-submariners-submariner).
- Officer roles (weak source, replace): [Subsim forum discussion](https://www.subsim.com/radioroom/archive/index.php/t-168925.html).
- Still needed: a source for the risk of transmitting.

## Art direction (Harry, 30 Dec 2026)

Pixel art, denser, more detailed and more serious than Automotive Icon. Harry judged it with a throwaway test in `mockups/pixel-style-test/` ([viewable link](https://claude.ai/artifact/EFiTo8fPAeKw8pjGBE2tPk), private to Harry).

- **Periscope view: approved.** Harry: the periscope and ship pixellation "looks great", and so do the water and sky. The view is drawn 300 art pixels across, with muted colors. Reticle, chart lines and text stay sharp on top.
- **Crew portraits: approved as a starting point.** Harry (30 Dec 2026): "looks good", "a good start", with more variation to be added later. The style: flat 2D portraits, more pixel-like than the painted version, close to a pixel art sample he supplied. They face front, with dark outlines, flat shading in a few tones and no harsh shadows. Each is 112 by 136 art pixels, the same pixel size as the periscope. An earlier 3D-looking version was rejected, and a painted version was replaced. Keep the distance from eyes to chin at about 0.75 to 0.85 of the face's width, because longer faces looked wrong to Harry.
- **Finding, by Claude's eye only:** in high power by day, the four test ships can be told apart out to about 5,000 yards. At 8,000 yards only merchant or warship is clear. In low power, 3,000 yards gives a contact, not an identification.
- **How many portraits (Harry):** around 20 at least, with variety such as beards. A slightly simpler version of the style is fine. They are built from a set number of uniforms, hats, beards and so on, mixed to make different men.
- **Tested:** twenty men drawn from seven base faces, five haircuts, four kinds of headgear, six kinds of facial hair and a few uniforms (`mockups/pixel-style-test/crew-white.png`). Changing or adding a man means editing one line in `crew_px.py`. The seven base faces are close to each other in shape, so new base faces are the best place to add variation later.
- **Who serves where (Harry):** the crew must be accurate to the time, so there are no Black officers. The first Black naval officers were commissioned in early 1944, and the duties the Navy's history lists for them don't include submarines. Black sailors in submarines served mainly as stewards, and also passed ammunition, served on gun crews, took the helm and planes, and helped reload torpedoes. Sources: [NHHC, Golden Thirteen](https://history.navy.mil/browse-by-topic/diversity/african-americans/golden-thirteen.html), [Hampton Roads Naval Museum](https://hamptonroadsnavalmuseum.blogspot.com/2023/06/african-american-sailors-in-silent.html).

## Later list

See section 4 of [MILESTONES.md](MILESTONES.md). Nothing on it is agreed yet.
