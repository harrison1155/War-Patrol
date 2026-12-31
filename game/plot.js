// Draws the tactical plot: pencil on chart paper. It never shows the truth
// during an attack, only what the crew could know.
globalThis.Plot = (() => {
  const { go, dist, bearing, project, brg3, stamp, KT, fan, intercept, D } = Sim, N = NUMBERS;
  const TURNS = 5, INK = '#2c2f30', RED = '#a83a26', BLUE = '#2f5c8f', GOLD = '#80611a', CALL = '#5a2f7d';
  const yd = n => (Math.round(n / 100) * 100).toLocaleString('en-US');
  const arrowYards = kn => kn * KT * N.turnSeconds * TURNS;

  function size(cv) {
    const r = cv.getBoundingClientRect(), k = devicePixelRatio || 1, w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, r.width, r.height);
    return { c, w: r.width, h: r.height };
  }
  const toScreen = (v, p) => ({ x: v.w / 2 + (p.x - v.x) * v.k, y: v.h / 2 - (p.y - v.y) * v.k });
  const toWorld = (v, s) => ({ x: v.x + (s.x - v.w / 2) / v.k, y: v.y - (s.y - v.h / 2) / v.k });

  // Put everything that matters on the sheet.
  function fitTo(v, pts, pad = 70) {
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    v.x = (x0 + x1) / 2; v.y = (y0 + y1) / 2;
    v.k = Math.min((v.w - pad * 2) / Math.max(x1 - x0, 1800), (v.h - pad * 2) / Math.max(y1 - y0, 1800));
  }
  function interesting(S) {
    const pts = [S.own, go(S.own, S.orders.course, arrowYards(Math.max(S.orders.speed, 2)))];
    if (S.sol) { const p = project(S.sol, S.t); pts.push(p, project(S.sol, S.t + 540)); }
    else { const s = S.sonar.at(-1); if (s) pts.push(go(s, s.tgt, 9000)); }
    const e = escortNow(S); if (e && S.t - e.t < 400) pts.push(e);
    return pts;
  }
  // The escort as last known: your newest call on him, or a newer sighting.
  function escortNow(S) {
    const l = S.escSol, m = S.escortMarks.at(-1);
    if (l && (!m || m.t <= l.t + 20)) { const p = S.t - l.t < 360 ? project(l, S.t) : l; return { ...p, t: l.t, sol: l }; }
    return m ? { x: m.x, y: m.y, t: m.t } : null;
  }
  const cross = (c, b, r, col, w) => { line(c, { x: b.x - r, y: b.y - r }, { x: b.x + r, y: b.y + r }, col, w); line(c, { x: b.x + r, y: b.y - r }, { x: b.x - r, y: b.y + r }, col, w); };
  const zigMark = (c, p, col, label) => { c.beginPath(); c.moveTo(p.x, p.y - 7); c.lineTo(p.x + 7, p.y); c.lineTo(p.x, p.y + 7); c.lineTo(p.x - 7, p.y); c.closePath(); c.fillStyle = '#cfcdbf'; c.fill(); c.strokeStyle = col; c.lineWidth = 2.2; c.stroke(); if (label) text(c, label, p.x - 12, p.y + 14, col, '600 13px Barlow, sans-serif', 'right'); };
  function line(c, a, b, color, w = 1.5, dash = []) { c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]); }
  function poly(c, pts, color, w, dash = []) { if (pts.length < 2) return; c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); c.setLineDash([]); }
  function text(c, s, x, y, color = INK, font = '500 14px Barlow, sans-serif', align = 'left') {
    c.font = font; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#cfcdbfdd'; c.lineWidth = 4; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
  }
  // A boat-shaped mark, always big enough to read.
  function hull(c, p, course, len, wid, fill, stroke) {
    c.save(); c.translate(p.x, p.y); c.rotate(course * D); c.beginPath();
    c.moveTo(0, -len / 2); c.quadraticCurveTo(wid / 2, -len / 4, wid / 2, 0); c.lineTo(wid / 2, len / 2.4); c.lineTo(-wid / 2, len / 2.4); c.lineTo(-wid / 2, 0); c.quadraticCurveTo(-wid / 2, -len / 4, 0, -len / 2);
    if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = stroke; c.lineWidth = 1.8; c.stroke(); c.restore();
  }
  function ticks(c, v, from, course, kn, color, n = TURNS) {
    for (let i = 1; i <= n; i++) {
      const p = toScreen(v, go(from, course, kn * KT * N.turnSeconds * i)), a = (course + 90) * D, dx = Math.sin(a) * 5, dy = -Math.cos(a) * 5;
      line(c, { x: p.x - dx, y: p.y - dy }, { x: p.x + dx, y: p.y + dy }, color, 2);
      if (kn * KT * N.turnSeconds * v.k > 13) text(c, i, p.x + dx * 2.7, p.y + dy * 2.7, color, '600 14px Barlow, sans-serif', 'center');
    }
  }

  function grid(c, v) {
    const step = [500, 1000, 2000, 5000].find(s => s * v.k > 60) || 10000;
    c.strokeStyle = '#2c2f301c'; c.lineWidth = 1; c.beginPath();
    const a = toWorld(v, { x: 0, y: v.h }), b = toWorld(v, { x: v.w, y: 0 });
    for (let x = Math.floor(a.x / step) * step; x < b.x; x += step) { const s = toScreen(v, { x, y: 0 }).x; c.moveTo(s, 0); c.lineTo(s, v.h); }
    for (let y = Math.floor(a.y / step) * step; y < b.y; y += step) { const s = toScreen(v, { x: 0, y }).y; c.moveTo(0, s); c.lineTo(v.w, s); }
    c.stroke();
  }

  function draw(cv, v, S, ui) {
    const { c, w, h } = size(cv); v.w = w; v.h = h;
    const P = p => toScreen(v, p), me = P(S.own), surfaced = S.own.down < 0.5;
    c.fillStyle = '#cfcdbf'; c.fillRect(0, 0, w, h); grid(c, v);
    // Range rings
    const ring = v.k > .09 ? 1000 : 2000;
    for (let r = ring; r <= ring * 6; r += ring) {
      c.strokeStyle = '#2c2f3040'; c.lineWidth = 1; c.beginPath(); c.arc(me.x, me.y, r * v.k, 0, 7); c.stroke();
      const lp = P(go(S.own, 180, r)); if (r % 2000 === 0 || ring === 1000) text(c, yd(r), lp.x, lp.y, '#2c2f3099', '500 13px Barlow, sans-serif', 'center');
    }
    // Where the bow tubes can reach
    if (!surfaced) {
      const g = N.torpedo.maxGyro, r = N.torpedo.maxRun * v.k, a0 = (S.own.course - g - 90) * D, a1 = (S.own.course + g - 90) * D;
      c.fillStyle = '#2f5c8f14'; c.strokeStyle = '#2f5c8f55'; c.beginPath(); c.moveTo(me.x, me.y); c.arc(me.x, me.y, r, a0, a1); c.closePath(); c.fill(); c.stroke();
    }
    // Sonar bearings, newest darkest
    if (ui.show.sonar) S.sonar.slice(-3).forEach((s, i, all) => {
      const age = all.length - 1 - i, al = ['cc', '55', '30'][age];
      for (const [b, col, name, along] of [[s.tgt, BLUE, (s.sight ? 'lookouts ' : 'sonar ') + stamp(S, s.t), .44], [s.esc, GOLD, s.sight ? 'escort' : 'sonar, escort', .3]]) {
        const a = P(s), e = P(go(s, b, 14000)); line(c, a, e, col + al, 1.4, [3, 6]);
        if (!age) { const d = Math.min(Math.hypot(e.x - a.x, e.y - a.y), Math.min(w, h) * along), q = { x: a.x + Math.sin(b * D) * d, y: a.y - Math.cos(b * D) * d }; if (q.x > 50 && q.x < w - 50 && q.y > 10 && q.y < h - 10) text(c, name, q.x, q.y, col, '500 13px Barlow, sans-serif', 'center'); }
      }
    });
    // While you aim at the escort, the target steps back.
    const snap = ui.fan && ui.aim === 'escort'; c.globalAlpha = snap ? .28 : 1;
    // Looks
    if (ui.show.calls) S.looks.forEach((l, i) => {
      const old = S.looks.length - 1 - i, a = P(l.own), b = P(l);
      line(c, a, b, CALL + (old ? '30' : '80'), 1.2);
      cross(c, b, 6, CALL + (old > 2 ? '88' : ''), 2.4);
      if (ui.menu?.who === 'target' && ui.menu.i === i) { c.strokeStyle = CALL; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, 13, 0, 7); c.stroke(); }
      if (old < 4) text(c, (old ? '' : 'your call ') + stamp(S, l.t), b.x + 11, b.y - 10, CALL + (old ? 'aa' : ''), '700 14px "Courier Prime", monospace');
    });
    // The plot team's track for him
    if (S.sol && ui.show.track) {
      poly(c, S.sol.line.map(P), RED + '99', 1.6); for (const z of S.sol.line) if (z.zig) zigMark(c, P(z), RED, 'zig ' + stamp(S, z.t));
      const p = project(S.sol, S.t), s = P(p), end = P(project(S.sol, S.t + N.turnSeconds * TURNS));
      line(c, P(S.sol), end, RED, 1.8, [9, 5]); ticks(c, v, p, S.sol.course, S.sol.speed, RED);
      const q = Sim.quality(S).level, rad = [0, 1100, 750, 450, 250][q] * v.k; // a smudge, not a measurement
      c.fillStyle = '#a83a2618'; c.beginPath(); c.arc(s.x, s.y, rad, 0, 7); c.fill();
      hull(c, s, S.sol.course, 26, 10, '#cfcdbf', RED); text(c, 'Target, by your plot', s.x + 14, s.y + 16, RED, '600 13px Barlow, sans-serif');
    }
    c.globalAlpha = 1;
    // The escort: quiet until he's after you, or you're aiming at him
    const e = ui.show.escort && !S.esc.sinkAt && escortNow(S);
    if (e) {
      const p = P(e), loud = snap || S.alarm != null, al = loud ? '' : S.t - e.t > 360 ? '66' : 'aa', w = loud ? 2.6 : 1.6;
      if (e.sol && S.t - e.t < 360) { line(c, P(e.sol), P(project(e.sol, S.t + N.turnSeconds)), GOLD + al, w, [5, 5]); hull(c, p, e.sol.course, loud ? 24 : 18, loud ? 9 : 7, '#cfcdbf', GOLD + al); }
      else { c.strokeStyle = GOLD + al; c.lineWidth = w; c.beginPath(); c.moveTo(p.x, p.y - 8); c.lineTo(p.x + 7, p.y + 6); c.lineTo(p.x - 7, p.y + 6); c.closePath(); c.stroke(); }
      const l = S.escLooks.at(-1); if (l && e.sol) { const q = P(l); cross(c, q, 4, CALL + (loud ? '' : '99'), 1.8); if (ui.menu?.who === 'escort') { c.strokeStyle = CALL; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 12, 0, 7); c.stroke(); } }
      text(c, 'Escort ' + stamp(S, e.t), p.x + 13, p.y - 4, GOLD + (loud ? '' : 'cc'), `${loud ? 700 : 400} 14px "Courier Prime", monospace`);
    }
    // Us
    poly(c, S.trail.own.map(t => P({ x: t[1], y: t[2] })).concat(me), INK, 2);
    if (S.deep == null && !ui.fan) {
      const o = ui.drag || S.orders, tip = P(go(S.own, o.course, arrowYards(o.speed)));
      line(c, me, tip, INK, 2.2); ticks(c, v, S.own, o.course, o.speed, INK);
      c.fillStyle = '#d8b13c'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(tip.x, tip.y, 9, 0, 7); c.fill(); c.stroke();
      if (ui.drag) text(c, `${brg3(o.course)}  ${o.speed} knots`, tip.x + 16, tip.y - 16, INK, '600 17px Barlow, sans-serif');
    }
    hull(c, me, S.own.course, 26, 8, surfaced ? INK : '#cfcdbf', INK);
    // Planned fan, or torpedoes in the water
    const sol = ui.fan && Sim.aimOn(S, ui.aim);
    if (sol) {
      const p = project(sol, S.t), k = Sim.shotPlan(S, ui.aim);
      if (k.run) for (const off of fan(ui.count, ui.spread, ui.aim)) { const a = intercept(S.own, go(p, Sim.aside(ui.aim, sol, S.own, p), off), sol.course, sol.speed); line(c, me, P(go(S.own, a.course, Math.min(a.run, N.torpedo.maxRun))), k.ok ? INK : '#2c2f3055', 1.6, [2, 4]); }
    }
    for (const k of S.torps) if (k.x != null) { line(c, P({ x: k.x0, y: k.y0 }), P(k), '#2c2f3077', 1.3); const q = P(k); if (k.state !== 'spent') { c.fillStyle = INK; c.beginPath(); c.arc(q.x, q.y, 4, 0, 7); c.fill(); } }
    // Scale
    const sc = [500, 1000, 2000, 5000].find(s => s * v.k > 70) || 10000; line(c, { x: w - 20 - sc * v.k, y: h - 20 }, { x: w - 20, y: h - 20 }, INK, 3); text(c, yd(sc) + ' yards', w - 20, h - 34, INK, '500 14px Barlow, sans-serif', 'right');
    text(c, 'N', w - 26, h - 66, INK, '600 16px Barlow, sans-serif', 'center'); line(c, { x: w - 26, y: h - 76 }, { x: w - 26, y: h - 96 }, INK, 2);
  }

  // After the attack: both stories on one sheet.
  function replay(cv, S) {
    const { c, w, h } = size(cv), v = { x: 0, y: 0, k: .05, w, h }, P = p => toScreen(v, p), pt = t => ({ x: t[1], y: t[2] });
    const near = S.trail.tgt.filter(t => t[0] >= (S.looks[0]?.t ?? 0) - 60);
    fitTo(v, [...S.trail.own.map(pt), ...near.map(pt), ...S.looks], 34);
    c.fillStyle = '#cfcdbf'; c.fillRect(0, 0, w, h); grid(c, v);
    poly(c, S.trail.esc.map(pt).map(P), GOLD, 1.6, [2, 5]);
    poly(c, S.trail.tgt.map(pt).map(P), RED, 2.6); poly(c, S.trail.own.map(pt).map(P), INK, 2.4);
    for (const l of S.looks) {
      const a = P(l), b = P(l.truth); line(c, a, b, '#5a2f7d99', 1.3, [2, 3]); c.fillStyle = RED; c.beginPath(); c.arc(b.x, b.y, 3.5, 0, 7); c.fill();
      line(c, { x: a.x - 5, y: a.y - 5 }, { x: a.x + 5, y: a.y + 5 }, CALL, 2); line(c, { x: a.x + 5, y: a.y - 5 }, { x: a.x - 5, y: a.y + 5 }, CALL, 2);
      text(c, stamp(S, l.t), a.x + 9, a.y - 8, CALL, '400 13px "Courier Prime", monospace');
    }
    if (S.sol) { poly(c, S.sol.line.map(P), CALL, 1.8, [7, 5]); for (const z of S.sol.line) if (z.zig) zigMark(c, P(z), CALL, 'you: ' + stamp(S, z.t)); }
    for (const z of S.tgt.zigs) { const p = z >= near[0]?.[0] && S.path.find(q => q[0] >= z); if (p) zigMark(c, P({ x: p[1], y: p[2] }), RED, 'zig ' + stamp(S, z)); }
    for (const l of S.escLooks) cross(c, P(l), 4, GOLD, 2);
    for (const k of S.torps) if (k.x != null) { line(c, P({ x: k.x0, y: k.y0 }), P(k), '#2c2f3099', 1.2); if (k.state === 'hit') { const q = P(k); c.fillStyle = '#d8b13c'; c.strokeStyle = RED; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 7, 0, 7); c.fill(); c.stroke(); } }
    const [a, b, e] = [S.own, S.tgt, S.esc]; hull(c, P(a), a.course, 22, 7, INK, INK); hull(c, P(b), b.course, 24, 9, RED, RED); hull(c, P(e), e.course, 16, 6, GOLD, GOLD);
    S.shots.filter(s => s.who === 'target').forEach((s, i) => { const q = P(s.real); text(c, i ? `salvo ${i + 1}` : 'he was here when you fired', q.x + 10, q.y + 12, RED, '500 13px Barlow, sans-serif'); c.strokeStyle = RED; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 6, 0, 7); c.stroke(); });
  }
  // The spread, to scale, against the ship it has to hit.
  function spreadView(cv, count, spread, cover, who) {
    const { c, w, h } = size(cv), esc = who === 'escort', L = Sim.shape(who).length, k = (w - 40) / (esc ? 170 : 330), mid = w / 2, y = 34, f = fan(count, spread, who);
    c.fillStyle = '#cfcdbf'; c.fillRect(0, 0, w, h);
    if (esc) { hull(c, { x: mid, y }, 180, 44, N.escort.beam * k, '#80611a33', GOLD); text(c, `bow on, only ${N.escort.beam} yards wide`, 8, y - 22, GOLD, '500 13px Barlow, sans-serif'); }
    else { hull(c, { x: mid, y }, 90, L * k, 20, '#a83a2633', RED); text(c, 'bow', mid + L * k / 2 + 6, y, RED, '500 13px Barlow, sans-serif'); text(c, `${L} yards long`, mid, y - 22, RED, '500 13px Barlow, sans-serif', 'center'); }
    for (const o of f) { const x = mid + o * k; line(c, { x, y: h - 24 }, { x, y: y - 6 }, INK, 2); c.fillStyle = INK; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x - 4, y - 4); c.lineTo(x + 4, y - 4); c.fill(); }
    if (cover.width) { const a = mid - cover.width / 2 * k, b = mid + cover.width / 2 * k; line(c, { x: a, y: h - 20 }, { x: b, y: h - 20 }, INK, 1.5); }
    text(c, count > 1 ? `${Math.round(cover.width)} yards of spread` : esc ? 'one torpedo at his bow' : 'one torpedo at his middle', mid, h - 9, INK, '600 13px Barlow, sans-serif', 'center');
  }
  return { draw, replay, spreadView, CALL, BLUE, RED, GOLD, fitTo, interesting, toWorld, toScreen, arrowYards, stamp, size, hull, yd, TURNS };
})();
