// Simulated captains play thousands of attacks so balance uses numbers, not feel.
// Run:  node tools/playtest.js [attacks per captain]
require('../game/data/numbers.js'); require('../game/data/words.js'); require('../game/sim.js');
const { create, step, leftInTurn, scopeUp, scopeDown, mark, plotLook, project, shotPlan, intercept, fire, goDeep, dist, bearing, aobOf, diff, go, KT, gauss, quality, summary } = Sim;
const COUNT = +process.argv[2] || 2000, N = NUMBERS;

// Each captain's habits. rangeErr is a fraction, angleErr degrees.
const CAPTAINS = {
  'Good captain':      { every: 2, look: 16, close: 1, minLevel: 3, maxRun: 2600, count: 4, spread: 'medium', rangeErr: .14, angleErr: 11 },
  'Good, six fish':    { every: 2, look: 16, close: 1, minLevel: 3, maxRun: 2600, count: 6, spread: 'wide', rangeErr: .14, angleErr: 11 },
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
  scopeDown(S); plotLook(S, m, r, a);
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
  const S = create(seed);
  let since = 9;
  while (S.phase !== 'over') {
    if (S.phase === 'run') { run(S, 400); continue; }
    if (S.phase === 'alarm') { const p = shotPlan(S); if (p.ok && S.looks.length > 1) fire(S, c.count, c.spread); else goDeep(S); continue; }
    const near = S.sol && dist(S.own, project(S.sol, S.t)) < 5000;
    if (++since >= (near ? c.close : c.every)) { look(S, c); for (let i = 1; i < (c.extra || 1) && S.phase === 'approach'; i++) { run(S, 50); if (S.phase === 'approach') look(S, c); } since = 0; }
    if (S.phase !== 'approach') continue;
    const p = shotPlan(S), steady = Math.abs(p.gyro) < 45;
    if (p.ok && p.run < c.maxRun && steady && quality(S).level >= c.minLevel) {
      const better = c.minLevel > 1 && p.run > 1700 && Math.abs(p.track - 90) > 50; // wait if he'll come closer
      if (!better) { fire(S, c.count, c.spread); continue; }
    }
    plan(S, c);
    if (p.ok && p.run < 1200 && quality(S).level >= 2) { fire(S, c.count, c.spread); continue; }
    run(S, leftInTurn(S));
  }
  return { ...summary(S), turns: S.turn };
}
if (require.main === module) {
  const pct = (a, b) => (100 * a / (b || 1)).toFixed(0).padStart(4) + '%';
  for (const [name, c] of Object.entries(CAPTAINS)) {
    const R = Array.from({ length: COUNT }, (_, i) => attack(i * 7919 + 13, c)), f = R.filter(r => r.fired);
    const tally = k => Object.entries(R.reduce((o, r) => (o[r[k]] = (o[r[k]] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([w, n]) => `${w} ${pct(n, COUNT).trim()}`).join(', ');
    const avg = k => (R.reduce((s, r) => s + r[k], 0) / COUNT).toFixed(1);
    console.log(`\n${name}: hits in${pct(R.filter(r => r.result === 'hit').length, COUNT)} of attacks | spotted${pct(R.filter(r => r.spotted).length, COUNT)} | fired${pct(f.length, COUNT)} | hits per torpedo${pct(f.reduce((s, r) => s + r.hits, 0), f.reduce((s, r) => s + r.fired, 0))}`);
    console.log(`  averages: ${avg('looks')} looks, ${avg('scopeSeconds')}s scope up, ${avg('minutes')} game minutes, ${avg('turns')} turns, battery left ${avg('battery')}%`);
    console.log(`  why: ${tally('why')}`);
  }
}
module.exports = { attack, CAPTAINS };
