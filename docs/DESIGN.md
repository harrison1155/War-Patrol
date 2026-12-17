# War Patrol: design doc

This is the shared memory between work threads. Update it at the end of each thread.

**Status:** pre-production. The one-page vision is still being written by Harry. No code yet.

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

- Mark 14 torpedo failures: [NHHC H-Gram 008](https://history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-008/h-008-3.html)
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

## Later list

_Empty so far._
