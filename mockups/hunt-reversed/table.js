// What the hunt looks like on the chart table: pencil marks on the plot, the
// lamp over it, and two instruments beside it. Nothing here changes the rules.
globalThis.Table = (() => {
  const { go, dist, bearing, diff, D, brg3 } = Sim, INK = '#23292b', BLUE = '#2f5c8f', RED = '#a83a26';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, rnd = Math.random;
  const label = (c, s, x, y, col, al = 'left') => { c.font = '500 15px Jost, Barlow, sans-serif'; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#e9ece8dd'; c.lineWidth = 4; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  const stamp = (S, t) => `${Sim.stamp(S, t)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const noise = n => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };

  // A label on a circle, kept on the sheet.
  const tag = (c, v, me, k, a, s, col) => { for (const t of [a, 20, 90, 270, 320, 120, 180]) { const x = me.x + Math.sin(t * D) * k, y = me.y - Math.cos(t * D) * k; if (x > 20 && x < v.w - 190 && y > 130 && y < v.h - 60) return label(c, s, x + 8, y + 12, col); } };
  let ring = null;

  // ---- pencil on the plot ----
  function marks(c, v, S) {
    const h = S.hunt, P = p => Plot.toScreen(v, p), me = P(S.own), R = Math.hypot(v.w, v.h);
    // the attack fades back; your own track stays sharp
    c.fillStyle = '#e4e6dfa6'; c.fillRect(0, 0, v.w, v.h); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); S.trail.own.filter(q => S.t - q[0] < 420).forEach((q, i) => { const s = P({ x: q[1], y: q[2] }); c[i ? 'lineTo' : 'moveTo'](s.x, s.y); }); c.lineTo(me.x, me.y); c.stroke();
    // how far off he could hear you: the circle grows with speed and the pump, shrinks with depth and with his own noise
    { const r = Hunter.nowYards(S); ring = ring == null ? r : ring + (r - ring) * .08; if (ring > 40) { const k = ring * v.k, g = c.createRadialGradient(me.x, me.y, 0, me.x, me.y, k), hot = S.hunt.phase === 'listen'; g.addColorStop(0, 'rgba(47,92,143,0)'); g.addColorStop(1, `rgba(47,92,143,${hot ? .2 : .1})`); c.fillStyle = g; c.beginPath(); c.arc(me.x, me.y, k, 0, 7); c.fill(); c.strokeStyle = BLUE; c.globalAlpha = hot ? .95 : .5; c.lineWidth = hot ? 2.4 : 1.4; c.stroke(); tag(c, v, me, k, 200, hot ? 'he can hear us inside here' : 'heard inside here', BLUE); c.globalAlpha = 1; } }
    // inside this he loses you under his beam, sooner the deeper you are
    if (h.phase === 'run' || h.phase === 'blind') { const k = Hunter.losesAt(S) * v.k; c.strokeStyle = RED; c.lineWidth = 1.8; c.setLineDash([3, 6]); c.beginPath(); c.arc(me.x, me.y, k, 0, 7); c.stroke(); c.setLineDash([]); tag(c, v, me, k, 150, 'he loses us here', RED); }
    // where his run looks to be going
    const hr = (h.phase === 'run' || h.phase === 'blind') && Hunter.hisRun(S); if (hr) { const a = P(hr.from), b = P(go(hr.from, hr.course, 1300)); c.strokeStyle = RED; c.globalAlpha = .6; c.lineWidth = 2; c.setLineDash([12, 7]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; const w = P(go(hr.from, hr.course, Math.max(150, dist(hr.from, S.own) * .5))); label(c, 'his run, we think', Math.min(v.w - 130, Math.max(8, w.x + 10)), w.y + 14, RED); }
    // where your own screws drown him out
    const deaf = Hunter.deaf(S), half = deaf ? 180 : Hunter.sternDeaf(S) ? HUNTER.sternDeaf : 0;
    if (half) { const a = (S.own.course + 90) * D, r = Math.min(v.w, v.h) * .3; c.fillStyle = '#4a555826'; c.beginPath(); c.moveTo(me.x, me.y); c.arc(me.x, me.y, r, a - half * D, a + half * D); c.fill(); const q = (S.own.course + 180) * D; label(c, deaf ? 'we are deaf' : 'deaf astern', me.x + Math.sin(q) * r * .72, me.y - Math.cos(q) * r * .72, '#4a5558', 'center'); }
    // the last bearings, fading, so you can see which way he's drawing
    const heard = h.marks.filter(m => !m.lost && S.t - m.t < 62).slice(-7);
    heard.forEach((m, i) => {
      const age = heard.length - 1 - i, a = P(m), far = P(go(m, m.brg, R / v.k)), al = [1, .55, .42, .32, .24, .18, .12][age];
      c.globalAlpha = al; c.strokeStyle = m.steady ? RED : BLUE; c.lineWidth = age ? 1.3 : 2.4; c.setLineDash(age ? [7, 5] : []); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(far.x, far.y); c.stroke(); c.setLineDash([]);
      // a graphite smudge: roughly where he'd be, going by loudness
      const g = P(go(m, m.brg, m.guess)), fuzzy = m.faint ? 2 : 1, L = Math.max(20, m.guess * .2 * v.k) * fuzzy, W = Math.max(9, m.guess * .055 * v.k) * fuzzy; c.save(); c.translate(g.x, g.y); c.rotate((m.brg - 90) * D); c.scale(1, W / L);
      const s = c.createRadialGradient(0, 0, 0, 0, 0, L), ink = m.steady ? '168,58,38' : '35,45,60'; s.addColorStop(0, `rgba(${ink},.75)`); s.addColorStop(.5, `rgba(${ink},.35)`); s.addColorStop(1, `rgba(${ink},0)`); c.fillStyle = s; c.beginPath(); c.arc(0, 0, L, 0, 7); c.fill(); c.restore();
      if (!age) label(c, m.seen ? 'seen ' + stamp(S, m.t) : 'him? ' + stamp(S, m.t), Math.min(v.w - 110, Math.max(10, g.x + 16)), Math.min(v.h - 30, Math.max(130, g.y - 16)), m.steady ? RED : BLUE); c.globalAlpha = 1;
    });
    // charges: a ring when they splash, a blot and a shock when they burst
    for (const k of h.charges) {
      const q = P(k), age = S.t - (k.done ?? k.t);
      if (k.done == null) { const left = (k.due - S.t) / (k.due - k.t); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(q.x, q.y, 5, 0, 7); c.stroke(); c.globalAlpha = .7; c.beginPath(); c.arc(q.x, q.y, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); c.stroke(); c.globalAlpha = 1; continue; }
      const size = Math.max(7, 15 * v.k); c.fillStyle = INK; c.globalAlpha = h.pass - k.pass > 1 ? .35 : .8; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, r = size * (.55 + .6 * noise(i * 3 + k.x)); c[i ? 'lineTo' : 'moveTo'](q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); } c.fill();
      for (let i = 0; i < 12; i++) { const a = noise(i + k.y) * 6.283, r = size * (1.1 + noise(i * 5 + k.x) * 1.5); c.beginPath(); c.arc(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, .8 + noise(i) * 1.6, 0, 7); c.fill(); } c.globalAlpha = 1;
      if (age < 1.6) { const f = age / 1.6, r = (20 + 330 * Math.sqrt(f)) * v.k; c.strokeStyle = `rgba(35,41,43,${.75 * (1 - f)})`; c.lineWidth = 12 * (1 - f) + 1; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.arc(q.x, q.y, r * .72, 0, 7); c.stroke(); }
    }
    for (const p of new Set(h.bursts.map(b => b.pass))) { const g = h.bursts.filter(b => b.pass === p); if (g.length < 4) continue; const q = P(g.at(-1)), l = h.log[p - 1]; if (l) label(c, `${stamp(S, g[0].done)}, ${l.depth - l.set > 25 ? 'above us' : l.depth - l.set < -25 ? 'below us' : 'our depth'}`, q.x + 16, q.y + 4, INK); }
  }

  // ---- the lamp, the dust and the damp ----
  const bits = [], stains = []; let out = 0, sway = 0, vsway = 0, sag = 0, roll = 0, wasShake = 0, dripAt = 0;
  function reset() { ring = null; bits.length = stains.length = 0; out = sway = vsway = roll = wasShake = 0; }
  function lamp(cv, board, S, dt) {
    const { c, w, h } = Plot.size(cv), H = S.hunt, s = H.shake, kick = s > wasShake + .05 ? s : 0; wasShake = s;
    if (kick) { vsway += (rnd() < .5 ? -1 : 1) * kick * 260; roll += kick * 30; if (kick > .8) out = 1.1 + rnd() * .8; const n = calm ? 12 : 40 * kick; for (let i = 0; i < n; i++) bits.push({ x: rnd() * w, y: rnd() * h, z: 1, v: .9 + rnd() * 1.5, r: 1 + rnd() * 2.6 * kick, a: rnd() * 6, col: ['#b59a6c', '#d8d2bd', '#8d7a56', '#eef0ea'][rnd() * 4 | 0] }); if (bits.length > 420) bits.splice(0, bits.length - 420); }
    vsway += (-sway * 7 - vsway * .55) * dt; sway += vsway * dt; out = Math.max(0, out - dt);
    const open = H.leaks.filter(l => !l.plugged).length; if (open && (dripAt -= dt) < 0) { dripAt = 1.6 / open + rnd(); stains.push({ x: rnd() * w, y: rnd() * h, r: 5 + rnd() * 12, t: 0 }); if (stains.length > 60) stains.shift(); }
    for (const q of stains) { q.t += dt; const r = q.r * Math.min(1, .4 + q.t * .5); c.fillStyle = '#39505c30'; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill(); c.strokeStyle = '#2a3f4c55'; c.lineWidth = 1.2; c.stroke(); }
    for (const b of bits) { b.z = Math.max(0, b.z - dt * b.v); const k = 1 + b.z * 2.5; c.globalAlpha = 1 - b.z * .5; if (b.z < .5) { c.fillStyle = '#0004'; c.fillRect(b.x + 1 + b.z * 14, b.y + 1 + b.z * 14, b.r, b.r); } c.fillStyle = b.col; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillRect(-b.r * k / 2, -b.r * k / 2, b.r * k, b.r * .7 * k); c.restore(); } c.globalAlpha = 1;
    // a pencil that rolls when the boat is hit
    { const x = w - 210 - Math.min(160, roll), y = h - 92 + Math.min(26, roll * .2); c.save(); c.translate(x, y); c.rotate(-.35 + roll * .004); c.fillStyle = '#0003'; c.fillRect(3, 6, 150, 8); const g = c.createLinearGradient(0, 0, 0, 9); g.addColorStop(0, '#d9a63a'); g.addColorStop(.35, '#f0c65a'); g.addColorStop(.36, '#c58d28'); g.addColorStop(1, '#94661a'); c.fillStyle = g; c.fillRect(0, 0, 132, 9); c.fillStyle = '#e3c69a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-17, 4.5); c.lineTo(0, 9); c.fill(); c.fillStyle = INK; c.beginPath(); c.moveTo(-11, 2.9); c.lineTo(-17, 4.5); c.lineTo(-11, 6.1); c.fill(); c.fillStyle = '#9aa0a0'; c.fillRect(132, 0, 9, 9); c.fillStyle = '#b8665a'; c.fillRect(141, .5, 9, 8); c.restore(); }
    // light: a pool under a hanging lamp, with the room dark around it
    const warm = c.createRadialGradient(w / 2 + sway * .9, h * .47, 10, w / 2 + sway * .9, h * .47, Math.hypot(w, h) * .5); warm.addColorStop(0, 'rgba(255,190,90,.17)'); warm.addColorStop(1, 'rgba(255,170,60,.1)'); c.fillStyle = warm; c.fillRect(0, 0, w, h);
    const dim = out > .25 ? .9 : out > 0 ? (rnd() < .5 ? .75 : .2) : H.hull < 50 ? .32 : 0, lx = w / 2 + sway * .9, ly = h * .47 + Math.abs(sway) * .12, rad = Math.hypot(w, h) * .5;
    const g = c.createRadialGradient(lx, ly, rad * .18, lx, ly, rad * 1.02); g.addColorStop(0, `rgba(30,18,4,${.03 + dim})`); g.addColorStop(.5, `rgba(22,16,8,${.2 + dim * .78})`); g.addColorStop(.8, `rgba(10,11,11,${Math.min(.95, .58 + dim * .4)})`); g.addColorStop(1, `rgba(5,7,8,${Math.min(.97, .84 + dim * .2)})`); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (out > .25) { const f = c.createRadialGradient(w * .5, h * .52, 10, w * .5, h * .52, 190); f.addColorStop(0, 'rgba(255,214,140,.34)'); f.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = f; c.fillRect(0, 0, w, h); } // somebody's flashlight
    const q = calm ? 0 : Math.min(1.2, s); board.style.transform = q > .02 ? `translate(${(rnd() - .5) * 22 * q}px,${(rnd() - .5) * 18 * q}px) rotate(${(rnd() - .5) * 1.5 * q}deg)` : '';
  }

  // ---- instruments ----
  function face(c, r, dark) { const g = c.createRadialGradient(-r * .3, -r * .4, r * .2, 0, 0, r * 1.15); g.addColorStop(0, '#c9a55c'); g.addColorStop(1, '#5b4319'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = dark ? '#161d1f' : '#ece8d8'; c.beginPath(); c.arc(0, 0, r * .89, 0, 7); c.fill(); }
  function needle(c, a, l, col, w = 3) { c.save(); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-w, l * .2); c.lineTo(0, -l); c.lineTo(w, l * .2); c.fill(); c.restore(); }
  // Depth, with a pencil tick at the depth of each set of charges.
  function gauge(cv, S) {
    const { c, w, h } = Plot.size(cv), r = Math.min(w, h) / 2 - 2, A = d => (-140 + d / 400 * 280) * D; c.save(); c.translate(w / 2, h / 2); face(c, r);
    c.strokeStyle = '#a02a1a'; c.lineWidth = r * .07; c.beginPath(); c.arc(0, 0, r * .8, A(300) - Math.PI / 2, A(400) - Math.PI / 2); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = c.strokeStyle = INK; for (let d = 0; d <= 400; d += 20) { const a = A(d), s = Math.sin(a), n = -Math.cos(a), big = d % 100 === 0; c.lineWidth = big ? 2 : 1; c.beginPath(); c.moveTo(s * r * .84, n * r * .84); c.lineTo(s * r * (big ? .72 : .78), n * r * (big ? .72 : .78)); c.stroke(); if (big) { c.font = `600 ${r * .17}px "Barlow Condensed",sans-serif`; c.fillText(d, s * r * .57, n * r * .57); } }
    { const q = S.hunt.water; if (q.found && q.kind !== 'none') { const a = A(q.depth) - Math.PI / 2; c.strokeStyle = BLUE; c.lineWidth = r * (q.kind === 'sharp' ? .1 : .05); c.beginPath(); c.arc(0, 0, r * .8, a - .05, a + .05); c.stroke(); c.globalAlpha = .18; c.lineWidth = r * .12; c.beginPath(); c.arc(0, 0, r * .8, a, A(400) - Math.PI / 2); c.stroke(); c.globalAlpha = 1; } }
    const last = S.hunt.log.slice(-4); last.forEach((l, i) => { const a = A(l.set), s = Math.sin(a), n = -Math.cos(a), k = .96 - .0 * i; c.fillStyle = i === last.length - 1 ? '#c4432f' : '#c4432f99'; c.beginPath(); c.moveTo(s * r * .7, n * r * .7); c.arc(0, 0, r * k, a - Math.PI / 2 - .07, a - Math.PI / 2 + .07); c.fill(); });
    if (S.hunt.sinking) { c.fillStyle = '#a02a1a'; c.font = `600 ${r * .15}px "Barlow Condensed",sans-serif`; c.fillText('sinking', 0, r * .2); }
    c.fillStyle = INK; c.font = `500 ${r * .15}px "Barlow Condensed",sans-serif`; c.fillText('feet', 0, r * .42); if (S.orders.depth !== S.own.depth) needle(c, A(S.orders.depth), r * .6, '#23292b44', 2); needle(c, A(S.own.depth), r * .74, INK); c.beginPath(); c.arc(0, 0, r * .07, 0, 7); c.fill(); c.restore();
  }
  // Where he is from where you stand: bow at the top.
  function ears(cv, S) {
    const { c, w, h } = Plot.size(cv), r = Math.min(w, h) / 2 - 2, m = S.hunt.marks.at(-1), good = S.hunt.marks.filter(x => !x.lost && S.t - x.t < 24).slice(-4); c.save(); c.translate(w / 2, h / 2); face(c, r, true);
    const deaf = Hunter.deaf(S), half = deaf ? 180 : Hunter.sternDeaf(S) ? HUNTER.sternDeaf : 0; if (half) { c.fillStyle = '#57656a66'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * .86, Math.PI / 2 - half * D, Math.PI / 2 + half * D); c.fill(); }
    good.forEach((x, i) => { const a = (diff(S.own.course, x.brg) - 90) * D, wide = (5 + 12 * x.near) * D, newest = x === m; c.fillStyle = x.steady ? (newest ? '#e2573f' : '#e2573f55') : newest ? '#e8c35a' : `rgba(232,195,90,${.12 + i * .08})`; c.beginPath(); c.arc(0, 0, r * .87, a - wide, a + wide); c.arc(0, 0, r * (.8 - .42 * x.near), a + wide, a - wide, true); c.fill(); });
    c.strokeStyle = c.fillStyle = '#cfd8d4'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let d = 0; d < 360; d += 15) { const s = Math.sin(d * D), n = -Math.cos(d * D), big = d % 90 === 0; c.lineWidth = big ? 2 : 1; c.beginPath(); c.moveTo(s * r * .85, n * r * .85); c.lineTo(s * r * (big ? .74 : .79), n * r * (big ? .74 : .79)); c.stroke(); }
    c.font = `600 ${r * .16}px "Barlow Condensed",sans-serif`; c.fillText('bow', 0, -r * .6); c.fillText('port', -r * .55, 0); c.fillText('stbd', r * .55, 0); c.fillText('stern', 0, r * .6);
    c.fillStyle = '#e9ece8'; c.beginPath(); c.moveTo(0, -r * .32); c.quadraticCurveTo(r * .07, -r * .15, r * .06, r * .1); c.lineTo(r * .02, r * .3); c.lineTo(-r * .02, r * .3); c.lineTo(-r * .06, r * .1); c.quadraticCurveTo(-r * .07, -r * .15, 0, -r * .32); c.fill();
    c.restore();
  }
  return { marks, lamp, gauge, ears, reset, stamp };
})();
