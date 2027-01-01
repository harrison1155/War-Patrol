// The attack in reverse. The escort now does to you what you did to the
// freighter: he collects clues, forms a solution (h.est), and commits to it.
// He never reads your true position. He only learns it by hearing, pinging,
// seeing the scope or spotting a bubble. A sketch, not the final rules.
// Seconds, yards, knots and feet. "GUESS" marks numbers with no source.
globalThis.HUNTER = {
  // While he's still screening the freighter he can hear you too, if you come close and loud.
  screen: .3, notices: .03,              // share of the noise circle, and chance a second inside it. GUESS
  silent: { noise: .75, top: 3 },        // rigged for silent running: quieter. Slower repairs are in ballast.js. GUESS
  // How far off he can hear you when he has stopped to listen. SOURCE: 2,000 meters or more (escorts-and-handling.md). Shape is a GUESS.
  heardAt: [[0, 250], [2, 380], [3, 640], [4, 1100], [5, 1600], [6, 2100], [8, 2800], [20, 3200]],
  quieter: [[64, 1], [100, .85], [200, .65], [300, .54], [420, .47]], // deeper water presses on the screws, so the same speed is quieter. Worked out from physics, no wartime figure found (research/guns-sonar-layers.md)
  // HARRY'S CALLS: layers aren't everywhere, you don't know the depth, they dull both sides,
  // and the diving officer gives you the odds. All numbers here are GUESSES.
  layer: {
    odds: { sharp: .2, weak: .35, none: .45 }, depth: [85, 155],  // feet. SOURCE: shallow off Japan in the warm months. The tropics run deeper, 130 to 270
    near: 500, far: 1000,                // yards: little help when he is close, full help beyond
    ping: { sharp: .3, weak: .65 }, hear: { sharp: .6, weak: .85 }, // what gets through, both ways
    officer: .55,                        // how often the diving officer reads the water right
    light: { sharp: 4000, weak: 2000 },  // pounds: colder water is denser, so she rides lighter under it
  },
  hearsWhile: { listen: 1, cast: .45, come: .2, run: .2, blind: 0, open: 0, leave: .2 }, // his own screws drown you out
  listenFor: 15, listenKnots: 4, runKnots: 18,
  ping: { every: 3.2, far: 1500, chance: .95, endOn: .25, error: 38 }, // endOn: how much echo your bow or stern gives
  losesAt: [150, .7],                    // yards, plus this much per foot of depth. SOURCE for the idea: ASW-51 ch. 11, the beam passes over a deep boat
  pattern: [[-70, 0], [-25, 22], [20, -22], [65, 0]],
  settings: [98, 197, 295], third: .5,   // SOURCE: WDR 58. 295 came later in the war, date not found
  sinkTime: 10,                          // HARRY'S CALL
  openFor: 24, passes: 3, lostAfter: 2,
  hurt: [[35, 48, 2], [80, 22, 1], [150, 8, 0]], again: .35, // later hits in the same run count this much, so one run can't sink a sound boat. GUESS
  // burst within feet: hull lost, leaks
  open: [0, 1, 1.6], seam: .45,                             // chance a near burst opens a leak below 250 feet
  // HARRY'S CALL: a hit is rare but possible, and the splashes blot out your view (any that land inside `blots` yards).
  // Yards short of you, and the chance of a hit, by salvo. SOURCE: ships often fired at scopes, and no raised scope was found hit
  // (research/guns-sonar-layers.md). So it is rare here: his splashes cost you the view, and he has you fixed.
  guns: { blots: 400, range: 2000, every: 6.5, walk: [900, 560, 320, 190, 120, 85], hit: [0, 0, .01, .01, .02, .02] },
  pumpHeard: [1300, 2.5],                // the pump or blowing air: heard at yards, plus this much per foot
  weak: 390,                             // feet where the hull starts to give. Weight, leaks and tanks are in ballast.js
  report: 7, sternDeaf: 32, sternDeafAbove: 3.2,
};
globalThis.Hunter = (() => {
  const H = HUNTER, { dist, bearing, diff, norm, go, KT, brg3, D, rand, gauss, clamp } = Sim, FT = 3;
  const say = (S, who, text) => S.msgs.push({ t: S.t, who, text });
  const on = (T, v) => { if (v <= T[0][0]) return T[0][1]; const i = T.findIndex(p => p[0] > v); if (i < 0) return T.at(-1)[1]; const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (v - a) / (b - a); };
  const relOf = S => diff(S.own.course, bearing(S.own, S.esc)); // + is to starboard
  const side = r => { const a = Math.abs(r), s = r > 0 ? 'starboard' : 'port'; return a < 20 ? 'dead ahead' : a < 70 ? `on the ${s} bow` : a < 110 ? `on the ${s} beam` : a < 160 ? `on the ${s} quarter` : 'right astern'; };
  const isUnder = S => S.boat.water.kind !== 'none' && S.own.depth > S.boat.water.depth, through = (S, what, r = dist(S.own, S.esc)) => isUnder(S) ? 1 - (1 - H.layer[what][S.boat.water.kind]) * clamp((r - H.layer.near) / (H.layer.far - H.layer.near), 0, 1) : 1;
  function water(S) { // what the sea is like today, and what the diving officer makes of it
    const O = H.layer.odds, k = rand(S), kind = k < O.sharp ? 'sharp' : k < O.sharp + O.weak ? 'weak' : 'none', right = rand(S) < H.layer.officer, says = right ? (kind === 'sharp' ? 2 : kind === 'weak' ? 1 : 0) : Math.floor(rand(S) * 3);
    return { kind, depth: H.layer.depth[0] + rand(S) * (H.layer.depth[1] - H.layer.depth[0]), says, found: false };
  }
  const ODDS = ["I wouldn't count on a layer today, Captain.", "Might be a layer down there, Captain. I'd call it even odds.", 'Good chance of a layer down there, Captain.'];
  function feel(S) { // you only find it by going through it
    const h = S.boat, w = h.water, o = S.own; if (!w.told && S.t - h.from > 20) { w.told = true; say(S, 'dive', ODDS[w.says]); }
    if (w.found) return;
    if (w.kind !== 'none' && o.depth > w.depth + 12) { w.found = true; if (w.kind !== 'none') h.trim.mid -= H.layer.light[w.kind]; const at = Math.round(w.depth / 10) * 10; say(S, 'dive', w.kind === 'sharp' ? `She's gone light, Captain. That's cold water. We're under a good layer at ${at} feet.` : `A little lighter, Captain. There's a weak layer at ${at} feet.`); }
    else if (w.kind === 'none' && o.depth > 285) { w.found = true; say(S, 'dive', "No layer, Captain. It's the same water all the way down."); }
  }
  // Your speed as it sounds: depth keeps the screws quiet.
  const loud = S => S.own.speed * on(H.quieter, Math.max(64, S.own.depth));
  const deaf = S => loud(S) > NUMBERS.sonar.maxOwnSpeed + .25 || S.t < S.boat.sonarOut, sternDeaf = S => loud(S) > H.sternDeafAbove;
  const hears = S => !deaf(S) && !(Math.abs(relOf(S)) > 180 - H.sternDeaf && sternDeaf(S));
  // How far off he could hear you if he stopped, and right now.
  const noiseYards = S => { const R = openYards(S); return R * through(S, 'hear', R); }, openYards = S => Math.max(on(H.heardAt, Sim.noise(S) * on(H.quieter, S.own.depth)) * (S.boat.silent ? H.silent.noise : 1), S.boat.trim.pump && S.boat.trim.pumping || S.boat.trim.hiss ? H.pumpHeard[0] + H.pumpHeard[1] * S.own.depth : 0);
  const nowYards = S => noiseYards(S) * (S.hunt ? H.hearsWhile[S.hunt.phase] ?? 0 : H.screen);
  const losesAt = S => H.losesAt[0] + H.losesAt[1] * S.own.depth;
  const estNow = S => { const q = S.hunt.est; return go(q, q.c, q.v * KT * Math.min(90, S.t - q.t)); };
  const learn = (S, err, sure) => { const h = S.hunt, a = rand(S) * 360, p = go(S.own, a, err * Math.abs(gauss(S))); h.est = { x: p.x, y: p.y, t: S.t, c: S.own.course + gauss(S) * (sure ? 8 : 35), v: sure ? S.own.speed : 2.5 }; };
  // Trim, leaks, hull and the water around her. She has these whether or not anyone is hunting her.
  const newBoat = S => ({ hull: 100, leaks: [], trim: Ballast.create(S.own.depth, S.own.speed), run: 0, sinking: false, sonarOut: 0, shake: 0, silent: false, from: S.t, water: water(S) });
  // Called every step of the whole attack.
  function live(S, dt) {
    const b = S.boat; b.shake = Math.max(0, b.shake - dt * .8); feel(S); boat(S, dt);
    if (S.hunt) for (const c of S.hunt.charges) if (!c.done && S.t >= c.due) burst(S, c);
    if (!S.hunt && S.alarm == null && !S.esc.sinkAt && S.own.down > .5 && dist(S.own, S.esc) < nowYards(S) && rand(S) < 1 - Math.exp(-H.notices * dt)) return 'noise';
    if (b.hull > 0) return null; if (S.hunt?.over) logRun(S); return 'lost';
  }
  function begin(S) {
    S.hunt = { phase: 'come', at: S.t, pass: 0, empty: 0, marks: [], charges: [], bursts: [], events: [], heard: 0, path: [], log: [], beliefs: [], from: S.t, salvos: 0, salvoAt: S.t - 2, echoes: 0, pingAt: 0 };
    const a = S.datum || S.own; learn(S, 40, true); Object.assign(S.hunt.est, { x: a.x + gauss(S) * 60, y: a.y + gauss(S) * 60 });
  }
  const phase = (S, p) => { S.hunt.phase = p; S.hunt.at = S.t; };
  const steer = (S, to, rate, dt) => { const e = S.esc; e.course = norm(e.course + clamp(diff(e.course, to), -rate * dt, rate * dt)); };
  const ease = (S, kn, dt) => { S.esc.speed += clamp(kn - S.esc.speed, -.8 * dt, .8 * dt); };
  function startRun(S, text) { const h = S.hunt; h.pass++; h.empty = 0; h.echoes = 0; h.source = h.heard > .35 ? 'heard' : h.source; say(S, 'sonar', text); phase(S, 'run'); }
  function spot(S) { const h = S.hunt; h.seenT = S.t; learn(S, 25, true); h.source = 'saw'; h.heard = 1; }
  function guns(S) {
    const h = S.hunt, G = H.guns, r = dist(S.own, S.esc); if (!S.scope.up || S.blind || r > G.range || S.scope.seconds < 2.5) return;
    if (S.t - (h.seenT || 0) > 1) { h.seenT = S.t; learn(S, 25, true); h.source = 'saw'; }
    if (S.t - h.salvoAt < G.every) return;
    const n = h.salvos++; h.salvoAt = S.salvo = S.t; S.newSalvo = true; const q = Math.min(n, 5); S.splash = { t: S.t, yards: G.walk[q], side: (rand(S) < .5 ? -1 : 1) * (4 + 9 * rand(S)) }; h.events.push({ kind: 'shell', n });
    if (!n) say(S, 'xo', "He's firing at the scope, Captain!"); if (n === 2) say(S, 'xo', "He's getting the range, sir!");
    if (rand(S) < G.hit[Math.min(n, 5)]) { S.blind = S.t; Sim.scopeDown(S); say(S, 'xo', 'Scope is hit! We are blind, Captain!'); }
  }
  function pings(S, near) {
    const h = S.hunt, e = S.esc, o = S.own, P = H.ping, r = dist(o, e); if (S.t - h.pingAt < P.every) return false; h.pingAt = S.t; h.events.push({ kind: 'ping', r });
    if (r > P.far || r < losesAt(S) || Math.abs(diff(e.course, bearing(e, o))) > 65) return false;
    const aspect = P.endOn + (1 - P.endOn) * Math.abs(Math.sin(diff(o.course, bearing(o, e)) * D)), look = near ? dist(estNow(S), o) < 450 ? 1 : .35 : .55;
    if (rand(S) > P.chance * aspect * look * (1 - r / (P.far * 1.4)) * through(S, 'ping')) return false;
    learn(S, P.error, h.echoes++ > 0); h.source = 'echo'; return true;
  }
  // What he believed on this run, kept for the report.
  function logRun(S) { const h = S.hunt, o = S.own; h.over = false; h.log.push({ t: S.t, set: h.set, depth: Math.round(o.depth), miss: Math.round(h.worst), lost: h.hull0 - S.boat.hull, source: h.echoes ? 'echo' : h.source, off: Math.round(dist(h.bet.thought, h.bet.real)), moved: Math.round(dist(h.drop, o)), bet: h.bet }); }
  function step(S, dt) { // called in place of the milestone 1 escort
    const h = S.hunt, e = S.esc, o = S.own, since = S.t - h.at, r = dist(o, e), est = estNow(S);
    guns(S); if (S.broach && S.t > S.broach - 1 && h.seenT !== S.t && r < 1500 && S.t - (h.seenT || 0) > 3) spot(S);
    if (r > 4500 && h.phase !== 'come' && h.phase !== 'leave' && h.phase !== 'blind') leave(S);
    if (h.phase === 'come') {
      ease(S, 18, dt); steer(S, bearing(e, est), 3, dt); const fresh = h.seenT && S.t - h.seenT < 12;
      if (fresh && r < 800) startRun(S, "He's pinging, and he's coming straight in!");
      else if (dist(e, est) < 420 || since > 900) { h.heard = 0; h.luck = .8 + .45 * rand(S); say(S, 'sonar', "His screws have stopped. He's listening for us."); phase(S, 'listen'); }
    } else if (h.phase === 'listen') {
      ease(S, H.listenKnots, dt); const R = noiseYards(S) * h.luck; if (R > r) { h.heard += dt / 7 * Math.min(1, .35 + 1.3 * (R / r - 1)); if (S.t - (h.heardT || 0) > 2) { h.heardT = S.t; learn(S, Math.max(50, 240 - 200 * h.heard), h.heard > .7); h.source = 'heard'; } }
      if (since > H.listenFor) {
        if (h.heard > .35) startRun(S, "He's pinging now, and speeding up. He's heard us!");
        else if (!h.pass) { h.source ??= 'guess'; startRun(S, "He's pinging now, and speeding up. He's trying the last place he saw us."); }
        else if (++h.empty >= H.lostAfter) leave(S);
        else { h.cast = go(est, rand(S) * 360, 250 + rand(S) * 450); say(S, 'sonar', "He's moving off and pinging. I don't think he has us."); phase(S, 'cast'); }
      }
    } else if (h.phase === 'cast') {
      ease(S, 12, dt); steer(S, bearing(e, h.cast), 4, dt); if (pings(S, false)) { h.heard = 0; startRun(S, "He's shortened his pings. He's found us!"); }
      else if (dist(e, h.cast) < 120 || since > 50) { h.heard = 0; h.luck = .8 + .45 * rand(S); say(S, 'sonar', "He's stopped again. Listening."); phase(S, 'listen'); }
    } else if (h.phase === 'run') {
      ease(S, H.runKnots, dt); pings(S, true); const q = estNow(S), lead = dist(q, e) / (H.runKnots * KT) + H.sinkTime, aim = go(q, h.est.c, h.est.v * KT * lead * .85); steer(S, bearing(e, aim), 5, dt);
      if (Math.min(dist(e, aim), h.echoes || r < 200 ? r : 1e9) < losesAt(S)) {
        h.drop = aim; h.axis = bearing(e, aim); h.n = 0; h.struck = h.struck2 = false; h.worst = 1e9; h.hull0 = S.boat.hull; h.set = H.settings[h.pass === 1 ? 0 : h.pass === 2 ? 1 : rand(S) < H.third ? 2 : rand(S) < .5 ? 0 : 1];
        h.bet = { thought: { x: q.x, y: q.y }, real: { x: o.x, y: o.y }, t: S.t }; say(S, 'sonar', h.echoes ? "His pings have gone over us. He's lost us under his bow!" : "He's holding his run, Captain, but I don't think he had an echo."); phase(S, 'blind');
      } else if (since > 90) { h.heard = 0; phase(S, 'listen'); }
    } else if (h.phase === 'blind') {
      ease(S, H.runKnots, dt); if (!h.over) steer(S, bearing(e, h.drop), 5, dt); const along = Math.cos(diff(h.axis, bearing(h.drop, e)) * D) * dist(h.drop, e);
      while (h.n < H.pattern.length && (along >= H.pattern[h.n][0] || since > 60)) {
        const p = go(e, e.course + 90, H.pattern[h.n][1]), c = { x: p.x, y: p.y, t: S.t, due: S.t + H.sinkTime * (h.set === 98 ? .8 : h.set === 197 ? 1.15 : 1.5), set: h.set, pass: h.pass };
        h.charges.push(c); h.n++; h.over = true; h.events.push({ kind: 'splash', c }); if (h.n === 1) say(S, 'sonar', `Splashes! Charges in the water, ${side(diff(o.course, bearing(o, c)))}!`);
      }
      if (h.n === H.pattern.length && h.charges.every(c => c.done)) {
        h.over = false; const d = o.depth - h.set; say(S, 'dive', d > 25 ? 'Those burst above us, Captain.' : d < -25 ? 'Those burst below us, Captain.' : 'Those were at our depth, Captain!');
        logRun(S); phase(S, 'open');
      }
    } else if (h.phase === 'open') {
      ease(S, 14, dt); if (since > H.openFor * .5) steer(S, bearing(e, est), 4, dt);
      if (since > H.openFor) { if (h.pass >= H.passes) leave(S); else { h.heard = 0; h.luck = .8 + .45 * rand(S); say(S, 'sonar', "He's stopped. He's listening again."); phase(S, 'listen'); } }
    } else if (h.phase === 'leave') { ease(S, 14, dt); steer(S, S.tgt.base, 3, dt); if (since > 35) { say(S, 'sonar', 'Screws fading out. He has given us up, Captain.'); return 'clear'; } }
    const q = go(e, e.course, e.speed * KT * dt); e.x = q.x; e.y = q.y;
    if (Math.floor(S.t / 2) !== Math.floor((S.t - dt) / 2)) { h.path.push([S.t, e.x, e.y]); if (h.phase !== 'leave') h.beliefs.push([S.t, est.x, est.y]); }
    if (S.t - (h.lastReport ?? -99) > H.report) report(S);
    return null;
  }
  function leave(S) { say(S, 'sonar', "He's speeding up and drawing off."); phase(S, 'leave'); }

  // ---- the boat: her weight, angle and depth come from ballast.js ----
  const orders = S => ({ depth: S.orders.depth, speed: S.own.speed, silent: S.boat.silent, hunted: S.alarm != null });
  function ride(S, dt) { // called from sim.js each step. It alone moves her up and down
    const h = S.boat, o = S.own, b = h.trim, O = orders(S), burped = b.bubble; h.run += o.speed * 1.69 * dt;
    for (let n = dt; n > 1e-9; n -= .5) { b.v = o.speed; Ballast.step(b, O, Math.min(.5, n)); }
    if (S.broach) { b.depth += clamp(NUMBERS.swell.rises - b.depth, -5 * dt, 5 * dt); b.rate = 0; }
    o.depth = b.depth; if (b.bubble && !burped && S.hunt && dist(o, S.esc) < 2500) { learn(S, 45, false); S.hunt.source = 'bubble'; S.hunt.heard = Math.max(S.hunt.heard, .5); }
  }
  function boat(S, dt) { // what the diving officer has to tell you about it
    const h = S.boat, o = S.own, b = h.trim, O = orders(S), H1 = Ballast.trimWeight(b);
    if (h.wet && !b.leak) say(S, 'dive', 'Flooding is stopped, Captain.'); h.wet = b.leak > 0;
    h.sinking = H1 > Ballast.holds(b) && o.depth > Ballast.goal(O) + 6 && b.rate > .15;
    if (h.sinking && S.t - (h.heavySaid ?? -99) > 30) { h.heavySaid = S.t; say(S, 'dive', Ballast.report(b, O)); }
    if (b.pump && !b.pumping && !b.leak && H1 < 300 && b.depth < Ballast.goal(O) + 12) { b.pump = false; say(S, 'dive', "She's in trim. Pump secured."); }
    if (o.depth > H.weak) { h.hull -= (o.depth - H.weak) * .03 * dt; if (S.t - (h.deepSaid ?? -99) > 15) { h.deepSaid = S.t; say(S, 'dive', `Passing ${Math.round(o.depth / 10) * 10} feet, Captain! She won't take much more!`); } }
  }
  function tank(S, what) { // your orders from the ballast view
    const b = S.boat.trim;
    if (what === 'air') { Ballast.act.air(b); say(S, 'dive', 'Blow safety, aye.'); }
    else if (what === 'pump') { b.pump = !b.pump; say(S, 'dive', b.pump ? 'Pumping to sea, aye. They can hear that topside.' : 'Secure the pump, aye.'); }
    else if (what === 'vent') { b.venting = !b.venting; say(S, 'dive', b.venting ? 'Vent safety, aye.' : 'Secure venting, aye.'); }
    else { b.negGo = !b.negGo; say(S, 'dive', b.negGo ? 'Flood negative, aye.' : 'Blow negative, aye.'); }
  }

  function silent(S) { const b = S.boat; b.silent = !b.silent; if (b.silent) { b.trim.pump = false; S.orders.speed = Math.min(S.orders.speed, H.silent.top); } say(S, 'xo', b.silent ? 'Rigged for silent running. Pump secured, and repairs will be slow.' : 'Secured from silent running.'); }

  function burst(S, c) { // measured to the nearest part of a 312 foot boat
    const h = S.hunt, b = S.boat, o = S.own, dx = (c.x - o.x) * FT, dy = (c.y - o.y) * FT, s = Math.sin(o.course * D), k = Math.cos(o.course * D), along = dx * s + dy * k, off = dx * k - dy * s;
    c.done = S.t; c.miss = Math.hypot(Math.max(0, Math.abs(along) - 150), off, c.set - o.depth); c.brg = bearing(o, c); h.worst = Math.min(h.worst, c.miss); h.bursts.push(c);
    { const below = c.set > o.depth, gap = Math.max(Math.abs(c.set - o.depth), c.miss); c.at = { x: 156 + along, y: below ? -gap : 16 + gap, near: on([[30, 1], [80, .7], [150, .45], [300, .25], [600, .1]], c.miss) }; } // where the ballast view shows it: as far from her plating as it really was
    b.shake = Math.max(b.shake, Math.min(1.5, 120 / (c.miss + 25))); h.events.push({ kind: 'burst', c });
    const hit = H.hurt.find(x => c.miss < x[0]); if (!hit) return; b.hull -= hit[1] * (h.struck ? H.again : 1); const n = (h.struck ? Math.min(1, hit[2]) : hit[2]) || (o.depth > 250 && rand(S) < H.seam ? .5 : 0);
    h.struck = true; if (c.miss < 80 && S.t > b.sonarOut) { b.sonarOut = S.t + 25; say(S, 'sonar', "Sound gear is out! Give me half a minute, Captain!"); }
    if (n && b.trim.leak < Ballast.B.leak * 1.7) { const end = along < 0 ? 'aft' : 'fwd', where = end === 'aft' ? 'maneuvering' : 'the forward battery'; Ballast.act.leak(b.trim, end, n < 1 ? n : H.open[n] * (h.struck2 ? .5 : 1)); h.struck2 = true; b.leaks.push({ where, t: S.t }); say(S, 'dive', `Flooding in ${where}!`); }
  }
  // Sonar calls the bearing and, more useful, which way it is moving.
  function report(S) {
    const h = S.hunt, r = dist(S.own, S.esc), b = bearing(S.own, S.esc), boil = h.bursts.some(c => S.t - c.done < 7); h.lastReport = S.t;
    if (!hears(S) || boil) { h.marks.push({ t: S.t, lost: true }); if (!h.deafSaid || S.t - h.deafSaid > 25) { h.deafSaid = S.t; say(S, 'sonar', boil ? "Can't hear anything through that, Captain." : S.t < S.boat.sonarOut ? 'Still no sound gear, Captain.' : deaf(S) ? "Can't hear him over our own speed." : "I've lost him in our own screws. He's right astern."); } return; }
    const clear = through(S, 'hear'), faint = clear < .7; if (rand(S) > clear + .15) { h.marks.push({ t: S.t, lost: true }); if (S.t - (h.faintSaid ?? -99) > 20) { h.faintSaid = S.t; say(S, 'sonar', 'Losing him in the layer, Captain. Can barely hear him.'); } return; }
    const was = h.marks.findLast(m => !m.lost && S.t - m.t < 20 && S.t - m.t > 4), m = { t: S.t, x: S.own.x, y: S.own.y, brg: norm(b + gauss(S) * (1.2 + 7 * (1 - clear))), r, faint, near: Math.max(0, 1 - r / 1600), guess: r * Math.exp(gauss(S) * (.12 + .5 * (1 - clear))), phase: h.phase };
    h.marks.push(m); const rate = was ? diff(was.brg, m.brg) / (m.t - was.t) : null, closing = was && m.r < was.r - 12; m.rate = rate;
    m.turns = Math.max(2, Math.round(S.esc.speed + gauss(S) * .8)); m.about = Math.max(200, Math.round(m.guess / 100) * 100); // turn count gives speed; loudness and his pings give a rough range
    S.sonar.push({ t: S.t, x: S.own.x, y: S.own.y, tgt: bearing(S.own, S.tgt) + gauss(S), esc: m.brg, hunted: true });
    const steady = rate != null && Math.abs(rate) < (r < 350 ? 1 : .45), where = `${brg3(m.brg)}, ${side(diff(S.own.course, m.brg))}`; m.steady = steady && closing && h.phase === 'run';
    if (Math.floor(S.t / H.report) % 2 && !m.steady) return; // the line goes on the plot every time; he speaks every other time
    say(S, 'sonar', m.steady ? `Bearing ${where}, steady. He's coming straight at us!` : `${faint ? 'Faint screws, about' : 'Escort bearing'} ${where}${rate == null ? '' : steady ? ', steady' : rate > 0 ? ', drawing right' : ', drawing left'}. ${m.turns} knots, maybe ${m.about.toLocaleString('en-US')} yards.`);
  }
  return { ride, orders, newBoat, spot, live, begin, step, hears, deaf, sternDeaf, relOf, side, noiseYards, nowYards, tank, silent, H };
})();
