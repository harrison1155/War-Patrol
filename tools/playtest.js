// Simulated captains play thousands of attacks so balance uses numbers, not feel.
// Run:  node tools/playtest.js [attacks per captain]
//       node tools/playtest.js [attacks] escape   compares ways of getting away
//       node tools/playtest.js [attacks] all "Good captain"   runs just one
require('../game/data/numbers.js'); require('../game/data/words.js'); require('../game/sim.js');
const { shape, seeEscort, create, step, running, scopeUp, scopeDown, mark, plotLook, project, shotPlan, intercept, fire, clearArea, dist, bearing, aobOf, diff, go, KT, gauss, quality, summary } = Sim;
const COUNT = +process.argv[2] || 2000, N = NUMBERS;

// Each captain's habits. rangeErr is a fraction, angleErr degrees.
const CAPTAINS = {
  'Good captain':      { every: 2, look: 16, close: 1, minLevel: 3, maxRun: 2600, count: 4, spread: 'medium', rangeErr: .14, angleErr: 11 },
  'Good, six fish':    { every: 2, look: 16, close: 1, minLevel: 3, maxRun: 2600, count: 6, spread: 'wide', rangeErr: .14, angleErr: 11 },
  'Three, then more':  { every: 2, look: 16, close: 1, minLevel: 3, maxRun: 2600, count: 3, spread: 'medium', rangeErr: .14, angleErr: 11 },
  'Stays too long':    { every: 2, look: 16, close: 1, minLevel: 3, maxRun: 2600, count: 3, spread: 'medium', rangeErr: .14, angleErr: 11, greedy: true },
  'Never calls a zig': { every: 2, look: 16, close: 1, minLevel: 1, maxRun: 2600, count: 4, spread: 'medium', rangeErr: .14, angleErr: 11, missesZigs: true },
  'Shoots back':       { every: 2, look: 16, close: 1, minLevel: 3, maxRun: 2600, count: 3, spread: 'medium', rangeErr: .14, angleErr: 11, snap: true },
  'New player':        { every: 2, look: 30, close: 1, minLevel: 2, maxRun: 3500, count: 4, spread: 'medium', rangeErr: .28, angleErr: 20 },
  'Fires too early':   { every: 2, look: 16, close: 2, minLevel: 1, maxRun: 4400, count: 4, spread: 'medium', rangeErr: .14, angleErr: 11 },
  'Looks too much':    { every: 1, look: 55, close: 1, minLevel: 4, maxRun: 1500, count: 4, spread: 'medium', rangeErr: .10, angleErr: 8, extra: 2 },
  'Looks a bit much':  { every: 1, look: 32, close: 1, minLevel: 4, maxRun: 1800, count: 4, spread: 'medium', rangeErr: .12, angleErr: 9 },
  'Never slows down':  { every: 2, look: 16, close: 1, minLevel: 3, maxRun: 2600, count: 4, spread: 'medium', rangeErr: .14, angleErr: 11, rush: true },
};
const run = (S, s) => { for (let i = 0; i < s && S.phase !== 'over'; i++) step(S, 1); };
function look(S, c) {
  if (!scopeUp(S)) return;
  run(S, c.look * .6); if (S.phase === 'over') return;
  const m = mark(S, bearing(S.own, S.tgt)), r = dist(S.own, S.tgt) * Math.exp(gauss(S) * c.rangeErr), a = aobOf(S.tgt, S.own) + gauss(S) * c.angleErr;
  run(S, c.look * .4); if (S.phase === 'over') return;
  // Calls a zig when the angle is well off what the track expected.
  const course = m.brg + 180 - a, zig = !!S.sol && S.pendingZig == null && Math.abs(diff(S.sol.course, course)) > (c.zigEye || 26);
  scopeDown(S); plotLook(S, m, r, a, { zig: zig && !c.missesZigs });
}
// Pick the course and speed that lead to the best shot in the next few turns.
function plan(S, c) {
  if (!S.sol) { S.orders.course = bearing(S.own, S.tgt); S.orders.speed = 4; return; }
  let best = -1e9;
  for (let j = 1; j <= 8; j++) for (let a = 0; a < 360; a += 15) for (const v of [2, 4, 6, 8]) {
    const T = j * 180, me = go(S.own, a, v * KT * T), him = project(S.sol, S.t + T), k = intercept(me, him, S.sol.course, S.sol.speed);
    const track = Math.abs(diff(S.sol.course, k.course + 180)), drain = .05 * j * (.9 + 100 * (v / 8.75) ** 3);
    if (drain > S.own.battery) continue;
    let s = -Math.abs(k.run - 1300) - Math.abs(track - 85) * 9 - j * 60 - drain * 12 - v * 12;
    if (j === 1) s -= Math.abs(diff(a, k.course)) * 4;
    if (s > best) { best = s; S.orders.course = a; S.orders.speed = v; S.eta = j; S.aim = k.course; }
  }
  const p = shotPlan(S);
  if (p.run < c.maxRun * 1.15) { S.orders.course = p.course; S.orders.speed = 2; }
  else if (!c.rush && dist(S.own, project(S.sol, S.t)) < 4500) S.orders.speed = Math.min(S.orders.speed, 5);
}
function attack(seed, c) {
  const S = create(seed); let since = 9;
  const over = () => S.phase === 'over' || S.away;
  while (!over()) {
    if (S.shots.length) { after(S, c); continue; }
    if (S.alarm != null) { const p = shotPlan(S); if (p.ok && S.looks.length > 1) fire(S, c.count, c.spread); else S.away = true; continue; }
    const near = S.sol && dist(S.own, project(S.sol, S.t)) < 5000;
    if (++since >= (near ? c.close : c.every)) { look(S, c); for (let i = 1; i < (c.extra || 1) && S.alarm == null && !over(); i++) { run(S, 50); if (S.alarm == null) look(S, c); } since = 0; }
    if (S.alarm != null || over()) continue;
    const p = shotPlan(S);
    if (p.ok && p.run < c.maxRun && quality(S).level >= c.minLevel && !(c.minLevel > 1 && p.run > 1700 && Math.abs(p.track - 90) > 50)) { fire(S, c.count, c.spread); continue; }
    plan(S, c);
    if (p.ok && p.run < 1200 && quality(S).level >= 2) { fire(S, c.count, c.spread); continue; }
    run(S, 150);
  }
  if (S.phase !== 'over') getAway(S, c.evade || 'run, then creep');
  return { ...summary(S), shotBack: !!S.shotBack };
}
// Ways to leave. Everyone goes deep and turns away from the escort.
const EVADE = {
  // Run while he's loud and hasn't found you, sidestep at 5 knots as he runs in, creep once he slows to listen.
  'run, then creep': S => Sim.inContact(S) && S.searching == null ? 5 : S.searching == null && S.leaving == null ? 8 : 2,
  'creep all the way': () => 2, 'steady 4 knots': () => 4, 'flat out': () => 9,
};
function getAway(S, how) {
  S.orders.depth = N.boat.deepOrder;
  for (let i = 0; S.phase !== 'over' && i < 9000; i++) {
    if (i % 20 === 0) { S.orders.course = bearing(S.esc, S.own); S.orders.speed = EVADE[how](S); }
    if (!S.clearing && i % 20 === 10) clearArea(S);
    step(S, 1);
  }
}
// After firing: stand off to the side, wait for the run, then finish him or leave.
function after(S, c) {
  if (!S.turned) { S.turned = true; if (c.stay !== true) { S.orders.speed = 3; } }
  while (running(S).length && S.phase !== 'over' && !S.away) step(S, 1);
  if (S.phase === 'over' || S.away) return;
  const r = dist(S.own, S.esc);
  if (c.snap && !S.esc.sinkAt && S.tubes && !S.snapped && !S.blind) { // wait for him, look, shoot down his throat
    if (r > 1500 && S.waited !== 200) { S.waited = (S.waited || 0) + 1; S.orders.course = bearing(S.own, S.esc); S.orders.speed = 2; run(S, 2); return; }
    S.snapped = true; if (scopeUp(S)) { run(S, 7); if (S.phase === 'over' || S.away) return; seeEscort(S); scopeDown(S); if (fire(S, 3, 'tight', 'escort')) S.shotBack = true; return; }
  }
  if (S.tgt.sinkAt) { if (c.greedy || r > 1200) { scopeUp(S); run(S, 8); Sim.confirm(S, 'seen'); run(S, 13); } if (S.phase !== 'over') S.away = true; return; }
  if (!S.tubes || S.tries >= 2 || (S.alarm != null && r < (c.greedy ? 0 : 1000))) { S.away = true; return; }
  S.tries = (S.tries || 0) + 1; look(S, c); if (S.phase === 'over' || S.away) return;
  const p = shotPlan(S); if (p.ok && p.run < 3500) fire(S, Math.min(S.tubes, 3), 'medium'); else { S.orders.course = p.course; run(S, 40); }
}
if (require.main === module) {
  const pct = (a, b) => (100 * a / (b || 1)).toFixed(0).padStart(4) + '%';
  const only = process.argv[3], LIST = only === 'escape' ? Object.fromEntries(Object.keys(EVADE).map(k => [k, { ...CAPTAINS['Good captain'], evade: k }])) : CAPTAINS;
  const pick = process.argv[4]; // one captain or way out by name, to run several at once
  for (const [name, c] of Object.entries(LIST)) {
    if (pick && pick !== name) continue;
    const R = Array.from({ length: COUNT }, (_, i) => attack(i * 7919 + 13, c)), n = f => pct(R.filter(f).length, COUNT);
    const tally = (k, rows = R) => Object.entries(rows.reduce((o, r) => (o[r[k]] = (o[r[k]] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([w, m]) => `${w || 'never'} ${pct(m, rows.length).trim()}`).join(', ');
    const avg = k => (R.reduce((s, r) => s + r[k], 0) / COUNT).toFixed(1);
    console.log(`\n${name}: hit${n(r => r.hits > 0)} | sunk${n(r => r.result === 'sunk')} | caught by escort${n(r => r.ended === 'caught')} | fired${n(r => r.salvos)}`);
    console.log(`  averages: ${avg('looks')} looks, ${avg('scopeSeconds')}s scope up, ${avg('minutes')} game minutes, ${avg('fired')} torpedoes, battery left ${avg('battery')}%`);
    const back = R.filter(r => r.shotBack); if (back.length) console.log(`  snapshots: ${back.length}, escort sunk in${pct(back.filter(r => r.escort === 'sunk').length, back.length)}, caught after one${pct(back.filter(r => r.ended === 'caught').length, back.length)}`);
    const H = R.filter(r => r.spotted && r.escort !== 'sunk'), sec = H.map(r => (r.escapeSeconds - r.clearSeconds) + r.clearSeconds / N.clear.rate).sort((a, b) => a - b), q = p => Math.round(sec[Math.floor(sec.length * p)]);
    if (H.length) console.log(`  getting away after an alarm: clean${pct(H.filter(r => r.ended !== 'caught' && !r.heard).length, H.length)}, heard at least once${pct(H.filter(r => r.heard).length, H.length)}, caught${pct(H.filter(r => r.ended === 'caught').length, H.length)}; seconds of play from alarm to end: middle ${q(.5)}, slowest tenth ${q(.9)}`);
    const E2 = H.filter(r => !r.heard && r.ended !== 'caught'), cl = E2.map(r => r.clearSeconds / N.clear.rate).sort((a, b) => a - b);
    if (E2.length) console.log(`  never heard: "clear the area" itself took ${Math.round(cl[cl.length >> 1])} seconds in the middle case, ${Math.round(cl[Math.floor(cl.length * .9)])} for the slowest tenth`);
    console.log(`  fired on${n(r => r.guns)} | scope wrecked${n(r => r.guns === 'scope wrecked')} | seen by: ${tally('spottedBy')} | why: ${tally('why')}`);
  }
}
module.exports = { attack, CAPTAINS };
