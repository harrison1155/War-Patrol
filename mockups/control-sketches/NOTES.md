# Notes for building this into the game

One screen with three views (plot, scope, ballast) and one set of orders on the right.

## Harry's calls, 1 Jan 2027

- **Controls stay on the right** in every view. All three views are open through the whole attack, not tied to a phase.
- **Scope:** a brass lever for the whole game, no ring. One motion, and the view breaks the water. It takes the plot's space. Range and angle on the bow are called on the right while looking. The waterline sits on the crosshair.
- **Plot screen:** every order showing at once.
- **Ballast view:** mostly damage control, plus coming to periscope depth and surfacing. Not too challenging. It may be used less than the other two.
- **Look:** the boat in water, not on paper. Detailed and not arcadey or chunky: Harry found the earlier cut-open boat "too pixelated". The water darkens with depth but stays readable. The hull must connect to the boat view when that is built, so it lives in its own file.
- **Tanks:** show only the key ones, not every tank ("might be too granular"): main ballast fore and aft, safety and negative. The trim and auxiliary tanks still work in `ballast.js`, but aren't drawn.
- **Surface:** only in the picture when it is really that close to the boat. It leaves the picture below about 110 feet.
- **Pump and blow orders:** given from this view only. The Ballast tab shows a red dot when the diving officer needs you.
- **Who does what:** the diving officer works the tanks and planes. The captain orders depth and speed, and can order pump, blow safety or flood negative. No Easy, Normal or Fast choice.
- **Depth charges here:** shown by their effect on the boat once very close. No escort drawn.
- **In:** coming up too fast and breaking the surface. **Out:** firing upsetting the trim. **Later:** riding low at night.

## Not judged by Harry yet

Harry approved the ballast view's art direction ("this is the good art direction") on 1 Jan 2027. Still unjudged: the simpler tanks, how the boat handles, the new hoist sound, silent running and the four depths, and all crew lines.

## Files

| File | What it does |
| --- | --- |
| `boat.js` | The hull, in feet, with tank and room positions. Meant to be reused by the boat view |
| `ballast.js` | The boat's weight, angle and depth. No drawing. Every number is at the top, marked SOURCE or GUESS |
| `ballast-view.js` | Draws the sea, the tanks, the flooding and the charges around the hull |
| `screen.js` | The lever, the water over the lens, the calls, the orders and the view switch |

The escort here is a stand-in. Replace it with the real hunter.

The depth charge sounds come from `mockups/sound-test/`.

## Sources

- Tank names, sizes, order and purpose, the deck 24 ft and the shears 47 ft above the keel: [The Fleet Type Submarine, chapter 4](https://maritime.org/doc/fleetsub/chap4.php).
- Where the tanks and conning tower sit fore and aft: measured off the same manual's side view. It shows a 1946 boat, so a 1942 one may differ. Tank heights are simplified.
- Weight that speed and angle can hold: [War Damage Report 58, section 17](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-17.html).

## How the boat behaves

Simulated with `ballast.js`. Depth is measured to the keel.

| From 150 ft to periscope depth | At 2 knots | At 4 knots | At 6 knots |
| --- | --- | --- | --- |
| Planes only | 5.7 min | 84 s | 57 s |
| With the pump | 2.2 min | 78 s | 56 s |
| One blow of safety | 51 s, then overshoots to 27 ft | 44 s, stops near 58 ft | 42 s |
| One blow, vented at 100 ft | 1.9 min, no overshoot | 53 s | 44 s |

- Negative takes her from 60 to 150 feet in 52 seconds at 2 knots, against 5.7 minutes on the planes.
- One bad hit at 150 feet, creeping at 2 knots and doing nothing: past 500 feet within 5 minutes. The pump alone only slows it. 4 knots holds her at about 155 feet, about 11 degrees up by the bow.

## Still to settle

- The pump rate, leak size, blowing and venting rates are guesses.
- No temperature layer is shown. It must not appear before the boat has passed through it.
- Coming up in a swell (speed to hold her down) is not in this sketch.
