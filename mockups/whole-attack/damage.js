// What close charges break, and the one repair party that mends it. HARRY'S CALL (1 Jan 2027): one party, and the captain sends it.
// Nothing mends itself. SOURCE for what broke: War Damage Report 58, appendix I (docs/research/damage.md). Flooding was the most
// common, and Sculpin's stern planes stuck in a dive in September 1942. Times, rates and chances are GUESSES, set to play well.
// What the men say is a placeholder in words.js, until Harry has heard it.
globalThis.DAMAGE = {
  // where: feet from the stern. mend: seconds of work. For flooding, `rate` is pounds a second at 100 feet.
  kinds: {
    aft: { where: 71, mend: 32, rate: 115, room: 'aft' }, fwd: { where: 222, mend: 32, rate: 115, room: 'fwd' },
    planes: { where: 30, mend: 26 }, sound: { where: 262, mend: 20 },
  },
  starts: 167, walks: 11,                 // the party waits in the control room, and moves this many feet a second
  quiet: .6,                              // how fast they work when rigged for silent running
  // By how close the burst was: [feet, how hard it floods, how many other things break, chance of each]
  hits: [[35, 1.5, 2, .9], [80, 1, 1, .8], [150, 0, 1, .45]],
  later: .4,                              // later bursts of one pattern break less: this much of the chance
  seam: { below: 250, within: 150, chance: .45, rate: .5 }, // deep down, a near miss can open a seam
  angle: -8,                              // degrees she is driven down by jammed planes. Worse the faster she goes
  nags: 16,                               // seconds between calls from a place nobody has gone to
};
globalThis.Damage = (() => {
  const G = DAMAGE, K = G.kinds, W = () => WORDS.hurt, chance = (S, p) => Sim.rand(S) < p;
  // A man calls from where he is standing: in the log, and over that part of the boat in the ballast view.
  const call = (S, kind, text, who = W()[kind].who) => { S.msgs.push({ t: S.t, who, text }); S.boat.voice = { x: kind === 'party' ? S.boat.party.at : K[kind].where, who: WORDS.who[who], text, t: S.t }; };
  const fresh = () => ({ at: G.starts, job: null });
  const find = (S, kind) => S.boat.broken.find(q => q.kind === kind && !q.fixed);
  function smash(S, kind, hard = 1) {
    const was = find(S, kind); if (was) { if (K[kind].rate) { was.hard = Math.min(1.6, was.hard + hard * .5); was.work = Math.max(0, was.work - .3); } return; }
    S.boat.broken.push({ kind, hard, work: 0, t: S.t, said: S.t, calls: 0 }); if (kind === 'sound') S.boat.sonarOut = Infinity; if (K[kind].rate) S.boat.leaks.push({ where: W()[kind].name.toLowerCase(), t: S.t }); call(S, kind, W()[kind].breaks);
  }
  // feet: how close. along: feet forward of amidships. first: nothing else in this pattern has hurt her yet
  function hit(S, feet, along, first) {
    const q = G.hits.find(h => feet < h[0]), k = first ? 1 : G.later, end = along < 0 ? 'aft' : 'fwd'; if (!q) return;
    if (q[1] && (first || chance(S, k))) smash(S, end, q[1]); else if (!q[1] && S.own.depth > G.seam.below && chance(S, G.seam.chance * k)) smash(S, end, G.seam.rate);
    let n = q[2]; for (const kind of chance(S, .5) ? ['planes', 'sound'] : ['sound', 'planes']) if (n > 0 && chance(S, q[3] * k)) { smash(S, kind); n--; }
  }
  const shaken = S => { const L = W().shaken; S.boat.shouts = (S.boat.shouts ?? Math.floor(Sim.rand(S) * L.length)) + 1; const [who, text, x] = L[S.boat.shouts % L.length]; S.msgs.push({ t: S.t, who, text }); S.boat.voice = { x, who: WORDS.who[who], text, t: S.t }; };
  function send(S, kind) { const p = S.boat.party, q = find(S, kind); if (!q || p.job === kind) return; p.job = kind; p.there = false; call(S, 'party', W()[kind].going, 'xo'); }
  function step(S, dt) {
    const h = S.boat, p = h.party, b = h.trim; b.leaks.aft = b.leaks.fwd = 0; b.jam = find(S, 'planes') ? G.angle : 0;
    if (p.job) { const q = find(S, p.job), to = K[p.job].where, d = to - p.at; if (!q) p.job = null; else if (Math.abs(d) > .5) p.at += Math.sign(d) * Math.min(Math.abs(d), G.walks * dt); else { if (!p.there) { p.there = true; call(S, 'party', W()[p.job].start, 'party'); } q.work += dt / (K[p.job].mend * Math.max(.6, q.hard)) * (h.silent ? G.quiet : 1);
      if (q.work >= 1) { q.fixed = S.t; if (q.kind === 'sound') h.sonarOut = 0; if (q.kind === 'planes') b.jam = 0; p.job = null; const more = h.broken.some(x => !x.fixed); call(S, 'party', W()[q.kind].done + (more ? ' ' + W().next : ''), 'party'); } } }
    for (const q of h.broken) { if (q.fixed) continue; const r = K[q.kind].rate; if (r) b.leaks[K[q.kind].room] = r * q.hard * (1 - Math.min(1, q.work)); if (p.job !== q.kind && S.t - q.said > G.nags * (1 + q.calls * .4)) { q.said = S.t; const L = W()[q.kind].worse; call(S, q.kind, L[Math.min(q.calls++, L.length - 1)]); } }
    b.leak = b.leaks.aft + b.leaks.fwd;
  }
  return { hit, step, send, find, fresh, shaken, smash, open: S => S.boat.broken.filter(q => !q.fixed) };
})();
