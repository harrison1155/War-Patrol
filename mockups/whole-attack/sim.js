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
      seed, rng: seed | 0, t: 0, phase: 'live', // live, then over
      msgs: [], looks: [], escLooks: [], escSol: null, pendingZig: null, hints: [], salvo: 0, escortMarks: [], sonar: [], sol: null, torps: [], shots: [], removed: [], path: [], tubes: N.torpedo.tubes, clearing: false, caught: null, leaving: null, heard: [], closest: null, cleared: 0,
      scope: { up: false, seconds: 0, total: 0 }, alarm: null, outcome: null, sonarOff: false,
      trail: { own: [], tgt: [], esc: [] }, said: {},
    };
    for (let i = 0; i < 5; i++) rand(S);
    S.clock = Math.round(span(S, N.start.clock));
    const b = rand(S) * 360, r = span(S, N.start.range);
    const aob = span(S, N.start.angleOnBow) * (rand(S) < .5 ? -1 : 1);
    S.own = { x: 0, y: 0, course: norm(b), speed: 3, depth: N.boat.scopeDepth, down: 1, battery: span(S, N.start.battery) };
    S.orders = { course: Math.round(b), speed: 3, depth: N.boat.scopeDepth };
    const base = norm(b + 180 - aob), F = N.freighter;
    const zig = span(S, F.zigAngle), every = span(S, F.zigEvery), side = rand(S) < .5 ? -1 : 1;
    S.tgt = {
      ...go(S.own, b, r), base, zig, every, side, speed: span(S, F.speed),
      course: norm(base + zig * side), nextZig: rand(S) * every, zigs: [],
    };
    S.esc = { ...go(S.tgt, base, N.escort.ahead), course: base, speed: N.escort.speed, phase: rand(S) };
    S.sea = Object.keys(N.sea)[Math.floor(rand(S) * 3)]; S.sky = Object.keys(N.sky)[Math.floor(rand(S) * 3)];
    S.boat = Hunter.newBoat(S); S.hunts = []; record(S);
    say(S, 'xo', W.sighted, { brg: brg3(b), sea: S.sea, sky: S.sky });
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
    if (g.hits) g.speed = Math.max(g.sinkAt ? 0 : Math.min(g.speed, N.damage.crippledSpeed), g.speed - 0.08 * dt);
    if (S.alarm != null && S.t - S.alarm > F.fleeAfter) {
      if (g.flee == null) {
        const away = bearing(S.own, g);
        g.flee = norm(away + 25 * Math.sign(diff(away, g.course) || 1));
        g.fledAt = S.t; say(S, 'xo', W.freighterTurns);
      }
    } else if (S.t >= g.nextZig) { g.side *= -1; g.nextZig += g.every; g.zigs.push(S.t);
      const Z = N.zigs; if (S.hints && rand(S) < Z.sonarChance) S.hints.push(S.t + span(S, Z.sonarDelay));
    }
    steer(g, g.flee ?? norm(g.base + g.zig * g.side), F.turnRate, dt);
    move(g, dt);
  }
  function stepEscort(S, dt) {
    const e = S.esc, E = N.escort, H = N.hunt;
    if (e.sinkAt) { e.speed = Math.max(0, e.speed - 0.3 * dt); return move(e, dt); }
    if (e.dodge) { steer(e, e.dodge.to, E.turnRate, dt); if (S.t > e.dodge.until) e.dodge = null; return move(e, dt); }
    if (S.alarm != null && !S.hunt) Hunter.begin(S); // from here he's working out where you are
    if (S.hunt) { const how = Hunter.step(S, dt); if (how) { if (running(S).length) return; (S.hunts ??= []).push(S.hunt); S.hunt.to = S.t; S.hunt = null; S.huntedFor = (S.huntedFor || 0) + S.t - S.alarm; S.alarm = null; S.contact = null; if (!S.tubes || S.tgt.sinkAt) end(S, how); else say(S, 'xo', W.goneHome); } return; }
    if (S.alarm != null && S.leaving == null) { // go to where he thinks you are, then circle outward, listening
      let goal = S.datum; e.speed = E.chaseSpeed;
      if (S.searching == null && dist(e, goal) < H.arrive) { S.searching = S.t; S.searchFrom = bearing(goal, e); }
      if (S.searching != null && (S.t - S.searching > S.searchFor || S.heard.length >= H.runIns)) { S.leaving = S.t; S.searching = null; if (!deaf(S)) say(S, 'sonar', W.givingUp); }
      else if (S.searching != null) {
        const s = S.t - S.searching; goal = go(S.datum, S.searchFrom + s * H.searchTurn, H.searchStart + s * H.searchGrow); e.speed = H.searchSpeed;
      }
      steer(e, bearing(e, goal), E.turnRate, dt);
    } else if (S.tgt.sinkAt) { e.speed = E.speed; steer(e, S.tgt.base, E.turnRate, dt); // nobody left to guard
    } else {
      const p = ((S.t / E.weavePeriod + e.phase) % 1) * 4, w = p < 2 ? p - 1 : 3 - p;
      let st = go(S.tgt, S.tgt.base, E.ahead); st = go(st, S.tgt.base + 90, w * E.weave);
      const far = dist(e, st);
      steer(e, bearing(e, go(st, S.tgt.base, 500)), E.turnRate, dt);
      e.speed = clamp(S.tgt.speed + (far - 400) / 100, S.tgt.speed, E.speed);
    }
    move(e, dt);
  }
  function stepOwn(S, dt) {
    const o = S.own, B = N.boat, want = S.orders.depth + S.boat.sag, was = { ...o };
    const rate = o.depth > B.scopeDepth || (o.depth === B.scopeDepth && want > o.depth) ? B.depthRate : B.scopeDepth / (want > o.depth ? B.diveSeconds : B.surfaceSeconds);
    swell(S, dt); const goal = S.broach ? N.swell.rises : want;
    o.depth += clamp(goal - o.depth, -(S.broach ? 5 : rate) * dt, rate * dt); o.down = clamp(o.depth / B.scopeDepth, 0, 1);
    if (o.depth === want && was.depth !== want && !S.boat.sag) say(S, 'dive', want === 0 ? W.surfaced : want === B.scopeDepth ? W.atScope : W.atDepth, { feet: want });
    if (S.scope.up && !atScope(S) && o.depth > B.scopeDepth) { scopeDown(S); say(S, 'xo', W.scopeUnder); }
    const surfaced = o.down < 0.5;
    let max = surfaced ? B.surfaceMax : B.submergedMax;
    if (!surfaced && o.battery <= 1) max = B.flatBatterySpeed;
    const v = Math.min(S.orders.speed, max);
    o.speed += clamp(v - o.speed, -B.speedChange * dt, B.speedChange * dt);
    if (Math.abs(diff(o.course, S.orders.course)) > 15) S.swinging = true;
    steer(o, S.orders.course, turnRate(o.speed), dt);
    if (S.swinging && Math.abs(diff(o.course, S.orders.course)) < 0.1) { S.swinging = false; say(S, 'helm', W.steadyOn, { course: brg3(o.course) }); }
    move(o, dt);
    const perHour = surfaced ? B.chargePerHour : -(B.batterySteady + 100 * (o.speed / B.batteryFullSpeed) ** 3);
    o.battery = clamp(o.battery + perHour * dt / 3600, 0, 100);
    for (const mark of [20, 10]) if (o.battery < mark && !S.said['b' + mark]) { S.said['b' + mark] = 1; say(S, 'dive', W.batteryLow, { pct: mark }); }
    if (o.battery <= 1 && !S.said.flat) { S.said.flat = 1; say(S, 'dive', W.batteryFlat); }
  }

  // Harry's call: a heavy swell lifts a slow boat.
  const needsSpeed = S => S.sea === N.swell.sea && S.orders.depth === N.boat.scopeDepth && Math.abs(S.own.depth - N.boat.scopeDepth) < 12;
  function swell(S, dt) {
    const W1 = N.swell; if (S.broach) { if (S.t > S.broach) { S.broach = 0; S.calmUntil = S.t + 45; say(S, 'dive', W.swellAgain); } return; }
    if (!needsSpeed(S)) { S.said.swell = 0; return; }
    const short = clamp((W1.asks - S.own.speed) / 2, 0, 1); if (short < .1) return;
    if (!S.said.swell && S.t > 6) { S.said.swell = 1; say(S, 'dive', W.swell); }
    if (S.t < (S.calmUntil || 40) || rand(S) > 1 - Math.exp(-W1.chance * short * dt)) return;
    S.broach = S.t + W1.lasts; S.broaches = (S.broaches || 0) + 1; S.clearing = false; say(S, 'dive', W.broached);
    const r = dist(S.own, S.esc); if (!S.esc.sinkAt && rand(S) < W1.seen * Math.exp(-r / W1.fade)) { if (S.hunt) Hunter.spot(S); raiseAlarm(S, 'broach', S.own, true); }
  }

  // Harry's call: she turns faster with more speed on, in a wider circle.
  function turnRate(kn) {
    const T = N.boat.turnRate, i = T.findIndex(p => p[0] > kn); if (i < 0) return T.at(-1)[1];
    const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (kn - a) / (b - a);
  }
  // Where these orders will take us: points every few seconds, and when she steadies up.
  function predict(S, course, speed, seconds, dt = 5) {
    const o = { ...S.own }, pts = [{ t: 0, x: o.x, y: o.y, course: o.course }]; let steady = Math.abs(diff(o.course, course)) < 0.5 ? 0 : null;
    for (let t = dt; t <= seconds + 1e-6; t += dt) {
      o.speed += clamp(speed - o.speed, -N.boat.speedChange * dt, N.boat.speedChange * dt);
      const left = Math.abs(diff(o.course, course)), r = turnRate(o.speed);
      if (steady == null && left <= r * dt) steady = t - dt + left / (r || 1);
      steer(o, course, r, dt); move(o, dt); pts.push({ t, x: o.x, y: o.y, course: o.course });
    }
    return { pts, steady };
  }
  const atScope = S => Math.abs(S.own.depth - N.boat.scopeDepth) <= N.boat.scopeSlack;
  const isDeep = S => S.own.depth > N.boat.scopeDepth + N.boat.scopeSlack;
  const deaf = S => S.own.down >= 0.5 && S.own.speed > N.sonar.maxOwnSpeed + 0.25;
  // The screws are loud as soon as the speed is rung up, and until she has slowed.
  const noise = S => Math.max(S.own.speed, Math.min(S.orders.speed, S.own.down < 0.5 ? N.boat.surfaceMax : N.boat.submergedMax));

  // Chance each second that somebody sees the boat or its scope.
  function risk(S) {
    const P = N.spotted, re = dist(S.own, S.esc), rf = dist(S.own, S.tgt);
    let r = 0;
    const blind = S.esc.sinkAt ? 0 : 1; // a sinking escort isn't looking for you
    if (S.own.down < 1) r += P.surfaceBase * (blind * Math.exp((P.surfaceAt - re) / P.surfaceFade) + P.freighterShare * Math.exp((P.surfaceAt - rf) / P.surfaceFade));
    else if (S.scope.up) {
      r = P.base * (blind * Math.exp(-re / P.fade) + P.freighterShare * Math.exp(-rf / P.fade));
      r *= P.feather.find(f => S.own.speed <= f[0] + 0.25)[1];
      r *= climb(S.scope.seconds) * N.sea[S.sea].hide * N.sky[S.sky].hide;
      if (S.alarm != null) r *= P.alertFactor;
    }
    return r;
  }
  // Harry's call: a steady climb that gets steeper after 30 seconds.
  function climb(t) {
    const C = N.spotted.climb, i = C.findIndex(p => p[0] > t);
    if (i < 0) return C.at(-1)[1];
    const [t0, v0] = C[i - 1], [t1, v1] = C[i];
    return v0 + (v1 - v0) * (t - t0) / (t1 - t0);
  }
  // Chance each second that somebody sees a wake. Every extra torpedo adds to it.
  function wakeRisk(S) {
    const P = N.spotted; let r = 0;
    for (const k of S.torps) if (k.state === 'running') r += P.wake * ((S.esc.sinkAt ? 0 : 1) * Math.exp(-dist(k, S.esc) / P.wakeFade) + P.wakeFreighterShare * Math.exp(-dist(k, S.tgt) / P.wakeFade));
    return r;
  }
  // Somebody knows you're here. `where` is the spot he'll head for.
  function raiseAlarm(S, how, where, contact) {
    const first = S.alarm == null;
    if (first) { S.closest = Infinity; S.alarm = S.t; S.clearing = false; S.alarms = (S.alarms || 0) + 1; S.alarmHow = how; S.alarmInfo = { knots: S.own.speed, seconds: S.scope.seconds, range: dist(S.own, S.esc) }; say(S, 'xo', { surface: W.spottedSurface, scope: W.spottedScope, wake: W.spottedWake, hit: W.spottedHit, broach: W.broachSeen, noise: "He's turning toward us, Captain. I think he heard us." }[how]); } else if (how === 'sonar') { S.heard.push({ t: S.t, knots: noise(S), range: dist(S.own, S.esc) }); say(S, 'sonar', deaf(S) ? W.heardDeaf : W.heardUs); }
    else if (how === 'scope' && S.t - (S.contact ?? -99) > 15) say(S, 'xo', W.spottedAgain);
    S.datum = { x: where.x, y: where.y }; S.searching = null; S.leaving = null; S.searchFor = span(S, N.hunt.searchFor); S.clearing = false;
    if (contact) S.contact = S.t;
  }
  function detect(S, dt) {
    if (S.hunt) return; // the hunter has his own eyes and ears
    const H = N.hunt, chance = r => rand(S) < 1 - Math.exp(-r * dt);
    if (chance(risk(S))) raiseAlarm(S, S.own.down < 1 ? 'surface' : 'scope', S.own, true);
    if (S.alarm == null) { const w = wakeRisk(S); if (w && chance(w)) raiseAlarm(S, 'wake', S.shots.at(-1).own, false); return; }
    if (S.esc.sinkAt || S.caught != null || S.hunt) return;
    const r = dist(S.own, S.esc), G = N.guns; S.closest = Math.min(S.closest, r);
    if (S.scope.up && r < G.range && S.contact != null && S.t - S.contact < G.contactFor && S.t - S.salvo > G.every) {
      if (!S.said.guns) { S.said.guns = 1; say(S, 'xo', W.guns); }
      S.salvo = S.t; S.newSalvo = true; S.splash = { t: S.t, off: gauss(S) * 1.6, near: rand(S) };
      if (rand(S) < G.hitChance * Math.exp(-r / G.fade)) { S.blind = S.t; scopeDown(S); say(S, 'xo', W.scopeGone); }
    }
    if (S.searching == null && S.leaving == null && inContact(S) && r > H.blindInside && r < H.hear + H.hearPerKnot * (noise(S) - 2) && noise(S) > H.loudAbove) { S.datum = { x: S.own.x, y: S.own.y }; S.contact = S.t; S.followed = true; }
    if (S.searching != null && r < H.hear + H.hearPerKnot * Math.max(0, noise(S) - 2) && chance(H.hearChance)) raiseAlarm(S, 'sonar', S.own, true);
    if (S.leaving == null && r < H.dropRange && S.t - S.alarm > H.graceSeconds && S.contact != null && S.t - S.contact < H.contactFor) { say(S, 'sonar', W.caught); S.caught = S.t; S.clearing = false; scopeDown(S); }
  }

  const hits = S => S.torps.filter(k => k.state === 'hit' && k.struck === 'target').length;
  // Torpedoes that could still hit something.
  const running = S => S.torps.filter(k => k.state === 'tube' || (k.state === 'running' && !(k.cross != null && S.t - k.crossT > 8) && S.t < k.due + 45));
  function end(S, how) {
    if (S.phase === 'over') return;
    S.phase = 'over'; S.ended = how; S.scope.up = false; record(S);
    for (const s of S.shots) explain(S, s);
    if (!S.shots.length) { S.outcome = how; S.why = { brokeoff: 'brokeOff', clear: S.alarms ? 'deepAlarm' : 'brokeOff', caught: 'forced', lost: 'forced', escaped: 'passed' }[how]; S.whyText = W.why[S.why]; return; }
    S.outcome = S.tgt.sinkAt ? 'sunk' : hits(S) ? 'damaged' : 'miss';
    S.shot = hits(S) ? S.shots.find(s => s.hits && s.who === 'target') || S.shots[0] : S.shots.findLast(s => s.who === 'target') || S.shots.at(-1); S.why = S.shot.why; S.whyText = S.shot.whyText;
  }
  // Slip away on the captain's own course, speed and depth. Any contact cancels it.
  const inContact = S => S.alarm != null && !S.esc.sinkAt && S.contact != null && S.t - S.contact < N.hunt.contactFor;
  function clearArea(S) {
    if (S.clearing) { S.clearing = false; return true; }
    if (S.phase === 'over' || S.caught != null || running(S).length) return false;
    if (inContact(S)) { say(S, 'sonar', W.notYet); return false; }
    S.clearing = true; scopeDown(S); say(S, 'xo', W.clearing, { course: brg3(S.orders.course), knots: S.orders.speed }); return true;
  }
  function isClear(S) {
    const C = N.clear, e = S.esc, r = dist(S.own, e); if (e.sinkAt) return true;
    const opening = Math.cos(diff(bearing(S.own, e), e.course) * D) > 0;
    if (S.alarm == null) return r > C.farRange || (r > C.leftRange && opening);
    if (S.contact != null && S.t - S.contact < C.quietFor) return false;
    return r > C.range || (S.leaving != null && r > C.leftRange);
  }
  function confirm(S, how) { if (S.tgt.sinkAt && !S.confirmed) { S.confirmed = how; S.confirmedAt = S.t; say(S, how === 'seen' ? 'xo' : 'sonar', how === 'seen' ? W.sinkSeen : W.sinkHeard); } }

  // Move the whole world forward by dt seconds (keep dt at 1 or less).
  function step(S, dt) {
    if (S.phase === 'over') return;
    const before = S.t, passed = n => Math.floor(before / n) !== Math.floor(S.t / n);
    S.t += dt;
    stepTarget(S, dt); stepEscort(S, dt); if (S.phase === 'over') return; stepOwn(S, dt);
    { const how = Hunter.live(S, dt); if (how === 'noise') raiseAlarm(S, 'noise', S.own, false); else if (how) return end(S, how); }
    if (S.scope.up) {
      const was = S.scope.seconds; S.scope.seconds += dt; S.scope.total += dt;
      if (was < N.scope.safeSeconds && S.scope.seconds >= N.scope.safeSeconds) say(S, 'xo', W.longLook);
    }
    if (S.clearing) S.cleared += dt;
    const live = running(S).length;
    if (live) { S.path.push([S.t, S.tgt.x, S.tgt.y, S.tgt.course, S.esc.x, S.esc.y, S.esc.course]); stepTorpedoes(S, dt); dodge(S, dt); }
    detect(S, dt); if (S.phase === 'over') return;
    if (passed(15)) record(S);
    // Sonar sometimes notices a zig, and sometimes imagines one.
    if (S.own.speed <= N.sonar.maxOwnSpeed && !g0(S)) {
      if (passed(60) && rand(S) < N.zigs.falsePerMinute) S.hints.push(S.t);
      if (S.hints.length && S.t >= S.hints[0]) { S.hints.shift(); if (S.sol && S.pendingZig == null) { S.hinted = S.t; say(S, 'sonar', W.zigSonar); } }
    }
    if (S.hunt && !S.esc.sinkAt) { /* the hunter makes his own reports */ } else if (S.alarm != null && !S.esc.sinkAt) { // hunted: a fresh bearing on him every few seconds
      if (passed(S.clearing ? N.sonar.every : N.sonar.huntedEvery)) { listen(S, false); if (!deaf(S)) screws(S); else if (passed(N.sonar.every)) say(S, 'sonar', W.sonarDeaf); }
    } else if (passed(N.sonar.every)) listen(S, passed(N.sonar.speakEvery));
    // Is it over?
    const g = S.tgt, still = !running(S).length;
    if (live && still) { S.quiet = S.t; if (!g.sinkAt) say(S, 'tubes', S.tubes ? W.tubesLeft : W.empty, { n: S.tubes }); }
    if (g.sinkAt && !S.confirmed && S.t - g.sinkAt > N.damage.breakUpAfter && S.own.speed <= N.sonar.maxOwnSpeed) confirm(S, 'heard');
    if (still) {
      if (S.caught != null) { if (S.t - Math.max(S.caught, S.quiet ?? 0) > 4) end(S, 'caught'); return; }
      if (S.clearing && isClear(S)) { say(S, 'sonar', W.allClear); return end(S, S.alarms || S.shots.length ? 'clear' : 'brokeoff'); }
      if (!S.said.done && ((S.confirmed && S.t - S.confirmedAt > 8) || (S.shots.length && !S.tubes && !g.sinkAt && S.t - S.quiet > 8))) { S.said.done = 1; say(S, 'xo', W.nothingLeft); }
    }
    if (passed(60) && still && !g.hits && (S.alarm == null || S.leaving != null || S.esc.sinkAt || S.t > N.escape.maxMinutes * 60)) {
      const X = N.escape, r = dist(S.own, g), a = Math.abs(aobOf(g, S.own));
      if (S.t > X.maxMinutes * 60 || r > X.lostRange) { say(S, 'xo', W.gone); return end(S, S.alarm != null && !S.esc.sinkAt ? 'clear' : 'escaped'); }
      if (a > X.passedAngle && r > X.passedRange) { say(S, 'xo', W.passed); return end(S, S.alarm != null && !S.esc.sinkAt ? 'clear' : 'escaped'); }
    }
  }
  const g0 = S => S.tgt.hits > 0 || !!S.alarms; // no zig hints once he's hit or running
  function screws(S) {
    if (S.esc.sinkAt) return;
    if (S.own.speed > N.sonar.maxOwnSpeed + 0.25) return;
    const r = dist(S.own, S.esc); say(S, 'sonar', r > 2500 ? W.screwsFaint : r > 1000 ? W.screwsLoud : W.screwsClose, { brg: brg3(S.sonar.at(-1).esc) });
  }

  // How far a sonar line sits from your track, in degrees: + is to the right.
  function sonarFit(S, s) { return !S.sol || S.pendingZig != null || s.t < S.sol.t ? null : diff(bearing(s, project(S.sol, s.t)), s.tgt); }
  // How much of that could just be sonar's own error.
  const sonarSlack = (S, s) => 1.6 * (s.sight ? 1 : N.sonar.error + N.sonar.errorPer1000 * dist(s, project(S.sol, s.t)) / 1000);
  function listen(S, speak = true) {
    const L = N.sonar, up = S.own.down < 0.5;
    if (!up && (Hunter.deaf(S) || Hunter.sternDeaf(S) && Math.abs(diff(S.own.course, bearing(S.own, S.tgt))) > 180 - HUNTER.sternDeaf)) { S.sonarOff = false; if (speak) say(S, 'sonar', W.sonarDeaf); return; }
    const E = S.sonarErr ??= { t: gauss(S), e: gauss(S) }, k = L.steady; // the operator holds his contact, so his error drifts
    for (const w of ['t', 'e']) E[w] = k * E[w] + Math.sqrt(1 - k * k) * gauss(S);
    const hear = (o, w) => norm(bearing(S.own, o) + E[w] * (up ? 1 : L.error + L.errorPer1000 * dist(S.own, o) / 1000));
    const b = hear(S.tgt, 't'), e = hear(S.esc, 'e');
    S.sonar.push({ t: S.t, x: S.own.x, y: S.own.y, tgt: b, esc: e, sight: up });
    const r0 = dist(S.own, S.tgt), r1 = dist(go(S.own, S.own.course, S.own.speed * KT * 10), go(S.tgt, S.tgt.course, S.tgt.speed * KT * 10));
    let opening = r1 > r0; if (rand(S) > L.openingRight) opening = !opening;
    if (speak && up) {
      say(S, 'xo', W.lookoutTarget, { brg: brg3(b), way: opening ? W.opening : W.closing });
      say(S, 'xo', W.lookoutEscort, { brg: brg3(e) });
    } else if (speak) {
      if (S.t > 0) say(S, 'sonar', opening ? W.sonarOpen : W.sonarClose, { brg: brg3(b) });
      say(S, 'sonar', W.sonarEscort, { brg: brg3(e) });
    }
    if (S.sol) { // sonar never moves the track; it only speaks up when it disagrees
      const p = project(S.sol, S.t), off = Math.abs(diff(bearing(S.own, p), b)), was = S.sonarOff;
      S.sonarOff = off > 2.5 * (L.error + L.errorPer1000 * dist(S.own, p) / 1000);
      if (S.sonarOff && !was) say(S, 'plot', W.sonarMismatch);
    }
  }

  // ---- periscope ----
  function scopeUp(S) {
    if (!atScope(S) || S.scope.up || S.blind || S.caught != null || S.clearing) return false;
    S.scope = { up: true, seconds: 0, total: S.scope.total, n: (S.scope.n || 0) + 1 };
    if (S.own.speed > 3.5) say(S, 'dive', W.feather);
    return true;
  }
  function scopeDown(S) { S.scope.up = false; S.scope.seconds = 0; }
  const truth = (S, o) => ({ range: dist(S.own, o), aob: aobOf(o, S.own), x: o.x, y: o.y });
  // "Mark!" freezes the bearing on the crosshair and where we were.
  const mark = (S, brg) => ({
    t: S.t, x: S.own.x, y: S.own.y, brg: norm(brg + gauss(S) * N.scope.bearingError),
    truths: { target: truth(S, S.tgt), escort: truth(S, S.esc) }, // for the after-action screen only
  });
  function markByEar(S, who) {
    if (S.own.down < .5 || Hunter.deaf(S)) return null; const o = who === 'escort' ? S.esc : S.tgt, L = N.sonar; if (o.sinkAt || Hunter.sternDeaf(S) && Math.abs(diff(S.own.course, bearing(S.own, o))) > 180 - HUNTER.sternDeaf) return null;
    const k = who === 'escort' && S.hunt?.marks.findLast(x => !x.lost && S.t - x.t < 9); return { t: S.t, x: S.own.x, y: S.own.y, brg: norm(bearing(S.own, o) + gauss(S) * (L.error + L.errorPer1000 * dist(S.own, o) / 1000)), about: k ? k.about : null, truths: { target: truth(S, S.tgt), escort: truth(S, S.esc) } };
  }
  function angleHint(S) {
    const a = clamp(aobOf(S.tgt, S.own) + gauss(S) * N.plotTeam.angleHintError, -179, 179), m = Math.abs(a);
    const k = m < 10 ? 'bowOn' : m < 38 ? 'narrow' : m < 72 ? 'broad' : m < 108 ? 'beam' : m < 160 ? 'past' : 'stern';
    say(S, 'xo', W.angle[k], { side: a > 0 ? 'starboard' : 'port' });
    const later = bearing(go(S.own, S.own.course, S.own.speed * KT * 60), go(S.tgt, S.tgt.course, S.tgt.speed * KT * 60));
    const drift = diff(bearing(S.own, S.tgt), later);
    if (S.sol && !g0(S) && S.pendingZig == null && Math.abs(diff(S.sol.course, S.tgt.course) + gauss(S) * N.zigs.xoError) > N.zigs.xoNotices) { S.hinted = S.t; say(S, 'xo', W.zigXo); }
    if (S.looks.length) say(S, 'xo', Math.abs(drift) < 0.35 ? W.steady : W.drawing, { dir: drift > 0 ? 'right' : 'left' });
  }
  function seeEscort(S) {
    const b = bearing(S.own, S.esc), r = dist(S.own, S.esc) * Math.exp(gauss(S) * 0.12), p = go(S.own, b, r);
    S.escortMarks.push({ t: S.t, ...p });
    say(S, 'xo', W.escortSeen, { brg: brg3(b), range: (Math.round(r / 100) * 100).toLocaleString('en-US') });
  }

  const project = (sol, t) => go(sol, sol.course, sol.speed * KT * (t - sol.t));

  // A finished look: the captain's bearing, range and angle on the bow go on the
  // plot, for the target or the escort. `zig` starts a new leg with this call.
  function plotLook(S, m, range, aob, { who = 'target', zig = false } = {}) {
    const obs = { ...go(m, m.brg, range), t: m.t, brg: m.brg, range, aob, course: norm(m.brg + 180 - aob), own: { x: m.x, y: m.y }, truth: m.truths[who] };
    if (who === 'escort') {
      S.escLooks.push(obs); S.escSol = track(S.escLooks.filter(l => m.t - l.t < 75), 'escort'); // he turns too often for old calls to count
      { const k = S.hunt?.marks.findLast(x => !x.lost && m.t - x.t < 30); if (k) S.escSol.speed = k.turns; } // sonar counts his turns
      say(S, 'plot', S.escLooks.length < 2 ? W.escortPlotted : W.escortFit, { speed: Math.round(S.escSol.speed) });
      return obs;
    }
    if (S.looks.length && (zig || S.pendingZig != null)) obs.zig = true;
    obs.declared = S.pendingZig; S.pendingZig = null;
    S.looks.push(obs); rework(S);
    const fit = S.sol.fit;
    say(S, 'plot', fit === 'first' ? W.firstLook : W[fit], { time: stamp(S, S.sol.turn ?? S.t) });
    if (fit === 'zig') rhythm(S);
    if (fit !== 'first') say(S, 'plot', W.speed, { speed: (Math.round(S.sol.speed * 2) / 2).toFixed(1) });
    return obs;
  }
  function rework(S) { S.sol = track(S.looks); S.sonarOff = false; }
  function rhythm(S) { const z = calledZigs(S); if (z.length > 1) say(S, 'plot', W.rhythm, { n: Math.round((z.at(-1) - z.at(-2)) / 60) }); }
  const calledZigs = S => S.looks.filter(l => l.zig).map(l => l.turn);
  // Only the captain calls a zig. With no look yet, the plot waits for one.
  function callZig(S) { if (!S.sol || S.pendingZig != null) return; S.pendingZig = S.t; S.sonarOff = false; say(S, 'plot', W.zigCalled, { time: stamp(S, S.t) }); }
  function setZig(S, i, on) {
    const l = S.looks[i]; if (!l || i === 0) return;
    l.zig = on; rework(S); say(S, 'plot', on ? W.zig : W.zigUndone, { time: stamp(S, l.turn ?? l.t) }); if (on) rhythm(S);
  }
  // Rub out a call and rework the track as if it had never been made.
  function removeLook(S, i, who = 'target') {
    const list = who === 'escort' ? S.escLooks : S.looks, [l] = list.splice(i, 1); if (!l) return;
    if (who === 'escort') S.escSol = track(list, 'escort');
    else { S.removed.push(l); if (l.zig && list[i]) list[i].zig = i > 0; else if (l.zig && i > 0) S.pendingZig = l.turn; if (list[0]) list[0].zig = false; rework(S); }
    say(S, 'plot', W.removed, { time: stamp(S, l.t) });
  }
  const stamp = (S, t) => { const m = S.clock + Math.floor(t / 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + String(m % 60).padStart(2, '0'); };

  // The track comes from the captain's calls and nothing else.
  function track(looks, who = 'target') {
    const T = N.plotTeam, line = []; let sol = null, legCalls = 1;
    looks.forEach((l, i) => {
      let fit = 'first', course = l.course, r = l.range, turn = sol?.turn;
      if (sol) {
        if (l.zig) { legCalls = 1; fit = 'zig'; turn = l.turn = turnTime(sol, l); line.push({ ...project(sol, turn), t: turn, zig: true }); }
        const p = l.zig ? go(project(sol, turn), course, sol.speed * KT * (l.t - turn)) : project(sol, l.t);
        const dc = diff(sol.course, l.course), pr = dist(l.own, p), db = Math.abs(diff(bearing(l.own, p), l.brg)), rr = Math.abs(Math.log(l.range / pr));
        if (!l.zig) {
          fit = Math.abs(dc) > T.zigCall ? 'maybeZig' : db < 3 && rr < 0.18 && Math.abs(dc) < 12 ? 'agrees' : db < 7 && rr < 0.35 ? 'near' : 'disagrees';
          course = norm(sol.course + dc * Math.max(T.courseBlend, 1 / ++legCalls)); // average over this leg
        }
        if (rr < 0.6) r = pr * Math.exp(Math.log(l.range / pr) * (i > 1 ? T.rangeBlend : 0.7));
      }
      sol = { ...go(l.own, l.brg, r), t: l.t, course, speed: teamSpeed(looks.slice(0, i + 1), who), fit, turn };
      line.push({ x: sol.x, y: sol.y, t: l.t });
    });
    if (sol) sol.line = line;
    return sol;
  }
  // When did he turn? Where the old leg and the new one meet best.
  function turnTime(sol, l) {
    const v = sol.speed * KT, T = l.t - sol.t, u = c => [Math.sin(c * D) * v, Math.cos(c * D) * v], [ax, ay] = u(sol.course), [bx, by] = u(l.course);
    const dx = l.x - sol.x - bx * T, dy = l.y - sol.y - by * T, wx = ax - bx, wy = ay - by, w = wx * wx + wy * wy;
    const s = w > 1e-6 ? (dx * wx + dy * wy) / w : T / 2;
    return sol.t + clamp(s, T * 0.05, T * 0.95);
  }
  // Speed from repeated looks: how far he moved between them, trusting movement
  // across the line of sight (good bearings) more than along it (rough ranges).
  function teamSpeed(looks, who) {
    const T = N.plotTeam, g = who === 'escort' ? T.escortSpeed : T.guessSpeed, sp = who === 'escort' ? T.escortSpread : T.guessSpread;
    let a = g / sp ** 2, b = 1 / sp ** 2;
    for (let i = 1; i < looks.length; i++) {
      const p = looks[i - 1], q = looks[i], dt = q.t - p.t; if (dt < 40) continue;
      const dx = q.x - p.x, dy = q.y - p.y, R = (p.range + q.range) / 2, los = bearing(q.own, q) * D;
      const c = (p.course + diff(p.course, q.course) / 2) * D;
      for (const [ux, uy, sd] of [[Math.sin(los), Math.cos(los), T.rangeTrust * R * 1.4], [Math.cos(los), -Math.sin(los), 0.02 * R + 0.08 * 300 * dt / 60]]) {
        const h = (Math.sin(c) * ux + Math.cos(c) * uy) * KT * dt, d = dx * ux + dy * uy;
        a += h * d / sd ** 2; b += h * h / sd ** 2;
      }
    }
    return clamp(a / b, 2, who === 'escort' ? 20 : 16);
  }
  function quality(S) {
    const Q = W.quality, n = S.looks.length;
    if (!S.sol) return { level: 0, text: Q.none };
    const age = S.t - S.sol.t;
    if (S.pendingZig != null) return { level: 1, text: Q.pending };
    if (n === 1) return { level: 1, text: Q.one };
    if (S.sonarOff) return { level: 1, text: Q.sonarOff };
    if (age > 2.2 * N.turnSeconds) return { level: 1, text: Q.stale };
    if (S.sol.fit === 'zig') return { level: 2, text: Q.zigged };
    if (S.sol.fit === 'maybeZig') return { level: 1, text: Q.maybeZig };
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
  // What we'd shoot on. For the escort that's a fresh call, or else a sighting
  // and the guess that he's coming straight at us.
  function aimOn(S, who = 'target') {
    if (who === 'target') return S.sol;
    const E = N.snapshot, l = S.escLooks.at(-1), m = S.escortMarks.at(-1), fresh = o => o && S.t - o.t < E.soundAsOf;
    if (fresh(l) && !(fresh(m) && m.t > l.t + 20)) return S.escSol;
    return fresh(m) ? { x: m.x, y: m.y, t: m.t, course: bearing(m, S.own), speed: E.speed, fit: 'sighting' } : null;
  }
  const shape = who => N[who === 'escort' ? 'escort' : 'freighter'];
  function shotPlan(S, who = 'target') {
    const sol = aimOn(S, who);
    if (!sol) return { ok: false, reason: who === 'escort' ? 'Nothing fresh on the escort. Get the scope on him first.' : 'No solution yet. Take a look first.' };
    const T = N.torpedo, p = project(sol, S.t), k = intercept(S.own, p, sol.course, sol.speed);
    k.gyro = diff(S.own.course, k.course);
    k.track = Math.abs(diff(sol.course, norm(k.course + 180)));
    k.ok = true;
    if (!S.tubes) Object.assign(k, { ok: false, reason: 'The bow tubes are empty.' });
    else if (!atScope(S)) Object.assign(k, { ok: false, reason: S.own.down < 1 ? 'Get down to periscope depth first.' : 'Come up to periscope depth first.' });
    else if (k.run > T.maxRun) Object.assign(k, { ok: false, reason: `Too far. The run is ${Math.round(k.run / 100) * 100} yards and the torpedo's limit is ${T.maxRun}.` });
    else if (k.run < T.minRun) Object.assign(k, { ok: false, reason: `Too close. The torpedo needs ${T.minRun} yards to be safe and ready.` });
    else if (Math.abs(k.gyro) > T.maxGyro) Object.assign(k, { ok: false, reason: `Bow is ${Math.round(Math.abs(k.gyro))}° off. Come to within ${T.maxGyro}° of ${brg3(k.course)}.` });
    return k;
  }
  // Aim points strung along his track, middle first or evenly spaced.
  function fan(count, spread, who) {
    const w = N.torpedo.spreads[spread] * shape(who).length;
    return Array.from({ length: count }, (_, i) => count === 1 ? 0 : (i / (count - 1) - 0.5) * w);
  }
  // How wrong the solution can be with this spread still catching him.
  // Where each torpedo is aimed: strung along his track, or for an escort coming
  // at us, side by side across his bow.
  const aside = (who, sol, own, p) => who === 'escort' ? bearing(own, p) + 90 : sol.course;
  function coverage(S, count, spread, who = 'target') {
    const sol = aimOn(S, who), p = project(sol, S.t), L = shape(who).length, w = count > 1 ? N.torpedo.spreads[spread] * L : 0;
    const est = { ...p, course: sol.course, speed: sol.speed };
    const aims = fan(count, spread, who).map(off => intercept(S.own, go(p, aside(who, sol, S.own, p), off), est.course, est.speed).course);
    const caught = real => aims.some(a => wouldHit(S.own, a, real, who));
    const upTo = (make, step, max) => { let e = 0; while (e < max && caught(make(e + step)) && caught(make(-e - step))) e += step; return e; };
    return {
      width: w, gap: count > 1 && w / (count - 1) > L * 1.02,
      speed: upTo(e => ({ ...est, speed: est.speed + e }), 0.1, 8), angle: upTo(e => ({ ...est, course: est.course + e }), 0.5, 45),
    };
  }
  // Does a straight torpedo pass through a steadily moving hull?
  function wouldHit(from, course, ship, who) {
    const V = N.torpedo.speed * KT, q = local(ship, from), a = (course - ship.course) * D;
    const legs = [[q.along, V * Math.cos(a) - ship.speed * KT, shape(who).length / 2], [q.across, V * Math.sin(a), shape(who).beam / 2]];
    let t0 = 0, t1 = N.torpedo.maxRun / V;
    for (const [x, v, half] of legs) {
      if (Math.abs(v) < 1e-9) { if (Math.abs(x) > half) return false; continue; }
      const u = (-half - x) / v, z = (half - x) / v; t0 = Math.max(t0, Math.min(u, z)); t1 = Math.min(t1, Math.max(u, z));
    }
    return t0 <= t1;
  }
  // Where a straight torpedo crosses a ship's centreline: yards ahead of amidships.
  function crossing(from, course, shipAt) {
    const V = N.torpedo.speed * KT; let side = null, k = from;
    for (let t = 0; t < 240; t += 0.25) {
      const q = local(shipAt(t), k); side ??= Math.sign(q.across);
      if (Math.sign(q.across) !== side) return q.along;
      k = go(k, course, V * 0.25);
    }
    return 9999;
  }
  function fire(S, count, spread, who = 'target') {
    const plan = shotPlan(S, who), sol = aimOn(S, who); if (!plan.ok || S.caught != null) return false;
    count = Math.min(count, S.tubes);
    const g = who === 'escort' ? S.esc : S.tgt, est = project(sol, S.t);
    S.shots.push({
      who, sol: { ...sol }, t: S.t, count, spread, plan, level: quality(S).level,
      est: { ...est, course: sol.course, speed: sol.speed, range: dist(S.own, est), aob: aobOf({ ...est, course: sol.course }, S.own) },
      real: { x: g.x, y: g.y, course: g.course, speed: g.speed, range: dist(S.own, g), aob: aobOf(g, S.own) },
      own: { x: S.own.x, y: S.own.y, course: S.own.course },
    });
    const first = N.torpedo.tubes - S.tubes;
    fan(count, spread, who).forEach((off, i) => S.torps.push({ who, n: first + i + 1, shot: S.shots.length - 1, off, at: S.t + i * N.torpedo.interval, due: S.t + i * N.torpedo.interval + plan.time, state: 'tube' }));
    S.tubes -= count;
    return true;
  }
  function stepTorpedoes(S, dt) {
    const T = N.torpedo, V = T.speed * KT;
    for (const k of S.torps) {
      const g = k.who === 'escort' ? S.esc : S.tgt, sol = k.who === 'target' && S.sol || S.shots[k.shot].sol;
      if (k.state === 'tube' && S.t >= k.at) {
        let p = project(sol, S.t); p = go(p, aside(k.who, sol, S.own, p), k.off);
        const a = intercept(S.own, p, sol.course, sol.speed), gyro = Math.abs(diff(S.own.course, a.course));
        Object.assign(k, { state: 'running', x: S.own.x, y: S.own.y, x0: S.own.x, y0: S.own.y, run: 0, due: S.t + a.time, course: norm(a.course + gauss(S) * (T.courseError + T.gyroError * gyro)) });
        say(S, 'tubes', W.fired, { n: k.n });
      } else if (k.state === 'running') {
        const n = Math.ceil(dt / 0.1);
        for (let i = 0; i < n && k.state === 'running'; i++) {
          const p = go(k, k.course, V * dt / n); k.x = p.x; k.y = p.y; k.run += V * dt / n;
          const q = local(g, k);
          if (k.side0 == null) k.side0 = Math.sign(q.across);
          if (k.cross == null && Math.sign(q.across) !== k.side0) { k.cross = q.along; k.crossT = S.t; k.crossAt = { x: g.x, y: g.y }; }
          const struck = k.run < T.minRun * 0.6 ? null : inside(S.tgt, 'target', k) ? 'target' : !S.esc.sinkAt && inside(S.esc, 'escort', k) ? 'escort' : null;
          if (struck) strike(S, k, struck); else if (k.run > T.maxRun) k.state = 'spent';
        }
        if (k.state === 'running' && !k.passed && S.t > k.due + 6) { k.passed = true; say(S, 'xo', W.timePassed, { n: k.n }); }
      }
    }
  }
  const inside = (g, who, k) => { const q = local(g, k), h = shape(who); return Math.abs(q.along) < h.length / 2 && Math.abs(q.across) < h.beam / 2; };
  // The escort is small and quick. If he sees a wake coming, he turns away from it.
  function dodge(S, dt) {
    const e = S.esc, E = N.escort; if (e.sinkAt || e.dodge) return;
    for (const k of S.torps) if (k.state === 'running' && k.who === 'escort' && dist(k, e) < E.dodgeInside && rand(S) < 1 - Math.exp(-E.dodgeChance * dt)) {
      e.dodge = { to: norm(e.course + E.dodgeTurn * (rand(S) < .5 ? -1 : 1)), until: S.t + 25 }; S.shots[k.shot].dodged = true; say(S, 'xo', W.dodging); return;
    }
  }
  function strike(S, k, struck) {
    k.struck = struck; k.hitT = S.t; S.newHit = true;
    if (struck === 'escort') { k.state = 'hit'; k.spot = local(S.esc, k).along; S.esc.hits = (S.esc.hits || 0) + 1; S.esc.sinkAt = S.t; S.contact = null; say(S, S.scope.up ? 'xo' : 'sonar', W.escortSunk); return; }
    const g = S.tgt; k.state = 'hit'; k.spot = local(g, k).along; g.hits = (g.hits || 0) + 1; say(S, S.scope.up ? 'xo' : 'sonar', W.explosion);
    if (g.hits === 1) say(S, S.scope.up ? 'xo' : 'sonar', S.scope.up ? W.crippledSeen : W.crippledHeard);
    if (g.hits >= N.damage.hitsToSink) g.sinkAt ??= S.t;
    if (S.alarm == null) { const o = S.shots[k.shot].own, E = N.hunt.firingPointError; raiseAlarm(S, 'hit', { x: o.x + gauss(S) * E, y: o.y + gauss(S) * E }, false); }
  }
  // A point seen from the ship: yards ahead of amidships, yards to starboard.
  function local(g, p) {
    const dx = p.x - g.x, dy = p.y - g.y, s = Math.sin(g.course * D), c = Math.cos(g.course * D);
    return { along: dx * s + dy * c, across: dx * c - dy * s };
  }

  // Why did a salvo hit or miss? Re-run one perfect torpedo down the middle,
  // putting right one mistake at a time, and see which correction helps most.
  function explain(S, s) {
    const { est, real, own } = s, w = W.why, abs = Math.abs, half = shape(s.who).length / 2, mine = S.torps.filter(k => S.shots[k.shot] === s);
    s.hits = mine.filter(k => k.state === 'hit' && k.struck === s.who).length;
    const path = S.path.filter(p => p[0] >= s.t), straight = t => ({ ...go(real, real.course, real.speed * KT * t), course: real.course });
    let i = 0;
    const really = t => { while (i > 0 && path[i][0] > s.t + t) i--; while (i < path.length - 1 && path[i][0] < s.t + t) i++; const p = path[i], j = s.who === 'escort' ? 4 : 1; return p ? { x: p[j], y: p[j + 1], course: p[j + 2] } : straight(t); };
    const miss = (e, ship) => { i = 0; return crossing(own, intercept(own, e, e.course, e.speed).course, ship); };
    const base = miss(est, really); s.centre = base;
    if (s.hits) { s.why = s.who === 'escort' ? 'escortHit' : abs(base) < half ? 'hit' : 'hitLucky'; s.whyText = w[s.why]; return; }
    const fixes = {
      range: miss({ ...est, ...go(own, bearing(own, est), real.range) }, really),
      course: miss({ ...est, course: real.course }, really), speed: miss({ ...est, speed: real.speed }, really), zig: miss(est, straight),
    };
    const until = s.t + s.plan.time + 45, during = t => t > s.t - 15 && t < until;
    // He may already have been turning when you fired.
    const swung = path.some(p => p[0] < until && abs(diff(real.course, p[3])) > 8);
    const turned = s.who === 'escort' ? null : during(S.tgt.fledAt) ? 'fled' : S.tgt.zigs.some(during) ? 'zig' : swung ? (S.tgt.fledAt < until ? 'fled' : 'zig') : null;
    if (!turned) delete fixes.zig;
    let best = Object.keys(fixes).sort((a, b) => abs(fixes[a]) - abs(fixes[b]))[0];
    if (abs(base) < half + 25 || abs(fixes[best]) > abs(base) * 0.9) best = 'gap';
    if (best === 'speed' && abs(est.speed - real.speed) < 0.5 || best === 'course' && abs(diff(est.course, real.course)) < 3 || best === 'range' && abs(est.range - real.range) < 100) best = turned ? 'zig' : 'gap'; // too small a mistake to blame
    if (mine.every(k => k.state === 'spent' && k.cross == null)) best = 'short';
    const narrow = s.plan.track < N.torpedo.poorTrack || s.plan.track > 180 - N.torpedo.poorTrack;
    if (turned && abs(fixes.zig) < half) best = 'zig'; else if (narrow && best !== 'zig') best = 'headOn';
    // Did he turn before you fired without you putting it on the plot?
    const last = S.tgt.zigs.filter(z => z > (S.looks[0]?.t ?? 1e9) && z < s.t - 15).at(-1), called = Math.max(-1e9, ...S.looks.filter(l => l.zig && l.t <= s.t).map(l => l.t));
    if (s.who === 'target' && last != null && called < last && abs(diff(est.course, real.course)) > 15 && best !== 'zig') best = 'missedZig';
    if (s.who === 'escort') best = s.hits ? 'escortHit' : s.dodged ? 'escortDodged' : 'escortMissed';
    const n = { range: Math.round(abs(est.range - real.range) / 50) * 50, course: Math.round(abs(diff(est.course, real.course))), speed: abs(est.speed - real.speed).toFixed(1) };
    s.why = best === 'zig' ? turned : best === 'speed' ? (est.speed < real.speed ? 'speedLow' : 'speedHigh') : best;
    s.whyText = w[s.why].replace('{n}', n[best]).replace('{time}', stamp(S, last ?? 0)).replace('{side}', base > 0 ? 'ahead of' : 'behind');
  }

  function summary(S) {
    const s = S.shot;
    return {
      seed: S.seed, result: S.outcome, ended: S.ended, why: S.why, minutes: Math.round(S.t / 60), looks: S.looks.length + S.removed.length, removed: S.removed.length, scopeSeconds: Math.round(S.scope.total),
      spotted: !!S.alarms, hunted: Math.round((S.huntedFor || 0) + (S.alarm != null ? S.t - S.alarm : 0)), runs: [...S.hunts, S.hunt].filter(Boolean).reduce((n, h) => n + h.log.length, 0), hull: Math.round(S.boat.hull), leaks: S.boat.leaks.length, broaches: S.broaches || 0, spottedBy: S.alarmHow || '', salvos: S.shots.length, fired: S.torps.filter(k => k.state !== 'tube').length, hits: hits(S), escort: S.esc.sinkAt ? 'sunk' : S.shots.some(k => k.who === 'escort') ? 'missed' : '', guns: S.blind ? 'scope wrecked' : S.said.guns ? 'fired on' : '', zigs: S.tgt.zigs.length, zigsCalled: calledZigs(S).length, sea: S.sea, sky: S.sky, confirmed: S.confirmed || '',
      spread: s?.spread, run: s ? Math.round(s.plan.run) : null, solution: s?.level ?? null,
      rangeError: s ? Math.round(s.est.range - s.real.range) : null, courseError: s ? Math.round(diff(s.real.course, s.est.course)) : null,
      speedError: s ? +(s.est.speed - s.real.speed).toFixed(1) : null, battery: Math.round(S.own.battery),
      escapeSeconds: S.alarm != null ? Math.round(S.t - S.alarm) : 0, clearSeconds: Math.round(S.cleared), heard: S.heard.length, closest: S.closest == null || S.closest === Infinity ? '' : Math.round(S.closest), depth: Math.round(S.own.depth),
    };
  }
  return { sonarFit, sonarSlack, KT, D, norm, diff, clamp, go, dist, bearing, aobOf, brg3, create, step, running, hits, stamp, track, removeLook, callZig, setZig, calledZigs, aimOn, shape, aside, climb, coverage, confirm, scopeUp, scopeDown, mark, markByEar, angleHint, seeEscort, plotLook, project, quality, intercept, shotPlan, fan, fire, clearArea, isClear, inContact, atScope, isDeep, turnRate, predict, needsSpeed, noise, deaf, risk, wakeRisk, summary, gauss, rand, end };
})();
