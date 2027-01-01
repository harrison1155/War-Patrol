# The boat from the side: what each room looked like and what to show

**Status:** research and proposals, 1 Jan 2027. Asked for by Harry. **Decided by Harry the same day:** the radio room is drawn inside the conn, and the maneuvering room is drawn together with the engine room. The rest is not decided. No room has been drawn, and there is no game code. It feeds milestone 4 (the boat).

![Labelled side view of the boat](boat-rooms-layout.png)

![The Navy's own side view](navy-manual-side-view.jpg)

*The Navy's own side view, from its fleet submarine manual [19]. It is drawn from the starboard side with the bow on the right.*

**Checked against that manual on 1 Jan 2027.** It confirms the room order, the plane wheels on the port side and the radio room at the back of the control room. It corrected the bunk counts in the torpedo rooms and the order of the cabins.

## The short version

1. **Let the picture be the status screen.** Torpedoes on the racks, battery cells under the floor and men in their bunks were all really there to see. If the drawing shows them, the player reads the boat by looking. That is the best answer I have to milestone 4's main risk, "a spreadsheet with a picture".
2. **The radio room was a closet at the back of the control room** [1]. It is drawn inside the conn picture, not as a room of its own (Harry's call).
3. **The maneuvering room was missing from our list, and it matters.** Electricians there chose between engines and battery and set the speed [2]. Underwater, the diesels are off and this is the room doing the work.
4. **That makes five drawings instead of six.** Maneuvering shares a picture with the engine room (Harry's call). It was the next compartment aft of the after engine room, so the pairing is true to the boat.

## Which boat to copy

**USS Cod is the best model.** She is a Gato-class boat and her museum describes nearly every room. Patrol 1 is in summer 1942, and the next class, Balao, had no boat in commission until February 1943 [3]. So the player's boat should be a Gato.

**Museum boats show late-war equipment.** Haddock was the first boat to take the new surface radar on patrol, leaving on 28 July 1942 [4]. So on patrol 1 radar should be missing or brand new. The conning tower can gain equipment between patrols, which would also show the war moving on.

## How to show it

**View from starboard, with the bow on the right.** The bow and stern plane wheels [1][5] and the wardroom [6] were on the port side, so looking that way shows them. Looking the other way would hide both. The Navy's own section drawing uses the same view [19].

**Use two zoom levels (proposal).** The boat was about 312 feet long [5]. Stretched across a 1,200-pixel screen, a six-foot man is about 23 pixels tall, too small for the dense pixel art you approved. So: a thin strip of the whole boat for getting around, and one room at a time drawn large.

| Option | Effort | Risk |
| --- | --- | --- |
| **Strip plus one large room (my pick)** | Large | You never see every room in detail at once |
| Whole boat on one screen, squeezed to fit like XCOM 2's base | Large | The shape stops being true, and men stay small |
| Whole boat true to scale, scrolling sideways | Very large | Most screens show pipes, not decisions |

**The strongest case against my pick:** XCOM 2's base works because you see everything at once, like an ant farm. Opening one room at a time can feel like menus with a backdrop. The strip has to carry real information (light, smoke, water, men at stations) to prevent that.

**How the conn fits a screen.** The control room is about 27 feet long and the hull about 16 feet high [19]. With the conning tower on top, the conn picture is about 27 feet wide and 24 feet high, so it is nearly square. On a wide screen that leaves about a third of the width free, which is a natural place for orders and messages. At 300 art pixels across (the periscope's density), a man would be about 42 pixels tall. That arithmetic is mine.

**Room lengths, in feet** (worked out from the manual's frame numbers [19]): after torpedo 36, maneuvering 19, each engine room 27, after battery 44, control room 27, forward battery 30, forward torpedo 38.

## The rooms

"What it tells the player" is proposal throughout. The rest is sourced.

### 1. Conn: conning tower above, control room below, radio at the back

**Conning tower.** A cylinder about 8 feet across and 14 feet long [7]. Helm at the forward end with no view out, then the plotting table, then sonar a few feet aft [7]. Also two periscopes, the torpedo data computer, radar, and the firing panel: six red switches for the bow tubes, four for the stern, and two large round firing buttons [7].

**Who was there in an attack.** USS Flasher, December 1944 [8]:
- the captain at the periscope, with the quartermaster keeping the log
- the executive officer as safety officer
- an officer on the torpedo data computer, an assistant, and an officer behind them watching the solution
- an officer leading the plotting party
- the helmsman, and a radar and sonar operator
- below in the control room, the engineer as diving officer

Sources disagree on the head count: up to seven [9] or up to a dozen [7]. Flasher's list supports the higher figure.

**Control room.** Two large brass plane wheels on the port side with depth gauges [1]. The "Christmas tree", a panel of red and green lights showing every hull opening, where all green means ready to dive [10]. Chart table in the center [10]. A spare steering wheel, used under depth charge attack and in silent running [1]. Trim and air controls [10]. Pump room below [1].

**Radio room.** At the after end, with space for about two people [11]. The code machine sat in a locked safe just inside the door, and only officers could use it [1].

| Show | What it tells the player |
| --- | --- |
| Christmas tree, red to green | The boat is ready to dive, or isn't |
| Depth gauge and plane wheels | Depth, and whether the men are holding it |
| Who is standing at each station | Who will back you up, or who is exhausted |
| A message on the radio desk | Orders or a contact report waiting |

### 2. Wardroom

Port side, aft of the pantry [6]. A table with a white linen cloth, books, a radio, a record player and charts [6]. At least two stewards served there [6]. In 1942 an appendectomy was done on Seadragon's wardroom table (source in DESIGN.md).

**The captain's cabin is close by**, and was the only private one. It had a compass and a depth gauge at the foot of the bunk [6][12]. It would make a good place to save, rest or read reports, because the captain can lie down but not stop watching the depth.

| Show | What it tells the player |
| --- | --- |
| Officers at the table or absent | Who is off watch |
| Cribbage board, or a hospital lamp | Normal life, or casualties aboard |
| Battery cells under the floor, filling and draining | How long you can stay down |

**On the stewards.** Most Black sailors in submarines served as stewards (DESIGN.md), so an accurate wardroom shows that. They should have names and faces like everyone else.

### 3. Engine room and maneuvering room, in one picture

**Harry's call, 1 Jan 2027.** The pairing also shows the choice between diesel and battery in one look: on the surface the engines run, and underwater they stop while the electricians keep working.

**Engine room.** Four diesels in two rooms, with about half of each engine below the platform [13]. The engines only make electricity. Motors turn the propellers [13]. Stills at the forward end made fresh water, at least 600 gallons a day on patrol [13]. The battery came first, and any extra went to showers, laundry and cooking [13].

| Show | What it tells the player |
| --- | --- |
| Engines running or still | Surface or submerged, and how many are on charge |
| One engine opened up, parts on the deck | A repair in progress, so less speed if you attack now |

One engine room stands for both.

**Maneuvering room.** A wire cage around live electrical gear, a row of levers, and two dials that pass speed orders [2]. Two electricians ran it [5]. Full speed underwater drains the battery quickly and is easily heard. Creeping gives more than 30 hours [2].

| Show | What it tells the player |
| --- | --- |
| Speed dials and battery meters | What your last order is costing |
| Men stripped down and sweating | How long you've been under (130°F was recorded, see atmosphere.md) |

### 4. Torpedo room

Forward: six tubes, ten spare torpedoes and bunks fitted between and above them [14]. Aft: four tubes and four spares [14]. The manual's drawing shows 13 bunks forward and 11 aft [19]. USS Cod's museum says 15 forward. At sea the forward room was kept dark, with a few red lights [14].

| Show | What it tells the player |
| --- | --- |
| Torpedoes on the racks | What's left. The room visibly empties, and the men get more space |
| Tube doors: loaded, empty, flooded | Which end can fire now |
| Bunks cleared and chain hoists out | A reload under way |

One drawing can serve both ends, with four tubes aft.

### 5. Crew's mess and bunks (still the first to cut)

Four tables seating 24, so meals ran in sittings [15]. It was also the cinema and library [12]. 36 bunks, used by up to 54 men in turns [16]. Checkers and backgammon boards were set into the tables on USS Cavalla [17]. The second battery is below [6].

| Show | What it tells the player |
| --- | --- |
| Full or empty bunks | How rested the crew is |
| Lively tables or silent men | Morale and fear |

## Who was in the conn on an ordinary watch

From the manual's patrol routine [19]. This is the cast for the home screen.

| Man | Where | What he did |
| --- | --- | --- |
| Officer of the deck | Bridge when surfaced, periscope when submerged | Ran the watch |
| Junior officer of the deck | Conning tower or bridge. Normally the diving officer when submerged | Backed him up |
| Steersman | Conning tower | Held the course |
| Talker | Conning tower | Passed orders by phone |
| Quartermaster | Bridge aft. At the periscope when submerged | An extra lookout, and kept the log |
| Chief of the watch | Control room | Ran everything below, and started each dive |
| Planesmen and manifold men | Control room | Depth and trim |

The lookouts came down and took the diving stations when the boat dived, so the same tired men did both jobs. **That is a real link between lookout rest and how well she dives**, and a good candidate for the watchbill decision.

## Lighting for free

The Navy's February 1944 doctrine orders red light after sunset in every space forward of the forward engine room [18]. So at night the boat would be red at the front and, by my reading, white at the back. It is accurate, striking and cheap. The manual has the same habit: half an hour before surfacing, the control room's white lights went out and the red ones came on [19]. Whether it was already done in summer 1942 I haven't confirmed.

## What to draw, and the cost

Five drawings: conn (two levels plus radio), wardroom, engine with maneuvering, torpedo, mess. Each is a **medium** piece of art. Each also needs different states (day or night, quiet or at stations, damaged), which is where the cost grows. Together they are **large**.

**Proposal:** draw the conn first, alone, as a style test. It is the hardest and the most used. If it doesn't look right, the other four shouldn't be started.

## What should catch the eye first in the conn?

Harry, 1 Jan 2027: today he would look at the sonar picture, but he isn't sure what it was in the war.

**Proposal: the brightest thing changes with the moment.**

| Moment | Brightest thing | Why |
| --- | --- | --- |
| Diving | Christmas tree | All green meant ready to dive [10] |
| Submerged | Depth gauge | The manual puts it at the center of the panel, "visible both to planesmen and the diving officer" [19]. The captain had another at the foot of his bunk [6] |
| Hunting or hunted | The sonarman | There was no modern sonar picture. Sonarmen worked largely by ear and called out bearings (atmosphere.md) |

The captain's bunk is the best clue found: depth and heading are what he could check without getting up. No source read so far says outright what a wartime captain looked at first. The manual does say the conning tower was his battle station [19], so in an attack he was upstairs at the periscope, and the diving officer watched the depth for him.

## The home screen

**Harry's call, 1 Jan 2027:** between attacks, the player's home screen is the conn.

## Other research that could run now

| Topic | What it would change | Needed by | My view |
| --- | --- | --- | --- |
| **Real orders and reports** | The words in every attack and escape | Milestone 2 | **Done in part.** See [orders.md](orders.md) |
| **Risk of sending a radio report** | Whether the radio room gets a real decision | Milestone 4 | Second. It is a known gap in DESIGN.md |
| **Crew structure:** watches, titles, qualification | The watchbill, and replacing a weak source | Milestones 3 and 4 | Third |
| **Japanese ships seen by patrols 1 to 3** | Which silhouettes to draw, and their real lengths and speeds | Milestone 6 | Useful, not urgent |
| **Patrol areas:** shipping lanes, air patrols, weather | The map | Milestone 5 | Wait until the map is designed |
| **Music rights** | Which songs can be used in a public release | Milestone 10 | Can wait |

**A caution.** The attack is still being tuned and milestones 2 and 3 come before the boat. Research is cheap, but anything for milestone 5 and later may go stale.

## Weak spots

- Nearly all room detail comes from museum pages, which show boats as restored, not as they were in 1942.
- The Navy manual is from 1946, so it shows a late-war boat. The 1942 differences (radar above all) still need a source.
- The USS Pampanito museum's room tour is still unread. Its site was down all day on 1 Jan 2027.
- I found no good wartime source for interior paint colors. Get one before the style test.
- Most pages were read through a tool that quotes short passages and summarises the rest, so check exact wording before using it in the game.

## Sources

1. [USS Cod: control room](https://usscod.org/control.html)
2. [USS Cod: maneuvering room](https://usscod.org/maneuvering.html)
3. [Navy history: Balao](https://history.navy.mil/research/histories/ship-histories/danfs/b/balao.html), commissioned 4 Feb 1943
4. [Navy history: Haddock](https://history.navy.mil/research/histories/ship-histories/danfs/h/haddock-i.html)
5. [USS Silversides museum walk-through guide](https://silversidesmuseum.org/wp-content/uploads/Museum-Walk-Through-Guide.pdf)
6. [USS Cod: officers' quarters](https://usscod.org/forwardbattery_offq.html)
7. [USS Cod: conning tower](https://usscod.org/conningtower.html)
8. [Night orders of USS Flasher, December 1944](https://archive.navalsubleague.org/2008/cdr-george-griders-night-orders-uss-flasher-ss-249-fifth-war-patrol-december-1944)
9. [USS Cavalla: conning tower](https://cavalla.org/tour_conntower.html)
10. [USS Cavalla: control room](https://cavalla.org/tour_controlroom.html)
11. [Amateur radio visit to USS Pampanito](https://k6df.fists.uk/ss383/njvtboat.html)
12. [Naval History: museum report on USS Cod](https://www.usni.org/magazines/naval-history/2009/april/museum-report-uss-cod)
13. [USS Cod: forward engine room](https://usscod.org/forwardengine.html)
14. [USS Cod: forward torpedo room](https://usscod.org/forwardtorpedo.html)
15. [USS Cod: crew's mess](https://www.usscod.org/afterbattery_crewmess.html)
16. [USS Cod: crew sleeping quarters](https://usscod.org/afterbattery_crewsleep.html)
17. [USS Cavalla: crew's mess](https://cavalla.org/tour_mess.html)
18. [Current Doctrine, Submarines, chapter 2](https://www.ibiblio.org/hyperwar/USN/ref/SS-Doct/SS-Doct-2.html), paragraph 2501; [dated February 1944](https://history.navy.mil/research/library/online-reading-room/title-list-alphabetically/c/current-doctrine-submarines.html)
19. *The Fleet Type Submarine*, NavPers 16160, chapters 1, 3, 18 and 20 and figure A-28, read in full text from [a copy on the Internet Archive](https://archive.org/details/fleet-type-submarine-manuals). It is a US Navy publication, so it should be public domain
