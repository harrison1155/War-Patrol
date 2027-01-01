// A throwaway hunt: three passes, one escort, big simple orders. Not game code.
// Distances are feet, times are seconds.
globalThis.HUNT = {
  passes: 3, listen: 11, firstListen: 7, deaf: 12,
  runFrom: 950, runSpeed: 30,       // about 18 knots
  blindAt: 540,                     // inside this he has lost you under his bow
  errorQuiet: 230, errorLoud: 40,   // how far off his aim is, if you were quiet or loud while he listened
  settings: [98, 197],              // the two depths a 1942 charge could be set to (docs/research/evasion.md)
  sink: 15,                         // feet a second. Really about 6. Harry picked a wait of about 10 seconds
  pattern: [-130, -45, 45, 130], sideways: 55, gap: 2.6,
  turn: { 2: .53, 4: .81, 8: 1.26 }, depthRate: 2.2, // a little quicker than the game's 1.75
  hurt: [[35, 42, 2], [75, 17, 1], [140, 5, 0]],     // within this many feet: hull lost, leaks opened
  leak: 0.16,                       // percent of water a second, each leak, at 100 feet
};
globalThis.Hunt = (() => {
  const H = HUNT, D = Math.PI / 180, FPS = 1.688;
  function create(seed) {
    return { rng: seed | 0, t: 0, phase: 'listen', since: 0, pass: 1, x: 0, y: 0, course: 0, speed: 2, depth: 200, order: { speed: 2, depth: 200, rudder: 0 },
      e: { x: 0, y: 1400, course: 180, near: .2 }, from: 40, heard: 0, charges: [], hull: 100, leaks: 0, water: 0, says: [], events: [], log: [], over: null, shake: 0 };
  }
  const rand = S => { S.rng = (S.rng + 0x6D2B79F5) | 0; let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const say = (S, who, text) => S.says.push({ t: S.t, who, text });
  const noise = S => S.speed > 5 || S.order.speed > 5 ? 1 : S.speed > 3 ? .45 : .12;
  const go = (S, phase) => { S.phase = phase; S.since = 0; S.events.push({ kind: phase, t: S.t }); };
  const clock = S => { const rel = ((Math.atan2(S.e.x - S.x, S.e.y - S.y) / D - S.course) % 360 + 360) % 360; return rel < 30 || rel > 330 ? 'dead ahead' : rel < 150 ? 'on the starboard side' : rel > 210 ? 'on the port side' : 'astern'; };
  function step(S, dt) {
    if (S.over) return; S.t += dt; S.since += dt;
    S.speed += Math.max(-dt, Math.min(dt, S.order.speed - S.speed));
    const k = S.speed, T = H.turn, rate = k < 4 ? T[2] + (T[4] - T[2]) * (k - 2) / 2 : T[4] + (T[8] - T[4]) * (k - 4) / 4;
    S.course += S.order.rudder * rate * dt;
    S.depth += Math.max(-H.depthRate * dt, Math.min(H.depthRate * dt, S.order.depth - S.depth));
    S.x += Math.sin(S.course * D) * k * FPS * dt; S.y += Math.cos(S.course * D) * k * FPS * dt;
    S.water = Math.min(100, S.water + S.leaks * H.leak * (S.depth / 100) ** 1.6 * dt); S.shake = Math.max(0, S.shake - dt * .9);
    if (S.water >= 60 && !S.heavy) { S.heavy = true; say(S, 'Diving officer', "She's getting heavy, Captain. Recommend we come shallower."); }
    const e = S.e, r = Math.hypot(e.x - S.x, e.y - S.y);
    if (S.phase === 'listen') {
      if (!S.told) { S.told = true; say(S, 'Sonar', S.pass === 1 ? `Screws ${clock(S)}. He has slowed down. He's listening.` : "He has stopped his screws. He's listening for us."); S.from = S.course + 60 + rand(S) * 240; S.heard = 0; S.e0 = { ...e }; }
      const f = Math.min(1, S.since / 7), g = { x: S.x + Math.sin(S.from * D) * (H.runFrom + 120), y: S.y + Math.cos(S.from * D) * (H.runFrom + 120) };
      e.x = S.e0.x + (g.x - S.e0.x) * f; e.y = S.e0.y + (g.y - S.e0.y) * f; e.near = .3;
      S.heard += noise(S) * dt / H.listen;
      if (S.since > (S.pass === 1 ? H.firstListen : H.listen)) { say(S, 'Sonar', S.heard > .5 ? "He's heard us! Screws speeding up!" : 'Screws speeding up. He has something.'); S.told = false; go(S, 'run'); }
    } else if (S.phase === 'run') {
      const a = Math.atan2(S.x - e.x, S.y - e.y);
      if (S.speed > 5) S.heard = Math.min(1, S.heard + dt / 14); // a fast boat can still be followed
      e.x += Math.sin(a) * H.runSpeed * dt; e.y += Math.cos(a) * H.runSpeed * dt; e.course = a / D; e.near = .3 + .55 * Math.max(0, 1 - r / H.runFrom);
      if (r < H.blindAt) {
        S.set = H.settings[S.pass === 1 ? 0 : S.pass === 2 ? 1 : rand(S) < .5 ? 0 : 1];
        const lead = H.blindAt / H.runSpeed + S.set / H.sink, err = H.errorQuiet + (H.errorLoud - H.errorQuiet) * Math.min(1, S.heard), b = rand(S) * 7, v = S.speed * FPS * lead;
        S.aim = { x: S.x + Math.sin(S.course * D) * v + Math.sin(b) * err * (.5 + .5 * rand(S)), y: S.y + Math.cos(S.course * D) * v + Math.cos(b) * err * (.5 + .5 * rand(S)) };
        S.runIn = { ...e }; S.was = { speed: S.order.speed, rudder: S.order.rudder, depth: S.order.depth }; S.heardThen = S.heard; say(S, 'Sonar', "He's almost on top of us. He can't hear us now!"); go(S, 'blind');
      }
    } else if (S.phase === 'blind') {
      const T0 = H.blindAt / H.runSpeed, f = S.since / T0, last = H.pattern.length * H.gap;
      e.x = S.runIn.x + (S.aim.x - S.runIn.x) * f; e.y = S.runIn.y + (S.aim.y - S.runIn.y) * f; e.near = f < 1 ? .85 + .15 * f : Math.max(.3, 1 - (f - 1) * .35);
      if (!S.pattern) { const a = Math.atan2(S.aim.x - S.runIn.x, S.aim.y - S.runIn.y); e.course = a / D; S.pattern = H.pattern.map((p, i) => ({ at: T0 + (i - 1.5) * H.gap, x: S.aim.x + Math.sin(a) * p + Math.cos(a) * H.sideways * (i % 2 ? 1 : -1), y: S.aim.y + Math.cos(a) * p - Math.sin(a) * H.sideways * (i % 2 ? 1 : -1), depth: 0, set: S.set, pass: S.pass })); S.worst = 1e9; S.before = S.hull; }
      for (const c of S.pattern) if (!c.in && S.since >= c.at) { c.in = true; S.charges.push(c); S.events.push({ kind: 'splash', t: S.t, c }); if (c === S.pattern[0]) say(S, 'Sonar', 'Splashes! Charges in the water!'); }
      if (S.since > T0 + last / 2 + S.set / H.sink + 1.5) {
        const miss = Math.round(S.worst / 10) * 10, above = S.depth > S.set + 25, below = S.depth < S.set - 25;
        S.log.push({ pass: S.pass, set: S.set, depth: Math.round(S.depth), miss, lost: S.before - S.hull, heard: S.heardThen, moved: S.order.speed > 5, turned: S.order.rudder !== 0 });
        S.pattern = null; say(S, 'Diving officer', above ? 'Those burst above us, Captain.' : below ? 'Those burst below us, Captain.' : 'Those were at our depth, Captain!'); S.told = false; go(S, 'deaf');
      }
    } else if (S.phase === 'deaf') {
      const a = e.course * D; e.x += Math.sin(a) * 24 * dt; e.y += Math.cos(a) * 24 * dt; e.near = Math.max(.25, e.near - .04 * dt);
      if (!S.told) { S.told = true; say(S, 'Sonar', "The water's still boiling. He can't hear a thing in that."); }
      if (S.since > H.deaf) { S.told = false; if (S.pass === H.passes) { S.over = 'away'; say(S, 'Sonar', 'Screws fading. He has lost us.'); S.events.push({ kind: 'over', t: S.t }); } else { S.pass++; go(S, 'listen'); } }
    }
    for (const c of S.charges) {
      if (c.burst != null) continue; c.depth += H.sink * dt;
      if (c.depth >= c.set) {
        c.burst = S.t; // measured to the nearest part of a 300 foot boat
        const dx = c.x - S.x, dy = c.y - S.y, s = Math.sin(S.course * D), o = Math.cos(S.course * D), along = dx * s + dy * o, off = dx * o - dy * s;
        c.miss = Math.hypot(Math.max(0, Math.abs(along) - 150), off, c.set - S.depth); S.worst = Math.min(S.worst, c.miss);
        const hit = H.hurt.find(h => c.miss < h[0]); S.shake = Math.max(S.shake, Math.min(1.6, 110 / (c.miss + 20))); S.events.push({ kind: 'burst', t: S.t, c });
        if (hit) { S.hull -= hit[1]; const opened = hit[2] || (S.depth > 260 && rand(S) < .5 ? 1 : 0); S.leaks += opened; if (opened) say(S, 'Diving officer', S.leaks > 1 ? 'Another leak! Water in the pump room!' : "We've got a leak in the pump room!"); }
      }
    }
    S.charges = S.charges.filter(c => c.burst == null || S.t - c.burst < 9);
    if (S.hull <= 0 || S.water >= 100) { S.over = 'lost'; S.events.push({ kind: 'over', t: S.t }); }
  }
  return { create, step, noise };
})();
