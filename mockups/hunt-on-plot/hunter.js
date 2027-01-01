// The hunt, on the same plot and in the same yards as the attack. A sketch of
// step 2 of milestone 2, not the final rules. Times are seconds, speeds knots.
globalThis.HUNTER = {
  betweenRuns: 1.7, // how fast the clock runs until he is on top of you; then it is real time

  listenFor: 14, listenKnots: 4,
  runKnots: 20, blindInside: 230,     // yards. Under his bow he can no longer hear you
  errQuiet: 190, errLoud: 35,         // how far off his aim is, in yards, if you were quiet or loud
  loud: [[0, .05], [2, .1], [3, .22], [4, .42], [5, .6], [6, .85], [8, 1], [20, 1]], // by knots
  carries: 2600,                      // a loud boat can be heard this far off
  quietPicks: .8,                     // chance he makes a run on you even if you were nearly silent
  pattern: [[-70, 0], [-25, 22], [20, -22], [65, 0]], gap: 2.4, // charges along and beside his track, yards
  settings: [98, 197], sinkTime: 10,  // feet, seconds (Harry's pick)
  openFor: 22,                        // he carries on past, deaf in his own charges
  passes: 3, lostAfter: 2,            // most runs he makes, and how many empty listens before he gives up
  hurt: [[35, 38, 2], [75, 15, 1], [140, 4, 0]], // burst within feet: hull lost, leaks
  leak: .035,                         // percent of water a second for each leak at 100 feet
  report: 7,                          // seconds between sonar's bearings
  sternDeaf: 32, sternDeafAbove: 3.2, // degrees either side of dead astern, and the speed that deafens it
};
globalThis.Hunter = (() => {
  const H = HUNTER, { dist, bearing, diff, norm, go, KT, brg3, D, rand, gauss } = Sim, FT = 3;
  const say = (S, who, text) => S.msgs.push({ t: S.t, who, text });
  const curve = kn => { const i = H.loud.findIndex(p => p[0] > kn), [a, x] = H.loud[i - 1], [b, y] = H.loud[i]; return x + (y - x) * (kn - a) / (b - a); };
  const relOf = S => diff(S.own.course, bearing(S.own, S.esc)); // + is to starboard
  const side = r => { const a = Math.abs(r), s = r > 0 ? 'starboard' : 'port'; return a < 20 ? 'dead ahead' : a < 70 ? `on the ${s} bow` : a < 110 ? `on the ${s} beam` : a < 160 ? `on the ${s} quarter` : 'right astern'; };
  const hears = S => S.own.speed <= NUMBERS.sonar.maxOwnSpeed + .25 && !(Math.abs(relOf(S)) > 180 - H.sternDeaf && S.own.speed > H.sternDeafAbove);
  function begin(S) {
    S.hunt = { phase: 'come', at: S.t, pass: 0, empty: 0, hull: 100, leaks: 0, water: 0, marks: [], charges: [], bursts: [], events: [], shake: 0, heard: 0, path: [], log: [], from: S.t };
    S.esc.speed = 18;
  }
  const phase = (S, p) => { S.hunt.phase = p; S.hunt.at = S.t; S.hunt.events.push({ kind: p }); };
  function steer(S, to, rate, dt) { const e = S.esc; e.course = norm(e.course + Math.max(-rate * dt, Math.min(rate * dt, diff(e.course, to)))); }
  const ease = (S, kn, dt) => { S.esc.speed += Math.max(-.8 * dt, Math.min(.8 * dt, kn - S.esc.speed)); };
  function step(S, dt) { // called in place of the milestone 1 escort
    const h = S.hunt, e = S.esc, o = S.own, since = S.t - h.at, r = dist(o, e), n = curve(Sim.noise(S));
    h.shake = Math.max(0, h.shake - dt * .8);
    h.water = Math.min(100, h.water + h.leaks * H.leak * Math.max(.3, o.depth / 100) ** 1.5 * dt);
    if (h.leaks && h.water > 45 && !h.heavy) { h.heavy = true; say(S, 'dive', "She's getting heavy, Captain. Less depth would slow the leaks."); }
    if (h.phase === 'come') { // to where he thinks you fired from
      ease(S, 18, dt); steer(S, bearing(e, S.datum), 3, dt); if (dist(e, S.datum) < 380 || r < 520 || since > 45) { h.heard = 0; say(S, 'sonar', "His screws are slowing. He's stopping to listen."); phase(S, 'listen'); }
    } else if (h.phase === 'listen') {
      ease(S, H.listenKnots, dt); h.heard += n * Math.max(.1, 1 - r / H.carries) * dt / H.listenFor;
      if (since > H.listenFor) {
        if (h.heard > .25 || rand(S) < H.quietPicks && h.empty < 1 || h.pass === 0) { h.pass++; h.empty = 0; h.q = Math.min(1, h.heard); aim(S); say(S, 'sonar', h.q > .4 ? "He's heard us! Screws speeding up!" : 'Screws speeding up. He thinks he has something.'); phase(S, 'run'); }
        else if (++h.empty >= H.lostAfter) leave(S); else { h.cast = { ...go(o, rand(S) * 360, 500 + rand(S) * 350) }; say(S, 'sonar', "He's moving off to listen somewhere else. I don't think he has us."); phase(S, 'cast'); }
      }
    } else if (h.phase === 'cast') { ease(S, 12, dt); steer(S, bearing(e, h.cast), 4, dt); if (dist(e, h.cast) < 120 || since > 35) { h.heard = 0; say(S, 'sonar', "He's slowing again. Listening."); phase(S, 'listen'); } }
    else if (h.phase === 'run') {
      ease(S, H.runKnots, dt); if (n > .5) { h.q = Math.min(1, h.q + dt / 25); }
      if ((h.reaim = (h.reaim || 0) + dt) > 4 && n > .5) { h.reaim = 0; aim(S); } // a loud boat can be followed
      steer(S, bearing(e, h.aim), 5, dt);
      if (Math.min(r, dist(e, h.aim)) < H.blindInside) { h.was = { c: S.orders.course, v: S.orders.speed, d: S.orders.depth }; h.dropAt = { ...h.aim }; h.axis = bearing(e, h.aim); h.n = 0; h.worst = 1e9; h.hull0 = h.hull; h.set = H.settings[h.pass === 1 ? 0 : h.pass === 2 ? 1 : rand(S) < .5 ? 0 : 1]; say(S, 'sonar', "He's almost on us. He can't hear us that close!"); phase(S, 'blind'); }
    } else if (h.phase === 'blind') {
      ease(S, H.runKnots, dt); if (!h.over) steer(S, bearing(e, h.dropAt), 5, dt);
      const along = Math.cos(diff(h.axis, bearing(h.dropAt, e)) * D) * dist(h.dropAt, e); // yards past his aim point
      while (h.n < H.pattern.length && (along >= H.pattern[h.n][0] || since > 45)) {
        const [, b] = H.pattern[h.n], p = go(e, e.course + 90, b), c = { x: p.x, y: p.y, t: S.t, due: S.t + H.sinkTime * (h.set === 98 ? .8 : 1.15), set: h.set, pass: h.pass };
        h.charges.push(c); h.n++; h.over = true; h.events.push({ kind: 'splash', c }); if (h.n === 1) say(S, 'sonar', `Splashes! Charges in the water, ${side(diff(o.course, bearing(o, c)))}!`);
      }
      if (h.n === H.pattern.length && h.charges.every(c => c.done)) { h.over = false; const d = o.depth - h.set; say(S, 'dive', d > 25 ? 'Those burst above us, Captain.' : d < -25 ? 'Those burst below us, Captain.' : 'Those were at our depth, Captain!'); h.log.push({ t: S.t, set: h.set, depth: Math.round(o.depth), miss: Math.round(h.worst), lost: h.hull0 - h.hull, q: h.q }); phase(S, 'open'); }
    } else if (h.phase === 'open') {
      ease(S, 14, dt); if (since > H.openFor * .55) steer(S, bearing(e, o), 4, dt);
      if (since > H.openFor) { if (h.pass >= H.passes) leave(S); else { h.heard = 0; say(S, 'sonar', "He's slowing down. Listening again."); phase(S, 'listen'); } }
    } else if (h.phase === 'leave') { ease(S, 14, dt); steer(S, S.tgt.base, 3, dt); if (since > 30) { say(S, 'sonar', 'Screws fading out. He has given us up, Captain.'); return 'clear'; } }
    const q = go(e, e.course, e.speed * KT * dt); e.x = q.x; e.y = q.y;
    for (const c of h.charges) if (!c.done && S.t >= c.due) burst(S, c);
    if (Math.floor(S.t / 2) !== Math.floor((S.t - dt) / 2)) h.path.push([S.t, e.x, e.y]);
    if (S.t - (h.lastReport ?? -99) > H.report) report(S);
    return h.hull <= 0 || h.water >= 100 ? 'lost' : null;
  }
  // He aims ahead of you, at where your course and speed will carry you.
  function aim(S) { const h = S.hunt, o = S.own, lead = dist(o, S.esc) / (H.runKnots * KT) + H.sinkTime, p = go(o, o.course, o.speed * KT * lead), err = H.errQuiet + (H.errLoud - H.errQuiet) * h.q; h.bias ??= {}; if (h.bias.pass !== h.pass) h.bias = { pass: h.pass, a: rand(S) * 360, k: .25 + .75 * rand(S) }; h.aim = go(p, h.bias.a, err * h.bias.k); }
  function leave(S) { say(S, 'sonar', "He's speeding up and drawing off."); phase(S, 'leave'); }
  function burst(S, c) { // measured to the nearest part of a 312 foot boat
    const h = S.hunt, o = S.own, dx = (c.x - o.x) * FT, dy = (c.y - o.y) * FT, s = Math.sin(o.course * D), k = Math.cos(o.course * D), along = dx * s + dy * k, off = dx * k - dy * s;
    c.done = S.t; c.miss = Math.hypot(Math.max(0, Math.abs(along) - 150), off, c.set - o.depth); c.brg = bearing(o, c); h.worst = Math.min(h.worst, c.miss); h.bursts.push(c);
    h.shake = Math.max(h.shake, Math.min(1.5, 120 / (c.miss + 25))); h.events.push({ kind: 'burst', c });
    const hit = H.hurt.find(x => c.miss < x[0]); if (!hit) return; h.hull -= hit[1]; const l = hit[2] || (o.depth > 260 && rand(S) < .5 ? 1 : 0); h.leaks += l; if (l) say(S, 'dive', h.leaks > 1 ? 'Another leak, Captain! Forward torpedo room!' : "We've a leak in the after battery!");
  }
  // Sonar calls the bearing and, more useful, which way it is moving.
  function report(S) {
    const h = S.hunt, r = dist(S.own, S.esc), b = bearing(S.own, S.esc), boil = h.bursts.some(c => S.t - c.done < 7); h.lastReport = S.t;
    if (!hears(S) || boil) { h.marks.push({ t: S.t, lost: true }); if (!h.deafSaid || S.t - h.deafSaid > 25) { h.deafSaid = S.t; say(S, 'sonar', boil ? "Can't hear anything through that, Captain." : S.own.speed > 5.25 ? "Can't hear him over our own speed." : "I've lost him in our own screws. He's right astern."); } return; }
    const was = [...h.marks].reverse().find(m => !m.lost && S.t - m.t < 20 && S.t - m.t > 4), m = { t: S.t, x: S.own.x, y: S.own.y, brg: norm(b + gauss(S) * 1.2), r, near: Math.max(0, 1 - r / 1600), guess: r * Math.exp(gauss(S) * .13), phase: h.phase };
    h.marks.push(m); const rate = was ? diff(was.brg, m.brg) / (m.t - was.t) : null, closing = was && m.r < was.r - 12; m.rate = rate;
    const steady = rate != null && Math.abs(rate) < (r < 350 ? 1 : .45), where = `${brg3(m.brg)}, ${side(diff(S.own.course, m.brg))}`; m.steady = steady && closing && h.phase === 'run';
    const text = m.steady ? `Bearing ${where}, steady and closing. He's coming straight at us!` : `Screws bearing ${where}${rate == null ? '' : steady ? ', steady' : rate > 0 ? ', drawing right' : ', drawing left'}${closing ? ', closing' : ''}.`;
    say(S, 'sonar', text);
  }
  return { begin, step, hears, relOf, side, curve };
})();
