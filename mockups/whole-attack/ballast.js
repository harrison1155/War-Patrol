// The boat's weight, angle and depth. No drawing here. Every number is at the top. Started in mockups/control-sketches/;
// changed here: leaks can be open fore and aft at once, jammed planes drive her down, and periscope depth comes from numbers.js.
// SOURCE WDR58: the Navy's War Damage Report 58 (ibiblio.org/hyperwar/USN/rep/WDR/WDR58/), section 17 and the case list.
// SOURCE FTS4: The Fleet Type Submarine, chapter 4 (maritime.org/doc/fleetsub/chap4.php). GUESS: picked to play well.
// Depth is measured to the keel: 64 ft is periscope depth, 24 ft is decks awash, 16 ft is fully surfaced.
globalThis.Ballast = (() => {
  const TON = 2240, B = {
    liftPounds: 50000, liftKnots: 6, liftAngle: 20, // SOURCE WDR58: 6 knots and 20 degrees up holds 50,000 lb (17-21)
    safety: 23.23 * TON, negative: 7.51 * TON,      // SOURCE FTS4: about 52,000 and 16,800 lb
    trimMax: 9.98 * TON,                            // SOURCE FTS4: half the after trim tank, so what can be moved when both are half full
    airStep: 10000, airStart: 300, vent: 1500, slip: 250, // GUESS: lift from one blow; pounds of lift a second let out by order, and by him alone
    men: 4500, poundsPerDegree: 450,                // SOURCE WDR58: 50 men forward took Whale from 15 degrees to 5. A man's weight is a GUESS
    leak: 125,                                      // only to draw the leak. damage.js has the rates. SOURCE WDR58: Salmon 13,500, Sculpin 20,000
    pump: 50, flood: 150, shift: 110, light: 4000,  // GUESS: pounds a second, and how light the pump makes her to help her up
    negRate: 1200, level: 10, steepest: 15, late: .5, extra: 4, // GUESS. SOURCE WDR58: Sculpin held at 10 to 12 degrees up
    testDepth: 300, bulge: 415, mainSecs: 22, mainLift: 20000, // SOURCE: test depth; Haddock's conning tower bulged at 415 ft. Blowing times and lift are a GUESS
    arm: .32, planes: 12, sink: .016, turn: [0, .53, .81, 1.03, 1.26], // turn rates as in docs/research/escorts-and-handling.md
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rad = Math.PI / 180, toward = (v, to, by) => v + clamp(to - v, -by, by);
  const create = (depth = NUMBERS.boat.scopeDepth, v = 4) => ({ depth, v, angle: 0, own: 0, aft: 0, mid: 0, fwd: 0, trim: 0, men: 0, menGo: 0, air: 0, venting: false, neg: 0, negGo: false, main: 1, leaks: { aft: 0, fwd: 0 }, leak: 0, pump: false, pumping: false, hiss: 0, bubble: 0, rate: 0, deepest: depth });
  const press = d => 1 + d / 33;
  // Air was let in at one depth. Come up and it swells, until it spills out of the bottom of the tank.
  const airLift = b => Math.min(B.safety, b.air / press(b.depth)), trimWeight = b => b.aft + b.mid + b.fwd - airLift(b), heavy = b => trimWeight(b) + b.neg - (1 - b.main) * B.mainLift;
  const moment = b => B.arm * (b.fwd - b.aft) + .9 * 2 * b.trim + b.men * B.men, goal = O => O.depth || 16;
  const holds = (b, v = b.v, a = B.steepest) => B.liftPounds * (v / B.liftKnots) ** 2 * a / B.liftAngle; // what speed and angle can carry
  function step(b, O, dt) { // O: depth, speed, silent, hunted
    const to = goal(O); b.v = toward(b.v, O.speed, .5 * dt); b.men = toward(b.men, b.menGo, dt / 10); b.hiss = Math.max(0, b.hiss - dt); b.bubble = Math.max(0, b.bubble - dt); b.pumping = false;
    for (const k in b.leaks) { const q = b.leaks[k]; if (q > 0) { b[k] += q * Math.sqrt(b.depth / 100) * dt; } } // damage.js says how fast each leak runs
    // The big tanks: blown to surface, flooded to dive. Under way below the surface they are always full.
    const was = b.main; b.main = clamp(b.main + (O.depth === 0 && b.depth < NUMBERS.boat.scopeDepth + 2 ? -dt : dt) / B.mainSecs, 0, 1); if (b.main < was) b.hiss = Math.max(b.hiss, .5); if (O.depth > 40 && b.depth < 30) b.negGo = true;
    // Negative: flooded on your order, blown dry about 15 feet early to level off
    if (b.negGo && b.depth + Math.max(0, b.rate) * 7 > to - 15) b.negGo = false; if (b.negGo) b.neg = Math.min(B.negative, b.neg + B.negRate * dt); else if (b.neg > 0) { b.neg = Math.max(0, b.neg - B.negRate * dt); b.hiss = Math.max(b.hiss, .5); }
    // Pump: on your order, or on his own when nobody is hunting you. On your order he also pumps her a little light to help her up.
    let H = trimWeight(b); const up = b.depth > to + 12, lightest = b.pump && up ? -B.light : 0;
    if ((b.pump || !O.silent && !O.hunted) && H > lightest + 150) { b.pumping = true; let w = Math.min(B.pump * (1 - b.depth / 900) * dt, H - lightest); for (const k of [b.aft > b.fwd ? 'aft' : 'fwd', 'mid']) { const q = Math.min(w, Math.max(0, b[k])); b[k] -= q; w -= q; } if (w > 0) b.mid -= w; }
    // Too light: he lets air back into the boat first, slowly unless you order it, then takes on water
    if (airLift(b) < 1) { b.air = 0; b.venting = false; } const easeOff = H < -500 && !(up && b.depth > to + 60);
    if (b.air > 0 && (b.venting || easeOff)) b.air = Math.max(0, Math.min(b.air, B.safety * press(b.depth)) - (b.venting ? B.vent : B.slip) * press(b.depth) * dt); else if (H < lightest - 150 && !b.air) b.mid += Math.min(B.flood * dt, lightest - H);
    const tip = moment(b); if (Math.abs(tip) > 300) b.trim = clamp(b.trim - Math.sign(tip) * B.shift * (O.silent ? .4 : 1) * dt, -B.trimMax, B.trimMax); // water moved fore and aft to level her, slowly when quiet
    if (airLift(b) > 9000 && b.rate < -1 && !b.bubble) b.bubble = 10; b.air = Math.min(b.air, B.safety * press(b.depth)); // rising fast with air in her lets some out
    H = heavy(b); const own = clamp(-moment(b) / B.poundsPerDegree, -35, 35), reach = Math.min(20, B.planes * (b.v / 6) ** 1.5 + (Math.abs(b.depth - to) > 4 ? B.extra * Math.min(1, b.v / 4) : 0)); b.own = own;
    if (Math.abs(own) > B.steepest + reach) b.menGo = Math.sign(own); else if (Math.abs(moment(b) - b.men * B.men) < 2000) b.menGo = 0; // he sends the spare hands himself when the planes can't level her
    const w = trimWeight(b) + b.neg, need = w * B.liftAngle / B.liftPounds * (B.liftKnots / Math.max(b.v, .5)) ** 2, err = b.depth - to;
    const helps = Math.abs(err) > 25 && w * err < 0, want = clamp((helps ? 0 : clamp(need, -25, 25)) + clamp(err * B.late, -B.level, B.level), -B.steepest, B.steepest), flat = b.depth < 30 ? 2.5 : 99, aim = clamp(clamp(want, own - reach, own + reach), b.depth < 30 && O.depth ? -99 : -flat, flat); b.angle = toward(b.angle, b.jam ? Math.min(aim, b.jam) : aim, 1.6 * dt); // jammed stern planes hold her bow down, whatever he wants
    const slow = B.sink * Math.sqrt(Math.abs(H)), drop = b.jam || Math.abs(need) > 25 || b.main < 1 ? slow : Math.min(slow, 1.69 * b.v * Math.sin(Math.abs(need) * rad)); // what the planes don't carry, she sinks or rises by
    b.rate += (Math.sign(H) * drop - 1.69 * b.v * Math.sin(b.angle * rad) - b.rate) * Math.min(1, dt / 4); const top = 16 + 8 * b.main; b.depth += b.rate * dt; if (b.depth < top) { b.depth = top; b.rate = Math.max(0, b.rate); } b.deepest = Math.max(b.deepest, b.depth); return b;
  }
  const act = {
    air: b => { b.air = Math.min(airLift(b) + B.airStep, B.safety) * press(b.depth); b.venting = false; b.hiss = 4; },
  };
  const end = b => Math.abs(b.aft - b.fwd) < 2500 ? '' : b.aft > b.fwd ? ' aft' : ' forward', lb = n => (Math.round(Math.abs(n) / 500) * 500).toLocaleString('en-US');
  // The diving officer speaks for the boat only. He never mentions the escort.
  function report(b, O) {
    const H = trimWeight(b), can = holds(b), to = goal(O), lift = airLift(b);
    if (b.depth > B.testDepth + 15 && b.rate > -.2) return `${Math.round(b.depth / 10) * 10} feet, below test depth. Recommend we blow safety, now.`;
    if (O.depth === NUMBERS.boat.scopeDepth && b.depth < 47 && b.rate < .6 && b.main === 1) return 'We broached, Captain! Driving her back down.';
    if (b.main < .98 && !O.depth) return b.main > .02 ? 'Blowing main ballast. Coming to the surface.' : 'On the surface, Captain.';
    if (lift > 8000 && H < -2500 && b.rate < -.8) return b.venting ? 'Venting safety. Catching her.' : "The air is carrying her up too fast. Recommend we vent safety.";
    if (b.jam) return 'Stern planes are jammed on dive. Recommend we slow down, and blow safety if she keeps going.';
    if (b.bubble) return 'Safety has burped, Captain. That bubble is on its way up.';
    if (Math.abs(b.angle) > 17) return `I can't get the angle off her. ${b.angle > 0 ? 'Bow' : 'Stern'} is ${Math.round(Math.abs(b.angle))} degrees up.`;
    if (H > 1500 && H > can) return `Heavy${end(b)} by ${lb(H)} pounds. I can't hold her at this speed. ${can < 30000 ? 'Recommend more speed, or air in safety.' : ''}`;
    if (H > 1500) return `Heavy${end(b)} by ${lb(H)} pounds. I can hold her at this speed.${b.pumping ? ' Pump is on her.' : ''}`;
    if (H < -2500 && Math.abs(b.depth - to) < 30) return `Light by ${lb(H)} pounds. ${lift > 500 ? 'Letting the air out slowly.' : 'Taking on water.'}`;
    if (b.negGo || b.neg > 3000) return b.negGo ? 'Negative is flooded. Going down fast.' : 'Blowing negative. Levelling off.';
    return Math.abs(b.depth - to) > 6 ? `Passing ${Math.round(b.depth / 5) * 5} feet${b.pumping ? ', pumping her light' : ''}.` : 'Trim is good, Captain.';
  }
  const noises = (b, O) => [b.hiss && ['air blowing', 3], b.pumping && ['pump', 3], b.v > 7 && ['screws, flat out', 3], b.v > 4.5 && b.v <= 7 && ['screws', 2], b.v > 2.6 && b.v <= 4.5 && ['screws', 1], !O.silent && ['fans and machinery', 1]].filter(Boolean);
  return { B, trimWeight, create, step, act, heavy, holds, airLift, moment, report, noises, end, goal };
})();
