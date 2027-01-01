# Notes for building this into the game

One screen with three views (plot, scope, ballast) and one set of orders on the right.

## Harry's calls, 1 Jan 2027

- **Controls stay on the right** in every view. All three views are open through the whole attack, not tied to a phase.
- **Scope:** a brass lever for the whole game, no ring. One motion, and the view breaks the water. It takes the plot's space. Range and angle on the bow are called on the right while looking. The waterline sits on the crosshair.
- **Plot screen:** every order showing at once.
- **Ballast view:** mostly damage control, plus coming to periscope depth and surfacing. The diving officer does most of it and the captain oversees. Not too challenging. It may be used less than the other two.
- **In:** coming up too fast and breaking the surface. **Out:** firing upsetting the trim. **Later:** riding low at night.

## Not judged by Harry yet

The ballast view itself, the new hoist sound, silent running and the four depths, and all crew lines.

## Files

| File | What it does |
| --- | --- |
| `ballast.js` | The boat's weight, angle and depth. No drawing. Every number is at the top, marked SOURCE or GUESS |
| `ballast-view.js` | Draws the side view |
| `screen.js` | The lever, the water over the lens, the calls, the orders and the view switch |

The escort here is a stand-in. Replace it with the real hunter.

## How the boat behaves

- Speed and angle can hold extra weight: 50,000 lb at 6 knots and 20 degrees up, less when slower. This and the 20-ton safety tank come from [War Damage Report 58, section 17](https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-17.html).
- Simulated leak aft at 150 feet, creeping at 2 knots, after 4 minutes: doing nothing ends near 420 feet; pumping holds near 170 but is loud for about 3 minutes; 4 knots holds near 170; two shots of air hold near 200 and may send up a bubble.
- The same leak forward is far more dangerous, because she noses down. Shifting the men aft and 4 knots slows her to about 300 feet.
- From 150 feet to periscope depth on "Fast": 4 knots peaks near 45 feet, 6 knots near 33. "Normal" never overshoots.

## Still to settle

- The tank sizes other than safety, the pump rate and the leak size are guesses. The Navy's trim manual could not be opened (maritime.org was down).
- The view must not show a temperature layer before the boat has passed through it. It shows none today.
- Shifting the men does not help a leak aft, because the angle was helping to hold her. That is true to the model, but check that it does not confuse.
