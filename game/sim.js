// The rules of an attack. No drawing in here, so the same rules run in the
// browser and in the simulated playtests (tools/playtest.js).
globalThis.Sim = (() => {
  const N = globalThis.NUMBERS, W = globalThis.WORDS;
  const D = Math.PI / 180, KT = 2025.372 / 3600; // yards a second in one knot
  const norm = a => ((a % 360) + 360) % 360;
  const diff = (from, to) => { const d = norm(to - from); return d > 180 ? d - 360 : d; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const go = (p, course, dist) => ({ x: p.x + Math.sin(course * D) * dist, y: p.y + Math.cos(course * D) * dist });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const bearing = (a, b) => norm(Math.atan2(b.x - a.x, b.y - a.y) / D);
  const aobOf = (ship, viewer) => diff(ship.course, bearing(ship, viewer)); // + is starboard
  const brg3 = b => String(Math.round(norm(b)) % 360).padStart(3, '0');

  // Repeatable dice: the same seed always gives the same attack.
  function rand(S) {
    S.rng = (S.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const span = (S, [a, b]) => a + (b - a) * rand(S);
  const gauss = S => Math.sqrt(-2 * Math.log(1 - rand(S))) * Math.cos(2 * Math.PI * rand(S));

  const say = (S, who, text, vars = {}) =>
    S.msgs.push({ t: S.t, who, text: text.replace(/\{(\w+)\}/g, (_, k) => vars[k]) });

  function create(seed) {
    const S = {
      seed, rng: seed | 0, t: 0, turn: 1, phase: 'approach', // approach, alarm, run, over
      msgs: [], looks: [], escortMarks: [], sonar: [], sol: null, torps: [], shot: null,
      scope: { up: false, seconds: 0, total: 0 }, alarm: null, outcome: null, sonarOff: false,
      trail: { own: [], tgt: [], esc: [] }, said: {},
    };
    for (let i = 0; i < 5; i++) rand(S);
    S.clock = Math.round(span(S, N.start.clock));
    const b = rand(S) * 360, r = span(S, N.start.range);
    const aob = span(S, N.start.angleOnBow) * (rand(S) < .5 ? -1 : 1);
    S.own = { x: 0, y: 0, course: norm(b), speed: 3, down: 1, battery: span(S, N.start.battery) };
    S.orders = { course: Math.round(b), speed: 3, depth: 'scope' };
    const base = norm(b + 180 - aob), F = N.freighter;
    const zig = span(S, F.zigAngle), every = span(S, F.zigEvery), side = rand(S) < .5 ? -1 : 1;
    S.tgt = {
      ...go(S.own, b, r), base, zig, every, side, speed: span(S, F.speed),
      course: norm(base + zig * side), nextZig: rand(S) * every, zigs: [],
    };
    S.esc = { ...go(S.tgt, base, N.escort.ahead), course: base, speed: N.escort.speed, phase: rand(S) };
    record(S);
    say(S, 'xo', W.sighted, { brg: brg3(b) });
    listen(S);
    return S;
  }

  function record(S) {
    for (const [k, o] of [['own', S.own], ['tgt', S.tgt], ['esc', S.esc]]) S.trail[k].push([S.t, o.x, o.y]);
  }
  function steer(o, want, rate, dt) { o.course = norm(o.course + clamp(diff(o.course, want), -rate * dt, rate * dt)); }
  function move(o, dt) { const p = go(o, o.course, o.speed * KT * dt); o.x = p.x; o.y = p.y; }

  function stepTarget(S, dt) {
    const g = S.tgt, F = N.freighter;
    if (S.alarm != null && S.t - S.alarm > F.fleeAfter) {
      if (g.flee == null) {
        const away = bearing(S.own, g);
        g.flee = norm(away + 25 * Math.sign(diff(away, g.course) || 1));
        g.fledAt = S.t; say(S, 'xo', W.freighterTurns);
      }
    } else if (S.t >= g.nextZig) { g.side *= -1; g.nextZig += g.every; g.zigs.push(S.t); }
    steer(g, g.flee ?? norm(g.base + g.zig * g.side), F.turnRate, dt);
    move(g, dt);
  }
  function stepEscort(S, dt) {
    const e = S.esc, E = N.escort;
    if (S.alarm != null) { steer(e, bearing(e, S.own), E.turnRate, dt); e.speed = E.chaseSpeed; } else {
      const p = ((S.t / E.weavePeriod + e.phase) % 1) * 4, w = p < 2 ? p - 1 : 3 - p;
      let st = go(S.tgt, S.tgt.base, E.ahead); st = go(st, S.tgt.base + 90, w * E.weave);
      const far = dist(e, st);
      steer(e, bearing(e, go(st, S.tgt.base, 500)), E.turnRate, dt);
      e.speed = clamp(S.tgt.speed + (far - 400) / 100, S.tgt.speed, E.speed);
    }
    move(e, dt);
  }
  function stepOwn(S, dt) {
    const o = S.own, B = N.boat, want = S.orders.depth === 'scope' ? 1 : 0;
    o.down = clamp(o.down + (want ? dt / B.diveSeconds : -dt / B.surfaceSeconds), 0, 1);
    const surfaced = o.down < 0.5;
    let max = surfaced ? B.surfaceMax : B.submergedMax;
    if (!surfaced && o.battery <= 1) max = B.flatBatterySpeed;
    const v = Math.min(S.orders.speed, max);
    o.speed += clamp(v - o.speed, -B.speedChange * dt * (surfaced ? 2 : 1), B.speedChange * dt * (surfaced ? 2 : 1));
    if (!surfaced && o.speed > max) o.speed = Math.max(max, o.speed - 0.3 * dt);
    steer(o, S.orders.course, surfaced ? B.turnRateSurface : B.turnRateSubmerged, dt);
    move(o, dt);
    const perHour = surfaced ? B.chargePerHour : -(B.batterySteady + 100 * (o.speed / B.batteryFullSpeed) ** 3);
    o.battery = clamp(o.battery + perHour * dt / 3600, 0, 100);
    for (const mark of [20, 10]) if (o.battery < mark && !S.said['b' + mark]) { S.said['b' + mark] = 1; say(S, 'dive', W.batteryLow, { pct: mark }); }
    if (o.battery <= 1 && !S.said.flat) { S.said.flat = 1; say(S, 'dive', W.batteryFlat); }
  }

  // Chance each second that somebody sees you.
  function risk(S) {
    const P = N.spotted, re = dist(S.own, S.esc), rf = dist(S.own, S.tgt);
    let r = 0;
    if (S.own.down < 1) r += P.surfaceBase * (Math.exp((P.surfaceAt - re) / P.surfaceFade) + P.freighterShare * Math.exp((P.surfaceAt - rf) / P.surfaceFade));
    else if (S.scope.up) {
      r = P.base * (Math.exp(-re / P.fade) + P.freighterShare * Math.exp(-rf / P.fade));
      r *= P.feather.find(f => S.own.speed <= f[0] + 0.25)[1];
      if (S.scope.seconds > N.scope.safeSeconds) r *= P.longLook;
    }
    return r;
  }
  function raiseAlarm(S, how) {
    S.alarm = S.t; S.phase = S.phase === 'run' ? 'run' : 'alarm'; S.alarmHow = how;
    say(S, 'xo', how === 'surface' ? W.spottedSurface : W.spottedScope);
  }
  function end(S, outcome, why) { S.phase = 'over'; S.outcome = outcome; S.why = why; S.scope.up = false; record(S); }

  // Move the whole world forward by dt seconds (keep dt at 1 or less).
  function step(S, dt) {
    if (S.phase === 'over') return;
    const before = Math.floor(S.t / 15);
    S.t += dt;
    stepTarget(S, dt); stepEscort(S, dt); stepOwn(S, dt);
    if (S.scope.up) {
      const was = S.scope.seconds; S.scope.seconds += dt; S.scope.total += dt;
      if (was < N.scope.safeSeconds && S.scope.seconds >= N.scope.safeSeconds) say(S, 'xo', W.longLook);
    }
    if (S.phase === 'run') stepTorpedoes(S, dt);
    else {
      if (S.alarm == null && rand(S) < 1 - Math.exp(-risk(S) * dt)) raiseAlarm(S, S.own.down < 1 ? 'surface' : 'scope');
      if (S.alarm != null) {
        if (S.t - S.alarm > N.spotted.graceSeconds && dist(S.own, S.esc) < N.spotted.forcedDeepRange) { say(S, 'xo', W.forced); end(S, 'forced', 'forced'); }
        else if (S.t - S.alarm > N.spotted.alarmSeconds) { say(S, 'xo', W.forcedTime); end(S, 'forced', 'forced'); }
      }
    }
    if (S.phase !== 'over' && Math.floor(S.t / 15) !== before) record(S);
    // Turns are just every third minute on the clock.
    const turn = Math.floor(S.t / N.turnSeconds) + 1;
    if (S.phase === 'approach' && turn !== S.turn) { S.turn = turn; newTurn(S); }
  }
  const leftInTurn = S => N.turnSeconds - (S.t % N.turnSeconds);

  function newTurn(S) {
    listen(S);
    const X = N.escape, r = dist(S.own, S.tgt), a = Math.abs(aobOf(S.tgt, S.own));
    if (S.turn > X.maxTurns || r > X.lostRange) { say(S, 'xo', W.gone); return end(S, 'escaped', 'passed'); }
    if (a > X.passedAngle && r > X.passedRange) { say(S, 'xo', W.passed); return end(S, 'escaped', 'passed'); }
  }

  function listen(S) {
    S.sonarOff = false;
    const L = N.sonar, up = S.own.down < 0.5;
    if (!up && S.own.speed > L.maxOwnSpeed + 0.25) { say(S, 'sonar', W.sonarDeaf); return; }
    const hear = o => {
      const r = dist(S.own, o), err = up ? 1 : L.error + L.errorPer1000 * r / 1000;
      return norm(bearing(S.own, o) + gauss(S) * err);
    };
    const b = hear(S.tgt), e = hear(S.esc);
    S.sonar.push({ t: S.t, x: S.own.x, y: S.own.y, tgt: b, esc: e, sight: up });
    const r0 = dist(S.own, S.tgt), r1 = dist(go(S.own, S.own.course, S.own.speed * KT * 10), go(S.tgt, S.tgt.course, S.tgt.speed * KT * 10));
    let opening = r1 > r0; if (rand(S) > L.openingRight) opening = !opening;
    if (up) {
      say(S, 'xo', W.lookoutTarget, { brg: brg3(b), way: opening ? W.opening : W.closing });
      say(S, 'xo', W.lookoutEscort, { brg: brg3(e) });
    } else {
      if (S.t > 0) say(S, 'sonar', opening ? W.sonarOpen : W.sonarClose, { brg: brg3(b) });
      say(S, 'sonar', W.sonarEscort, { brg: brg3(e) });
    }
    if (S.sol) {
      const p = project(S.sol, S.t), off = Math.abs(diff(bearing(S.own, p), b));
      if (off > 2.2 * (L.error + L.errorPer1000 * dist(S.own, p) / 1000)) { S.sonarOff = true; say(S, 'plot', W.sonarMismatch); }
    }
  }

  // ---- periscope ----
  function scopeUp(S) {
    if (S.own.down < 1 || S.scope.up) return false;
    S.scope = { up: true, seconds: 0, total: S.scope.total, n: (S.scope.n || 0) + 1 };
    if (S.own.speed > 3.5) say(S, 'dive', W.feather);
    return true;
  }
  function scopeDown(S) { S.scope.up = false; S.scope.seconds = 0; }
  // "Mark!" freezes the bearing on the crosshair and where we were.
  const mark = (S, brg) => ({ t: S.t, x: S.own.x, y: S.own.y, brg: norm(brg + gauss(S) * N.scope.bearingError) });
  function angleHint(S) {
    const a = clamp(aobOf(S.tgt, S.own) + gauss(S) * N.plotTeam.angleHintError, -179, 179), m = Math.abs(a);
    const k = m < 10 ? 'bowOn' : m < 38 ? 'narrow' : m < 72 ? 'broad' : m < 108 ? 'beam' : m < 160 ? 'past' : 'stern';
    say(S, 'xo', W.angle[k], { side: a > 0 ? 'starboard' : 'port' });
    const later = bearing(go(S.own, S.own.course, S.own.speed * KT * 60), go(S.tgt, S.tgt.course, S.tgt.speed * KT * 60));
    const drift = diff(bearing(S.own, S.tgt), later);
    if (S.looks.length) say(S, 'xo', Math.abs(drift) < 0.35 ? W.steady : W.drawing, { dir: drift > 0 ? 'right' : 'left' });
  }
  function seeEscort(S) {
    const b = bearing(S.own, S.esc), r = dist(S.own, S.esc) * Math.exp(gauss(S) * 0.12), p = go(S.own, b, r);
    S.escortMarks.push({ t: S.t, ...p });
    say(S, 'xo', W.escortSeen, { brg: brg3(b), range: (Math.round(r / 100) * 100).toLocaleString('en-US') });
  }

  const project = (sol, t) => go(sol, sol.course, sol.speed * KT * (t - sol.t));

  // A finished look: the captain's bearing, range and angle on the bow go on the plot.
  function plotLook(S, m, range, aob) {
    const T = N.plotTeam, obs = { ...go(m, m.brg, range), t: m.t, brg: m.brg, range, aob, course: norm(m.brg + 180 - aob), own: { x: m.x, y: m.y } };
    // The truth is kept for the after-action screen only.
    const past = S.t - m.t, tp = go(S.tgt, S.tgt.course, -S.tgt.speed * KT * past);
    obs.truth = { range: dist(m, tp), aob: diff(S.tgt.course, bearing(tp, m)), x: tp.x, y: tp.y };
    let fit = 'first', course = obs.course, r = range;
    if (S.sol) {
      const p = project(S.sol, m.t), dc = diff(S.sol.course, obs.course), pr = dist(m, p);
      const db = Math.abs(diff(bearing(m, p), m.brg)), rr = Math.abs(Math.log(range / pr));
      if (Math.abs(dc) > T.zigCall) fit = 'zig';
      else {
        fit = db < 3 && rr < 0.18 && Math.abs(dc) < 12 ? 'agrees' : db < 7 && rr < 0.35 ? 'near' : 'disagrees';
        course = norm(S.sol.course + dc * T.courseBlend);
      }
      if (rr < 0.6) r = pr * Math.exp(Math.log(range / pr) * (S.looks.length > 1 ? T.rangeBlend : 0.7));
    }
    S.looks.push(obs);
    const speed = teamSpeed(S);
    S.sol = { ...go(m, m.brg, r), t: m.t, course, speed, fit };
    S.sonarOff = false;
    say(S, 'plot', fit === 'first' ? W.firstLook : W[fit]);
    if (fit !== 'first') say(S, 'plot', W.speed, { speed: (Math.round(speed * 2) / 2).toFixed(1) });
    return obs;
  }
  // Speed from repeated looks: how far he moved between them, trusting movement
  // across the line of sight (good bearings) more than along it (rough ranges).
  function teamSpeed(S) {
    const T = N.plotTeam; let a = T.guessSpeed / T.guessSpread ** 2, b = 1 / T.guessSpread ** 2;
    for (let i = 1; i < S.looks.length; i++) {
      const p = S.looks[i - 1], q = S.looks[i], dt = q.t - p.t; if (dt < 40) continue;
      const dx = q.x - p.x, dy = q.y - p.y, R = (p.range + q.range) / 2, los = bearing(q.own, q) * D;
      const c = (p.course + diff(p.course, q.course) / 2) * D;
      for (const [ux, uy, sd] of [[Math.sin(los), Math.cos(los), T.rangeTrust * R * 1.4], [Math.cos(los), -Math.sin(los), 0.02 * R + 0.08 * 300 * dt / 60]]) {
        const h = (Math.sin(c) * ux + Math.cos(c) * uy) * KT * dt, d = dx * ux + dy * uy;
        a += h * d / sd ** 2; b += h * h / sd ** 2;
      }
    }
    return clamp(a / b, 4, 16);
  }
  function quality(S) {
    const Q = W.quality, n = S.looks.length;
    if (!S.sol) return { level: 0, text: Q.none };
    const age = S.t - S.sol.t;
    if (n === 1) return { level: 1, text: Q.one };
    if (S.sonarOff) return { level: 1, text: Q.sonarOff };
    if (age > 2.2 * N.turnSeconds) return { level: 1, text: Q.stale };
    if (S.sol.fit === 'zig') return { level: 2, text: Q.zigged };
    if (S.sol.fit === 'disagrees') return { level: 2, text: Q.disagree };
    if (S.sol.fit === 'agrees' && n > 2) return { level: 4, text: Q.good };
    return { level: 3, text: Q.fair };
  }

  // ---- firing ----
  // Where to point a torpedo so it meets something moving steadily.
  function intercept(from, p, course, speed) {
    const V = N.torpedo.speed * KT, dx = p.x - from.x, dy = p.y - from.y;
    const vx = Math.sin(course * D) * speed * KT, vy = Math.cos(course * D) * speed * KT;
    const a = vx * vx + vy * vy - V * V, b = 2 * (dx * vx + dy * vy), c = dx * dx + dy * dy;
    const t = (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    const hit = { x: p.x + vx * t, y: p.y + vy * t };
    return { time: t, run: V * t, course: bearing(from, hit), at: hit };
  }
  function shotPlan(S) {
    if (!S.sol) return { ok: false, reason: 'No solution yet. Take a look first.' };
    const T = N.torpedo, p = project(S.sol, S.t), k = intercept(S.own, p, S.sol.course, S.sol.speed);
    k.gyro = diff(S.own.course, k.course);
    k.track = Math.abs(diff(S.sol.course, norm(k.course + 180)));
    k.ok = true;
    if (S.own.down < 1) Object.assign(k, { ok: false, reason: 'Get down to periscope depth first.' });
    else if (k.run > T.maxRun) Object.assign(k, { ok: false, reason: `Too far. The run is ${Math.round(k.run / 100) * 100} yards and the torpedo's limit is ${T.maxRun}.` });
    else if (k.run < T.minRun) Object.assign(k, { ok: false, reason: `Too close. The torpedo needs ${T.minRun} yards to be safe and ready.` });
    else if (Math.abs(k.gyro) > T.maxGyro) Object.assign(k, { ok: false, reason: `Bow is ${Math.round(Math.abs(k.gyro))}° off. Come to within ${T.maxGyro}° of ${brg3(k.course)}.` });
    return k;
  }
  // Aim points strung along his track, middle first or evenly spaced.
  function fan(count, spread) {
    const w = N.torpedo.spreads[spread] * N.freighter.length;
    return Array.from({ length: count }, (_, i) => count === 1 ? 0 : (i / (count - 1) - 0.5) * w);
  }
  function fire(S, count, spread) {
    const plan = shotPlan(S); if (!plan.ok) return false;
    const g = S.tgt, est = project(S.sol, S.t);
    S.shot = {
      t: S.t, count, spread, plan, underAlarm: S.alarm != null, level: quality(S).level,
      est: { ...est, course: S.sol.course, speed: S.sol.speed, range: dist(S.own, est), aob: aobOf({ ...est, course: S.sol.course }, S.own) },
      real: { x: g.x, y: g.y, course: g.course, speed: g.speed, range: dist(S.own, g), aob: aobOf(g, S.own) },
      own: { x: S.own.x, y: S.own.y, course: S.own.course },
      saved: JSON.stringify({ tgt: g, own: S.own, t: S.t, alarm: S.alarm }),
    };
    S.torps = fan(count, spread).map((off, i) => ({ n: i + 1, off, at: S.t + i * N.torpedo.interval, state: 'tube', trail: [] }));
    S.phase = 'run';
    return true;
  }
  function stepTorpedoes(S, dt) {
    const T = N.torpedo, g = S.tgt, V = T.speed * KT;
    for (const k of S.torps) {
      if (k.state === 'tube' && S.t >= k.at) {
        let p = project(S.sol, S.t); p = go(p, S.sol.course, k.off);
        const a = intercept(S.own, p, S.sol.course, S.sol.speed), gyro = Math.abs(diff(S.own.course, a.course));
        Object.assign(k, { state: 'running', x: S.own.x, y: S.own.y, x0: S.own.x, y0: S.own.y, run: 0, due: S.t + a.time, course: norm(a.course + gauss(S) * (T.courseError + T.gyroError * gyro)) });
        say(S, 'tubes', W.fired, { n: k.n });
      } else if (k.state === 'running') {
        const n = Math.ceil(dt / 0.1);
        for (let i = 0; i < n && k.state === 'running'; i++) {
          const p = go(k, k.course, V * dt / n); k.x = p.x; k.y = p.y; k.run += V * dt / n;
          const q = local(g, k);
          if (k.side0 == null) k.side0 = Math.sign(q.across);
          if (k.cross == null && Math.sign(q.across) !== k.side0) { k.cross = q.along; k.crossT = S.t; k.crossAt = { x: g.x, y: g.y }; }
          if (k.run >= T.minRun * 0.6 && Math.abs(q.along) < N.freighter.length / 2 && Math.abs(q.across) < N.freighter.beam / 2) {
            k.state = 'hit'; k.hitT = S.t; S.hitAt ??= S.t; S.newHit = true;
          } else if (k.run > T.maxRun) k.state = 'spent';
        }
        if (k.state === 'running' && !k.passed && S.t > k.due + 6) { k.passed = true; say(S, 'xo', W.timePassed, { n: k.n }); }
      }
    }
    // Over once every torpedo has hit, run out, or gone well past him.
    const live = S.torps.filter(k => k.state === 'tube' || (k.state === 'running' && !(k.cross != null && S.t - k.crossT > 8) && S.t < k.due + 45));
    if (!live.length && S.t > (S.lastDone ??= S.t) + 3) { const h = S.torps.filter(k => k.state === 'hit').length; end(S, h ? 'hit' : 'miss'); explain(S); }
  }
  // A point seen from the ship: yards ahead of amidships, yards to starboard.
  function local(g, p) {
    const dx = p.x - g.x, dy = p.y - g.y, s = Math.sin(g.course * D), c = Math.cos(g.course * D);
    return { along: dx * s + dy * c, across: dx * c - dy * s };
  }

  // Why did it hit or miss? Re-run one perfect torpedo down the middle, putting
  // right one mistake at a time, and see which correction helps most.
  function centreMiss(S, est, zigs) {
    const s = JSON.parse(S.shot.saved), V = N.torpedo.speed * KT, a = intercept(s.own, est, est.course, est.speed);
    const m = { ...s, msgs: [], tgt: { ...s.tgt } }; if (!zigs) { m.tgt.nextZig = 1e9; m.alarm = null; m.tgt.base = m.tgt.course; m.tgt.zig = 0; m.tgt.flee = undefined; }
    let k = { x: s.own.x, y: s.own.y }, side = null;
    for (let i = 0; i < 2400; i++) {
      m.t += 0.1; stepTarget(m, 0.1); k = go(k, a.course, V * 0.1);
      const q = local(m.tgt, k); side ??= Math.sign(q.across);
      if (Math.sign(q.across) !== side) return q.along;
    }
    return 9999;
  }
  function explain(S) {
    const { est, real } = S.shot, w = W.why, abs = Math.abs;
    const base = centreMiss(S, est, true), half = N.freighter.length / 2;
    S.shot.centre = base;
    if (S.outcome === 'hit') { S.why = abs(base) < half ? 'hit' : 'hitLucky'; S.whyText = w[S.why]; return; }
    const from = S.shot.own;
    // Same bearing, corrected range; and so on.
    const fixes = {
      range: centreMiss(S, { ...est, ...go(from, bearing(from, est), real.range) }, true),
      course: centreMiss(S, { ...est, course: real.course }, true),
      speed: centreMiss(S, { ...est, speed: real.speed }, true),
      zig: centreMiss(S, est, false),
    };
    const turned = S.tgt.fledAt > S.shot.t ? 'fled' : S.tgt.zigs.some(z => z > S.shot.t - 15) ? 'zig' : null;
    if (!turned) delete fixes.zig;
    S.shot.fixes = fixes;
    let best = Object.keys(fixes).sort((a, b) => abs(fixes[a]) - abs(fixes[b]))[0];
    if (abs(base) < half + 25) best = 'gap';
    else if (abs(fixes[best]) > abs(base) * 0.9) best = 'gap';
    const narrow = S.shot.plan.track < N.torpedo.poorTrack || S.shot.plan.track > 180 - N.torpedo.poorTrack;
    if (turned && abs(fixes.zig) < half) best = 'zig';
    else if (narrow && best !== 'zig') best = 'headOn';
    const n = { range: Math.round(abs(est.range - real.range) / 50) * 50, course: Math.round(abs(diff(est.course, real.course))), speed: abs(est.speed - real.speed).toFixed(1) };
    if (S.torps.every(k => k.state === 'spent' && k.cross == null)) best = 'short';
    S.why = best === 'zig' ? turned : best === 'speed' ? (est.speed < real.speed ? 'speedLow' : 'speedHigh') : best;
    S.whyText = w[S.why].replace('{n}', n[best]).replace('{side}', base > 0 ? 'ahead of' : 'behind');
  }

  function goDeep(S) {
    const alarmed = S.alarm != null;
    end(S, alarmed ? 'deep' : 'brokeoff', alarmed ? 'deepAlarm' : 'brokeOff');
  }
  function summary(S) {
    const s = S.shot;
    return {
      seed: S.seed, result: S.outcome, why: S.why, minutes: Math.round(S.t / 60), looks: S.looks.length, scopeSeconds: Math.round(S.scope.total),
      spotted: S.alarm != null, fired: s ? s.count : 0, hits: S.torps.filter(k => k.state === 'hit').length,
      spread: s?.spread, run: s ? Math.round(s.plan.run) : null, solution: s?.level ?? null,
      rangeError: s ? Math.round(s.est.range - s.real.range) : null, courseError: s ? Math.round(diff(s.real.course, s.est.course)) : null,
      speedError: s ? +(s.est.speed - s.real.speed).toFixed(1) : null, battery: Math.round(S.own.battery),
    };
  }
  return { KT, D, norm, diff, clamp, go, dist, bearing, aobOf, brg3, create, step, leftInTurn, scopeUp, scopeDown, mark, angleHint, seeEscort, plotLook, project, quality, intercept, shotPlan, fan, fire, goDeep, risk, summary, gauss, rand };
})();
