// The chart table, the same through the whole attack: who can hear whom, where
// charges fell, and the lamp over it. Nothing here changes the rules.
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
  function marks(c, v, S, ui) {
    const h = S.hunt, P = p => Plot.toScreen(v, p), me = P(S.own);
    // how far off the escort could hear you: the circle grows with speed and the pump, shrinks with depth and with his own noise
    if (ui.show.noise && !S.esc.sinkAt) { const r = Hunter.nowYards(S); ring = ring == null ? r : ring + (r - ring) * .08; if (ring > 40) { const k = ring * v.k, hot = h?.phase === 'listen'; c.fillStyle = BLUE + (hot ? '1c' : '0c'); c.beginPath(); c.arc(me.x, me.y, k, 0, 7); c.fill(); c.strokeStyle = BLUE; c.globalAlpha = hot ? .9 : .45; c.lineWidth = hot ? 2.2 : 1.4; c.stroke(); if (k > 34) tag(c, v, me, k, 200, hot ? 'he can hear us inside here' : 'heard inside here', BLUE); c.globalAlpha = 1; } }
    // where your own screws drown out your sonar
    const deaf = Hunter.deaf(S), half = deaf ? 180 : Hunter.sternDeaf(S) ? HUNTER.sternDeaf : 0;
    if (ui.show.sonar && half && S.own.down > .5) { const a = (S.own.course + 90) * D, r = Math.min(v.w, v.h) * .24; c.fillStyle = '#4a55581c'; c.beginPath(); c.moveTo(me.x, me.y); c.arc(me.x, me.y, r, a - half * D, a + half * D); c.fill(); const q = (S.own.course + 180) * D; label(c, deaf ? 'our sonar is deaf' : 'deaf astern', me.x + Math.sin(q) * r * .72, me.y - Math.cos(q) * r * .72, '#4a5558', 'center'); }
    if (!h) return;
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
    const { c, w, h } = Plot.size(cv), H = S.boat, s = H.shake, kick = s > wasShake + .05 ? s : 0; wasShake = s;
    if (kick) { vsway += (rnd() < .5 ? -1 : 1) * kick * 260; roll += kick * 30; if (kick > .8) out = 1.1 + rnd() * .8; const n = calm ? 12 : 40 * kick; for (let i = 0; i < n; i++) bits.push({ x: rnd() * w, y: rnd() * h, z: 1, v: .9 + rnd() * 1.5, r: 1 + rnd() * 2.6 * kick, a: rnd() * 6, col: ['#b59a6c', '#d8d2bd', '#8d7a56', '#eef0ea'][rnd() * 4 | 0] }); if (bits.length > 420) bits.splice(0, bits.length - 420); }
    vsway += (-sway * 7 - vsway * .55) * dt; sway += vsway * dt; out = Math.max(0, out - dt);
    const open = Object.values(H.trim.leaks).filter(q => q > 0).length; if (open && (dripAt -= dt) < 0) { dripAt = 1.6 / open + rnd(); stains.push({ x: rnd() * w, y: rnd() * h, r: 5 + rnd() * 12, t: 0 }); if (stains.length > 60) stains.shift(); }
    for (const q of stains) { q.t += dt; const r = q.r * Math.min(1, .4 + q.t * .5); c.fillStyle = '#39505c30'; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill(); c.strokeStyle = '#2a3f4c55'; c.lineWidth = 1.2; c.stroke(); }
    for (const b of bits) { b.z = Math.max(0, b.z - dt * b.v); const k = 1 + b.z * 2.5; c.globalAlpha = 1 - b.z * .5; if (b.z < .5) { c.fillStyle = '#0004'; c.fillRect(b.x + 1 + b.z * 14, b.y + 1 + b.z * 14, b.r, b.r); } c.fillStyle = b.col; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillRect(-b.r * k / 2, -b.r * k / 2, b.r * k, b.r * .7 * k); c.restore(); } c.globalAlpha = 1;
    // a pencil that rolls when the boat is hit
    { const x = w - 210 - Math.min(160, roll), y = h - 92 + Math.min(26, roll * .2); c.save(); c.translate(x, y); c.rotate(-.35 + roll * .004); c.fillStyle = '#0003'; c.fillRect(3, 6, 150, 8); const g = c.createLinearGradient(0, 0, 0, 9); g.addColorStop(0, '#d9a63a'); g.addColorStop(.35, '#f0c65a'); g.addColorStop(.36, '#c58d28'); g.addColorStop(1, '#94661a'); c.fillStyle = g; c.fillRect(0, 0, 132, 9); c.fillStyle = '#e3c69a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-17, 4.5); c.lineTo(0, 9); c.fill(); c.fillStyle = INK; c.beginPath(); c.moveTo(-11, 2.9); c.lineTo(-17, 4.5); c.lineTo(-11, 6.1); c.fill(); c.fillStyle = '#9aa0a0'; c.fillRect(132, 0, 9, 9); c.fillStyle = '#b8665a'; c.fillRect(141, .5, 9, 8); c.restore(); }
    // light: a pool under a hanging lamp, with the room dark around it
    const warm = c.createRadialGradient(w / 2 + sway * .9, h * .47, 10, w / 2 + sway * .9, h * .47, Math.hypot(w, h) * .5); warm.addColorStop(0, 'rgba(255,190,90,.1)'); warm.addColorStop(1, 'rgba(255,170,60,.06)'); c.fillStyle = warm; c.fillRect(0, 0, w, h);
    const dim = out > .25 ? .9 : out > 0 ? (rnd() < .5 ? .75 : .2) : H.hull < 50 ? .2 : 0, lx = w / 2 + sway * .9, ly = h * .47 + Math.abs(sway) * .12, rad = Math.hypot(w, h) * .5;
    const g = c.createRadialGradient(lx, ly, rad * .18, lx, ly, rad * 1.02); g.addColorStop(0, `rgba(30,18,4,${.03 + dim})`); g.addColorStop(.5, `rgba(22,16,8,${.06 + dim * .9})`); g.addColorStop(.8, `rgba(10,11,11,${Math.min(.95, .2 + dim * .75)})`); g.addColorStop(1, `rgba(5,7,8,${Math.min(.97, .42 + dim * .6)})`); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (out > .25) { const f = c.createRadialGradient(w * .5, h * .52, 10, w * .5, h * .52, 190); f.addColorStop(0, 'rgba(255,214,140,.34)'); f.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = f; c.fillRect(0, 0, w, h); } // somebody's flashlight
    shake(board, S);
  }
  function shake(board, S) {
    const q = calm ? 0 : Math.min(1.2, S.boat.shake); board.style.transform = q > .02 ? `translate(${(rnd() - .5) * 22 * q}px,${(rnd() - .5) * 18 * q}px) rotate(${(rnd() - .5) * 1.5 * q}deg)` : '';
  }

  return { marks, lamp, shake, reset, stamp };
})();
