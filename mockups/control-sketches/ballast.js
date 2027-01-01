// The boat as weights along a line, and the ballast view that shows them.
// Throwaway sketch. Every number is here at the top. SOURCE numbers come from the Navy's War Damage Report 58
// (ibiblio.org/hyperwar/USN/rep/WDR/WDR58/): section 17 and the case list. GUESS numbers were picked to play well.
globalThis.Ballast = (() => {
  const B = {
    liftPounds: 50000, liftKnots: 6, liftAngle: 20, // SOURCE: 6 knots and 20 degrees up holds 50,000 lb (SS475 model tests, 17-21)
    safety: 40000, airStep: 10000,                  // SOURCE: safety tank holds about 20 tons, near the center of the boat. Steps are a GUESS
    menMoment: 4500, poundsPerDegree: 450,          // SOURCE: 50 men forward took Whale from 15 degrees to 5. The weight of a man is a GUESS
    leak: 200, leakHalf: 60, leakEnd: 6,            // GUESS, set so a bad leak brings in about Sculpin's 20,000 lb
    pump: 150, flood: 150, shift: 110, trimMax: 12000, // GUESS, pounds a second. Real pumps were slower
    // How she changes depth: degrees allowed, how late he starts to level off, extra angle from the planes and trim. GUESS
    pace: { easy: { angle: 5, late: .3, extra: 0 }, normal: { angle: 10, late: .5, extra: 4 }, fast: { angle: 20, late: 3, extra: 14 } },
    steepest: 15,                                   // the most angle he uses to hold up a heavy boat. SOURCE: Sculpin held at 10 to 12
    testDepth: 300, bulge: 415,                     // SOURCE: Gato test depth; Haddock's conning tower began to bulge at 415 ft
    arm: .32,                                       // GUESS: how far from the middle the water gathers, as part of half the boat's length
    negative: 8000, negRate: 700,                   // GUESS: the tank flooded to go down fast, then blown empty
    planes: 12, sink: .016, turn: [0, .53, .81, 1.03, 1.26], // turn rates as in docs/research/escorts-and-handling.md
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rad = Math.PI / 180;
  const create = () => ({ depth: 60, v: 4, angle: 0, aft: 0, mid: 0, fwd: 0, trim: 0, men: 0, menGo: 0, air: 0, neg: 0, leak: 0, where: 'aft', pace: 'normal', pump: true, hiss: 0, bubble: 0, rate: 0, deepest: 60, patched: 0 });
  const press = d => 1 + d / 33;
  // Air was let in at one depth. Come up and it swells, until it spills out of the bottom of the tank.
  const airLift = b => Math.min(B.safety, b.air / press(b.depth)), trimWeight = b => b.aft + b.mid + b.fwd - airLift(b), heavy = b => trimWeight(b) + b.neg;
  const moment = b => B.arm * (b.fwd - b.aft) + .9 * 2 * b.trim + b.men * B.menMoment;
  const holds = (b, v = b.v, a = B.steepest) => B.liftPounds * (v / B.liftKnots) ** 2 * a / B.liftAngle; // what speed and angle can carry
  function step(b, O, dt) {
    b.v += clamp(O.speed - b.v, -.5 * dt, .5 * dt); b.men += clamp(b.menGo - b.men, -dt / 10, dt / 10); b.hiss = Math.max(0, b.hiss - dt); b.bubble = Math.max(0, b.bubble - dt); b.pumping = false;
    if (b.leak > 0) { b[b.where] += b.leak * Math.sqrt(b.depth / 100) * dt; b.leak = b.leak > B.leakEnd ? b.leak * .5 ** (dt / B.leakHalf) : 0; if (!b.leak) b.patched = 1; }
    if (b.depth < O.depth - 28) b.neg = Math.min(B.negative, b.neg + B.negRate * dt); else if (b.neg > 0) { b.neg = Math.max(0, b.neg - B.negRate * dt); b.hiss = Math.max(b.hiss, .5); } // he floods negative to go down, and blows it as she arrives
    let H = trimWeight(b); const pumpRate = B.pump * (1 - b.depth / 900) * dt;
    if (b.pump && H > 150) { b.pumping = true; let w = Math.min(pumpRate, H); for (const k of [b.aft > b.fwd ? 'aft' : 'fwd', 'mid']) { const q = Math.min(w, Math.max(0, b[k])); b[k] -= q; w -= q; } if (w > 0) b.mid -= w; } // works the wettest end first
    if (H < -1500 && b.air > 0) b.air = Math.max(0, b.air - 900 * press(b.depth) * dt); // too light, so he lets some air back into the boat
    if (H < -150) b.mid += Math.min(B.flood * dt, -H); // letting water in is quiet, so he always does it
    const tip = moment(b); if (b.pump && Math.abs(tip) > 300) b.trim = clamp(b.trim - Math.sign(tip) * B.shift * dt, -B.trimMax, B.trimMax); // the trim pump levels her whenever pumps are allowed
    if (airLift(b) > 2000 && b.rate < -.7 && !b.bubble) b.bubble = 10; b.air = Math.min(b.air, B.safety * press(b.depth)); // come up quickly with air in her and some gets out
    H = heavy(b); const go = B.pace[b.pace], own = clamp(-moment(b) / B.poundsPerDegree, -35, 35), reach = Math.min(20, B.planes * (b.v / 6) ** 1.5 + (Math.abs(b.depth - O.depth) > 4 ? go.extra * Math.min(1, b.v / 4) : 0));
    const need = H * B.liftAngle / B.liftPounds * (B.liftKnots / Math.max(b.v, .5)) ** 2, err = b.depth - O.depth; // needs a bow-up angle to hold the weight, plus some to change depth
    const most = Math.max(go.angle, B.steepest), want = clamp(clamp(need, -25, 25) + clamp(err * go.late, -go.angle, go.angle), -most, most), aim = clamp(want, own - reach, own + reach); b.angle += clamp(aim - b.angle, -1.6 * dt, 1.6 * dt); b.own = own;
    const slow = B.sink * Math.sqrt(Math.abs(H)), drop = Math.abs(need) > 25 ? slow : Math.min(slow, 1.69 * b.v * Math.sin(Math.abs(need) * rad));
    b.rate += (Math.sign(H) * drop - 1.69 * b.v * Math.sin(b.angle * rad) - b.rate) * Math.min(1, dt / 4); b.depth = Math.max(0, b.depth + b.rate * dt); b.deepest = Math.max(b.deepest, b.depth); return b; // she carries her way
  }
  const act = {
    air: b => { const was = airLift(b); b.air = Math.min((was + B.airStep), B.safety) * press(b.depth); b.hiss = 4; },
    leak: (b, where, big = 1) => { b.where = where; b.leak = B.leak * big; b.patched = 0; }
  };
  const end = b => Math.abs(moment(b)) < 900 ? '' : moment(b) < 0 ? ' aft' : ' forward', lb = n => (Math.round(Math.abs(n) / 500) * 500).toLocaleString('en-US');
  // The diving officer speaks for the boat only. He never mentions the escort.
  function report(b, O) {
    const H = trimWeight(b), can = holds(b), sinking = b.rate > .15 && b.depth > O.depth + 4;
    if (b.bubble) return 'Safety has burped, Captain. That bubble is on its way up.';
    if (b.depth > B.testDepth + 20) return `${Math.round(b.depth / 10) * 10} feet and below test depth, Captain. Recommend air in safety, now.`;
    if (O.depth === 60 && b.depth < 48) return "We came up too fast and broached, Captain! Driving her back down.";
    if (Math.abs(b.angle) > 17 && b.pace !== 'fast') return `I can't get the angle off her, Captain. ${b.angle > 0 ? 'Bow is' : 'Stern is'} ${Math.round(Math.abs(b.angle))} degrees up. Recommend the spare hands go ${b.angle > 0 ? 'forward' : 'aft'}.`;
    if (H > 1500 && H > can && sinking) return `Heavy${end(b)} by ${lb(H)} pounds and sinking. ${b.pump ? 'The pump is on her.' : 'Recommend we pump, or I need more speed.'}`;
    if (H > 1500) return `Heavy${end(b)} by ${lb(H)} pounds. ${H > can ? "I can't hold her at this speed." : 'I can hold her at this speed.'}`;
    if (H < -2500) return `Light${end(b) || ''} by ${lb(H)} pounds. Flooding her back into trim.`;
    return Math.abs(b.depth - O.depth) > 6 ? `Passing ${Math.round(b.depth / 5) * 5} feet, Captain.` : 'Trim is good, Captain.';
  }
  const noises = (b, O) => [b.hiss && ['air blowing', 3], b.pumping && ['pump', 3], b.v > 7 && ['screws, flat out', 3], b.v > 4.5 && b.v <= 7 && ['screws', 2], b.v > 2.6 && b.v <= 4.5 && ['screws', 1], !O.silent && ['fans and machinery', 1]].filter(Boolean);
  return { B, trimWeight, create, step, act, heavy, holds, airLift, moment, report, noises, end };
})();
